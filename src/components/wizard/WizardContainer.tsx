'use client';

import { useState, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight, Terminal } from 'lucide-react';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/Button';
import { isStepValid } from '@/lib/validators';
import type { WizardAnswers } from '@/types';
import { Step01TargetType } from './Step01TargetType';
import { Step02Purpose } from './Step02Purpose';
import { Step03PortScope } from './Step03PortScope';
import { Step04ServiceDetection } from './Step04ServiceDetection';
import { Step05OSDetection } from './Step05OSDetection';
import { Step06Speed } from './Step06Speed';
import { Step07Risk } from './Step07Risk';
import { Step08Environment } from './Step08Environment';
import { Step09Output } from './Step09Output';

export interface StepProps {
  answers: WizardAnswers;
  onChange: (partial: Partial<WizardAnswers>) => void;
  showErrors: boolean;
}

interface StepConfig {
  component: React.ComponentType<StepProps>;
  title: string;
}

const STEPS: StepConfig[] = [
  { component: Step01TargetType, title: 'Tipo de objetivo' },
  { component: Step02Purpose, title: 'Finalidad del análisis' },
  { component: Step03PortScope, title: 'Alcance de puertos' },
  { component: Step04ServiceDetection, title: 'Detección de servicios' },
  { component: Step05OSDetection, title: 'Detección de sistema operativo' },
  { component: Step06Speed, title: 'Velocidad e impacto' },
  { component: Step07Risk, title: 'Riesgo del análisis' },
  { component: Step08Environment, title: 'Entorno' },
  { component: Step09Output, title: 'Formato de salida' },
];

interface WizardContainerProps {
  initialAnswers: WizardAnswers;
  onComplete: (answers: WizardAnswers) => void;
  onBack: () => void;
}

export function WizardContainer({ initialAnswers, onComplete, onBack }: WizardContainerProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<WizardAnswers>(initialAnswers);
  const latestAnswersRef = useRef<WizardAnswers>(initialAnswers);
  const [showErrors, setShowErrors] = useState(false);

  const handleChange = useCallback((partial: Partial<WizardAnswers>) => {
    setAnswers((prev) => {
      const next = { ...prev, ...partial };
      latestAnswersRef.current = next;
      return next;
    });
    setShowErrors(false);
  }, []);

  function handleNext() {
    const currentAnswers = latestAnswersRef.current;
    const validation = isStepValid(currentStep, currentAnswers);
    if (!validation.valid) {
      setShowErrors(true);
      return;
    }
    if (currentStep === STEPS.length - 1) {
      onComplete(currentAnswers);
    } else {
      setCurrentStep((s) => s + 1);
      setShowErrors(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handlePrev() {
    if (currentStep === 0) {
      onBack();
    } else {
      setCurrentStep((s) => s - 1);
      setShowErrors(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const StepComponent = STEPS[currentStep].component;
  const stepTitle = STEPS[currentStep].title;
  const isLastStep = currentStep === STEPS.length - 1;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-2xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-1.5 bg-blue-600 rounded-lg">
              <Terminal className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <h1 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Nmap Command Builder
            </h1>
          </div>
          <ProgressBar current={currentStep + 1} total={STEPS.length} />
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-6 py-8">
        {/* Step header */}
        <div className="mb-7">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide mb-1">
            Paso {currentStep + 1} de {STEPS.length}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{stepTitle}</h2>
        </div>

        {/* Step content */}
        <div className="animate-slide-up">
          <StepComponent answers={answers} onChange={handleChange} showErrors={showErrors} />
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-10 pt-6 border-t border-slate-200 dark:border-slate-700">
          <Button
            variant="secondary"
            onClick={handlePrev}
            aria-label={currentStep === 0 ? 'Volver a la autorización' : 'Paso anterior'}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            {currentStep === 0 ? 'Autorización' : 'Anterior'}
          </Button>

          <Button onClick={handleNext} aria-label={isLastStep ? 'Generar comando' : 'Siguiente paso'}>
            {isLastStep ? 'Generar comando' : 'Siguiente'}
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      </main>
    </div>
  );
}
