'use client';

import { RotateCcw, ArrowLeft, Download } from 'lucide-react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Button } from '@/components/ui/Button';
import { RiskBadge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { downloadTextFile, formatDateTime } from '@/lib/utils';
import type { GeneratedCommand, RiskAssessment, WizardAnswers, AuthorizationData } from '@/types';

interface CommandBlockProps {
  command: GeneratedCommand;
  risk: RiskAssessment;
  answers: WizardAnswers;
  authorization: AuthorizationData;
  onRestart: () => void;
  onModify: () => void;
}

export function CommandBlock({
  command,
  risk,
  answers,
  authorization,
  onRestart,
  onModify,
}: CommandBlockProps) {
  function handleDownload() {
    const now = new Date();
    const lines: string[] = [
      '============================================================',
      '  NMAP COMMAND BUILDER — RESUMEN DE ANÁLISIS AUTORIZADO',
      '============================================================',
      '',
      `Generado: ${formatDateTime(now)}`,
      '',
      '--- COMANDO GENERADO ---',
      command.command,
      '',
      '--- OBJETIVO ---',
      `Tipo: ${answers.targetType}`,
      `Valor: ${command.target}`,
      '',
      '--- NIVEL DE RIESGO ---',
      `Estimado: ${risk.score.toUpperCase()}`,
      '',
      '--- FACTORES DE RIESGO ---',
      ...risk.factors.map((f) => `  · ${f}`),
      '',
      '--- RECOMENDACIONES ANTES DE EJECUTAR ---',
      ...risk.recommendations.map((r) => `  · ${r}`),
      '',
      '--- DECLARACIÓN DE AUTORIZACIÓN ---',
      `  · Propietario o autorizado: ${authorization.confirmOwnership ? 'Sí' : 'No'}`,
      `  · Alcance y horario aprobado: ${authorization.confirmScope ? 'Sí' : 'No'}`,
      `  · Conoce los efectos: ${authorization.confirmEffects ? 'Sí' : 'No'}`,
      `  · Sin uso malicioso: ${authorization.confirmNoMisuse ? 'Sí' : 'No'}`,
      authorization.ticketNumber ? `  · Ticket: ${authorization.ticketNumber}` : '',
      authorization.authReference ? `  · Referencia: ${authorization.authReference}` : '',
      authorization.projectName ? `  · Proyecto: ${authorization.projectName}` : '',
      authorization.authDate ? `  · Fecha de autorización: ${authorization.authDate}` : '',
      '',
      '============================================================',
      '  Esta herramienta genera comandos. NO ejecuta Nmap.',
      '  Úsalo solo en sistemas propios o con autorización expresa.',
      '============================================================',
    ].filter((l) => l !== '');

    downloadTextFile(`nmap-resumen-${Date.now()}.txt`, lines.join('\n'));
  }

  return (
    <div className="space-y-6">
      {/* Risk indicator */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Comando generado
        </h2>
        <RiskBadge score={risk.score} size="md" />
      </div>

      {risk.score === 'high' && (
        <Alert type="error" title="Riesgo alto estimado">
          Lee las recomendaciones de seguridad antes de ejecutar este comando. Considera dividir el
          análisis en partes más pequeñas.
        </Alert>
      )}

      {/* The command */}
      <CodeBlock code={command.command} language="bash" />

      {/* Security note */}
      <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
        Este comando se ha generado localmente. No se ha enviado ningún dato a servidores externos.
        Ejecútalo manualmente en tu terminal únicamente en sistemas sobre los que tienes autorización.
      </p>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-center">
        <Button variant="secondary" onClick={onModify}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Modificar respuestas
        </Button>
        <Button variant="ghost" onClick={handleDownload}>
          <Download className="w-4 h-4" aria-hidden="true" />
          Descargar resumen
        </Button>
        <Button variant="ghost" onClick={onRestart}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Nuevo análisis
        </Button>
      </div>
    </div>
  );
}
