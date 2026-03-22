import { useGetGraphNodes, useGetGraphAnomalies } from "@workspace/api-client-react";
import { KnowledgeNetwork } from "@/components/knowledge-network";
import { Filter, Database, AlertCircle, Maximize } from "lucide-react";
import { useMemo } from "react";

export default function KnowledgeGraph() {
  const { data: graphData, isLoading: graphLoading } = useGetGraphNodes();
  const { data: anomaliesData } = useGetGraphAnomalies();

  const formattedData = useMemo(() => {
    if (!graphData) return { nodes: [], links: [] };
    
    // Assign colors based on entity type
    const typeColors: Record<string, string> = {
      vendor: '#3b82f6', // blue
      contract: '#8b5cf6', // purple
      invoice: '#10b981', // emerald
      sla: '#f59e0b', // amber
      cloud: '#06b6d4', // cyan
      costcenter: '#64748b', // slate
      department: '#ec4899', // pink
    };

    const maxValue = Math.max(...graphData.nodes.map(n => n.value || 1));
    return {
      nodes: graphData.nodes.map(n => ({
        ...n,
        name: n.label,
        val: Math.max(1, Math.min(20, ((n.value || 1) / maxValue) * 20)),
        color: typeColors[n.type] || '#fff'
      })),
      links: graphData.links.map(l => ({
        ...l,
        color: l.isAnomalous ? 'rgba(244, 63, 94, 0.8)' : 'rgba(255,255,255,0.1)',
        width: l.isAnomalous ? 2 : Math.max(0.5, l.weight)
      }))
    };
  }, [graphData]);

  return (
    <div className="h-full flex flex-col pb-4 max-w-[1800px] mx-auto">
      <div className="flex items-end justify-between mb-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white glow-text">Knowledge Graph Radar</h1>
          <p className="text-muted-foreground text-sm font-mono mt-1">Live enterprise entity relationship mapping</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-card border border-card-border rounded-lg text-sm flex items-center gap-2 hover:bg-white/5 transition-colors">
            <Filter className="w-4 h-4" /> Filter Domains
          </button>
          <button className="px-4 py-2 bg-primary/10 border border-primary/30 text-primary rounded-lg text-sm flex items-center gap-2 hover:bg-primary/20 transition-colors shadow-[0_0_15px_rgba(0,240,255,0.15)]">
            <Maximize className="w-4 h-4" /> Fullscreen
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-6 min-h-0">
        {/* Main Graph */}
        <div className="flex-[3] rounded-2xl relative overflow-hidden border border-white/10 min-h-[400px]" style={{ background: '#070c1a' }}>
          
          {graphLoading ? (
            <div className="w-full h-full flex items-center justify-center" style={{ background: '#070c1a' }}>
              <Database className="w-12 h-12 text-primary animate-pulse" />
            </div>
          ) : (
            <KnowledgeNetwork data={formattedData} />
          )}

          {/* Overlay Stats */}
          {graphData && (
            <div className="absolute bottom-6 left-6 flex gap-4">
              <div className="bg-black/50 backdrop-blur-md border border-white/10 px-4 py-3 rounded-xl flex flex-col">
                <span className="text-[10px] text-muted-foreground font-mono uppercase">Total Nodes</span>
                <span className="text-xl font-mono text-white">{graphData.stats.totalNodes.toLocaleString()}</span>
              </div>
              <div className="bg-destructive/10 backdrop-blur-md border border-destructive/30 px-4 py-3 rounded-xl flex flex-col">
                <span className="text-[10px] text-destructive font-mono uppercase">Anomalies Detected</span>
                <span className="text-xl font-mono text-destructive glow-text">{graphData.stats.anomalousNodes}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Anomalies */}
        <div className="flex-1 flex flex-col gap-4 min-h-0">
          <div className="glass-panel p-4 rounded-2xl border-destructive/30">
            <h3 className="text-destructive font-display font-semibold flex items-center gap-2 mb-1">
              <AlertCircle className="w-5 h-5" /> Threat Clusters
            </h3>
            <p className="text-xs text-muted-foreground font-mono">Prioritized by multi-domain impact</p>
          </div>

          <div className="flex-1 overflow-auto space-y-3 pr-2">
            {anomaliesData?.anomalies.map((anomaly) => (
              <div key={anomaly.id} className="glass-panel p-4 rounded-xl hover:border-white/20 transition-all cursor-pointer group">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-sm font-semibold text-white group-hover:text-primary transition-colors">{anomaly.title}</h4>
                  <span className="text-xs font-mono px-1.5 py-0.5 bg-destructive/20 text-destructive border border-destructive/30 rounded">
                    {anomaly.severity}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{anomaly.description}</p>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white/60 font-mono">{anomaly.nodeIds.length} nodes involved</span>
                  <span className="text-primary font-mono">Impact: ${anomaly.estimatedImpact / 1000}k</span>
                </div>
              </div>
            ))}
            
            {!anomaliesData && !graphLoading && (
              <div className="text-center p-8 text-muted-foreground text-sm border border-dashed border-white/10 rounded-xl">
                No active clusters detected
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
