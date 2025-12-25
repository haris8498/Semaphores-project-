import { cn } from "@/lib/utils";

interface BankAccountProps {
  balance: number;
  expectedBalance?: number;
  isCorrect?: boolean;
  isHighlighted?: boolean;
  lastOperation?: string;
}

const BankAccount = ({ 
  balance, 
  expectedBalance, 
  isCorrect,
  isHighlighted,
  lastOperation 
}: BankAccountProps) => {
  const showComparison = expectedBalance !== undefined && expectedBalance !== balance;

  return (
    <div 
      className={cn(
        "glass-card-3d p-8 text-center transition-all duration-500",
        isHighlighted && "scale-105",
        isCorrect === true && "neon-border-green border-success",
        isCorrect === false && "neon-border-red border-destructive"
      )}
    >
      {/* Bank Icon */}
      <div className="flex justify-center mb-4">
        <div className="w-20 h-20 rounded-2xl bg-accent/20 flex items-center justify-center">
          <svg className="w-10 h-10 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
          </svg>
        </div>
      </div>

      {/* Title */}
      <h3 className="font-display font-semibold text-lg text-accent neon-text-gold mb-2">
        SHARED RESOURCE
      </h3>
      <p className="text-sm text-muted-foreground mb-6">Bank Account Balance</p>

      {/* Balance Display */}
      <div className={cn(
        "relative py-6 px-8 rounded-2xl mb-4 transition-all duration-300",
        isCorrect === true && "bg-success/10",
        isCorrect === false && "bg-destructive/10",
        isCorrect === undefined && "bg-accent/10"
      )}>
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Current Balance</p>
        <p className={cn(
          "font-display font-bold text-5xl transition-all duration-300",
          isCorrect === true && "text-success neon-text-green",
          isCorrect === false && "text-destructive neon-text-red",
          isCorrect === undefined && "text-accent neon-text-gold"
        )}>
          ${balance.toLocaleString()}
        </p>

        {/* Expected vs Actual */}
        {showComparison && (
          <div className="mt-4 pt-4 border-t border-border/30">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Expected:</span>
              <span className="text-success font-semibold">${expectedBalance.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm mt-1">
              <span className="text-muted-foreground">Actual:</span>
              <span className="text-destructive font-semibold">${balance.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm mt-2 pt-2 border-t border-border/30">
              <span className="text-muted-foreground">Lost:</span>
              <span className="text-destructive font-bold">
                ${(expectedBalance - balance).toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Last Operation */}
      {lastOperation && (
        <div className="p-3 rounded-xl bg-background/30 border border-border/30">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Last Operation</p>
          <p className="text-sm font-mono text-foreground">{lastOperation}</p>
        </div>
      )}

      {/* Status Message */}
      {isCorrect !== undefined && (
        <div className={cn(
          "mt-4 p-3 rounded-xl",
          isCorrect ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
        )}>
          <p className="font-semibold text-sm">
            {isCorrect ? "✓ CORRECT - No Race Condition" : "✗ RACE CONDITION DETECTED!"}
          </p>
        </div>
      )}
    </div>
  );
};

export default BankAccount;
