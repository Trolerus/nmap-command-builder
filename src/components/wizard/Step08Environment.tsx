'use client';

import { Server, Network, FlaskConical, Home, GraduationCap } from 'lucide-react';
import { OptionCard } from '@/components/ui/OptionCard';
import { Alert } from '@/components/ui/Alert';
import type { Environment } from '@/types';
import type { StepProps } from './WizardContainer';

const OPTIONS: {
  value: Environment;
  label: string;
  description: string;
  icon: React.ReactNode;
  restriction?: string;
}[] = [
  {
    value: 'production',
    label: 'Producción',
    description: 'Sistemas en uso activo que prestan servicio a usuarios o clientes.',
    icon: <Server className="w-4 h-4" aria-hidden="true" />,
    restriction:
      'En producción se limitará automáticamente la velocidad (máx. conservador) y no se permitirán análisis de todos los puertos.',
  },
  {
    value: 'preproduction',
    label: 'Preproducción / Staging',
    description: 'Entorno de pruebas similar a producción pero sin usuarios reales activos.',
    icon: <Network className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'lab',
    label: 'Laboratorio',
    description: 'Entorno de laboratorio o máquinas de prueba dedicadas al análisis.',
    icon: <FlaskConical className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'home',
    label: 'Red doméstica propia',
    description: 'Red personal de la que soy propietario y administro directamente.',
    icon: <Home className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'educational',
    label: 'Entorno educativo autorizado',
    description: 'Laboratorio o entorno de práctica con autorización institucional.',
    icon: <GraduationCap className="w-4 h-4" aria-hidden="true" />,
  },
];

export function Step08Environment({ answers, onChange }: StepProps) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        El tipo de entorno influye en las opciones disponibles y en las recomendaciones de
        seguridad. Selecciona el que mejor describe el sistema que vas a analizar.
      </p>

      <div role="listbox" aria-label="Tipo de entorno" className="space-y-2">
        {OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            id={`env-${opt.value}`}
            label={opt.label}
            description={opt.description}
            icon={opt.icon}
            selected={answers.environment === opt.value}
            onClick={() => onChange({ environment: opt.value })}
            warning={opt.restriction}
          />
        ))}
      </div>

      {answers.environment === 'production' && (
        <Alert type="warning" title="Entorno de producción seleccionado">
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>La velocidad se limitará automáticamente a conservador (-T2 máximo).</li>
            <li>No se generarán análisis de todos los puertos TCP.</li>
            <li>Programa el análisis en una ventana de mantenimiento fuera de horas pico.</li>
            <li>Avisa al equipo de operaciones antes de ejecutar.</li>
          </ul>
        </Alert>
      )}
    </div>
  );
}
