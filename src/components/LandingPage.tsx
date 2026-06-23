'use client';

import { Shield, Terminal, CheckCircle, AlertTriangle, Sun, Moon } from 'lucide-react';
import { Button } from './ui/Button';
import { useTheme } from '@/hooks/useTheme';

interface LandingPageProps {
  onStart: () => void;
}

export function LandingPage({ onStart }: LandingPageProps) {
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 dark:from-slate-950 dark:via-blue-950/20 dark:to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Terminal className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-none">
                Nmap Command Builder
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Generador defensivo de comandos
              </p>
            </div>
          </div>
          <button
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium mb-6">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            Herramienta de seguridad defensiva
          </div>
          <h2 className="text-4xl font-bold text-slate-900 dark:text-slate-100 mb-5 leading-tight">
            Genera comandos Nmap paso a paso
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Un asistente guiado que te ayuda a construir comandos de análisis de red seguros para
            administración, inventario y validación defensiva autorizada.
          </p>
        </div>

        {/* Features */}
        <div className="grid sm:grid-cols-3 gap-4 mb-12">
          {[
            {
              icon: <Terminal className="w-5 h-5" aria-hidden="true" />,
              title: 'Solo genera comandos',
              desc: 'No ejecuta Nmap. El comando se genera localmente y tú decides cuándo y dónde usarlo.',
            },
            {
              icon: <Shield className="w-5 h-5" aria-hidden="true" />,
              title: 'Enfoque defensivo',
              desc: 'Opciones limitadas a descubrimiento, inventario y validación. Sin evasión ni explotación.',
            },
            {
              icon: <CheckCircle className="w-5 h-5" aria-hidden="true" />,
              title: 'Sin datos externos',
              desc: 'Todo el procesamiento ocurre en tu navegador. No se envía ningún dato a servidores.',
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5"
            >
              <div className="text-blue-600 dark:text-blue-400 mb-3">{f.icon}</div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100 mb-1.5">
                {f.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Legal notice */}
        <div
          role="note"
          className="mb-10 p-5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl"
        >
          <div className="flex gap-3">
            <AlertTriangle
              className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-semibold text-amber-800 dark:text-amber-300 text-sm mb-2">
                Aviso legal y ético — lee antes de continuar
              </h3>
              <p className="text-sm text-amber-700 dark:text-amber-400 leading-relaxed">
                Esta herramienta genera comandos Nmap con fines educativos, administrativos y de
                seguridad defensiva. <strong>Solo debes utilizarla contra sistemas, redes o dominios
                propios, o cuando dispongas de autorización expresa y documentada del propietario.</strong>
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-400 leading-relaxed mt-2">
                El análisis de redes o sistemas sin autorización puede constituir un delito en muchas
                jurisdicciones. Esta aplicación no puede verificar tu autorización — eres responsable
                de cumplir con la legislación aplicable y los acuerdos contractuales vigentes.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button size="lg" onClick={onStart} className="px-10">
            <Shield className="w-5 h-5" aria-hidden="true" />
            Crear análisis autorizado
          </Button>
          <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
            Deberás confirmar tu autorización antes de continuar
          </p>
        </div>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 mt-8">
        <div className="max-w-5xl mx-auto px-6 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
          Nmap Command Builder — Solo para uso en sistemas propios o autorizados. No almacena datos.
        </div>
      </footer>
    </div>
  );
}
