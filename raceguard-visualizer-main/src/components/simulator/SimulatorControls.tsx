import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

interface SimulatorControlsProps {
  mode: 'race' | 'semaphore';
  onModeChange: (mode: 'race' | 'semaphore') => void;
  isRunning: boolean;
  isPaused: boolean;
  onStart: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  currentStep: number;
  totalSteps: number;
}

const SimulatorControls = ({
  mode,
  onModeChange,
  isRunning,
  isPaused,
  onStart,
  onPause,
  onStep,
  onReset,
  speed,
  onSpeedChange,
  currentStep,
  totalSteps,
}: SimulatorControlsProps) => {
  return (
    <div className="glass-card p-6">
      {/* Mode Toggle */}
      <div className="mb-6">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
          Simulation Mode
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => onModeChange('race')}
            className={cn(
              "flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300",
              mode === 'race'
                ? "bg-destructive/20 text-destructive border-2 border-destructive neon-border-red"
                : "bg-muted/50 text-muted-foreground border-2 border-transparent hover:bg-muted"
            )}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Race Condition
            </div>
          </button>
          <button
            onClick={() => onModeChange('semaphore')}
            className={cn(
              "flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300",
              mode === 'semaphore'
                ? "bg-success/20 text-success border-2 border-success neon-border-green"
                : "bg-muted/50 text-muted-foreground border-2 border-transparent hover:bg-muted"
            )}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Semaphore
            </div>
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>Progress</span>
          <span>Step {currentStep} / {totalSteps}</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div 
            className={cn(
              "h-full rounded-full transition-all duration-300",
              mode === 'race' ? "bg-destructive" : "bg-success"
            )}
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Speed Control */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-muted-foreground mb-3">
          <span>Animation Speed</span>
          <span>{speed}x</span>
        </div>
        <Slider
          value={[speed]}
          onValueChange={(value) => onSpeedChange(value[0])}
          min={0.5}
          max={3}
          step={0.5}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>Slower</span>
          <span>Faster</span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-2 gap-3">
        {!isRunning ? (
          <Button
            onClick={onStart}
            className="col-span-2 btn-3d bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Start Simulation
          </Button>
        ) : (
          <>
            <Button
              onClick={onPause}
              variant="outline"
              className="border-warning text-warning hover:bg-warning/10"
            >
              {isPaused ? (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  </svg>
                  Resume
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Pause
                </>
              )}
            </Button>
            <Button
              onClick={onStep}
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10"
              disabled={!isPaused}
            >
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
              Step
            </Button>
          </>
        )}
        
        <Button
          onClick={onReset}
          variant="outline"
          className={cn(
            "border-muted-foreground text-muted-foreground hover:bg-muted",
            isRunning ? "col-span-2" : "col-span-2"
          )}
        >
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Reset
        </Button>
      </div>
    </div>
  );
};

export default SimulatorControls;
