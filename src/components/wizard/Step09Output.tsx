'use client';

import { Terminal, FileText, FileCode, Files } from 'lucide-react';
import { OptionCard } from '@/components/ui/OptionCard';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { isValidFilename } from '@/lib/validators';
import type { OutputFormat } from '@/types';
import type { StepProps } from './WizardContainer';

const OUTPUT_OPTIONS: {
  value: OutputFormat;
  label: string;
  description: string;
  icon: React.ReactNode;
  needsFile: boolean;
}[] = [
  {
    value: 'stdout',
    label: 'Salida estándar (terminal)',
    description: 'El resultado se mostrará en la terminal donde ejecutes el comando. No se guarda en archivo.',
    icon: <Terminal className="w-4 h-4" aria-hidden="true" />,
    needsFile: false,
  },
  {
    value: 'text',
    label: 'Guardar en texto legible',
    description: 'Guarda el resultado en un archivo de texto (.txt) con el formato nativo de Nmap.',
    icon: <FileText className="w-4 h-4" aria-hidden="true" />,
    needsFile: true,
  },
  {
    value: 'xml',
    label: 'Guardar en formato XML',
    description: 'Guarda en XML (.xml), compatible con Metasploit, scripts de análisis y otras herramientas.',
    icon: <FileCode className="w-4 h-4" aria-hidden="true" />,
    needsFile: true,
  },
  {
    value: 'all',
    label: 'Todos los formatos compatibles',
    description:
      'Guarda en texto (.nmap), XML (.xml) y grepable (.gnmap) simultáneamente (-oA).',
    icon: <Files className="w-4 h-4" aria-hidden="true" />,
    needsFile: true,
  },
];

export function Step09Output({ answers, onChange, showErrors }: StepProps) {
  const currentOption = OUTPUT_OPTIONS.find((o) => o.value === answers.outputFormat)!;
  const needsFile = currentOption.needsFile;

  const filenameValidation = isValidFilename(answers.outputFile);
  const filenameError =
    showErrors && needsFile && answers.outputFile && !filenameValidation.valid
      ? filenameValidation.error
      : undefined;

  function handleFilenameChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChange({ outputFile: e.target.value });
  }

  function handleFormatChange(format: OutputFormat) {
    onChange({ outputFormat: format });
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Selecciona cómo quieres guardar el resultado del análisis. Los archivos se crearán en el
        directorio donde ejecutes el comando.
      </p>

      <div role="listbox" aria-label="Formato de salida" className="space-y-2">
        {OUTPUT_OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            id={`output-${opt.value}`}
            label={opt.label}
            description={opt.description}
            icon={opt.icon}
            selected={answers.outputFormat === opt.value}
            onClick={() => handleFormatChange(opt.value)}
          />
        ))}
      </div>

      {needsFile && (
        <Input
          label="Nombre base del archivo (sin extensión)"
          id="output-file"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="resultado_nmap"
          hint="Solo letras, números, guiones y guiones bajos. Máximo 50 caracteres."
          value={answers.outputFile}
          onChange={handleFilenameChange}
          error={filenameError}
        />
      )}

      {needsFile && (
        <Alert type="info">
          El archivo se creará en el directorio desde el que ejecutes Nmap en tu terminal.
          Puedes especificar una ruta relativa o cambiar al directorio deseado antes de ejecutar.
        </Alert>
      )}
    </div>
  );
}
