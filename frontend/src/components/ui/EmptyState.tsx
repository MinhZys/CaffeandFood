import React from 'react';
import { cn } from '@/utils/cn';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 md:p-12 text-center rounded-2xl border border-dashed border-[#DDD5CA] bg-white/50',
        className
      )}
    >
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-cream flex items-center justify-center text-espresso/40 mb-4 shadow-inner">
          {icon}
        </div>
      )}
      <h4 className="text-base font-bold text-espresso mb-1">{title}</h4>
      {description && <p className="text-xs md:text-sm text-espresso/60 max-w-sm mb-5">{description}</p>}
      {actionLabel && onAction && (
        <Button onClick={onAction} size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
