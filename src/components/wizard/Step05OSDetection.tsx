'use client';

import { XCircle, Monitor } from 'lucide-react';
import { OptionCard } from '@/components/ui/OptionCard';
import { Alert } from '@/components/ui/Alert';
import type { OSDetection } from '@/types';
import type { StepProps } from './WizardContainer';

const OPTIONS: { value: OSDetection; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: 'none',
    label: 'No — sin detección de sistema operativo',
    description: 'No se intentará identificar el sistema operativo del objetivo.',
    icon: <XCircle className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'yes',
    label: 'Sí — cuando sea necesario y esté expresamente autorizado',
    description:
      'Activa la detección de SO (-O). Analiza características de la pila TCP/IP para estimar el sistema operativo. Requiere privilegios de administrador.',
    icon: <Monitor className="w-4 h-4" aria-hidden="true" />,
  },
];

export function Step05OSDetection({ answers, onChange }: StepProps) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        La detección de sistema operativo analiza las características de la pila TCP/IP del
        objetivo para estimar qué SO está usando. No es siempre precisa y requiere privilegios
        elevados.
      </p>

      <div role="listbox" aria-label="Detectar sistema operativo" className="space-y-2">
        {OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            id={`os-det-${opt.value}`}
            label={opt.label}
            description={opt.description}
            icon={opt.icon}
            selected={answers.osDetection === opt.value}
            onClick={() => onChange({ osDetection: opt.value })}
          />
        ))}
      </div>

      {answers.osDetection === 'yes' && (
        <Alert type="warning" title="Requisitos de la detección de SO">
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>
              Requiere ejecutar Nmap con privilegios de administrador:{' '}
              <code className="font-mono text-xs bg-amber-100 dark:bg-amber-900/30 px-1 rounded">
                sudo
              </code>{' '}
              en Linux/macOS, <strong>Administrador</strong> en Windows.
            </li>
            <li>
              Necesita al menos un puerto abierto y uno cerrado para funcionar correctamente.
            </li>
            <li>La precisión puede no ser fiable en sistemas modernos o detrás de proxies.</li>
            <li>Genera tráfico adicional al realizar sondas TCP específicas.</li>
          </ul>
        </Alert>
      )}
    </div>
  );
}
