import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  delay?: number;
}

export function StatCard({ title, value, subtitle, icon, trend, className, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={cn(
        "glass-panel rounded-2xl p-6 relative overflow-hidden group hover:border-primary/30 transition-all duration-500",
        className
      )}
    >
      {/* Decorative gradient corner */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all duration-500" />
      
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-muted-foreground text-sm font-medium">{title}</h3>
        {icon && (
          <div className="p-2 bg-white/5 rounded-lg border border-white/5 text-primary">
            {icon}
          </div>
        )}
      </div>
      
      <div className="flex flex-col gap-1">
        <div className="text-3xl font-display font-bold text-white data-value tracking-tight">
          {value}
        </div>
        
        <div className="flex items-center gap-2 mt-1">
          {trend && (
            <span className={cn(
              "text-xs font-medium px-1.5 py-0.5 rounded flex items-center",
              trend.isPositive ? "text-emerald-400 bg-emerald-400/10" : "text-destructive bg-destructive/10"
            )}>
              {trend.isPositive ? '+' : ''}{trend.value}%
            </span>
          )}
          {subtitle && (
            <span className="text-xs text-muted-foreground">{subtitle}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
