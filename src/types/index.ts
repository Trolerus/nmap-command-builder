// ─── Domain types ─────────────────────────────────────────────────────────────

export type TargetType = 'ip' | 'domain' | 'local' | 'cidr' | 'list';

export type Purpose =
  | 'ping'
  | 'ports'
  | 'services'
  | 'specific-ports'
  | 'inventory'
  | 'exposure'
  | 'defensive';

export type PortScope =
  | 'common'
  | 'top100'
  | 'top1000'
  | 'specific'
  | 'port-list'
  | 'range'
  | 'all-tcp';

export type ServiceDetection = 'none' | 'basic' | 'detailed';

export type OSDetection = 'none' | 'yes';

export type Speed = 'very-conservative' | 'conservative' | 'normal' | 'fast' | 'unknown';

export type RiskTolerance = 'low' | 'medium' | 'high' | 'unknown';

export type Environment = 'production' | 'preproduction' | 'lab' | 'home' | 'educational';

export type OutputFormat = 'stdout' | 'text' | 'xml' | 'all';

// ─── Wizard state ─────────────────────────────────────────────────────────────

export interface WizardAnswers {
  targetType: TargetType;
  targetValue: string;
  purpose: Purpose[];
  portScope: PortScope;
  portValue: string;
  serviceDetection: ServiceDetection;
  osDetection: OSDetection;
  speed: Speed;
  riskTolerance: RiskTolerance;
  environment: Environment;
  outputFormat: OutputFormat;
  outputFile: string;
}

export const defaultWizardAnswers: WizardAnswers = {
  targetType: 'ip',
  targetValue: '',
  purpose: ['ports'],
  portScope: 'top1000',
  portValue: '',
  serviceDetection: 'none',
  osDetection: 'none',
  speed: 'conservative',
  riskTolerance: 'low',
  environment: 'lab',
  outputFormat: 'stdout',
  outputFile: '',
};

// ─── Authorization ────────────────────────────────────────────────────────────

export interface AuthorizationData {
  confirmOwnership: boolean;
  confirmScope: boolean;
  confirmEffects: boolean;
  confirmNoMisuse: boolean;
  ticketNumber: string;
  authReference: string;
  projectName: string;
  authDate: string;
}

// ─── Command generation ───────────────────────────────────────────────────────

export interface CommandArgDetail {
  flag: string;
  value?: string;
  description: string;
  impact: string;
  requirements?: string;
  warnings?: string[];
}

export interface GeneratedCommand {
  command: string;
  args: CommandArgDetail[];
  target: string;
}

// ─── Risk ─────────────────────────────────────────────────────────────────────

export type RiskScore = 'low' | 'medium' | 'high';

export interface RiskAssessment {
  score: RiskScore;
  numericScore: number;
  factors: string[];
  recommendations: string[];
  requiresConfirmation: boolean;
  blockedReason?: string;
}

// ─── App navigation ───────────────────────────────────────────────────────────

export type AppScreen = 'landing' | 'authorization' | 'wizard' | 'result';

// ─── Validation result ────────────────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean;
  error?: string;
}
