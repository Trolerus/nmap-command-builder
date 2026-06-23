'use client';

interface ProgressBarProps {
  current: number;
  total: number;
  label?: string;
}

export function ProgressBar({ current, total, label }: ProgressBarProps) {
  const pct = Math.round((current / total) * 100);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {label ?? `Paso ${current} de ${total}`}
        </p>
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">{pct}%</p>
      </div>
      <div
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={`Progreso: paso ${current} de ${total}`}
        className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden"
      >
        <div
          className="h-full bg-blue-600 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
