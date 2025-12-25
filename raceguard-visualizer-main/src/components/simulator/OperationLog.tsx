import { cn } from "@/lib/utils";
import { useRef, useEffect } from "react";

export interface LogEntry {
  id: number;
  timestamp: string;
  process: string;
  operation: string;
  type: 'read' | 'write' | 'wait' | 'signal' | 'blocked' | 'error' | 'success';
  details?: string;
}

interface OperationLogProps {
  logs: LogEntry[];
  maxHeight?: string;
}

const typeStyles = {
  read: { bg: 'bg-primary/10', text: 'text-primary', label: 'READ' },
  write: { bg: 'bg-secondary/10', text: 'text-secondary', label: 'WRITE' },
  wait: { bg: 'bg-success/10', text: 'text-success', label: 'WAIT' },
  signal: { bg: 'bg-accent/10', text: 'text-accent', label: 'SIGNAL' },
  blocked: { bg: 'bg-destructive/10', text: 'text-destructive', label: 'BLOCKED' },
  error: { bg: 'bg-destructive/10', text: 'text-destructive', label: 'ERROR' },
  success: { bg: 'bg-success/10', text: 'text-success', label: 'SUCCESS' },
};

const OperationLog = ({ logs, maxHeight = "400px" }: OperationLogProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="glass-card p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-lg text-foreground">
          OPERATION LOG
        </h3>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-success animate-glow-pulse" />
          <span className="text-xs text-muted-foreground">LIVE</span>
        </div>
      </div>

      {/* Log Container */}
      <div 
        ref={scrollRef}
        className="space-y-2 overflow-y-auto pr-2"
        style={{ maxHeight }}
      >
        {logs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No operations yet</p>
            <p className="text-xs mt-1">Start the simulation to see logs</p>
          </div>
        ) : (
          logs.map((log, index) => {
            const style = typeStyles[log.type];
            return (
              <div 
                key={log.id}
                className={cn(
                  "p-3 rounded-xl border transition-all duration-300 animate-slide-up",
                  style.bg,
                  "border-border/30"
                )}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {/* Process Badge */}
                    <span className={cn(
                      "px-2 py-0.5 rounded text-xs font-semibold",
                      log.process === 'P1' 
                        ? "bg-primary/20 text-primary" 
                        : log.process === 'P2'
                        ? "bg-secondary/20 text-secondary"
                        : "bg-muted text-muted-foreground"
                    )}>
                      {log.process}
                    </span>
                    
                    {/* Type Badge */}
                    <span className={cn(
                      "px-2 py-0.5 rounded text-xs font-semibold uppercase",
                      style.bg,
                      style.text
                    )}>
                      {style.label}
                    </span>
                  </div>

                  {/* Timestamp */}
                  <span className="text-xs text-muted-foreground font-mono">
                    {log.timestamp}
                  </span>
                </div>

                {/* Operation */}
                <p className={cn("mt-2 font-mono text-sm", style.text)}>
                  {log.operation}
                </p>

                {/* Details */}
                {log.details && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {log.details}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-4 border-t border-border/30">
        <div className="flex flex-wrap gap-3">
          {Object.entries(typeStyles).slice(0, 4).map(([key, style]) => (
            <div key={key} className="flex items-center gap-1">
              <div className={cn("w-2 h-2 rounded-full", style.bg.replace('/10', ''))} />
              <span className="text-xs text-muted-foreground">{style.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OperationLog;
