import { calculateRisk } from '../src/lib/risk';
import { defaultWizardAnswers } from '../src/types';
import type { WizardAnswers } from '../src/types';

const BASE: WizardAnswers = {
  ...defaultWizardAnswers,
  targetType: 'ip',
  targetValue: '192.0.2.10',
  portScope: 'common',
  serviceDetection: 'none',
  osDetection: 'none',
  speed: 'conservative',
  riskTolerance: 'low',
  environment: 'lab',
  outputFormat: 'stdout',
  outputFile: '',
};

describe('Risk calculation — low risk scenarios', () => {
  test('single IP + common ports + conservative + lab = low risk', () => {
    const result = calculateRisk(BASE);
    expect(result.score).toBe('low');
  });

  test('single IP + specific port + no detection = low risk', () => {
    const result = calculateRisk({ ...BASE, portScope: 'specific', portValue: '443' });
    expect(result.score).toBe('low');
  });

  test('single domain + top100 + no detection = low risk', () => {
    const result = calculateRisk({
      ...BASE,
      targetType: 'domain',
      targetValue: 'example.com',
      portScope: 'top100',
    });
    expect(result.score).toBe('low');
  });
});

describe('Risk calculation — medium risk scenarios', () => {
  test('single IP + top1000 + basic detection + normal speed = medium risk', () => {
    const result = calculateRisk({
      ...BASE,
      portScope: 'top1000',
      serviceDetection: 'basic',
      speed: 'normal',
    });
    expect(result.score).toBe('medium');
  });

  test('small CIDR + conservative speed = medium risk', () => {
    const result = calculateRisk({
      ...BASE,
      targetType: 'cidr',
      targetValue: '192.168.1.0/28',
      portScope: 'common',
    });
    expect(result.score).toBe('medium');
  });
});

describe('Risk calculation — high risk scenarios', () => {
  test('all-tcp + multiple targets + detailed detection + fast = high risk', () => {
    const result = calculateRisk({
      ...BASE,
      portScope: 'all-tcp',
      targetType: 'list',
      targetValue: '192.0.2.1,192.0.2.2,192.0.2.3,192.0.2.4,192.0.2.5,192.0.2.6',
      serviceDetection: 'detailed',
      speed: 'fast',
    });
    expect(result.score).toBe('high');
  });

  test('production environment + many options = high risk', () => {
    const result = calculateRisk({
      ...BASE,
      environment: 'production',
      portScope: 'top1000',
      serviceDetection: 'detailed',
      osDetection: 'yes',
      speed: 'normal',
    });
    expect(result.score).toBe('high');
  });

  test('high risk requires confirmation', () => {
    const result = calculateRisk({
      ...BASE,
      portScope: 'all-tcp',
      targetType: 'list',
      targetValue: '192.0.2.1,192.0.2.2,192.0.2.3,192.0.2.4,192.0.2.5,192.0.2.6',
      serviceDetection: 'detailed',
      speed: 'fast',
    });
    expect(result.requiresConfirmation).toBe(true);
  });
});

describe('Risk score consistency', () => {
  test('low risk never requires confirmation', () => {
    const result = calculateRisk(BASE);
    expect(result.score).toBe('low');
    expect(result.requiresConfirmation).toBe(false);
  });

  test('score includes factors array', () => {
    const result = calculateRisk({
      ...BASE,
      portScope: 'all-tcp',
      environment: 'production',
    });
    expect(Array.isArray(result.factors)).toBe(true);
  });

  test('score includes recommendations array', () => {
    const result = calculateRisk(BASE);
    expect(Array.isArray(result.recommendations)).toBe(true);
    expect(result.recommendations.length).toBeGreaterThan(0);
  });

  test('numeric score is always positive', () => {
    const result = calculateRisk(BASE);
    expect(result.numericScore).toBeGreaterThan(0);
  });

  test('production environment adds production-specific recommendations', () => {
    const result = calculateRisk({ ...BASE, environment: 'production' });
    const hasProductionRec = result.recommendations.some(
      (r) => r.toLowerCase().includes('mantenimiento') || r.toLowerCase().includes('producción') || r.toLowerCase().includes('operaciones')
    );
    expect(hasProductionRec).toBe(true);
  });

  test('unknown risk tolerance adds consultation recommendation', () => {
    const result = calculateRisk({ ...BASE, riskTolerance: 'unknown' });
    const hasConsultRec = result.recommendations.some((r) =>
      r.toLowerCase().includes('consultar')
    );
    expect(hasConsultRec).toBe(true);
  });
});
