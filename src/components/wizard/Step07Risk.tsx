'use client';

import { Shield, Activity, FlaskConical, HelpCircle } from 'lucide-react';
import { OptionCard } from '@/components/ui/OptionCard';
import { Alert } from '@/components/ui/Alert';
import { RISK_FACTORS_EXPLAINED } from '@/lib/risk';
import type { RiskTolerance } from '@/types';
import type { StepProps } from './WizardContainer';

const OPTIONS: {
  value: RiskTolerance;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    value: 'low',
    label: 'Bajo — entorno crítico o de producción en uso',
    description:
      'Máxima prioridad en disponibilidad. El análisis debe ser lo menos intrusivo posible.',
    icon: <Shield className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'medium',
    label: 'Medio — entorno controlado con supervisión',
    description:
      'Se puede tolerar un impacto moderado. El equipo de operaciones está disponible y al tanto.',
    icon: <Activity className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'high',
    label: 'Alto — laboratorio, máquina de pruebas o entorno aislado',
    description:
      'El entorno está aislado o es un sistema de pruebas dedicado. Se puede asumir mayor impacto.',
    icon: <FlaskConical className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'unknown',
    label: 'No lo sé',
    description:
      'Se usarán opciones de bajo impacto. Recomendamos consultar al responsable antes de ejecutar.',
    icon: <HelpCircle className="w-4 h-4" aria-hidden="true" />,
  },
];

export function Step07Risk({ answers, onChange }: StepProps) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Indica el nivel de riesgo que puede asumir el entorno analizado. Esto ayuda a ajustar
        las opciones del comando para minimizar interrupciones.
      </p>

      <div role="listbox" aria-label="Nivel de riesgo tolerable" className="space-y-2">
        {OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            id={`risk-${opt.value}`}
            label={opt.label}
            description={opt.description}
            icon={opt.icon}
            selected={answers.riskTolerance === opt.value}
            onClick={() => onChange({ riskTolerance: opt.value })}
          />
        ))}
      </div>

      {answers.riskTolerance === 'unknown' && (
        <Alert type="warning">
          Al no conocer el nivel de riesgo tolerable, el comando se generará con las opciones de
          menor impacto posible. <strong>Consulta con el responsable del sistema antes de
          ejecutarlo.</strong>
        </Alert>
      )}

      {/* Risk factors explanation */}
      <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
        <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wide">
          Posibles efectos de un análisis Nmap
        </h3>
        <ul className="space-y-1.5">
          {RISK_FACTORS_EXPLAINED.map((factor) => (
            <li key={factor} className="flex gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="text-amber-500 dark:text-amber-400 mt-0.5 flex-shrink-0">•</span>
              {factor}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
