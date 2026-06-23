import type { WizardAnswers, RiskAssessment, RiskScore } from '@/types';

// ─── Risk scoring matrix ──────────────────────────────────────────────────────
// Each factor contributes 1-3 points. Total ≤7 = low, ≤13 = medium, >13 = high.

export function calculateRisk(answers: WizardAnswers): RiskAssessment {
  let score = 0;
  const factors: string[] = [];
  const recommendations: string[] = [];

  // ── Factor 1: Port scope ────────────────────────────────────────────────────
  switch (answers.portScope) {
    case 'common':
      score += 1;
      break;
    case 'top100':
      score += 1;
      break;
    case 'specific':
    case 'port-list':
      score += 1;
      break;
    case 'top1000':
    case 'range':
      score += 2;
      break;
    case 'all-tcp':
      score += 3;
      factors.push('Análisis de todos los puertos TCP (1-65535)');
      break;
  }

  // ── Factor 2: Target breadth ────────────────────────────────────────────────
  if (answers.targetType === 'list') {
    const count = answers.targetValue.split(/[\s,]+/).filter(Boolean).length;
    if (count > 5) {
      score += 3;
      factors.push(`Lista amplia de objetivos (${count} sistemas)`);
    } else {
      score += 2;
      factors.push(`Lista de objetivos (${count} sistemas)`);
    }
  } else if (answers.targetType === 'cidr') {
    score += 3;
    factors.push('Rango de red CIDR (múltiples sistemas)');
  } else {
    score += 1;
  }

  // ── Factor 3: Service detection ─────────────────────────────────────────────
  if (answers.serviceDetection === 'detailed') {
    score += 3;
    factors.push('Detección avanzada de versiones de servicios');
  } else if (answers.serviceDetection === 'basic') {
    score += 2;
    factors.push('Detección básica de versiones de servicios');
  }

  // ── Factor 4: OS detection ──────────────────────────────────────────────────
  if (answers.osDetection === 'yes') {
    score += 2;
    factors.push('Detección de sistema operativo habilitada');
  }

  // ── Factor 5: Speed ─────────────────────────────────────────────────────────
  switch (answers.speed) {
    case 'very-conservative':
      score += 1;
      break;
    case 'conservative':
    case 'unknown':
      score += 1;
      break;
    case 'normal':
      score += 2;
      break;
    case 'fast':
      score += 3;
      factors.push('Velocidad rápida (-T4)');
      break;
  }

  // ── Factor 6: Environment ───────────────────────────────────────────────────
  switch (answers.environment) {
    case 'production':
      score += 3;
      factors.push('Entorno de producción en uso activo');
      recommendations.push('Programar el análisis en una ventana de mantenimiento fuera de horas pico.');
      recommendations.push('Avisar al equipo de operaciones y SOC antes de ejecutar.');
      recommendations.push('Comenzar con una prueba limitada sobre un único objetivo antes del análisis completo.');
      recommendations.push('Tener un plan de rollback o contacto de emergencia disponible.');
      break;
    case 'preproduction':
      score += 2;
      recommendations.push('Verificar que el entorno de preproducción no comparte recursos con producción.');
      break;
    case 'lab':
    case 'home':
    case 'educational':
      score += 1;
      break;
  }

  // ── Factor 7: Risk tolerance declared ───────────────────────────────────────
  if (answers.riskTolerance === 'unknown') {
    recommendations.push('Consultar al responsable del sistema o administrador de red antes de ejecutar el comando.');
  } else if (answers.riskTolerance === 'low') {
    if (score > 7) {
      factors.push('Nivel de riesgo declarado bajo pero configuración con impacto elevado');
    }
  }

  // ── Classify score ──────────────────────────────────────────────────────────
  let riskScore: RiskScore;
  if (score <= 7) {
    riskScore = 'low';
  } else if (score <= 13) {
    riskScore = 'medium';
  } else {
    riskScore = 'high';
  }

  // ── Standard recommendations ────────────────────────────────────────────────
  recommendations.push('Guardar la autorización firmada o el ticket de aprobación antes de ejecutar.');
  recommendations.push('Revisar los logs generados por el sistema analizado después del análisis.');
  recommendations.push('No compartir el resultado con personas ajenas al alcance autorizado.');

  if (riskScore === 'high') {
    recommendations.unshift(
      'Supervisar en tiempo real el tráfico, CPU y disponibilidad del sistema durante el análisis.'
    );
    recommendations.unshift(
      'Considerar dividir el análisis en partes más pequeñas para reducir el impacto acumulado.'
    );
  }

  if (riskScore === 'medium' || riskScore === 'high') {
    recommendations.push(
      'Estar disponible y localizable durante todo el tiempo que dure el análisis.'
    );
  }

  return {
    score: riskScore,
    numericScore: score,
    factors,
    recommendations,
    requiresConfirmation: riskScore === 'high',
  };
}

// ─── Risk level labels ────────────────────────────────────────────────────────

export const RISK_LABELS: Record<RiskScore, string> = {
  low: 'Bajo',
  medium: 'Medio',
  high: 'Alto',
};

export const RISK_EXPLANATIONS: Record<RiskScore, string> = {
  low: 'El análisis tiene un impacto estimado bajo. Aun así, ejecuta el comando solo contra sistemas autorizados.',
  medium:
    'El análisis puede generar alertas, registros y un impacto moderado en el sistema. Asegúrate de tener la autorización documentada.',
  high: 'El análisis tiene un impacto estimado alto. Lee todas las recomendaciones y confirma de nuevo antes de ejecutar.',
};

export const RISK_FACTORS_EXPLAINED: string[] = [
  'Generación de registros (logs) y posibles alertas en el sistema de destino.',
  'Incremento temporal del tráfico de red.',
  'Posibles falsos positivos en sistemas de seguridad (IDS/IPS/WAF).',
  'Sobrecarga en equipos antiguos, sistemas frágiles o con recursos limitados.',
  'Bloqueo temporal de la IP origen por sistemas antiabuso o firewalls.',
  'Interrupciones excepcionales en servicios mal configurados o vulnerables.',
  'Posibles implicaciones legales o contractuales si se supera el alcance autorizado.',
];
