import { useGetDashboardMetrics } from "@workspace/api-client-react";
import { StatCard } from "@/components/stat-card";
import { Activity, AlertTriangle, Cpu, DollarSign, Target, Network } from "lucide-react";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, YAxis, CartesianGrid } from "recharts";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: metrics, isLoading, error } = useGetDashboardMetrics();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-primary font-mono text-sm tracking-widest animate-pulse">ESTABLISHING UPLINK...</p>
        </div>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="glass-panel p-8 rounded-2xl border-destructive/50 text-center max-w-md">
          <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Connection Lost</h2>
          <p className="text-muted-foreground text-sm">Failed to retrieve telemetry from central databanks.</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-white glow-text">Command Center</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm tracking-wide">SYSTEM STATUS: OPTIMAL | ROI ENGINE: ACTIVE</p>
        </div>
        <div className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-lg text-primary font-mono text-sm flex items-center gap-2">
          <Activity className="w-4 h-4" />
          Live Telemetry
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard 
          title="Total Savings Identified" 
          value={formatCurrency(metrics.totalSavingsIdentified)} 
          icon={<DollarSign className="w-5 h-5" />}
          trend={{ value: 14.2, isPositive: true }}
          delay={0.1}
          className="glow-border"
        />
        <StatCard 
          title="Confirmed Realized" 
          value={formatCurrency(metrics.totalSavingsRealized)} 
          icon={<Target className="w-5 h-5 text-emerald-400" />}
          subtitle={`${Math.round((metrics.totalSavingsRealized / metrics.totalSavingsIdentified) * 100)}% realization rate`}
          delay={0.2}
        />
        <StatCard 
          title="Active Anomalies" 
          value={metrics.activeAnomalies} 
          icon={<AlertTriangle className="w-5 h-5 text-amber-400" />}
          trend={{ value: 5.1, isPositive: false }}
          delay={0.3}
        />
        <StatCard 
          title="System Accuracy" 
          value={`${metrics.systemAccuracy}%`} 
          icon={<Cpu className="w-5 h-5 text-secondary" />}
          subtitle="Compounding via RL"
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Main Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="lg:col-span-2 glass-panel rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-semibold text-lg text-white">Cumulative Savings Trajectory</h3>
            <div className="flex gap-2">
              {['1W', '1M', '1Q', '1Y'].map((t, i) => (
                <button key={t} className={`px-3 py-1 text-xs rounded font-mono ${i===2 ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-white/5 text-muted-foreground hover:bg-white/10'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.savingsTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ color: '#fff', fontFamily: 'JetBrains Mono' }}
                  formatter={(value: number) => [formatCurrency(value), 'Savings']}
                  labelStyle={{ color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}
                />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Activity Feed */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="glass-panel rounded-2xl p-6 flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-semibold text-lg text-white">Live Intelligence</h3>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          
          <div className="flex-1 overflow-auto space-y-4 pr-2">
            {[
              { type: 'Anomaly', title: 'Vendor Invoice Spike', time: '2m ago', color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20', icon: AlertTriangle },
              { type: 'Agent Action', title: 'SLA Renegotiation Proposed', time: '14m ago', color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20', icon: Cpu },
              { type: 'Causal Chain', title: 'Cloud Sprawl -> Region US-East', time: '1h ago', color: 'text-secondary', bg: 'bg-secondary/10', border: 'border-secondary/20', icon: Network },
              { type: 'Realized', title: '$14,200 Vendor Credit Confirmed', time: '3h ago', color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', icon: DollarSign },
              { type: 'System', title: 'RL Policy Update Applied', time: '5h ago', color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20', icon: Activity },
            ].map((alert, i) => (
              <div key={i} className={`p-3 rounded-xl border ${alert.border} bg-white/5 hover:bg-white/10 transition-colors flex gap-3 cursor-pointer`}>
                <div className={`mt-0.5 p-1.5 rounded-md ${alert.bg} ${alert.color} h-fit`}>
                  <alert.icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-muted-foreground">{alert.type}</span>
                    <span className="text-[10px] text-muted-foreground/50">{alert.time}</span>
                  </div>
                  <p className="text-sm font-medium text-white mt-0.5">{alert.title}</p>
                </div>
              </div>
            ))}
          </div>
          
          <button className="w-full mt-4 py-2 border border-white/10 rounded-lg text-sm text-muted-foreground hover:text-white hover:bg-white/5 transition-colors">
            View All Signals
          </button>
        </motion.div>
      </div>
    </div>
  );
}
