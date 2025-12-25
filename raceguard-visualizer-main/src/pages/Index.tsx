import { useState } from "react";
import ProcessVisualizer from "@/components/simulator/ProcessVisualizer";
import BankAccount from "@/components/simulator/BankAccount";
import SemaphoreStatus from "@/components/simulator/SemaphoreStatus";
import OperationLog from "@/components/simulator/OperationLog";
import CodePanel from "@/components/simulator/CodePanel";
import SimulatorControls from "@/components/simulator/SimulatorControls";
import { useSimulator } from "@/hooks/useSimulator";

const Index = () => {
  const [mode, setMode] = useState<'race' | 'semaphore'>('race');
  const {
    state,
    isRunning,
    isPaused,
    speed,
    setSpeed,
    start,
    pause,
    step,
    reset,
    totalSteps,
  } = useSimulator(mode);

  const handleModeChange = (newMode: 'race' | 'semaphore') => {
    setMode(newMode);
  };

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-accent/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12 animate-slide-down">
          <h1 className="font-display font-bold text-4xl md:text-6xl mb-4 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            Race Condition Simulator
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Interactive visualization of <span className="text-primary font-semibold">Critical Section</span> problems and <span className="text-success font-semibold">Semaphore</span> synchronization in Operating Systems
          </p>
          
          {/* Info Cards */}
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <div className="glass-card px-4 py-2 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-destructive animate-glow-pulse" />
              <span className="text-sm">Race Condition = Data Loss</span>
            </div>
            <div className="glass-card px-4 py-2 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-success animate-glow-pulse" />
              <span className="text-sm">Semaphore = Safe Access</span>
            </div>
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column - Processes */}
          <div className="lg:col-span-3 space-y-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <ProcessVisualizer
              id={1}
              name="Thread 1"
              state={state.p1State}
              currentOperation={state.p1Operation}
              value={state.p1LocalValue}
              isActive={state.activeProcess === 'P1'}
            />
            <ProcessVisualizer
              id={2}
              name="Thread 2"
              state={state.p2State}
              currentOperation={state.p2Operation}
              value={state.p2LocalValue}
              isActive={state.activeProcess === 'P2'}
            />
          </div>

          {/* Center Column - Bank Account & Code */}
          <div className="lg:col-span-5 space-y-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <BankAccount
              balance={state.balance}
              expectedBalance={state.isComplete ? state.expectedBalance : undefined}
              isCorrect={state.isCorrect}
              isHighlighted={isRunning}
              lastOperation={state.activeProcess ? `${state.activeProcess}: ${state.activeProcess === 'P1' ? state.p1Operation : state.p2Operation}` : undefined}
            />
            <CodePanel
              mode={mode}
              currentLine={state.currentLine}
              activeProcess={state.activeProcess}
            />
          </div>

          {/* Right Column - Controls, Semaphore & Log */}
          <div className="lg:col-span-4 space-y-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <SimulatorControls
              mode={mode}
              onModeChange={handleModeChange}
              isRunning={isRunning}
              isPaused={isPaused}
              onStart={start}
              onPause={pause}
              onStep={step}
              onReset={reset}
              speed={speed}
              onSpeedChange={setSpeed}
              currentStep={state.step}
              totalSteps={totalSteps}
            />
            
            {mode === 'semaphore' && (
              <SemaphoreStatus
                value={state.semaphoreValue}
                isLocked={state.semaphoreValue === 0}
                owner={state.semaphoreOwner || undefined}
                waitingQueue={state.waitingQueue}
              />
            )}
            
            <OperationLog
              logs={state.logs}
              maxHeight="300px"
            />
          </div>
        </div>

        {/* Educational Footer */}
        <footer className="mt-12 text-center animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="glass-card p-6 max-w-4xl mx-auto">
            <h2 className="font-display font-semibold text-xl mb-4 text-accent">
              Understanding the Problem
            </h2>
            <div className="grid md:grid-cols-2 gap-6 text-left text-sm">
              <div>
                <h3 className="font-semibold text-destructive mb-2">🚨 Race Condition</h3>
                <p className="text-muted-foreground">
                  When two processes read the same value before either writes, both calculate based on stale data. 
                  In our example, both read $1000 → P1 calculates $1500, P2 calculates $1300 → 
                  Final result is $1300 or $1500 (whoever writes last), losing $500 or $300!
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-success mb-2">✅ Semaphore Solution</h3>
                <p className="text-muted-foreground">
                  A semaphore (mutex) ensures only one process can access the critical section at a time.
                  <code className="text-primary mx-1">wait(S)</code> acquires the lock,
                  <code className="text-primary mx-1">signal(S)</code> releases it.
                  Result: $1000 + $500 + $300 = $1800 (Correct!)
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Index;