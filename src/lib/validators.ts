import { z } from 'zod';
import type { ValidationResult, TargetType, WizardAnswers } from '@/types';

// ─── Shell injection pattern ──────────────────────────────────────────────────
// Rejects characters used for command injection, path traversal, or redirection
const SHELL_CHARS = /[;&|`$(){}[\]<>\n\r\\'"/!*?~^]/;

// ─── Network address patterns ─────────────────────────────────────────────────
const OCTET = '(25[0-5]|2[0-4]\\d|1\\d{2}|[1-9]\\d|\\d)';
const IPV4_RE = new RegExp(`^${OCTET}\\.${OCTET}\\.${OCTET}\\.${OCTET}$`);
const IPV6_RE = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::1$|^::$|^([0-9a-fA-F]{1,4}:){1,7}:$|^:([0-9a-fA-F]{1,4}:){0,6}[0-9a-fA-F]{1,4}$|^([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}$/;
const HOSTNAME_LABEL = '[a-zA-Z0-9]([a-zA-Z0-9\\-]{0,61}[a-zA-Z0-9])?';
const HOSTNAME_RE = new RegExp(`^${HOSTNAME_LABEL}(\\.${HOSTNAME_LABEL})*$`);
const CIDR_RE = new RegExp(`^${OCTET}\\.${OCTET}\\.${OCTET}\\.${OCTET}\\/(\\d|[12]\\d|3[0-2])$`);
const SAFE_FILENAME_RE = /^[a-zA-Z0-9_\-]+$/;

// ─── Pure validator functions (testable) ──────────────────────────────────────

export function hasShellChars(value: string): boolean {
  return SHELL_CHARS.test(value);
}

export function isValidIPv4(value: string): boolean {
  return IPV4_RE.test(value.trim());
}

export function isValidIPv6(value: string): boolean {
  return IPV6_RE.test(value.trim());
}

export function isValidHostname(value: string): boolean {
  const s = value.trim().toLowerCase();
  if (s.length === 0 || s.length > 253) return false;
  return HOSTNAME_RE.test(s);
}

export function isValidCIDR(value: string): boolean {
  const s = value.trim();
  if (!CIDR_RE.test(s)) return false;
  const [ip, prefixStr] = s.split('/');
  const octets = ip.split('.').map(Number);
  if (octets.some((o) => o > 255)) return false;
  const prefix = parseInt(prefixStr, 10);
  // Reject overly broad ranges (prefix < 16 means > 65536 hosts)
  if (prefix < 16) return false;
  return true;
}

export function isValidPort(value: string): boolean {
  const s = value.trim();
  if (!/^\d+$/.test(s)) return false;
  const port = parseInt(s, 10);
  return port >= 1 && port <= 65535;
}

export function isValidPortList(value: string): boolean {
  const ports = value.split(',').map((p) => p.trim()).filter(Boolean);
  if (ports.length === 0 || ports.length > 50) return false;
  return ports.every((p) => isValidPort(p));
}

export function isValidPortRange(value: string): boolean {
  const m = value.trim().match(/^(\d+)-(\d+)$/);
  if (!m) return false;
  const start = parseInt(m[1], 10);
  const end = parseInt(m[2], 10);
  return start >= 1 && end <= 65535 && start < end && end - start <= 10000;
}

export function isValidFilename(value: string): ValidationResult {
  if (!value || value.trim().length === 0) return { valid: true };
  const s = value.trim();
  if (!SAFE_FILENAME_RE.test(s)) {
    return {
      valid: false,
      error: 'El nombre solo puede contener letras, números, guiones bajos y guiones.',
    };
  }
  if (s.length > 50) {
    return { valid: false, error: 'El nombre no puede superar los 50 caracteres.' };
  }
  return { valid: true };
}

export function validateTarget(type: TargetType, value: string): ValidationResult {
  const s = value.trim();

  if (!s) return { valid: false, error: 'El objetivo no puede estar vacío.' };

  if (hasShellChars(s)) {
    return { valid: false, error: 'El objetivo contiene caracteres no permitidos.' };
  }

  switch (type) {
    case 'ip':
      if (!isValidIPv4(s) && !isValidIPv6(s)) {
        return { valid: false, error: 'Introduce una dirección IP válida (IPv4 o IPv6).' };
      }
      break;

    case 'domain':
      // Reject full URLs
      if (/^https?:\/\//i.test(s) || s.includes('/') || s.includes('?') || s.includes('@')) {
        return {
          valid: false,
          error: 'Introduce solo el hostname (sin protocolo, ruta ni parámetros). Ejemplo: ejemplo.com',
        };
      }
      if (!isValidHostname(s)) {
        return { valid: false, error: 'Introduce un nombre de dominio o hostname válido.' };
      }
      break;

    case 'local':
      if (!isValidIPv4(s) && !isValidHostname(s)) {
        return { valid: false, error: 'Introduce una IP o hostname válido de tu red local.' };
      }
      break;

    case 'cidr':
      if (!isValidCIDR(s)) {
        return {
          valid: false,
          error:
            'Introduce un rango CIDR válido con prefijo mínimo /16. Ejemplo: 192.168.1.0/24',
        };
      }
      break;

    case 'list': {
      const targets = s.split(/[\s,]+/).filter(Boolean);
      if (targets.length === 0) {
        return { valid: false, error: 'Introduce al menos un objetivo.' };
      }
      if (targets.length > 10) {
        return {
          valid: false,
          error: 'Máximo 10 objetivos en esta versión. Sepáralos por comas o espacios.',
        };
      }
      for (const t of targets) {
        if (hasShellChars(t)) {
          return { valid: false, error: `El objetivo "${t}" contiene caracteres no permitidos.` };
        }
        if (!isValidIPv4(t) && !isValidIPv6(t) && !isValidHostname(t)) {
          return {
            valid: false,
            error: `"${t}" no es una dirección IP ni un hostname válido.`,
          };
        }
      }
      break;
    }

    default:
      return { valid: false, error: 'Tipo de objetivo no reconocido.' };
  }

  return { valid: true };
}

// ─── Step-level validation ────────────────────────────────────────────────────

export function isStepValid(step: number, answers: WizardAnswers): ValidationResult {
  switch (step) {
    case 0: {
      const r = validateTarget(answers.targetType, answers.targetValue);
      return r;
    }
    case 1:
      if (answers.purpose.length === 0) {
        return { valid: false, error: 'Selecciona al menos una finalidad.' };
      }
      return { valid: true };
    case 2: {
      const needsValue = ['specific', 'port-list', 'range'].includes(answers.portScope);
      if (!needsValue) return { valid: true };
      if (!answers.portValue || !answers.portValue.trim()) {
        return { valid: false, error: 'Introduce el valor del puerto.' };
      }
      if (answers.portScope === 'specific') {
        return isValidPort(answers.portValue)
          ? { valid: true }
          : { valid: false, error: 'Puerto inválido (1-65535).' };
      }
      if (answers.portScope === 'port-list') {
        return isValidPortList(answers.portValue)
          ? { valid: true }
          : { valid: false, error: 'Lista de puertos inválida. Usa el formato: 80,443,8080' };
      }
      if (answers.portScope === 'range') {
        return isValidPortRange(answers.portValue)
          ? { valid: true }
          : {
              valid: false,
              error: 'Rango inválido. Usa el formato: 1-1000 (máximo 10000 puertos de diferencia)',
            };
      }
      return { valid: true };
    }
    // Steps 3-7: single-select options, always a valid choice
    case 3:
    case 4:
    case 5:
    case 6:
    case 7:
      return { valid: true };
    case 8: {
      if (answers.outputFormat !== 'stdout' && answers.outputFile) {
        return isValidFilename(answers.outputFile);
      }
      return { valid: true };
    }
    default:
      return { valid: true };
  }
}

// ─── Zod schemas (for form integration) ──────────────────────────────────────

export const authorizationSchema = z.object({
  confirmOwnership: z.literal(true, {
    errorMap: () => ({ message: 'Debes confirmar que tienes autorización.' }),
  }),
  confirmScope: z.literal(true, {
    errorMap: () => ({ message: 'Debes confirmar el alcance y horario.' }),
  }),
  confirmEffects: z.literal(true, {
    errorMap: () => ({ message: 'Debes confirmar que conoces los posibles efectos.' }),
  }),
  confirmNoMisuse: z.literal(true, {
    errorMap: () => ({ message: 'Debes confirmar que no utilizarás el comando sin permiso.' }),
  }),
  ticketNumber: z.string().max(100).optional().or(z.literal('')),
  authReference: z.string().max(100).optional().or(z.literal('')),
  projectName: z.string().max(100).optional().or(z.literal('')),
  authDate: z.string().optional().or(z.literal('')),
});

export type AuthorizationFormData = z.infer<typeof authorizationSchema>;
