import { cn } from "@/lib/utils";

interface ProcessVisualizerProps {
  id: number;
  name: string;
  state: 'idle' | 'running' | 'waiting' | 'blocked';
  currentOperation?: string;
  value?: number;
  isActive?: boolean;
}

const stateColors = {
  idle: 'border-muted-foreground/30',
  running: 'border-primary neon-border-cyan',
  waiting: 'border-warning neon-border-gold',
  blocked: 'border-destructive neon-border-red',
};

const stateLabels = {
  idle: 'IDLE',
  running: 'RUNNING',
  waiting: 'WAITING',
  blocked: 'BLOCKED',
};

const ProcessVisualizer = ({ 
  id, 
  name, 
  state, 
  currentOperation, 
  value,
  isActive 
}: ProcessVisualizerProps) => {
  return (
    <div 
      className={cn(
        "glass-card-3d p-6 transition-all duration-300",
        "border-2",
        stateColors[state],
        isActive && "scale-105"
      )}
    >
      {/* Process Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center font-display font-bold text-xl",
              id === 1 ? "bg-primary/20 text-primary" : "bg-secondary/20 text-secondary"
            )}
          >
            P{id}
          </div>
          <div>
            <h3 className={cn(
              "font-display font-semibold text-lg",
              id === 1 ? "text-primary neon-text-cyan" : "text-secondary neon-text-purple"
            )}>
              {name}
            </h3>
            <p className="text-sm text-muted-foreground">Thread {id}</p>
          </div>
        </div>
        
        {/* State Badge */}
        <div className={cn(
          "px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider",
          state === 'idle' && "bg-muted text-muted-foreground",
          state === 'running' && "bg-primary/20 text-primary",
          state === 'waiting' && "bg-warning/20 text-warning",
          state === 'blocked' && "bg-destructive/20 text-destructive"
        )}>
          {stateLabels[state]}
        </div>
      </div>

      {/* Operation Display */}
      <div className="mt-4 p-4 rounded-xl bg-background/50 border border-border/50">
        <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Current Operation</p>
        <p className={cn(
          "font-mono text-sm min-h-[20px]",
          state === 'running' && "text-primary animate-glow-pulse",
          state === 'blocked' && "text-destructive",
          state === 'idle' && "text-muted-foreground"
        )}>
          {currentOperation || '—'}
        </p>
      </div>

      {/* Local Value Register */}
      {value !== undefined && (
        <div className="mt-4 flex items-center justify-between p-4 rounded-xl bg-background/30 border border-border/30">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Local Register</span>
          <span className={cn(
            "font-display font-bold text-2xl",
            id === 1 ? "text-primary" : "text-secondary"
          )}>
            ${value.toLocaleString()}
          </span>
        </div>
      )}

      {/* Activity Indicator */}
      {state === 'running' && (
        <div className="mt-4 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-glow-pulse" />
          <div className="w-2 h-2 rounded-full bg-primary animate-glow-pulse" style={{ animationDelay: '0.2s' }} />
          <div className="w-2 h-2 rounded-full bg-primary animate-glow-pulse" style={{ animationDelay: '0.4s' }} />
        </div>
      )}

      {state === 'blocked' && (
        <div className="mt-4 flex items-center gap-2 text-destructive">
          <svg className="w-4 h-4 lock-shake" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span className="text-xs uppercase tracking-wider">Waiting for lock...</span>
        </div>
      )}
    </div>
  );
};

export default ProcessVisualizer;
