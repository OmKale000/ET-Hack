import { useState, useEffect } from "react";
import { useGetAgentParliamentResults, useRunAgentParliament } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Cpu, ShieldAlert, Zap, Layers, Server, Play, CheckCircle2, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AgentParliament() {
  const { data: initialData, refetch } = useGetAgentParliamentResults();
  const runMutation = useRunAgentParliament();
  
  const [isSimulating, setIsSimulating] = useState(false);
  const [displayData, setDisplayData] = useState(initialData);

  // Sync initial data when it loads
  useEffect(() => {
    if (initialData && !isSimulating) {
      setDisplayData(initialData);
    }
  }, [initialData, isSimulating]);

  const handleRunParliament = () => {
    setIsSimulating(true);
    // Simulate UI delay for dramatic effect
    setTimeout(() => {
      runMutation.mutate(
        { data: { scenarioId: "sc-live-1", scenario: "Live active scenario re-evaluation" } },
        {
          onSuccess: (newData) => {
            setDisplayData(newData);
            setIsSimulating(false);
            refetch(); // Ensure cache is updated
          },
          onError: () => setIsSimulating(false)
        }
      );
    }, 2500);
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  const getAgentIcon = (type: string) => {
    switch (type) {
      case 'spend_intelligence': return <DollarSignIcon />;
      case 'sla_guard': return <ShieldAlert />;
      case 'resource_optimizer': return <Server />;
      case 'finops_reconciler': return <Layers />;
      default: return <Cpu />;
    }
  };

  // SVG replacement since DollarSign wasn't imported from lucide
  const DollarSignIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
  );

  return (
    <div className="max-w-[1800px] mx-auto pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white glow-text flex items-center gap-3">
            <Cpu className="w-8 h-8 text-primary" />
            Agent Parliament
          </h1>
          <p className="text-muted-foreground text-sm font-mono mt-2 tracking-wide">COMPETITIVE ROI BIDDING PROTOCOL</p>
        </div>
        
        <button 
          onClick={handleRunParliament}
          disabled={isSimulating}
          className="px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center gap-2"
        >
          {isSimulating ? (
            <>
              <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              SIMULATING OUTCOMES...
            </>
          ) : (
            <>
              <Play className="w-5 h-5" fill="currentColor" />
              RUN PARLIAMENT SESSION
            </>
          )}
        </button>
      </div>

      {displayData && (
        <div className="glass-panel p-6 rounded-2xl mb-8 border-l-4 border-l-primary bg-primary/5">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs font-mono text-primary mb-1 tracking-wider uppercase">Active Scenario: {displayData.sessionId}</div>
              <h2 className="text-xl font-medium text-white">{displayData.scenario}</h2>
            </div>
            <div className="text-right">
              <div className="text-xs font-mono text-muted-foreground mb-1 uppercase tracking-wider">Projected Total Return</div>
              <div className="text-2xl font-mono text-emerald-400 font-bold glow-text shadow-emerald-500">
                {formatCurrency(displayData.estimatedTotalSavings)}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <AnimatePresence mode="popLayout">
          {displayData?.bids.map((bid, index) => (
            <motion.div
              key={`${displayData.sessionId}-${bid.agentId}`}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={cn(
                "glass-panel rounded-2xl p-6 relative overflow-hidden transition-all duration-500 flex flex-col",
                bid.isWinner && !isSimulating
                  ? "border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.15),inset_0_0_15px_rgba(16,185,129,0.05)] transform -translate-y-2"
                  : "border-card-border hover:border-white/20 opacity-80 hover:opacity-100"
              )}
            >
              {/* Winner Badge */}
              {bid.isWinner && !isSimulating && (
                <div className="absolute top-0 right-0 bg-emerald-500 text-black text-[10px] font-bold px-3 py-1 font-mono tracking-widest rounded-bl-lg z-10 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> WINNING BID
                </div>
              )}

              {/* Background glow for winner */}
              {bid.isWinner && !isSimulating && (
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/10 to-transparent pointer-events-none" />
              )}

              <div className="flex items-center gap-3 mb-5">
                <div className={cn(
                  "p-2.5 rounded-xl flex items-center justify-center",
                  bid.isWinner && !isSimulating ? "bg-emerald-500/20 text-emerald-400" : "bg-white/5 text-muted-foreground"
                )}>
                  {getAgentIcon(bid.agentType)}
                </div>
                <div>
                  <h3 className="font-display font-semibold text-white leading-tight">{bid.agentName}</h3>
                  <div className="text-[10px] font-mono text-muted-foreground">ID: {bid.agentId}</div>
                </div>
              </div>

              <div className="mb-5 bg-black/30 p-3 rounded-lg border border-white/5 text-sm text-white/80 line-clamp-3 min-h-[72px]">
                "{bid.finding}"
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Est. Savings</div>
                  <div className="text-lg font-mono text-primary font-medium">{formatCurrency(bid.estimatedSavings)}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Confidence</div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-black/50 rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full rounded-full", bid.confidence > 0.80 ? "bg-emerald-500" : "bg-primary")} 
                        style={{ width: `${bid.confidence * 100}%` }} 
                      />
                    </div>
                    <span className="text-sm font-mono text-white">{Math.round(bid.confidence * 100)}%</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">ROI</div>
                  <div className="text-sm font-mono text-emerald-400 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> {bid.estimatedRoi}x
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Risk Score</div>
                  <div className="text-sm font-mono text-amber-400">{Math.round(bid.riskScore * 100)}/100</div>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-white/5">
                <div className="text-xs font-mono text-muted-foreground mb-2">Recommended Action</div>
                <div className="text-sm text-white font-medium flex items-start gap-2">
                  <Zap className={cn("w-4 h-4 flex-shrink-0 mt-0.5", bid.isWinner && !isSimulating ? "text-emerald-400" : "text-primary")} />
                  {bid.recommendedAction}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      
      {!displayData && !isSimulating && (
        <div className="text-center py-20 text-muted-foreground font-mono">
          NO PARLIAMENT SESSION DATA FOUND. INITIALIZE SESSION TO BEGIN.
        </div>
      )}
    </div>
  );
}
