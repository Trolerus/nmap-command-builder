'use client';

import { cn } from '@/lib/utils';
import { AlertTriangle, Info, XCircle, CheckCircle } from 'lucide-react';

type AlertType = 'info' | 'warning' | 'error' | 'success';

const alertStyles: Record<AlertType, { container: string; icon: React.ElementType; iconClass: string }> = {
  info: {
    container: 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300',
    icon: Info,
    iconClass: 'text-blue-500 dark:text-blue-400',
  },
  warning: {
    container: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300',
    icon: AlertTriangle,
    iconClass: 'text-amber-500 dark:text-amber-400',
  },
  error: {
    container: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300',
    icon: XCircle,
    iconClass: 'text-red-500 dark:text-red-400',
  },
  success: {
    container: 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800 text-green-800 dark:text-green-300',
    icon: CheckCircle,
    iconClass: 'text-green-500 dark:text-green-400',
  },
};

interface AlertProps {
  type?: AlertType;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Alert({ type = 'info', title, children, className }: AlertProps) {
  const { container, icon: Icon, iconClass } = alertStyles[type];

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={cn('flex gap-3 p-4 rounded-lg border text-sm', container, className)}
    >
      <Icon className={cn('w-5 h-5 flex-shrink-0 mt-0.5', iconClass)} aria-hidden="true" />
      <div>
        {title && <p className="font-semibold mb-1">{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
