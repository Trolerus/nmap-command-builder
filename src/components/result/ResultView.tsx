'use client';

import { useState } from 'react';
import { Terminal, Sun, Moon } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { CommandBlock } from './CommandBlock';
import { CommandExplanation } from './CommandExplanation';
import { SecuritySummary } from './SecuritySummary';
import { useTheme } from '@/hooks/useTheme';
import type { GeneratedCommand, RiskAssessment, WizardAnswers, AuthorizationData } from '@/types';

interface ResultViewProps {
  command: GeneratedCommand;
  risk: RiskAssessment;
  answers: WizardAnswers;
  authorization: AuthorizationData;
  onRestart: () => void;
  onModify: () => void;
}

type Tab = 'command' | 'explanation' | 'summary';

export function ResultView({
  command,
  risk,
  answers,
  authorization,
  onRestart,
  onModify,
}: ResultViewProps) {
  const [activeTab, setActiveTab] = useState<Tab>('command');
  const [highRiskConfirmed, setHighRiskConfirmed] = useState(false);
  const { theme, toggle } = useTheme();

  const tabs: { id: Tab; label: string }[] = [
    { id: 'command', label: 'Comando' },
    { id: 'explanation', label: 'Explicación' },
    { id: 'summary', label: 'Resumen de seguridad' },
  ];

  if (risk.requiresConfirmation && !highRiskConfirmed) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white dark:bg-slate-800 rounded-2xl border border-red-200 dark:border-red-800 p-8 space-y-6">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-full mb-4">
              <span className="text-2xl" aria-hidden="true">⚠️</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              Confirmación adicional requerida
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              La combinación de opciones seleccionadas tiene un <strong>riesgo estimado alto</strong>.
            </p>
          </div>

          {risk.factors.length > 0 && (
            <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl p-4">
              <p className="text-xs font-semibold text-red-800 dark:text-red-300 mb-2">
                Factores de riesgo identificados:
              </p>
              <ul className="space-y-1">
                {risk.factors.map((f) => (
                  <li key={f} className="text-xs text-red-700 dark:text-red-400">
                    · {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Alert type="warning" title="Antes de continuar">
            <ul className="list-disc list-inside space-y-1 mt-1">
              <li>Avisa al equipo de operaciones/SOC antes de ejecutar.</li>
              <li>Programa el análisis en una ventana de mantenimiento.</li>
              <li>Supervisa CPU, red y disponibilidad durante el análisis.</li>
              <li>Considera comenzar con un análisis más limitado sobre un solo objetivo.</li>
            </ul>
          </Alert>

          <div className="flex flex-col gap-3">
            <Button variant="danger" onClick={() => setHighRiskConfirmed(true)}>
              Entiendo el riesgo — Ver el comando
            </Button>
            <Button variant="secondary" onClick={onModify}>
              Volver y reducir el impacto
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-blue-600 rounded-lg">
              <Terminal className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <h1 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Resultado del análisis
            </h1>
          </div>
          <button
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Tabs */}
        <div className="max-w-3xl mx-auto px-6 flex gap-1 overflow-x-auto pb-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-6 py-8">
        {activeTab === 'command' && (
          <CommandBlock
            command={command}
            risk={risk}
            answers={answers}
            authorization={authorization}
            onRestart={onRestart}
            onModify={onModify}
          />
        )}
        {activeTab === 'explanation' && <CommandExplanation args={command.args} />}
        {activeTab === 'summary' && (
          <SecuritySummary answers={answers} risk={risk} authorization={authorization} />
        )}
      </main>
    </div>
  );
}
