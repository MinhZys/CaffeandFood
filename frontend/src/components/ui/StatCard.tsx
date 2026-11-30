import React from 'react';
import { Card } from './Card';
import { cn } from '@/utils/cn';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion } from 'motion/react';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  change?: {
    value: string;
    isPositive?: boolean;
    label?: string;
  };
  subtitle?: string;
  badge?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  icon,
  change,
  subtitle,
  badge,
  className,
}: StatCardProps) {
  return (
    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }}>
      <Card className={cn('p-5 relative overflow-hidden', className)}>
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wider text-espresso/60">
              {title}
            </span>
            <div className="text-2xl md:text-3xl font-bold text-espresso tracking-tight mt-1.5 truncate">
              {value}
            </div>
            {change && (
              <div className="flex items-center gap-1.5 mt-2 text-xs">
                <span
                  className={cn(
                    'inline-flex items-center font-bold px-1.5 py-0.5 rounded-md text-[11px]',
                    change.isPositive !== false
                      ? 'bg-sage-light text-sage'
                      : 'bg-red-50 text-red-600'
                  )}
                >
                  {change.isPositive !== false ? (
                    <ArrowUpRight className="w-3 h-3 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 mr-0.5" />
                  )}
                  {change.value}
                </span>
                {change.label && <span className="text-espresso/50">{change.label}</span>}
              </div>
            )}
            {subtitle && !change && (
              <p className="text-xs text-espresso/60 mt-1.5 truncate">{subtitle}</p>
            )}
          </div>
          {icon && (
            <div className="w-11 h-11 rounded-xl bg-cream flex items-center justify-center text-espresso/70 shrink-0 shadow-inner">
              {icon}
            </div>
          )}
        </div>
        {badge && (
          <div className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-terracotta/10 text-terracotta">
            {badge}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
