import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Network, 
  Share2, 
  Cpu, 
  BookOpen, 
  Bell,
  Search,
  UserCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { name: "Command Center", path: "/", icon: LayoutDashboard },
    { name: "Causal Chains", path: "/causal-chains", icon: Network },
    { name: "Knowledge Graph", path: "/knowledge-graph", icon: Share2 },
    { name: "Agent Parliament", path: "/agent-parliament", icon: Cpu },
    { name: "Savings Ledger", path: "/ledger", icon: BookOpen },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* Background ambient glow */}
      <div className="fixed top-0 left-1/4 w-1/2 h-1/2 bg-primary/5 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-1/4 w-1/3 h-1/3 bg-secondary/10 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 glass-panel border-r border-y-0 border-l-0 flex flex-col z-20">
        <div className="h-16 flex items-center px-6 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_10px_rgba(0,240,255,0.2)]">
              <Network className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-xl tracking-wider text-white glow-text">NEXUS</span>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          <div className="text-xs font-mono text-muted-foreground/60 mb-4 px-2 tracking-wider uppercase">Navigation</div>
          {navItems.map((item) => {
            const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
            return (
              <Link 
                key={item.path} 
                href={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 group relative overflow-hidden",
                  isActive 
                    ? "bg-primary/10 text-primary border border-primary/20 shadow-[inset_0_0_15px_rgba(0,240,255,0.05)]" 
                    : "text-muted-foreground hover:text-white hover:bg-white/5 border border-transparent"
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary shadow-[0_0_8px_rgba(0,240,255,0.8)]" />
                )}
                <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-primary drop-shadow-[0_0_5px_rgba(0,240,255,0.5)]" : "text-muted-foreground group-hover:text-white")} />
                <span className="font-medium text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/50">
          <div className="glass-panel p-3 rounded-xl flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
            <div className="flex flex-col">
              <span className="text-xs font-medium text-white">System Online</span>
              <span className="text-[10px] text-muted-foreground font-mono">v1.0.4-RL</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        {/* Top Header */}
        <header className="h-16 flex-shrink-0 glass-panel border-b border-x-0 border-t-0 flex items-center justify-between px-6 z-20">
          <div className="flex items-center bg-black/20 border border-white/5 rounded-full px-4 py-1.5 w-96 backdrop-blur-md focus-within:border-primary/50 focus-within:bg-black/40 transition-all">
            <Search className="w-4 h-4 text-muted-foreground mr-2" />
            <input 
              type="text" 
              placeholder="Search entities, agents, anomalies..." 
              className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-muted-foreground/60"
            />
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-muted-foreground hover:text-white transition-colors rounded-full hover:bg-white/5">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
            </button>
            <div className="h-6 w-px bg-border/50 mx-2" />
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="text-right hidden md:block">
                <div className="text-sm font-medium text-white group-hover:text-primary transition-colors">Admin CFO</div>
                <div className="text-[10px] text-primary font-mono opacity-80">Clearance: Lvl 5</div>
              </div>
              <UserCircle className="w-8 h-8 text-slate-400 group-hover:text-white transition-colors" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto relative">
          <div className="absolute inset-0 p-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
