'use client';

import { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CodeBlockProps {
  code: string;
  language?: string;
  className?: string;
}

export function CodeBlock({ code, language = 'bash', className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for browsers without clipboard API
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div
      className={cn(
        'relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700',
        className
      )}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800 dark:bg-slate-900 border-b border-slate-700">
        <div className="flex items-center gap-2 text-slate-400">
          <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-xs font-medium">{language}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copiado' : 'Copiar comando'}
          className={cn(
            'flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md transition-all duration-150',
            copied
              ? 'text-green-400 bg-green-400/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
          )}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Copiado
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              Copiar
            </>
          )}
        </button>
      </div>

      {/* Code content */}
      <div className="bg-slate-900 px-4 py-4 overflow-x-auto">
        <code className="font-mono text-sm text-green-400 leading-relaxed whitespace-pre">
          {code}
        </code>
      </div>
    </div>
  );
}
