'use client';

import { cn } from '@/lib/utils';
import type { RiskScore } from '@/types';

type BadgeVariant = 'low' | 'medium' | 'high' | 'info' | 'default';

const variantClasses: Record<BadgeVariant, string> = {
  low: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  high: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800',
  info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  default: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600',
};

interface BadgeProps {
  variant?: BadgeVariant;
  riskScore?: RiskScore;
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md';
}

export function Badge({ variant, riskScore, children, className, size = 'sm' }: BadgeProps) {
  const resolvedVariant: BadgeVariant = riskScore ?? variant ?? 'default';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium rounded-full border',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        variantClasses[resolvedVariant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function RiskBadge({ score, size = 'sm' }: { score: RiskScore; size?: 'sm' | 'md' }) {
  const labels: Record<RiskScore, string> = {
    low: 'Riesgo bajo',
    medium: 'Riesgo medio',
    high: 'Riesgo alto',
  };

  const dots: Record<RiskScore, string> = {
    low: 'bg-green-500',
    medium: 'bg-amber-500',
    high: 'bg-red-500',
  };

  return (
    <Badge riskScore={score} size={size}>
      <span className={cn('w-1.5 h-1.5 rounded-full', dots[score])} aria-hidden="true" />
      {labels[score]}
    </Badge>
  );
}
