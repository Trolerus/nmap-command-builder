'use client';

import { Turtle, Snail, Gauge, Zap, HelpCircle } from 'lucide-react';
import { OptionCard } from '@/components/ui/OptionCard';
import { Alert } from '@/components/ui/Alert';
import type { Speed } from '@/types';
import type { StepProps } from './WizardContainer';

const OPTIONS: { value: Speed; label: string; flag: string; description: string; icon: React.ReactNode }[] = [
  {
    value: 'very-conservative',
    flag: '-T1',
    label: 'Muy conservador',
    description:
      'Mínima velocidad (Sneaky). Ideal para entornos críticos o cuando quieres minimizar cualquier impacto. El análisis puede tardar mucho más.',
    icon: <Snail className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'conservative',
    flag: '-T2',
    label: 'Conservador',
    description:
      'Velocidad reducida (Polite). Recomendada para producción cuando el análisis está autorizado. Buen equilibrio entre impacto y duración.',
    icon: <Turtle className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'normal',
    flag: '-T3',
    label: 'Normal',
    description:
      'Velocidad estándar de Nmap (Normal). Adecuada para entornos controlados y preproducción.',
    icon: <Gauge className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'fast',
    flag: '-T4',
    label: 'Rápido',
    description:
      'Velocidad alta (Aggressive). Solo recomendada en laboratorio, redes rápidas y con autorización expresa. Puede saturar sistemas lentos.',
    icon: <Zap className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'unknown',
    flag: '-T2',
    label: 'No estoy seguro',
    description:
      'Se usará la configuración conservadora (-T2) por defecto para minimizar el impacto.',
    icon: <HelpCircle className="w-4 h-4" aria-hidden="true" />,
  },
];

export function Step06Speed({ answers, onChange }: StepProps) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        La temporización controla la velocidad y agresividad del análisis. Una velocidad mayor
        reduce el tiempo pero incrementa el impacto sobre el sistema y la red.
      </p>

      <div role="listbox" aria-label="Selecciona la velocidad del análisis" className="space-y-2">
        {OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            id={`speed-${opt.value}`}
            label={
              <span className="flex items-center gap-2">
                {opt.label}
                <code className="font-mono text-xs bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">
                  {opt.flag}
                </code>
              </span>
            }
            description={opt.description}
            icon={opt.icon}
            selected={answers.speed === opt.value}
            onClick={() => onChange({ speed: opt.value })}
          />
        ))}
      </div>

      {answers.speed === 'fast' && (
        <Alert type="warning">
          La velocidad <strong>Rápido (-T4)</strong> puede causar problemas en sistemas con recursos
          limitados, conexiones lentas o entornos de producción. Úsala solo si el entorno lo
          permite y tienes autorización para ello.
        </Alert>
      )}

      {answers.speed === 'unknown' && (
        <Alert type="info">
          Se ha seleccionado <strong>conservador (-T2)</strong> automáticamente. Puedes revisarlo
          con el responsable del sistema antes de ejecutar el análisis.
        </Alert>
      )}
    </div>
  );
}
