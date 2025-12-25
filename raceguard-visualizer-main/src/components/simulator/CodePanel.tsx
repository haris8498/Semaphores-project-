import { cn } from "@/lib/utils";

interface CodePanelProps {
  mode: 'race' | 'semaphore';
  currentLine?: number;
  activeProcess?: 'P1' | 'P2' | null;
}

const raceConditionCode = [
  { line: 1, code: '// Shared variable', indent: 0 },
  { line: 2, code: 'int balance = 1000;', indent: 0 },
  { line: 3, code: '', indent: 0 },
  { line: 4, code: '// Process P1: Deposit $500', indent: 0 },
  { line: 5, code: 'function deposit_P1() {', indent: 0 },
  { line: 6, code: 'temp = balance;     // Read', indent: 1 },
  { line: 7, code: 'temp = temp + 500;  // Modify', indent: 1 },
  { line: 8, code: 'balance = temp;     // Write', indent: 1 },
  { line: 9, code: '}', indent: 0 },
  { line: 10, code: '', indent: 0 },
  { line: 11, code: '// Process P2: Deposit $300', indent: 0 },
  { line: 12, code: 'function deposit_P2() {', indent: 0 },
  { line: 13, code: 'temp = balance;     // Read', indent: 1 },
  { line: 14, code: 'temp = temp + 300;  // Modify', indent: 1 },
  { line: 15, code: 'balance = temp;     // Write', indent: 1 },
  { line: 16, code: '}', indent: 0 },
];

const semaphoreCode = [
  { line: 1, code: '// Shared variables', indent: 0 },
  { line: 2, code: 'int balance = 1000;', indent: 0 },
  { line: 3, code: 'Semaphore S = 1;  // Mutex', indent: 0 },
  { line: 4, code: '', indent: 0 },
  { line: 5, code: '// Process P1: Deposit $500', indent: 0 },
  { line: 6, code: 'function deposit_P1() {', indent: 0 },
  { line: 7, code: 'wait(S);            // Lock', indent: 1 },
  { line: 8, code: 'temp = balance;     // Read', indent: 1 },
  { line: 9, code: 'temp = temp + 500;  // Modify', indent: 1 },
  { line: 10, code: 'balance = temp;     // Write', indent: 1 },
  { line: 11, code: 'signal(S);          // Unlock', indent: 1 },
  { line: 12, code: '}', indent: 0 },
  { line: 13, code: '', indent: 0 },
  { line: 14, code: '// Process P2: Deposit $300', indent: 0 },
  { line: 15, code: 'function deposit_P2() {', indent: 0 },
  { line: 16, code: 'wait(S);            // Lock', indent: 1 },
  { line: 17, code: 'temp = balance;     // Read', indent: 1 },
  { line: 18, code: 'temp = temp + 300;  // Modify', indent: 1 },
  { line: 19, code: 'balance = temp;     // Write', indent: 1 },
  { line: 20, code: 'signal(S);          // Unlock', indent: 1 },
  { line: 21, code: '}', indent: 0 },
];

const CodePanel = ({ mode, currentLine, activeProcess }: CodePanelProps) => {
  const code = mode === 'race' ? raceConditionCode : semaphoreCode;

  return (
    <div className="glass-card overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-destructive/60" />
            <div className="w-3 h-3 rounded-full bg-warning/60" />
            <div className="w-3 h-3 rounded-full bg-success/60" />
          </div>
          <h3 className="font-display font-semibold text-sm text-foreground">
            {mode === 'race' ? 'race_condition.c' : 'semaphore_solution.c'}
          </h3>
        </div>
        <span className={cn(
          "px-2 py-0.5 rounded text-xs font-semibold",
          mode === 'race' 
            ? "bg-destructive/20 text-destructive" 
            : "bg-success/20 text-success"
        )}>
          {mode === 'race' ? 'UNSAFE' : 'SAFE'}
        </span>
      </div>

      {/* Code */}
      <div className="p-4 overflow-x-auto">
        <pre className="text-sm font-mono">
          {code.map(({ line, code: lineCode, indent }) => {
            const isHighlighted = currentLine === line;
            const isP1Line = (mode === 'race' ? [6, 7, 8] : [7, 8, 9, 10, 11]).includes(line);
            const isP2Line = (mode === 'race' ? [13, 14, 15] : [16, 17, 18, 19, 20]).includes(line);
            
            return (
              <div 
                key={line}
                className={cn(
                  "flex items-center py-0.5 px-2 -mx-2 rounded transition-all duration-200",
                  isHighlighted && "code-highlight",
                  isHighlighted && activeProcess === 'P1' && "bg-primary/20 border-primary",
                  isHighlighted && activeProcess === 'P2' && "bg-secondary/20 border-secondary"
                )}
              >
                {/* Line Number */}
                <span className="w-8 text-right pr-4 text-muted-foreground select-none">
                  {line}
                </span>
                
                {/* Code */}
                <span 
                  className={cn(
                    "flex-1",
                    lineCode.startsWith('//') && "text-muted-foreground",
                    lineCode.includes('wait(') && "text-success",
                    lineCode.includes('signal(') && "text-primary",
                    isP1Line && !lineCode.startsWith('//') && !lineCode.includes('wait') && !lineCode.includes('signal') && "text-primary/80",
                    isP2Line && !lineCode.startsWith('//') && !lineCode.includes('wait') && !lineCode.includes('signal') && "text-secondary/80"
                  )}
                  style={{ paddingLeft: `${indent * 1.5}rem` }}
                >
                  {lineCode}
                </span>

                {/* Active indicator */}
                {isHighlighted && (
                  <span className={cn(
                    "ml-2 px-2 py-0.5 rounded text-xs font-semibold animate-glow-pulse",
                    activeProcess === 'P1' ? "bg-primary/20 text-primary" : "bg-secondary/20 text-secondary"
                  )}>
                    {activeProcess}
                  </span>
                )}
              </div>
            );
          })}
        </pre>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-border/30 bg-background/30">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-primary/30" />
            <span>P1 Code</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-secondary/30" />
            <span>P2 Code</span>
          </div>
          {mode === 'semaphore' && (
            <>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-success/30" />
                <span>Lock</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-primary/30" />
                <span>Unlock</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CodePanel;
