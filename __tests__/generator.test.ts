import { generateCommand, checkCompatibility, ALLOWED_FLAGS } from '../src/lib/generator';
import { defaultWizardAnswers } from '../src/types';
import type { WizardAnswers } from '../src/types';

const BASE: WizardAnswers = {
  ...defaultWizardAnswers,
  targetType: 'ip',
  targetValue: '192.0.2.10',
  portScope: 'top1000',
  serviceDetection: 'none',
  osDetection: 'none',
  speed: 'conservative',
  riskTolerance: 'low',
  environment: 'lab',
  outputFormat: 'stdout',
  outputFile: '',
};

// ─── Basic generation ──────────────────────────────────────────────────────────

describe('Command generation — basic scenarios', () => {
  test('generates a valid command for a single IP', () => {
    const result = generateCommand(BASE);
    expect(result.command).toMatch(/^nmap /);
    expect(result.command).toContain('192.0.2.10');
    expect(result.target).toBe('192.0.2.10');
  });

  test('generates a valid command for a domain', () => {
    const result = generateCommand({ ...BASE, targetType: 'domain', targetValue: 'example.com' });
    expect(result.command).toContain('example.com');
    expect(result.target).toBe('example.com');
  });

  test('uses -sn for ping-only purpose', () => {
    const result = generateCommand({ ...BASE, purpose: ['ping'] });
    expect(result.command).toContain('-sn');
    expect(result.command).not.toContain('-sT');
  });

  test('uses -sT for non-ping purposes', () => {
    const result = generateCommand({ ...BASE, purpose: ['ports'] });
    expect(result.command).toContain('-sT');
  });

  test('adds -sV for basic service detection', () => {
    const result = generateCommand({ ...BASE, serviceDetection: 'basic' });
    expect(result.command).toContain('-sV');
    expect(result.command).not.toContain('--version-intensity');
  });

  test('adds -sV and --version-intensity 9 for detailed service detection', () => {
    const result = generateCommand({ ...BASE, serviceDetection: 'detailed' });
    expect(result.command).toContain('-sV');
    expect(result.command).toContain('--version-intensity 9');
  });

  test('adds -O for OS detection', () => {
    const result = generateCommand({ ...BASE, osDetection: 'yes' });
    expect(result.command).toContain('-O');
  });

  test('always includes --reason', () => {
    const result = generateCommand(BASE);
    expect(result.command).toContain('--reason');
  });
});

// ─── Timing constraints ───────────────────────────────────────────────────────

describe('Timing constraints', () => {
  test('uses -T2 for conservative speed', () => {
    const result = generateCommand({ ...BASE, speed: 'conservative' });
    expect(result.command).toContain('-T2');
  });

  test('uses -T3 for normal speed in lab', () => {
    const result = generateCommand({ ...BASE, speed: 'normal', environment: 'lab' });
    expect(result.command).toContain('-T3');
  });

  test('caps timing to -T2 in production even if fast requested', () => {
    const result = generateCommand({
      ...BASE,
      speed: 'fast',
      environment: 'production',
    });
    expect(result.command).toContain('-T2');
    expect(result.command).not.toContain('-T4');
  });

  test('allows -T4 in lab environment', () => {
    const result = generateCommand({
      ...BASE,
      speed: 'fast',
      environment: 'lab',
    });
    expect(result.command).toContain('-T4');
  });

  test('uses -T2 when speed is unknown', () => {
    const result = generateCommand({ ...BASE, speed: 'unknown' });
    expect(result.command).toContain('-T2');
    expect(result.command).not.toContain('-T4');
    expect(result.command).not.toContain('-T3');
  });
});

// ─── Port scope ───────────────────────────────────────────────────────────────

describe('Port scope generation', () => {
  test('generates --top-ports 20 for common scope', () => {
    const result = generateCommand({ ...BASE, portScope: 'common' });
    expect(result.command).toContain('--top-ports 20');
  });

  test('generates --top-ports 100 for top100', () => {
    const result = generateCommand({ ...BASE, portScope: 'top100' });
    expect(result.command).toContain('--top-ports 100');
  });

  test('generates -p 443 for specific port', () => {
    const result = generateCommand({ ...BASE, portScope: 'specific', portValue: '443' });
    expect(result.command).toContain('-p 443');
  });

  test('generates -p- for all-tcp', () => {
    const result = generateCommand({ ...BASE, portScope: 'all-tcp', environment: 'lab' });
    expect(result.command).toContain('-p-');
  });

  test('generates -p with port list', () => {
    const result = generateCommand({
      ...BASE,
      portScope: 'port-list',
      portValue: '80,443,8080',
    });
    expect(result.command).toContain('-p 80,443,8080');
  });
});

// ─── Output format ────────────────────────────────────────────────────────────

describe('Output format', () => {
  test('no output flag for stdout', () => {
    const result = generateCommand({ ...BASE, outputFormat: 'stdout' });
    expect(result.command).not.toContain('-oN');
    expect(result.command).not.toContain('-oX');
    expect(result.command).not.toContain('-oA');
  });

  test('adds -oN for text output', () => {
    const result = generateCommand({
      ...BASE,
      outputFormat: 'text',
      outputFile: 'resultado',
    });
    expect(result.command).toContain('-oN resultado.txt');
  });

  test('adds -oX for xml output', () => {
    const result = generateCommand({
      ...BASE,
      outputFormat: 'xml',
      outputFile: 'scan',
    });
    expect(result.command).toContain('-oX scan.xml');
  });

  test('adds -oA for all formats', () => {
    const result = generateCommand({
      ...BASE,
      outputFormat: 'all',
      outputFile: 'informe',
    });
    expect(result.command).toContain('-oA informe');
  });

  test('sanitizes dangerous filename characters', () => {
    const result = generateCommand({
      ...BASE,
      outputFormat: 'text',
      outputFile: '../evil file;rm',
    });
    // Should not contain dangerous characters
    expect(result.command).not.toMatch(/[;&|`$()]/);
    expect(result.command).not.toContain('..');
  });
});

// ─── Compatibility checks ─────────────────────────────────────────────────────

describe('Compatibility checks', () => {
  test('rejects all-tcp in production environment', () => {
    const compat = checkCompatibility({
      ...BASE,
      portScope: 'all-tcp',
      environment: 'production',
    });
    expect(compat.compatible).toBe(false);
    expect(compat.reason).toBeTruthy();
  });

  test('rejects detailed services + OS detection in production', () => {
    const compat = checkCompatibility({
      ...BASE,
      serviceDetection: 'detailed',
      osDetection: 'yes',
      environment: 'production',
    });
    expect(compat.compatible).toBe(false);
  });

  test('allows all-tcp in lab environment', () => {
    const compat = checkCompatibility({
      ...BASE,
      portScope: 'all-tcp',
      environment: 'lab',
    });
    expect(compat.compatible).toBe(true);
  });
});

// ─── Allowlist enforcement ────────────────────────────────────────────────────

describe('Allowlist enforcement', () => {
  test('all flags in generated command are in the allowlist', () => {
    const variations: Partial<WizardAnswers>[] = [
      { serviceDetection: 'basic' },
      { serviceDetection: 'detailed' },
      { osDetection: 'yes' },
      { portScope: 'all-tcp' },
      { outputFormat: 'text', outputFile: 'scan' },
      { outputFormat: 'xml', outputFile: 'scan' },
      { outputFormat: 'all', outputFile: 'scan' },
    ];

    for (const variation of variations) {
      const answers = { ...BASE, ...variation };
      const result = generateCommand(answers);
      const parts = result.command.split(/\s+/);
      const flags = parts.filter((p) => p.startsWith('-') && p !== '-p-');

      for (const flag of flags) {
        expect(ALLOWED_FLAGS.has(flag.split('=')[0])).toBe(true);
      }
    }
  });
});
