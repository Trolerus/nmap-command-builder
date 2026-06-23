'use client';

import { useState } from 'react';
import { LandingPage } from '@/components/LandingPage';
import { AuthorizationCheck } from '@/components/AuthorizationCheck';
import { WizardContainer } from '@/components/wizard/WizardContainer';
import { ResultView } from '@/components/result/ResultView';
import { generateCommand, checkCompatibility } from '@/lib/generator';
import { calculateRisk } from '@/lib/risk';
import type {
  AppScreen,
  AuthorizationData,
  WizardAnswers,
  GeneratedCommand,
  RiskAssessment,
} from '@/types';
import { defaultWizardAnswers } from '@/types';

export default function Home() {
  const [screen, setScreen] = useState<AppScreen>('landing');
  const [authorization, setAuthorization] = useState<AuthorizationData | null>(null);
  const [wizardAnswers, setWizardAnswers] = useState<WizardAnswers>(defaultWizardAnswers);
  const [generatedCommand, setGeneratedCommand] = useState<GeneratedCommand | null>(null);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleAuthorizationComplete(data: AuthorizationData) {
    setAuthorization(data);
    setScreen('wizard');
  }

  function handleWizardComplete(answers: WizardAnswers) {
    setError(null);

    // Check for incompatible combinations before generating
    const compat = checkCompatibility(answers);
    if (!compat.compatible) {
      setError(compat.reason ?? 'Combinación de opciones incompatible.');
      return;
    }

    try {
      const risk = calculateRisk(answers);
      const command = generateCommand(answers);
      setWizardAnswers(answers);
      setRiskAssessment(risk);
      setGeneratedCommand(command);
      setScreen('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al generar el comando.');
    }
  }

  function handleRestart() {
    setWizardAnswers(defaultWizardAnswers);
    setGeneratedCommand(null);
    setRiskAssessment(null);
    setAuthorization(null);
    setError(null);
    setScreen('landing');
  }

  function handleModify() {
    setScreen('wizard');
  }

  if (screen === 'landing') {
    return <LandingPage onStart={() => setScreen('authorization')} />;
  }

  if (screen === 'authorization') {
    return (
      <AuthorizationCheck
        onComplete={handleAuthorizationComplete}
        onBack={() => setScreen('landing')}
      />
    );
  }

  if (screen === 'wizard') {
    return (
      <div>
        {error && (
          <div
            role="alert"
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-lg w-full mx-auto px-6"
          >
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-800 dark:text-red-300 rounded-xl p-4 text-sm shadow-lg">
              <strong>Error de validación:</strong> {error}
            </div>
          </div>
        )}
        <WizardContainer
          initialAnswers={wizardAnswers}
          onComplete={handleWizardComplete}
          onBack={() => setScreen('authorization')}
        />
      </div>
    );
  }

  if (screen === 'result' && generatedCommand && riskAssessment && authorization) {
    return (
      <ResultView
        command={generatedCommand}
        risk={riskAssessment}
        answers={wizardAnswers}
        authorization={authorization}
        onRestart={handleRestart}
        onModify={handleModify}
      />
    );
  }

  // Fallback
  return <LandingPage onStart={() => setScreen('authorization')} />;
}
