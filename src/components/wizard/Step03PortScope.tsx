'use client';

import { useState, useEffect } from 'react';
import { OptionCard } from '@/components/ui/OptionCard';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import type { PortScope } from '@/types';
import { isValidPort, isValidPortList, isValidPortRange } from '@/lib/validators';
import type { StepProps } from './WizardContainer';

const SCOPE_OPTIONS: {
  value: PortScope;
  label: string;
  description: string;
  needsInput?: boolean;
  inputLabel?: string;
  inputPlaceholder?: string;
  inputHint?: string;
}[] = [
  {
    value: 'common',
    label: 'Puertos más comunes',
    description: 'Los 20 puertos TCP más utilizados según el ranking de Nmap.',
  },
  {
    value: 'top100',
    label: 'Top 100 puertos',
    description: 'Los 100 puertos TCP con más presencia en Internet.',
  },
  {
    value: 'top1000',
    label: 'Top 1.000 puertos',
    description: 'Los 1000 puertos más comunes. Es el análisis por defecto de Nmap.',
  },
  {
    value: 'specific',
    label: 'Un puerto concreto',
    description: 'Analiza únicamente el puerto que indiques.',
    needsInput: true,
    inputLabel: 'Número de puerto',
    inputPlaceholder: '443',
    inputHint: 'Introduce un número de puerto entre 1 y 65535.',
  },
  {
    value: 'port-list',
    label: 'Lista de puertos',
    description: 'Varios puertos separados por comas.',
    needsInput: true,
    inputLabel: 'Lista de puertos',
    inputPlaceholder: '80,443,8080,8443',
    inputHint: 'Separa los puertos con comas. Máximo 50 puertos.',
  },
  {
    value: 'range',
    label: 'Rango de puertos',
    description: 'Un rango de puertos consecutivos.',
    needsInput: true,
    inputLabel: 'Rango de puertos',
    inputPlaceholder: '1-1000',
    inputHint: 'Formato: inicio-fin. Máximo 10.000 puertos de diferencia.',
  },
  {
    value: 'all-tcp',
    label: 'Todos los puertos TCP',
    description: 'Analiza todos los puertos TCP del 1 al 65535.',
    needsInput: false,
  },
];

function validatePortValue(scope: PortScope, value: string): string {
  if (scope === 'specific') {
    return isValidPort(value) ? '' : 'Puerto inválido. Debe ser un número entre 1 y 65535.';
  }
  if (scope === 'port-list') {
    return isValidPortList(value)
      ? ''
      : 'Lista inválida. Usa el formato: 80,443,8080 (máximo 50 puertos).';
  }
  if (scope === 'range') {
    return isValidPortRange(value)
      ? ''
      : 'Rango inválido. Usa el formato: 1-1000. Diferencia máxima de 10.000 puertos.';
  }
  return '';
}

export function Step03PortScope({ answers, onChange, showErrors }: StepProps) {
  const [portError, setPortError] = useState('');

  const needsInput = ['specific', 'port-list', 'range'].includes(answers.portScope);
  const currentOption = SCOPE_OPTIONS.find((o) => o.value === answers.portScope)!;

  useEffect(() => {
    if (!showErrors || !needsInput) return;
    setPortError(validatePortValue(answers.portScope, answers.portValue));
  }, [showErrors, answers.portScope, answers.portValue, needsInput]);

  function handlePortInput(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    onChange({ portValue: val });
    if (val) setPortError(validatePortValue(answers.portScope, val));
    else setPortError('');
  }

  function handleScopeChange(scope: PortScope) {
    onChange({ portScope: scope, portValue: '' });
    setPortError('');
  }

  return (
    <div className="space-y-5">
      <div
        role="listbox"
        aria-label="Selecciona el alcance de puertos"
        className="space-y-2"
      >
        {SCOPE_OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            id={`port-scope-${opt.value}`}
            label={opt.label}
            description={opt.description}
            selected={answers.portScope === opt.value}
            onClick={() => handleScopeChange(opt.value)}
            warning={
              opt.value === 'all-tcp'
                ? 'Advertencia: este análisis puede tardar horas y generará muchos registros. Solo en entornos de laboratorio con autorización expresa.'
                : undefined
            }
          />
        ))}
      </div>

      {/* Dynamic input for specific/list/range */}
      {needsInput && currentOption.needsInput && (
        <Input
          label={currentOption.inputLabel}
          id="port-value-input"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder={currentOption.inputPlaceholder}
          hint={currentOption.inputHint}
          value={answers.portValue}
          onChange={handlePortInput}
          error={portError || (showErrors && !answers.portValue ? 'Introduce el valor del puerto.' : undefined)}
        />
      )}

      {answers.portScope === 'all-tcp' && (
        <Alert type="warning" title="Análisis de todos los puertos TCP">
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>Duración: desde varios minutos hasta horas según el objetivo.</li>
            <li>Generará una gran cantidad de entradas en los logs del sistema.</li>
            <li>Puede producir carga elevada en sistemas frágiles o con pocos recursos.</li>
            <li>Solo recomendado en laboratorio o con ventana de mantenimiento programada.</li>
          </ul>
        </Alert>
      )}
    </div>
  );
}
