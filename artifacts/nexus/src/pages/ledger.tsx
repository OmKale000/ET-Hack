import { useGetLedgerEntries, useAppendLedgerEntry, getGetLedgerEntriesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ShieldCheck, Plus, Link as LinkIcon, AlertTriangle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export default function Ledger() {
  const { data, isLoading } = useGetLedgerEntries();
  const appendMutation = useAppendLedgerEntry();
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  const handleLiveAppend = () => {
    setIsAdding(true);
    // Simulating a live incoming finding from the system
    const payload = {
      interventionType: "Contract Renegotiation",
      domain: "Cloud Infrastructure",
      description: "Auto-negotiated AWS Enterprise Discount Program extension tier based on forecasted commit usage",
      causalChain: "cc-aws-edp-009",
      agentName: "FinOps Reconciler",
      predictedSavings: 42500,
      riskLevel: "medium" as const
    };

    appendMutation.mutate({ data: payload }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetLedgerEntriesQueryKey() });
        setIsAdding(false);
      },
      onError: () => setIsAdding(false)
    });
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const styles = {
      predicted: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      confirmed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      disputed: "bg-destructive/10 text-destructive border-destructive/20",
    }[status] || "bg-slate-500/10 text-slate-400 border-slate-500/20";

    const Icon = {
      predicted: Cpu,
      confirmed: ShieldCheck,
      pending: Clock,
      disputed: AlertTriangle,
    }[status] || Clock;

    return (
      <span className={cn("px-2 py-1 rounded text-xs font-mono border flex items-center w-fit gap-1", styles)}>
        <Icon className="w-3 h-3" />
        {status.toUpperCase()}
      </span>
    );
  };

  // Helper icons that aren't imported at top to avoid clutter
  const Cpu = (props: any) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>;


  return (
    <div className="max-w-[1600px] mx-auto pb-10">
      <div className="glass-panel p-8 rounded-3xl mb-8 border-t-2 border-t-emerald-500 shadow-[0_10px_40px_-10px_rgba(16,185,129,0.1)] relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-emerald-400" />
              Proof-of-Savings Ledger
            </h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
              Cryptographically signed, append-only record of every autonomous intervention. 
              The ultimate source of truth for AI ROI.
            </p>
          </div>
          
          <div className="flex flex-col gap-1 items-end bg-black/40 p-4 rounded-xl border border-white/5">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Audited Confirmed Realized</span>
            {isLoading ? (
              <div className="h-10 w-48 bg-white/5 animate-pulse rounded" />
            ) : (
              <span className="text-4xl font-display font-bold text-emerald-400 glow-text shadow-emerald-500">
                {formatCurrency(data?.totalRealized || 0)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-black/20">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-medium text-white">Immutable Intervention Log</h2>
            <span className="px-2 py-1 bg-white/5 text-muted-foreground text-xs font-mono rounded">SHA-256</span>
          </div>
          <button 
            onClick={handleLiveAppend}
            disabled={isAdding}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 border border-white/10"
          >
            {isAdding ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Plus className="w-4 h-4" />}
            Inject Live Action
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground font-mono bg-black/40 border-b border-white/5 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-medium">Timestamp</th>
                <th className="px-6 py-4 font-medium">Intervention / Domain</th>
                <th className="px-6 py-4 font-medium">Predicted</th>
                <th className="px-6 py-4 font-medium">Actual</th>
                <th className="px-6 py-4 font-medium text-center">Status</th>
                <th className="px-6 py-4 font-medium">Audit Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse bg-white/[0.02]">
                    <td className="px-6 py-5"><div className="h-4 bg-white/10 rounded w-24" /></td>
                    <td className="px-6 py-5"><div className="h-4 bg-white/10 rounded w-48 mb-2" /><div className="h-3 bg-white/5 rounded w-32" /></td>
                    <td className="px-6 py-5"><div className="h-4 bg-white/10 rounded w-20" /></td>
                    <td className="px-6 py-5"><div className="h-4 bg-white/10 rounded w-20" /></td>
                    <td className="px-6 py-5"><div className="h-6 bg-white/10 rounded w-24 mx-auto" /></td>
                    <td className="px-6 py-5"><div className="h-4 bg-white/10 rounded w-32" /></td>
                  </tr>
                ))
              ) : (
                data?.entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-muted-foreground font-mono">
                      {format(new Date(entry.timestamp), "MMM dd, HH:mm")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-white mb-1 group-hover:text-primary transition-colors">{entry.interventionType}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-2">
                        {entry.domain} • <span className="opacity-70 font-mono">{entry.agentName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-white/80">
                      {formatCurrency(entry.predictedSavings)}
                    </td>
                    <td className="px-6 py-4 font-mono font-medium">
                      {entry.actualSavings > 0 ? (
                        <span className="text-emerald-400">{formatCurrency(entry.actualSavings)}</span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 flex justify-center">
                      <StatusBadge status={entry.status} />
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-muted-foreground/60">
                      <div className="flex items-center gap-2 group/hash cursor-help" title={entry.hash}>
                        <LinkIcon className="w-3 h-3" />
                        <span className="truncate w-24 group-hover/hash:text-primary transition-colors">{entry.hash.substring(0,16)}...</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          
          {data?.entries.length === 0 && !isLoading && (
            <div className="p-12 text-center text-muted-foreground">
              No entries found in the ledger.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
