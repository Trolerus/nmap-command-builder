'use client';

import { Activity, Hash, Layers, BarChart2, Package, Eye, ShieldCheck } from 'lucide-react';
import { OptionCard } from '@/components/ui/OptionCard';
import { Alert } from '@/components/ui/Alert';
import type { Purpose, WizardAnswers } from '@/types';
import type { StepProps } from './WizardContainer';

const PURPOSE_OPTIONS: {
  value: Purpose;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    value: 'ping',
    label: 'Solo descubrir hosts activos',
    description: 'Genera un ping scan (-sn), sin puertos ni detección de servicios.',
    icon: <Activity className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'ports',
    label: 'Mapa rápido de puertos',
    description: 'Busca puertos TCP comunes sin sondas de versiones. Bajo impacto.',
    icon: <Hash className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'services',
    label: 'Servicios y versiones',
    description: 'Activa detección básica de versiones (-sV) sobre un alcance estándar.',
    icon: <Layers className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'specific-ports',
    label: 'Comprobar puertos concretos',
    description: 'Prepara el wizard para introducir un puerto o lista concreta.',
    icon: <BarChart2 className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'inventory',
    label: 'Inventario de activos',
    description: 'Combina puertos frecuentes, versiones básicas y detección de sistema operativo.',
    icon: <Package className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'exposure',
    label: 'Exposición externa',
    description: 'Prioriza los 1000 puertos comunes y versiones para ver qué queda visible.',
    icon: <Eye className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'defensive',
    label: 'Validar controles defensivos',
    description:
      'Usa más detalle para comprobar reglas de firewall, alertas IDS/IPS y endurecimiento.',
    icon: <ShieldCheck className="w-4 h-4" aria-hidden="true" />,
  },
];

function purposePreset(value: Purpose, answers: WizardAnswers): Partial<WizardAnswers> {
  switch (value) {
    case 'ping':
      return {
        purpose: ['ping'],
        portScope: 'common',
        portValue: '',
        serviceDetection: 'none',
        osDetection: 'none',
      };
    case 'ports':
      return {
        purpose: ['ports'],
        portScope: answers.environment === 'production' ? 'top100' : 'top1000',
        portValue: '',
        serviceDetection: 'none',
        osDetection: 'none',
      };
    case 'services':
      return {
        purpose: ['services'],
        portScope: 'top1000',
        portValue: '',
        serviceDetection: 'basic',
        osDetection: 'none',
      };
    case 'specific-ports':
      return {
        purpose: ['specific-ports'],
        portScope: answers.portScope === 'port-list' || answers.portScope === 'range' ? answers.portScope : 'specific',
        serviceDetection: answers.serviceDetection === 'none' ? 'basic' : answers.serviceDetection,
      };
    case 'inventory':
      return {
        purpose: ['inventory'],
        portScope: 'top100',
        portValue: '',
        serviceDetection: 'basic',
        osDetection: 'yes',
        speed: answers.environment === 'production' ? 'conservative' : 'normal',
      };
    case 'exposure':
      return {
        purpose: ['exposure'],
        portScope: 'top1000',
        portValue: '',
        serviceDetection: 'basic',
        osDetection: 'none',
      };
    case 'defensive':
      return {
        purpose: ['defensive'],
        portScope: answers.environment === 'production' ? 'top100' : 'top1000',
        portValue: '',
        serviceDetection: answers.environment === 'production' ? 'basic' : 'detailed',
        osDetection: answers.environment === 'production' ? 'none' : 'yes',
      };
  }
}

export function Step02Purpose({ answers, onChange, showErrors }: StepProps) {
  function selectPurpose(value: Purpose) {
    onChange(purposePreset(value, answers));
  }

  const hasError = showErrors && answers.purpose.length === 0;

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Elige el objetivo principal del análisis. Cada opción prepara ajustes útiles que puedes
        revisar en los siguientes pasos.
      </p>

      <div
        role="listbox"
        aria-label="Selecciona la finalidad del análisis"
        className="space-y-2"
      >
        {PURPOSE_OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            id={`purpose-${opt.value}`}
            label={opt.label}
            description={opt.description}
            icon={opt.icon}
            selected={answers.purpose.includes(opt.value)}
            onClick={() => selectPurpose(opt.value)}
          />
        ))}
      </div>

      {hasError && (
        <Alert type="error">Selecciona al menos una finalidad para continuar.</Alert>
      )}

      {answers.purpose.includes('ping') && answers.purpose.length === 1 && (
        <Alert type="info">
          Con solo la finalidad de <strong>descubrir hosts activos</strong>, el comando generado
          usará <code className="font-mono text-xs bg-blue-100 dark:bg-blue-900/30 px-1 rounded">-sn</code> (ping scan)
          y no analizará puertos. Si necesitas puertos, elige otro objetivo principal.
        </Alert>
      )}
    </div>
  );
}
