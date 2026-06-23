'use client';

import { useState, useEffect } from 'react';
import { Globe, Server, Network, List, Wifi } from 'lucide-react';
import { OptionCard } from '@/components/ui/OptionCard';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import type { TargetType, WizardAnswers } from '@/types';
import { validateTarget } from '@/lib/validators';
import type { StepProps } from './WizardContainer';

const TARGET_OPTIONS: {
  type: TargetType;
  label: string;
  description: string;
  icon: React.ReactNode;
  placeholder: string;
  hint: string;
}[] = [
  {
    type: 'ip',
    label: 'Dirección IP',
    description: 'Una dirección IPv4 o IPv6 concreta.',
    icon: <Server className="w-4 h-4" aria-hidden="true" />,
    placeholder: '192.0.2.10',
    hint: 'Introduce una dirección IP válida. Ejemplo: 192.168.1.1',
  },
  {
    type: 'domain',
    label: 'Nombre de dominio',
    description: 'Un hostname o nombre de dominio (solo el host, sin http:// ni rutas).',
    icon: <Globe className="w-4 h-4" aria-hidden="true" />,
    placeholder: 'ejemplo.com',
    hint: 'Solo el hostname. No incluyas http://, rutas ni parámetros.',
  },
  {
    type: 'local',
    label: 'Equipo de red local',
    description: 'Una IP o hostname dentro de tu red doméstica o corporativa autorizada.',
    icon: <Wifi className="w-4 h-4" aria-hidden="true" />,
    placeholder: '192.168.1.10',
    hint: 'IP o hostname de tu red local. Ejemplo: 192.168.1.1 o servidor-local',
  },
  {
    type: 'cidr',
    label: 'Rango CIDR autorizado',
    description: 'Un rango de red en notación CIDR. Mínimo /16.',
    icon: <Network className="w-4 h-4" aria-hidden="true" />,
    placeholder: '192.168.1.0/24',
    hint: 'Notación CIDR. Prefijo mínimo /16 (máx. 65536 hosts). Ejemplo: 192.168.1.0/24',
  },
  {
    type: 'list',
    label: 'Lista de objetivos autorizados',
    description: 'Varios IPs o hostnames separados por coma o espacio (máximo 10).',
    icon: <List className="w-4 h-4" aria-hidden="true" />,
    placeholder: '192.0.2.10, 192.0.2.11',
    hint: 'Separa los objetivos con comas o espacios. Máximo 10 entradas.',
  },
];

export function Step01TargetType({ answers, onChange, showErrors }: StepProps) {
  const [localError, setLocalError] = useState<string>('');

  const selectedOption = TARGET_OPTIONS.find((o) => o.type === answers.targetType)!;
  const isMultiOrRange = answers.targetType === 'cidr' || answers.targetType === 'list';

  useEffect(() => {
    if (!showErrors) return;
    const r = validateTarget(answers.targetType, answers.targetValue);
    setLocalError(r.error ?? '');
  }, [showErrors, answers.targetType, answers.targetValue]);

  function handleTypeChange(type: TargetType) {
    onChange({ targetType: type, targetValue: '' });
    setLocalError('');
  }

  function handleValueChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    onChange({ targetValue: val });
    if (val && showErrors) {
      const r = validateTarget(answers.targetType, val);
      setLocalError(r.error ?? '');
    } else {
      setLocalError('');
    }
  }

  return (
    <div className="space-y-5">
      <div
        role="listbox"
        aria-label="Selecciona el tipo de objetivo"
        className="grid sm:grid-cols-2 gap-3"
      >
        {TARGET_OPTIONS.map((opt) => (
          <OptionCard
            key={opt.type}
            id={`target-type-${opt.type}`}
            label={opt.label}
            description={opt.description}
            icon={opt.icon}
            selected={answers.targetType === opt.type}
            onClick={() => handleTypeChange(opt.type)}
          />
        ))}
      </div>

      {isMultiOrRange && (
        <Alert type="warning">
          <strong>Atención:</strong> los análisis sobre rangos o múltiples objetivos pueden afectar
          a numerosos dispositivos. Confirma que <strong>todos</strong> los sistemas incluidos están
          dentro del alcance autorizado.
        </Alert>
      )}

      {/* Target value input */}
      <div>
        <Input
          label={`Introduce el objetivo (${selectedOption.label.toLowerCase()})`}
          id="target-value"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={selectedOption.placeholder}
          hint={selectedOption.hint}
          value={answers.targetValue}
          onChange={handleValueChange}
          error={localError || undefined}
        />
      </div>

      {/* Security note about documentation examples */}
      <p className="text-xs text-slate-400 dark:text-slate-500">
        Los ejemplos usan rangos reservados para documentación (RFC 5737). Introduce el objetivo
        real sobre el que tienes autorización expresa.
      </p>
    </div>
  );
}
