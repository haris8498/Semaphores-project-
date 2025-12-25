import { useState, useCallback, useRef, useEffect } from 'react';
import { LogEntry } from '@/components/simulator/OperationLog';

type ProcessState = 'idle' | 'running' | 'waiting' | 'blocked';

interface SimulatorState {
  balance: number;
  p1State: ProcessState;
  p2State: ProcessState;
  p1LocalValue: number;
  p2LocalValue: number;
  p1Operation: string;
  p2Operation: string;
  semaphoreValue: number;
  semaphoreOwner: string | null;
  waitingQueue: string[];
  currentLine: number;
  activeProcess: 'P1' | 'P2' | null;
  logs: LogEntry[];
  step: number;
  isComplete: boolean;
  expectedBalance: number;
  isCorrect: boolean | undefined;
}

const INITIAL_BALANCE = 1000;
const P1_DEPOSIT = 500;
const P2_DEPOSIT = 300;

// Race condition steps (interleaved execution)
const raceSteps = [
  { process: 'P1', action: 'read', line: 6 },
  { process: 'P2', action: 'read', line: 13 },
  { process: 'P1', action: 'modify', line: 7 },
  { process: 'P2', action: 'modify', line: 14 },
  { process: 'P1', action: 'write', line: 8 },
  { process: 'P2', action: 'write', line: 15 },
];

// Semaphore steps (protected execution)
const semaphoreSteps = [
  { process: 'P1', action: 'wait', line: 7 },
  { process: 'P2', action: 'wait_blocked', line: 16 },
  { process: 'P1', action: 'read', line: 8 },
  { process: 'P1', action: 'modify', line: 9 },
  { process: 'P1', action: 'write', line: 10 },
  { process: 'P1', action: 'signal', line: 11 },
  { process: 'P2', action: 'wait_acquire', line: 16 },
  { process: 'P2', action: 'read', line: 17 },
  { process: 'P2', action: 'modify', line: 18 },
  { process: 'P2', action: 'write', line: 19 },
  { process: 'P2', action: 'signal', line: 20 },
];

const createInitialState = (): SimulatorState => ({
  balance: INITIAL_BALANCE,
  p1State: 'idle',
  p2State: 'idle',
  p1LocalValue: 0,
  p2LocalValue: 0,
  p1Operation: '',
  p2Operation: '',
  semaphoreValue: 1,
  semaphoreOwner: null,
  waitingQueue: [],
  currentLine: 0,
  activeProcess: null,
  logs: [],
  step: 0,
  isComplete: false,
  expectedBalance: INITIAL_BALANCE + P1_DEPOSIT + P2_DEPOSIT,
  isCorrect: undefined,
});

export const useSimulator = (mode: 'race' | 'semaphore') => {
  const [state, setState] = useState<SimulatorState>(createInitialState());
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const logIdRef = useRef(0);

  const steps = mode === 'race' ? raceSteps : semaphoreSteps;

  const getTimestamp = () => {
    const now = new Date();
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
  };

  const addLog = useCallback((
    process: string, 
    operation: string, 
    type: LogEntry['type'], 
    details?: string
  ) => {
    const newLog: LogEntry = {
      id: logIdRef.current++,
      timestamp: getTimestamp(),
      process,
      operation,
      type,
      details,
    };
    setState(prev => ({ ...prev, logs: [...prev.logs, newLog] }));
  }, []);

  const executeStep = useCallback(() => {
    setState(prev => {
      if (prev.step >= steps.length) {
        const isCorrect = prev.balance === prev.expectedBalance;
        return { 
          ...prev, 
          isComplete: true, 
          isCorrect,
          p1State: 'idle',
          p2State: 'idle',
          p1Operation: '',
          p2Operation: '',
        };
      }

      const currentStep = steps[prev.step];
      const newState = { ...prev };
      newState.step = prev.step + 1;
      newState.currentLine = currentStep.line;
      newState.activeProcess = currentStep.process as 'P1' | 'P2';

      const process = currentStep.process;
      const isP1 = process === 'P1';
      const depositAmount = isP1 ? P1_DEPOSIT : P2_DEPOSIT;

      switch (currentStep.action) {
        case 'read':
          if (isP1) {
            newState.p1State = 'running';
            newState.p1LocalValue = prev.balance;
            newState.p1Operation = `temp = balance (${prev.balance})`;
          } else {
            newState.p2State = 'running';
            newState.p2LocalValue = prev.balance;
            newState.p2Operation = `temp = balance (${prev.balance})`;
          }
          break;

        case 'modify':
          if (isP1) {
            newState.p1LocalValue = prev.p1LocalValue + depositAmount;
            newState.p1Operation = `temp = temp + ${depositAmount} (${newState.p1LocalValue})`;
          } else {
            newState.p2LocalValue = prev.p2LocalValue + depositAmount;
            newState.p2Operation = `temp = temp + ${depositAmount} (${newState.p2LocalValue})`;
          }
          break;

        case 'write':
          if (isP1) {
            newState.balance = prev.p1LocalValue;
            newState.p1Operation = `balance = temp (${prev.p1LocalValue})`;
            newState.p1State = 'idle';
          } else {
            newState.balance = prev.p2LocalValue;
            newState.p2Operation = `balance = temp (${prev.p2LocalValue})`;
            newState.p2State = 'idle';
          }
          break;

        case 'wait':
          newState.semaphoreValue = 0;
          newState.semaphoreOwner = process;
          if (isP1) {
            newState.p1State = 'running';
            newState.p1Operation = 'wait(S) - Lock acquired';
          } else {
            newState.p2State = 'running';
            newState.p2Operation = 'wait(S) - Lock acquired';
          }
          break;

        case 'wait_blocked':
          newState.waitingQueue = [process];
          if (isP1) {
            newState.p1State = 'blocked';
            newState.p1Operation = 'wait(S) - BLOCKED';
          } else {
            newState.p2State = 'blocked';
            newState.p2Operation = 'wait(S) - BLOCKED';
          }
          break;

        case 'wait_acquire':
          newState.semaphoreValue = 0;
          newState.semaphoreOwner = process;
          newState.waitingQueue = [];
          if (isP1) {
            newState.p1State = 'running';
            newState.p1Operation = 'wait(S) - Lock acquired';
          } else {
            newState.p2State = 'running';
            newState.p2Operation = 'wait(S) - Lock acquired';
          }
          break;

        case 'signal':
          newState.semaphoreValue = 1;
          newState.semaphoreOwner = null;
          if (isP1) {
            newState.p1State = 'idle';
            newState.p1Operation = 'signal(S) - Lock released';
          } else {
            newState.p2State = 'idle';
            newState.p2Operation = 'signal(S) - Lock released';
          }
          break;
      }

      return newState;
    });
  }, [steps]);

  // Add log after state update
  useEffect(() => {
    if (state.step > 0 && state.step <= steps.length) {
      const currentStep = steps[state.step - 1];
      const isP1 = currentStep.process === 'P1';
      const depositAmount = isP1 ? P1_DEPOSIT : P2_DEPOSIT;

      switch (currentStep.action) {
        case 'read':
          addLog(currentStep.process, `temp = balance`, 'read', `Read value: $${state.balance}`);
          break;
        case 'modify':
          addLog(currentStep.process, `temp = temp + ${depositAmount}`, 'read', 
            `Modified to: $${isP1 ? state.p1LocalValue : state.p2LocalValue}`);
          break;
        case 'write':
          addLog(currentStep.process, `balance = temp`, 'write', `Written value: $${state.balance}`);
          break;
        case 'wait':
          addLog(currentStep.process, `wait(S)`, 'wait', 'Lock acquired successfully');
          break;
        case 'wait_blocked':
          addLog(currentStep.process, `wait(S)`, 'blocked', 'Waiting for lock...');
          break;
        case 'wait_acquire':
          addLog(currentStep.process, `wait(S)`, 'success', 'Lock acquired after waiting');
          break;
        case 'signal':
          addLog(currentStep.process, `signal(S)`, 'signal', 'Lock released');
          break;
      }
    }

    if (state.isComplete) {
      if (state.isCorrect) {
        addLog('SYSTEM', 'Simulation Complete', 'success', 
          `Final balance: $${state.balance} (Expected: $${state.expectedBalance})`);
      } else {
        addLog('SYSTEM', 'RACE CONDITION DETECTED!', 'error', 
          `Lost: $${state.expectedBalance - state.balance}`);
      }
    }
  }, [state.step, state.isComplete]);

  const start = useCallback(() => {
    setIsRunning(true);
    setIsPaused(false);
  }, []);

  const pause = useCallback(() => {
    setIsPaused(prev => !prev);
  }, []);

  const step = useCallback(() => {
    executeStep();
  }, [executeStep]);

  const reset = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setState(createInitialState());
    setIsRunning(false);
    setIsPaused(false);
    logIdRef.current = 0;
  }, []);

  // Auto-run timer
  useEffect(() => {
    if (isRunning && !isPaused && !state.isComplete) {
      timerRef.current = setInterval(() => {
        executeStep();
      }, 1500 / speed);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [isRunning, isPaused, speed, state.isComplete, executeStep]);

  // Reset when mode changes
  useEffect(() => {
    reset();
  }, [mode, reset]);

  return {
    state,
    isRunning,
    isPaused,
    speed,
    setSpeed,
    start,
    pause,
    step,
    reset,
    totalSteps: steps.length,
  };
};
