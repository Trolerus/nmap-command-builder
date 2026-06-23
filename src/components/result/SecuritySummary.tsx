'use client';

import { CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { RiskBadge } from '@/components/ui/Badge';
import { RISK_EXPLANATIONS } from '@/lib/risk';
import { formatDateTime } from '@/lib/utils';
import type { WizardAnswers, RiskAssessment, AuthorizationData } from '@/types';

const PURPOSE_LABELS: Record<string, string> = {
  ping: 'Verificar disponibilidad',
  ports: 'Identificar puertos abiertos',
  services: 'Identificar servicios y versiones',
  'specific-ports': 'Revisar puertos concretos',
  inventory: 'Inventario básico de red',
  exposure: 'Comprobar exposición de servicios',
  defensive: 'Evaluación defensiva autorizada',
};

const ENV_LABELS: Record<string, string> = {
  production: 'Producción',
  preproduction: 'Preproducción / Staging',
  lab: 'Laboratorio',
  home: 'Red doméstica propia',
  educational: 'Entorno educativo autorizado',
};

const PORT_SCOPE_LABELS: Record<string, string> = {
  common: 'Los 20 más comunes',
  top100: 'Top 100 puertos',
  top1000: 'Top 1.000 puertos',
  specific: 'Puerto específico',
  'port-list': 'Lista de puertos',
  range: 'Rango de puertos',
  'all-tcp': 'Todos los puertos TCP',
};

interface SecuritySummaryProps {
  answers: WizardAnswers;
  risk: RiskAssessment;
  authorization: AuthorizationData;
}

function SummaryRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start gap-4 py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex-shrink-0 w-36">
        {label}
      </span>
      <span className="text-sm text-slate-800 dark:text-slate-200 text-right">{value}</span>
    </div>
  );
}

export function SecuritySummary({ answers, risk, authorization }: SecuritySummaryProps) {
  const now = new Date();

  return (
    <div className="space-y-6">
      {/* Risk summary */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">
            Evaluación de riesgo
          </h3>
          <RiskBadge score={risk.score} size="md" />
        </div>
        <div className="px-5 py-4 space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {RISK_EXPLANATIONS[risk.score]}
          </p>

          {risk.factors.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Factores identificados:
              </p>
              <ul className="space-y-1">
                {risk.factors.map((f) => (
                  <li key={f} className="flex gap-2 text-xs text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Recomendaciones antes de ejecutar:
            </p>
            <ul className="space-y-1.5">
              {risk.recommendations.map((r) => (
                <li key={r} className="flex gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <CheckCircle2
                    className="w-3 h-3 flex-shrink-0 mt-0.5 text-green-500"
                    aria-hidden="true"
                  />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Analysis summary */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">
            Resumen del análisis
          </h3>
        </div>
        <div className="px-5 py-2">
          <SummaryRow label="Tipo de objetivo" value={answers.targetType} />
          <SummaryRow
            label="Objetivo"
            value={
              <code className="font-mono text-xs bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded">
                {answers.targetValue}
              </code>
            }
          />
          <SummaryRow
            label="Finalidad"
            value={answers.purpose.map((p) => PURPOSE_LABELS[p] ?? p).join(', ')}
          />
          <SummaryRow
            label="Alcance de puertos"
            value={
              PORT_SCOPE_LABELS[answers.portScope] +
              (answers.portValue ? ` (${answers.portValue})` : '')
            }
          />
          <SummaryRow
            label="Detección de servicios"
            value={
              { none: 'No', basic: 'Básica', detailed: 'Detallada' }[answers.serviceDetection]
            }
          />
          <SummaryRow
            label="Detección de SO"
            value={{ none: 'No', yes: 'Sí (con autorización)' }[answers.osDetection]}
          />
          <SummaryRow label="Entorno" value={ENV_LABELS[answers.environment] ?? answers.environment} />
          <SummaryRow label="Nivel de riesgo" value={<RiskBadge score={risk.score} />} />
        </div>
      </div>

      {/* Authorization */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">
            Declaración de autorización
          </h3>
        </div>
        <div className="px-5 py-4 space-y-2">
          {[
            { key: 'confirmOwnership', label: 'Propietario o con autorización expresa' },
            { key: 'confirmScope', label: 'Alcance y horario aprobado' },
            { key: 'confirmEffects', label: 'Conoce los posibles efectos' },
            { key: 'confirmNoMisuse', label: 'Sin uso malicioso ni no autorizado' },
          ].map((item) => (
            <div key={item.key} className="flex items-center gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-green-500 flex-shrink-0"
                aria-hidden="true"
              />
              <span className="text-sm text-slate-700 dark:text-slate-300">{item.label}</span>
            </div>
          ))}

          {(authorization.ticketNumber ||
            authorization.authReference ||
            authorization.projectName ||
            authorization.authDate) && (
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 space-y-1.5">
              {authorization.ticketNumber && (
                <SummaryRow label="Ticket" value={authorization.ticketNumber} />
              )}
              {authorization.authReference && (
                <SummaryRow label="Referencia" value={authorization.authReference} />
              )}
              {authorization.projectName && (
                <SummaryRow label="Proyecto" value={authorization.projectName} />
              )}
              {authorization.authDate && (
                <SummaryRow label="Fecha de autorización" value={authorization.authDate} />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Timestamp */}
      <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 justify-center">
        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
        Generado el {formatDateTime(now)} (hora local). No se almacena esta información.
      </div>
    </div>
  );
}
