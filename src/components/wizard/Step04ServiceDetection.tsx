'use client';

import { XCircle, Zap, ZapOff } from 'lucide-react';
import { OptionCard } from '@/components/ui/OptionCard';
import { Alert } from '@/components/ui/Alert';
import type { ServiceDetection } from '@/types';
import type { StepProps } from './WizardContainer';

const OPTIONS: { value: ServiceDetection; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: 'none',
    label: 'No — solo identificar estado de puertos',
    description: 'Detecta si los puertos están abiertos, cerrados o filtrados. Sin intentar identificar qué servicio los usa.',
    icon: <XCircle className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'basic',
    label: 'Sí — detección básica',
    description: 'Identifica el servicio y la versión usando la configuración de detección estándar de Nmap (-sV).',
    icon: <ZapOff className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'detailed',
    label: 'Sí — detección detallada (más tráfico)',
    description: 'Intensidad máxima de detección (-sV --version-intensity 9). Mayor precisión a costa de más tráfico y tiempo.',
    icon: <Zap className="w-4 h-4" aria-hidden="true" />,
  },
];

export function Step04ServiceDetection({ answers, onChange }: StepProps) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        La detección de servicios envía sondas adicionales a los puertos abiertos para identificar
        qué software está escuchando y su versión.
      </p>

      <div role="listbox" aria-label="Nivel de detección de servicios" className="space-y-2">
        {OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            id={`svc-det-${opt.value}`}
            label={opt.label}
            description={opt.description}
            icon={opt.icon}
            selected={answers.serviceDetection === opt.value}
            onClick={() => onChange({ serviceDetection: opt.value })}
          />
        ))}
      </div>

      {answers.serviceDetection === 'detailed' && (
        <Alert type="warning">
          La detección detallada con intensidad máxima puede generar un número elevado de conexiones
          y tardar considerablemente más. Ten en cuenta el impacto antes de usarla en entornos con
          recursos limitados o alta disponibilidad.
        </Alert>
      )}

      {answers.serviceDetection !== 'none' && (
        <Alert type="info">
          La detección de versiones requiere que Nmap establezca conexiones a los puertos abiertos.
          Esto puede generar entradas adicionales en los logs del sistema analizado.
        </Alert>
      )}
    </div>
  );
}
