import React from 'react';
import { cn } from '@/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'terracotta' | 'honey' | 'sage' | 'neutral' | 'outline' | 'danger';
  size?: 'sm' | 'md';
}

export function Badge({
  className,
  variant = 'default',
  size = 'md',
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: 'bg-cream text-espresso border border-[#E2D8CC]',
    terracotta: 'bg-terracotta-light text-terracotta border border-terracotta/20 font-medium',
    honey: 'bg-honey-light text-[#9A7115] border border-honey/30 font-medium',
    sage: 'bg-sage-light text-sage border border-sage/20 font-medium',
    neutral: 'bg-gray-100 text-gray-700 border border-gray-200',
    danger: 'bg-red-50 text-red-700 border border-red-200 font-medium',
    outline: 'border border-[#DDD5CA] text-espresso/80 bg-transparent',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 rounded-md font-medium',
    md: 'text-xs px-2.5 py-1 rounded-lg font-medium',
  };

  return (
    <span
      className={cn('inline-flex items-center gap-1.5 tracking-wide', variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </span>
  );
}
