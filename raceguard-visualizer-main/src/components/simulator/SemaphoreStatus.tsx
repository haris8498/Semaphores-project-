import { cn } from "@/lib/utils";

interface SemaphoreStatusProps {
  value: number;
  isLocked: boolean;
  owner?: string;
  waitingQueue?: string[];
}

const SemaphoreStatus = ({ 
  value, 
  isLocked, 
  owner, 
  waitingQueue = [] 
}: SemaphoreStatusProps) => {
  return (
    <div className={cn(
      "glass-card p-6 transition-all duration-300",
      isLocked ? "neon-border-red border-destructive" : "neon-border-green border-success"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-semibold text-lg text-foreground">
          SEMAPHORE
        </h3>
        <div className={cn(
          "px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider",
          isLocked ? "bg-destructive/20 text-destructive" : "bg-success/20 text-success"
        )}>
          {isLocked ? 'LOCKED' : 'UNLOCKED'}
        </div>
      </div>

      {/* Lock Visual */}
      <div className="flex justify-center mb-6">
        <div className={cn(
          "relative w-24 h-24 rounded-2xl flex items-center justify-center transition-all duration-500",
          isLocked ? "bg-destructive/20" : "bg-success/20"
        )}>
          {isLocked ? (
            <svg 
              className="w-12 h-12 text-destructive lock-shake" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" 
              />
            </svg>
          ) : (
            <svg 
              className="w-12 h-12 text-success" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" 
              />
            </svg>
          )}
          
          {/* Glow effect */}
          <div className={cn(
            "absolute inset-0 rounded-2xl opacity-50 blur-xl transition-all duration-500",
            isLocked ? "bg-destructive" : "bg-success"
          )} />
        </div>
      </div>

      {/* Semaphore Value */}
      <div className="text-center mb-6">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
          S (mutex)
        </p>
        <div className={cn(
          "inline-flex items-center justify-center w-16 h-16 rounded-full font-display font-bold text-3xl transition-all duration-300",
          isLocked 
            ? "bg-destructive/20 text-destructive border-2 border-destructive" 
            : "bg-success/20 text-success border-2 border-success"
        )}>
          {value}
        </div>
      </div>

      {/* Owner */}
      {owner && (
        <div className="p-3 rounded-xl bg-background/30 border border-border/30 mb-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
            Lock Owner
          </p>
          <p className="font-semibold text-primary">{owner}</p>
        </div>
      )}

      {/* Waiting Queue */}
      {waitingQueue.length > 0 && (
        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
            Waiting Queue
          </p>
          <div className="flex gap-2">
            {waitingQueue.map((process, index) => (
              <span 
                key={index}
                className="px-2 py-1 rounded bg-destructive/20 text-destructive text-sm font-semibold"
              >
                {process}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Operations Legend */}
      <div className="mt-6 pt-4 border-t border-border/30">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Operations</p>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <code className="px-2 py-0.5 rounded bg-success/20 text-success font-mono">wait(S)</code>
            <span className="text-muted-foreground">→ Acquire lock</span>
          </div>
          <div className="flex items-center gap-2">
            <code className="px-2 py-0.5 rounded bg-primary/20 text-primary font-mono">signal(S)</code>
            <span className="text-muted-foreground">→ Release lock</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SemaphoreStatus;
