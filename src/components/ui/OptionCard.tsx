'use client';

import { cn } from '@/lib/utils';
import { CheckCircle2 } from 'lucide-react';

interface OptionCardProps {
  id: string;
  label: React.ReactNode;
  description?: string;
  icon?: React.ReactNode;
  selected: boolean;
  onClick: () => void;
  warning?: string;
  disabled?: boolean;
}

export function OptionCard({
  id,
  label,
  description,
  icon,
  selected,
  onClick,
  warning,
  disabled = false,
}: OptionCardProps) {
  return (
    <button
      id={id}
      type="button"
      role="option"
      aria-selected={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'w-full text-left rounded-xl border-2 p-4 transition-all duration-150 group',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:ring-offset-slate-950',
        selected
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 shadow-sm'
          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-slate-50 dark:hover:bg-slate-750',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <div className="flex items-start gap-3">
        {icon && (
          <span
            className={cn(
              'mt-0.5 flex-shrink-0 text-slate-400 dark:text-slate-500 transition-colors',
              selected && 'text-blue-600 dark:text-blue-400'
            )}
          >
            {icon}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <p
            className={cn(
              'font-medium text-sm text-slate-700 dark:text-slate-200 transition-colors',
              selected && 'text-blue-700 dark:text-blue-300'
            )}
          >
            {label}
          </p>
          {description && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {description}
            </p>
          )}
          {warning && selected && (
            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400 leading-relaxed">
              {warning}
            </p>
          )}
        </div>
        {selected && (
          <CheckCircle2
            className="flex-shrink-0 w-5 h-5 text-blue-600 dark:text-blue-400"
            aria-hidden="true"
          />
        )}
      </div>
    </button>
  );
}
