import type {
  WizardAnswers,
  CommandArgDetail,
  GeneratedCommand,
  TargetType,
  Environment,
} from '@/types';
import { hasShellChars, validateTarget } from './validators';

// ─── Centralised allowlist ────────────────────────────────────────────────────
// Only flags in this set may appear in the generated command.

export const ALLOWED_FLAGS = new Set([
  '-sn',
  '-sT',
  '-sS',
  '-sV',
  '-O',
  '-p',
  '-p-',
  '--top-ports',
  '-T1',
  '-T2',
  '-T3',
  '-T4',
  '-oN',
  '-oX',
  '-oA',
  '--reason',
  '-Pn',
  '--version-intensity',
]);

// Flags that must never appear in any generated command
export const FORBIDDEN_FLAGS = new Set([
  '-f', '--mtu', '-D', '-S', '--spoof-mac', '-g', '--source-port',
  '-sF', '-sX', '-sN', '-sA', '-sU',
  '--script', '-sC', '-A', '-T5',
  '--badsum', '--data', '--data-string', '--ip-options',
  '-b', '--proxies', '--scan-delay',
]);

// ─── Environment constraints ──────────────────────────────────────────────────

type ResolvedSpeed = 'very-conservative' | 'conservative' | 'normal' | 'fast';

function maxSpeedForEnvironment(env: Environment): ResolvedSpeed {
  if (env === 'production') return 'conservative';
  if (env === 'preproduction') return 'normal';
  return 'fast';
}

function speedExceedsLimit(speed: ResolvedSpeed, limit: ResolvedSpeed): boolean {
  const order: ResolvedSpeed[] = ['very-conservative', 'conservative', 'normal', 'fast'];
  return order.indexOf(speed) > order.indexOf(limit);
}

function effectiveSpeed(answers: WizardAnswers): ResolvedSpeed {
  const resolved: ResolvedSpeed =
    answers.speed === 'unknown' ? 'conservative' : answers.speed;
  const limit = maxSpeedForEnvironment(answers.environment);
  if (speedExceedsLimit(resolved, limit)) return limit;
  if (answers.riskTolerance === 'unknown') return 'conservative';
  return resolved;
}

// ─── Target sanitisation ──────────────────────────────────────────────────────

function buildTargetString(type: TargetType, value: string): string {
  const s = value.trim();
  if (type === 'list') {
    return s.split(/[\s,]+/).filter(Boolean).join(' ');
  }
  return s;
}

// ─── Command generation ───────────────────────────────────────────────────────

export function generateCommand(answers: WizardAnswers): GeneratedCommand {
  // Validate target before proceeding
  const targetValidation = validateTarget(answers.targetType, answers.targetValue);
  if (!targetValidation.valid) {
    throw new Error(`Objetivo inválido: ${targetValidation.error}`);
  }

  const args: CommandArgDetail[] = [];
  const flagTokens: string[] = [];

  const isPingOnly =
    answers.purpose.length === 1 && answers.purpose[0] === 'ping';

  // ── Scan type ──────────────────────────────────────────────────────────────
  if (isPingOnly) {
    args.push({
      flag: '-sn',
      description: 'Ping scan — verifica si el host está activo sin escanear puertos.',
      impact: 'Muy bajo',
    });
    flagTokens.push('-sn');
  } else {
    args.push({
      flag: '-sT',
      description:
        'TCP Connect scan — establece conexiones TCP completas para identificar puertos abiertos. No requiere privilegios de administrador.',
      impact: 'Moderado',
    });
    flagTokens.push('-sT');
  }

  // ── Port scope (omit if ping only) ────────────────────────────────────────
  if (!isPingOnly) {
    switch (answers.portScope) {
      case 'common':
        args.push({
          flag: '--top-ports',
          value: '20',
          description: 'Analiza los 20 puertos TCP más comunes según el ranking de Nmap.',
          impact: 'Bajo',
        });
        flagTokens.push('--top-ports 20');
        break;

      case 'top100':
        args.push({
          flag: '--top-ports',
          value: '100',
          description: 'Analiza los 100 puertos TCP más utilizados.',
          impact: 'Bajo-Medio',
        });
        flagTokens.push('--top-ports 100');
        break;

      case 'top1000':
        args.push({
          flag: '--top-ports',
          value: '1000',
          description:
            'Analiza los 1000 puertos TCP más comunes. Es el comportamiento por defecto de Nmap cuando no se especifica -p.',
          impact: 'Medio',
        });
        flagTokens.push('--top-ports 1000');
        break;

      case 'specific':
        args.push({
          flag: '-p',
          value: answers.portValue,
          description: `Analiza únicamente el puerto ${answers.portValue}.`,
          impact: 'Muy bajo',
        });
        flagTokens.push(`-p ${answers.portValue}`);
        break;

      case 'port-list':
        args.push({
          flag: '-p',
          value: answers.portValue,
          description: `Analiza la lista de puertos: ${answers.portValue}.`,
          impact: 'Bajo',
        });
        flagTokens.push(`-p ${answers.portValue}`);
        break;

      case 'range':
        args.push({
          flag: '-p',
          value: answers.portValue,
          description: `Analiza el rango de puertos ${answers.portValue}.`,
          impact: 'Medio',
        });
        flagTokens.push(`-p ${answers.portValue}`);
        break;

      case 'all-tcp':
        args.push({
          flag: '-p-',
          description: 'Analiza todos los puertos TCP (1-65535).',
          impact: 'Alto',
          warnings: [
            'Puede tardar desde varios minutos hasta horas dependiendo del objetivo y la red.',
            'Genera un volumen significativo de tráfico de red.',
            'Producirá un gran número de entradas en los logs del sistema analizado.',
            'Solo recomendado en entornos de laboratorio o con ventana de mantenimiento programada.',
          ],
        });
        flagTokens.push('-p-');
        break;
    }
  }

  // ── Service detection ──────────────────────────────────────────────────────
  if (answers.serviceDetection === 'basic') {
    args.push({
      flag: '-sV',
      description:
        'Detección básica de versiones de servicios en los puertos abiertos. Nmap envía sondas para identificar el servicio y su versión.',
      impact: 'Medio — genera conexiones adicionales a los puertos abiertos.',
    });
    flagTokens.push('-sV');
  } else if (answers.serviceDetection === 'detailed') {
    args.push({
      flag: '-sV',
      description: 'Detección avanzada de versiones de servicios.',
      impact: 'Medio-Alto — realiza más sondas y puede tardar considerablemente más.',
    });
    args.push({
      flag: '--version-intensity',
      value: '9',
      description:
        'Intensidad máxima de detección de versiones (escala 0-9). Prueba todas las sondas disponibles para máxima precisión.',
      impact: 'Alto — más tráfico, más tiempo, más probabilidad de generar alertas.',
      warnings: [
        'Intensidad 9 puede generar muchas conexiones al objetivo.',
        'Aumenta el tiempo total del análisis de forma notable.',
      ],
    });
    flagTokens.push('-sV');
    flagTokens.push('--version-intensity 9');
  }

  // ── OS detection ───────────────────────────────────────────────────────────
  if (answers.osDetection === 'yes') {
    args.push({
      flag: '-O',
      description:
        'Detección del sistema operativo mediante el análisis de las características de la pila TCP/IP del objetivo.',
      impact: 'Medio — requiere privilegios elevados y genera tráfico adicional.',
      requirements:
        'Requiere ejecutar Nmap con privilegios de administrador: sudo en Linux/macOS, Administrador en Windows.',
      warnings: [
        'La detección puede no ser precisa en todos los casos.',
        'Requiere que el objetivo tenga al menos un puerto abierto y uno cerrado.',
        'Algunos sistemas operativos modernos dificultan la detección.',
      ],
    });
    flagTokens.push('-O');
  }

  // ── Timing ─────────────────────────────────────────────────────────────────
  const speed = effectiveSpeed(answers);
  const timingData: Record<
    ResolvedSpeed,
    { flag: string; description: string; impact: string; warning?: string }
  > = {
    'very-conservative': {
      flag: '-T1',
      description:
        'Temporización muy lenta (Sneaky). Minimiza el impacto sobre el objetivo. Ideal para entornos críticos o sensibles.',
      impact: 'Muy bajo — poco tráfico, análisis muy lento.',
    },
    conservative: {
      flag: '-T2',
      description:
        'Temporización conservadora (Polite). Bajo impacto, recomendada en entornos de producción cuando el análisis está autorizado.',
      impact: 'Bajo — respeta los recursos del sistema analizado.',
    },
    normal: {
      flag: '-T3',
      description:
        'Temporización normal (Normal). Velocidad estándar de Nmap, equilibrio entre velocidad e impacto.',
      impact: 'Medio.',
    },
    fast: {
      flag: '-T4',
      description:
        'Temporización rápida (Aggressive). Mayor velocidad, recomendada solo en redes rápidas y entornos de laboratorio.',
      impact: 'Medio-Alto — puede saturar sistemas lentos o redes congestionadas.',
      warning:
        'Velocidad T4: puede causar problemas en sistemas frágiles o redes con ancho de banda limitado.',
    },
  };

  const td = timingData[speed];
  const speedWasAdjusted =
    (answers.speed !== 'unknown' && answers.speed !== speed) ||
    answers.speed === 'unknown';

  args.push({
    flag: td.flag,
    description:
      td.description +
      (speedWasAdjusted ? ' (ajustado automáticamente según el entorno y nivel de riesgo)' : ''),
    impact: td.impact,
    warnings: td.warning ? [td.warning] : undefined,
  });
  flagTokens.push(td.flag);

  // ── Always add --reason ────────────────────────────────────────────────────
  args.push({
    flag: '--reason',
    description:
      'Muestra el motivo técnico por el que cada puerto está en su estado (abierto, cerrado o filtrado). Ayuda a entender mejor el resultado.',
    impact: 'Ninguno — solo añade información al resultado, no modifica el análisis.',
  });
  flagTokens.push('--reason');

  // ── Output format ──────────────────────────────────────────────────────────
  const rawFile = answers.outputFile.trim() || 'resultado_nmap';
  const safeFile = rawFile.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 50);

  switch (answers.outputFormat) {
    case 'text':
      args.push({
        flag: '-oN',
        value: `${safeFile}.txt`,
        description: `Guarda el resultado en formato de texto legible en el archivo "${safeFile}.txt".`,
        impact: 'Ninguno — solo escribe en el disco local.',
      });
      flagTokens.push(`-oN ${safeFile}.txt`);
      break;

    case 'xml':
      args.push({
        flag: '-oX',
        value: `${safeFile}.xml`,
        description: `Guarda el resultado en formato XML en "${safeFile}.xml". Compatible con herramientas como Metasploit, Nessus o scripts de análisis.`,
        impact: 'Ninguno — solo escribe en el disco local.',
      });
      flagTokens.push(`-oX ${safeFile}.xml`);
      break;

    case 'all':
      args.push({
        flag: '-oA',
        value: safeFile,
        description: `Guarda el resultado en todos los formatos compatibles con Nmap: "${safeFile}.nmap" (texto), "${safeFile}.xml" (XML) y "${safeFile}.gnmap" (formato grepable).`,
        impact: 'Ninguno — solo escribe en el disco local.',
      });
      flagTokens.push(`-oA ${safeFile}`);
      break;
  }

  // ── Build target string ────────────────────────────────────────────────────
  const target = buildTargetString(answers.targetType, answers.targetValue);

  // ── Validate all generated flags are in the allowlist ─────────────────────
  for (const token of flagTokens) {
    const flag = token.split(' ')[0];
    if (!ALLOWED_FLAGS.has(flag)) {
      throw new Error(`Flag no permitido generado: ${flag}`);
    }
    if (FORBIDDEN_FLAGS.has(flag)) {
      throw new Error(`Flag prohibido detectado: ${flag}`);
    }
  }

  // Validate target has no shell characters
  if (hasShellChars(target)) {
    throw new Error('El objetivo contiene caracteres no permitidos.');
  }

  const command = `nmap ${flagTokens.join(' ')} ${target}`;

  return { command, args, target };
}

// ─── Check for incompatible combinations ──────────────────────────────────────

export function checkCompatibility(
  answers: WizardAnswers
): { compatible: boolean; reason?: string } {
  if (answers.environment === 'production' && answers.portScope === 'all-tcp') {
    return {
      compatible: false,
      reason:
        'El análisis de todos los puertos TCP no está permitido en entornos de producción. Selecciona un alcance de puertos más limitado o cambia el entorno.',
    };
  }
  if (
    answers.environment === 'production' &&
    answers.serviceDetection === 'detailed' &&
    answers.osDetection === 'yes'
  ) {
    return {
      compatible: false,
      reason:
        'La combinación de detección detallada de servicios y detección de sistema operativo en producción es demasiado intrusiva. Reduce el alcance o usa un entorno de preproducción.',
    };
  }
  return { compatible: true };
}
