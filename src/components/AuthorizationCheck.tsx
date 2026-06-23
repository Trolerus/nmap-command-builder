'use client';

import { useForm, type UseFormRegisterReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Shield, ArrowRight, Info } from 'lucide-react';
import { Button } from './ui/Button';
import { Alert } from './ui/Alert';
import { authorizationSchema, type AuthorizationFormData } from '@/lib/validators';
import type { AuthorizationData } from '@/types';
import { cn } from '@/lib/utils';

interface AuthorizationCheckProps {
  onComplete: (data: AuthorizationData) => void;
  onBack: () => void;
}

interface CheckboxFieldProps {
  id: string;
  label: string;
  registered: UseFormRegisterReturn;
  error?: string;
}

function CheckboxField({ id, label, registered, error }: CheckboxFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className={cn(
          'flex gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors',
          'border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700',
          'bg-white dark:bg-slate-800'
        )}
      >
        <input
          type="checkbox"
          id={id}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 flex-shrink-0 cursor-pointer"
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={error ? 'true' : undefined}
          {...registered}
        />
        <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{label}</span>
      </label>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400 pl-1">
          {error}
        </p>
      )}
    </div>
  );
}

export function AuthorizationCheck({ onComplete, onBack }: AuthorizationCheckProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthorizationFormData>({
    resolver: zodResolver(authorizationSchema),
    defaultValues: {
      confirmOwnership: false,
      confirmScope: false,
      confirmEffects: false,
      confirmNoMisuse: false,
      ticketNumber: '',
      authReference: '',
      projectName: '',
      authDate: '',
    },
  });

  function onSubmit(data: AuthorizationFormData) {
    onComplete({
      confirmOwnership: data.confirmOwnership,
      confirmScope: data.confirmScope,
      confirmEffects: data.confirmEffects,
      confirmNoMisuse: data.confirmNoMisuse,
      ticketNumber: data.ticketNumber ?? '',
      authReference: data.authReference ?? '',
      projectName: data.projectName ?? '',
      authDate: data.authDate ?? '',
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Back */}
        <button
          type="button"
          onClick={onBack}
          className="mb-8 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center gap-1.5 transition-colors"
        >
          <ArrowRight className="w-3.5 h-3.5 rotate-180" aria-hidden="true" />
          Volver al inicio
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2.5 bg-blue-600 rounded-xl">
            <Shield className="w-6 h-6 text-white" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Declaración de autorización
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Obligatoria antes de continuar
            </p>
          </div>
        </div>

        <Alert type="info" className="mb-8">
          Esta herramienta <strong>no puede verificar</strong> tu autorización de forma
          independiente. Al marcar las casillas, realizas una declaración personal sobre tu situación
          legal. Eres responsable de que sea verídica.
        </Alert>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* Mandatory confirmations */}
          <fieldset className="mb-8">
            <legend className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-5 h-5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded text-xs font-bold">
                *
              </span>
              Confirmaciones obligatorias
            </legend>

            <div className="space-y-3">
              <CheckboxField
                id="confirmOwnership"
                label="Confirmo que el sistema o red objetivo es de mi propiedad, o que dispongo de autorización expresa y documentada de su propietario para realizar este análisis."
                registered={register('confirmOwnership')}
                error={errors.confirmOwnership?.message}
              />
              <CheckboxField
                id="confirmScope"
                label="Confirmo que el alcance, horario y tipo de pruebas han sido aprobados explícitamente por la parte correspondiente."
                registered={register('confirmScope')}
                error={errors.confirmScope?.message}
              />
              <CheckboxField
                id="confirmEffects"
                label="Confirmo que conozco los posibles efectos de un análisis de red sobre el sistema objetivo y la red circundante."
                registered={register('confirmEffects')}
                error={errors.confirmEffects?.message}
              />
              <CheckboxField
                id="confirmNoMisuse"
                label="Confirmo que no utilizaré el comando generado para acceder, interrumpir, analizar ni comprometer ningún sistema sin permiso expreso."
                registered={register('confirmNoMisuse')}
                error={errors.confirmNoMisuse?.message}
              />
            </div>
          </fieldset>

          {/* Optional reference fields */}
          <fieldset className="mb-8">
            <legend className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
              <Info className="w-4 h-4 text-slate-400" aria-hidden="true" />
              Referencia de autorización{' '}
              <span className="text-xs font-normal text-slate-400">(opcional)</span>
            </legend>

            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ticketNumber"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Número de ticket
                  </label>
                  <input
                    id="ticketNumber"
                    type="text"
                    autoComplete="off"
                    placeholder="INC-12345"
                    className="input-base text-sm"
                    {...register('ticketNumber')}
                  />
                </div>
                <div>
                  <label
                    htmlFor="authReference"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Referencia de autorización
                  </label>
                  <input
                    id="authReference"
                    type="text"
                    autoComplete="off"
                    placeholder="AUTH-2024-001"
                    className="input-base text-sm"
                    {...register('authReference')}
                  />
                </div>
                <div>
                  <label
                    htmlFor="projectName"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Nombre del proyecto
                  </label>
                  <input
                    id="projectName"
                    type="text"
                    autoComplete="off"
                    placeholder="Auditoría Q3 2024"
                    className="input-base text-sm"
                    {...register('projectName')}
                  />
                </div>
                <div>
                  <label
                    htmlFor="authDate"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Fecha de autorización
                  </label>
                  <input
                    id="authDate"
                    type="date"
                    className="input-base text-sm"
                    {...register('authDate')}
                  />
                </div>
              </div>
            </div>
          </fieldset>

          <Button type="submit" size="lg" className="w-full">
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
            Continuar con el cuestionario
          </Button>
        </form>
      </div>
    </div>
  );
}
