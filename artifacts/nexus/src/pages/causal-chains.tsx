import { useState, useMemo } from "react";
import { useGetCausalChains, useGetCausalChainById } from "@workspace/api-client-react";
import { NetworkGraph } from "@/components/network-graph";
import { AlertTriangle, ChevronRight, Activity, Zap, ShieldAlert, CheckCircle2, Network } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function CausalChains() {
  const { data: chainsData, isLoading: chainsLoading } = useGetCausalChains();
  const [selectedChainId, setSelectedChainId] = useState<string | null>(null);

  // Default selection
  if (chainsData?.chains.length && !selectedChainId) {
    setSelectedChainId(chainsData.chains[0].id);
  }

  const { data: detailData, isLoading: detailLoading } = useGetCausalChainById(selectedChainId || "", {
    query: { enabled: !!selectedChainId }
  });

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  // Transform backend API data to Graph format
  const graphData = useMemo(() => {
    if (!detailData) return { nodes: [], links: [] };
    
    return {
      nodes: detailData.nodes.map(n => ({
        id: n.id,
        name: n.label,
        val: n.type === 'trigger' ? 6 : n.type === 'financial' ? 8 : 4,
        color: n.type === 'trigger' ? '#f43f5e' : // rose
               n.type === 'intermediate' ? '#fbbf24' : // amber
               n.type === 'impact' ? '#f97316' : // orange
               '#10b981', // emerald (financial)
        isAnomaly: n.isAnomaly,
        ...n
      })),
      links: detailData.edges.map(e => ({
        source: e.source,
        target: e.target,
        width: e.strength * 3,
        color: e.causality === 'direct' ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.15)',
        isAnomalous: false,
        ...e
      }))
    };
  }, [detailData]);

  if (chainsLoading) {
    return <div className="flex h-full items-center justify-center"><div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" /></div>;
  }

  return (
    <div className="h-full flex flex-col xl:flex-row gap-6 max-w-[1800px] mx-auto pb-4">
      {/* Left List */}
      <div className="w-full xl:w-80 flex-shrink-0 flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white glow-text">Causal Chains</h1>
          <p className="text-muted-foreground text-sm font-mono mt-1">Multi-hop cause-effect analysis</p>
        </div>
        
        <div className="flex-1 overflow-auto space-y-2 pr-2">
          {chainsData?.chains.map((chain) => (
            <div 
              key={chain.id}
              onClick={() => setSelectedChainId(chain.id)}
              className={cn(
                "p-4 rounded-xl border cursor-pointer transition-all duration-300",
                selectedChainId === chain.id 
                  ? "bg-primary/10 border-primary/50 shadow-[inset_0_0_20px_rgba(0,240,255,0.05)]" 
                  : "bg-card border-card-border hover:bg-white/5 hover:border-white/20"
              )}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={cn(
                  "text-[10px] font-mono px-2 py-0.5 rounded uppercase font-semibold",
                  chain.severity === 'critical' ? "bg-destructive/20 text-destructive border border-destructive/30" :
                  chain.severity === 'high' ? "bg-orange-500/20 text-orange-400 border border-orange-500/30" :
                  "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                )}>
                  {chain.severity}
                </span>
                <span className="text-xs text-muted-foreground">{chain.timeToImpact}</span>
              </div>
              <h3 className="text-sm font-medium text-white line-clamp-2 leading-tight">{chain.title}</h3>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-primary font-mono font-medium">{formatCurrency(chain.financialImpact)}</span>
                <span className="text-muted-foreground text-xs flex items-center gap-1">
                  <Network className="w-3 h-3" /> {chain.hopCount} hops
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Graph Area */}
      <div className="flex-1 glass-panel rounded-2xl flex flex-col relative overflow-hidden min-h-[500px]">
        {/* Legend */}
        <div className="absolute top-4 left-4 z-10 flex gap-3 bg-black/40 backdrop-blur-md p-2 px-3 rounded-lg border border-white/10">
          {[
            { label: 'Root Trigger', color: 'bg-rose-500' },
            { label: 'Intermediate', color: 'bg-amber-400' },
            { label: 'Impact Event', color: 'bg-orange-500' },
            { label: 'Financial Result', color: 'bg-emerald-500' },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${l.color} shadow-[0_0_8px_currentColor]`} />
              <span className="text-xs text-white/80 font-mono">{l.label}</span>
            </div>
          ))}
        </div>

        {detailLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Activity className="w-8 h-8 text-primary animate-pulse" />
              <span className="text-primary/70 font-mono text-sm">CALCULATING CAUSAL PROBABILITIES...</span>
            </div>
          </div>
        ) : (
          <NetworkGraph data={graphData} cooldownTicks={200} />
        )}
      </div>

      {/* Right Detail Pane */}
      <AnimatePresence mode="wait">
        {detailData && (
          <motion.div 
            key={detailData.chain.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
            className="w-full xl:w-96 flex-shrink-0 glass-panel rounded-2xl flex flex-col overflow-hidden"
          >
            <div className="p-5 border-b border-white/5 bg-black/20">
              <h2 className="text-lg font-display font-semibold text-white leading-tight">{detailData.chain.title}</h2>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Confidence</div>
                  <div className="text-2xl font-mono text-white glow-text">{Math.round(detailData.chain.confidence * 100)}%</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Exposure</div>
                  <div className="text-2xl font-mono text-destructive">{formatCurrency(detailData.chain.financialImpact)}</div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-5 space-y-6">
              <div>
                <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Diagnostic Summary</h4>
                <p className="text-sm text-white/80 leading-relaxed">
                  Detected a correlated failure chain starting at <span className="text-rose-400 font-semibold">{detailData.chain.rootCause}</span>. 
                  If uninterrupted, this sequence has a {Math.round(detailData.chain.confidence * 100)}% probability of triggering a {formatCurrency(detailData.chain.financialImpact)} impact event within {detailData.chain.timeToImpact}.
                </p>
              </div>

              <div>
                <h4 className="text-xs font-mono text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4" /> Intervention Options
                </h4>
                <div className="space-y-3">
                  {detailData.interventionOptions.map((opt) => (
                    <div key={opt.id} className="p-3 bg-primary/5 border border-primary/20 rounded-xl hover:bg-primary/10 transition-colors cursor-pointer group">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm font-medium text-white group-hover:text-primary transition-colors">{opt.action}</span>
                        {opt.riskLevel === 'high' ? <ShieldAlert className="w-4 h-4 text-destructive" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                      </div>
                      <div className="flex items-center justify-between text-xs mt-2">
                        <span className="text-emerald-400 font-mono font-medium">Save {formatCurrency(opt.estimatedSavings)}</span>
                        <span className="text-muted-foreground">{opt.timeToEffect}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-5 border-t border-white/5 bg-black/20">
              <button className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl shadow-[0_0_20px_rgba(0,240,255,0.3)] transition-all active:scale-[0.98]">
                Deploy Top Intervention
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
