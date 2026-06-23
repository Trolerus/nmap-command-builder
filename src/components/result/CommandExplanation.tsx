'use client';

import { AlertTriangle, Info } from 'lucide-react';
import type { CommandArgDetail } from '@/types';

interface CommandExplanationProps {
  args: CommandArgDetail[];
}

export function CommandExplanation({ args }: CommandExplanationProps) {
  return (
    <div>
      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
        Explicación del comando
      </h3>

      <div className="space-y-3">
        {args.map((arg, i) => (
          <div
            key={`${arg.flag}-${i}`}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden"
          >
            {/* Flag header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700">
              <code className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400">
                {arg.flag}
                {arg.value !== undefined && ` ${arg.value}`}
              </code>
            </div>

            {/* Details */}
            <div className="px-4 py-3 space-y-2">
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                    Función
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {arg.description}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                    Impacto estimado
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {arg.impact}
                  </p>
                </div>
              </div>

              {arg.requirements && (
                <div className="flex gap-2 text-xs text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/30 p-2.5 rounded-lg">
                  <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Requisitos:</strong> {arg.requirements}
                  </span>
                </div>
              )}

              {arg.warnings && arg.warnings.length > 0 && (
                <div className="flex gap-2 text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-lg">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <ul className="space-y-0.5">
                    {arg.warnings.map((w, wi) => (
                      <li key={wi}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
