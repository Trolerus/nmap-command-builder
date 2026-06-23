import {
  isValidIPv4,
  isValidIPv6,
  isValidHostname,
  isValidCIDR,
  isValidPort,
  isValidPortList,
  isValidPortRange,
  isValidFilename,
  validateTarget,
  hasShellChars,
} from '../src/lib/validators';

describe('IPv4 validation', () => {
  test('accepts valid IPv4 addresses', () => {
    expect(isValidIPv4('192.168.1.1')).toBe(true);
    expect(isValidIPv4('10.0.0.1')).toBe(true);
    expect(isValidIPv4('172.16.254.1')).toBe(true);
    expect(isValidIPv4('192.0.2.10')).toBe(true);   // RFC 5737 documentation range
    expect(isValidIPv4('0.0.0.0')).toBe(true);
    expect(isValidIPv4('255.255.255.255')).toBe(true);
  });

  test('rejects invalid IPv4 addresses', () => {
    expect(isValidIPv4('256.0.0.1')).toBe(false);
    expect(isValidIPv4('192.168.1')).toBe(false);
    expect(isValidIPv4('192.168.1.1.1')).toBe(false);
    expect(isValidIPv4('')).toBe(false);
    expect(isValidIPv4('abc.def.ghi.jkl')).toBe(false);
    expect(isValidIPv4('192.168.001.1')).toBe(false);
  });
});

describe('Hostname validation', () => {
  test('accepts valid hostnames and domains', () => {
    expect(isValidHostname('example.com')).toBe(true);
    expect(isValidHostname('sub.example.com')).toBe(true);
    expect(isValidHostname('my-server')).toBe(true);
    expect(isValidHostname('localhost')).toBe(true);
    expect(isValidHostname('server01')).toBe(true);
  });

  test('rejects invalid hostnames', () => {
    expect(isValidHostname('')).toBe(false);
    expect(isValidHostname('-invalid')).toBe(false);
    expect(isValidHostname('invalid-')).toBe(false);
    expect(isValidHostname('a'.repeat(254))).toBe(false);
  });

  test('rejects full URLs as hostnames', () => {
    const result = validateTarget('domain', 'https://example.com/path?q=1');
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/protocolo|ruta/i);
  });
});

describe('CIDR validation', () => {
  test('accepts valid CIDR ranges with prefix >= 16', () => {
    expect(isValidCIDR('192.168.1.0/24')).toBe(true);
    expect(isValidCIDR('10.0.0.0/16')).toBe(true);
    expect(isValidCIDR('172.16.0.0/20')).toBe(true);
  });

  test('rejects overly broad CIDR ranges (prefix < 16)', () => {
    expect(isValidCIDR('10.0.0.0/8')).toBe(false);
    expect(isValidCIDR('192.168.0.0/15')).toBe(false);
    expect(isValidCIDR('0.0.0.0/0')).toBe(false);
  });

  test('rejects invalid CIDR notation', () => {
    expect(isValidCIDR('192.168.1.0')).toBe(false);
    expect(isValidCIDR('192.168.1.0/33')).toBe(false);
    expect(isValidCIDR('300.168.1.0/24')).toBe(false);
    expect(isValidCIDR('abc/24')).toBe(false);
  });
});

describe('Port validation', () => {
  test('accepts valid port numbers', () => {
    expect(isValidPort('1')).toBe(true);
    expect(isValidPort('80')).toBe(true);
    expect(isValidPort('443')).toBe(true);
    expect(isValidPort('65535')).toBe(true);
    expect(isValidPort('8080')).toBe(true);
  });

  test('rejects out-of-range ports', () => {
    expect(isValidPort('0')).toBe(false);
    expect(isValidPort('65536')).toBe(false);
    expect(isValidPort('-1')).toBe(false);
    expect(isValidPort('99999')).toBe(false);
  });

  test('rejects non-numeric port values', () => {
    expect(isValidPort('abc')).toBe(false);
    expect(isValidPort('80.0')).toBe(false);
    expect(isValidPort('')).toBe(false);
  });

  test('accepts valid port lists', () => {
    expect(isValidPortList('80,443')).toBe(true);
    expect(isValidPortList('22,80,443,8080,8443')).toBe(true);
    expect(isValidPortList('1')).toBe(true);
  });

  test('rejects invalid port lists', () => {
    expect(isValidPortList('80,65536')).toBe(false);
    expect(isValidPortList('80,abc')).toBe(false);
    expect(isValidPortList('')).toBe(false);
  });

  test('accepts valid port ranges', () => {
    expect(isValidPortRange('1-1000')).toBe(true);
    expect(isValidPortRange('80-90')).toBe(true);
    expect(isValidPortRange('1-65535')).toBe(false); // too large (> 10000)
    expect(isValidPortRange('100-200')).toBe(true);
  });

  test('rejects invalid port ranges', () => {
    expect(isValidPortRange('1000-80')).toBe(false); // reversed
    expect(isValidPortRange('80')).toBe(false);
    expect(isValidPortRange('80-')).toBe(false);
    expect(isValidPortRange('abc-def')).toBe(false);
  });
});

describe('Filename validation', () => {
  test('accepts valid filenames', () => {
    expect(isValidFilename('resultado_nmap').valid).toBe(true);
    expect(isValidFilename('scan-2024').valid).toBe(true);
    expect(isValidFilename('SCAN01').valid).toBe(true);
    expect(isValidFilename('').valid).toBe(true); // optional field
  });

  test('rejects dangerous filenames', () => {
    expect(isValidFilename('../etc/passwd').valid).toBe(false);
    expect(isValidFilename('file name').valid).toBe(false);
    expect(isValidFilename('file;name').valid).toBe(false);
    expect(isValidFilename('file|name').valid).toBe(false);
    expect(isValidFilename('a'.repeat(51)).valid).toBe(false);
  });
});

describe('Target validation', () => {
  test('accepts valid IP as target', () => {
    const r = validateTarget('ip', '192.0.2.10');
    expect(r.valid).toBe(true);
  });

  test('accepts valid domain as target', () => {
    const r = validateTarget('domain', 'example.com');
    expect(r.valid).toBe(true);
  });

  test('accepts valid CIDR as target', () => {
    const r = validateTarget('cidr', '192.168.1.0/24');
    expect(r.valid).toBe(true);
  });

  test('rejects empty target', () => {
    const r = validateTarget('ip', '');
    expect(r.valid).toBe(false);
  });

  test('rejects list with too many targets', () => {
    const tooMany = Array(11).fill('192.0.2.1').join(',');
    const r = validateTarget('list', tooMany);
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/máximo 10/i);
  });

  test('accepts valid list of targets', () => {
    const r = validateTarget('list', '192.0.2.1, 192.0.2.2, 192.0.2.3');
    expect(r.valid).toBe(true);
  });
});
