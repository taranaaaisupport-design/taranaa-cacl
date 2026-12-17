import { create, all, type MathJsInstance } from 'mathjs';

export type AngleMode = 'DEG' | 'RAD' | 'GRAD';

export type MathErrorCode =
  | 'DIVISION_BY_ZERO'
  | 'SYNTAX_ERROR'
  | 'DOMAIN_ERROR'
  | 'OVERFLOW'
  | 'INCOMPLETE'
  | 'UNKNOWN';

export interface EvalResult {
  ok: boolean;
  value: number | null;
  formatted: string;
  errorCode: MathErrorCode | null;
  errorMessage: string | null;
}

const math: MathJsInstance = create(all, {
  number: 'number',
  precision: 14,
});

function toRadians(value: number, mode: AngleMode): number {
  if (mode === 'DEG') return (value * Math.PI) / 180;
  if (mode === 'GRAD') return (value * Math.PI) / 200;
  return value;
}

function fromRadians(rad: number, mode: AngleMode): number {
  if (mode === 'DEG') return (rad * 180) / Math.PI;
  if (mode === 'GRAD') return (rad * 200) / Math.PI;
  return rad;
}

function isRightAngleOddMultiple(value: number, mode: AngleMode): boolean {
  if (mode === 'DEG') {
    const mod = ((value % 180) + 180) % 180;
    return Math.abs(mod - 90) < 1e-12;
  }
  if (mode === 'GRAD') {
    const mod = ((value % 200) + 200) % 200;
    return Math.abs(mod - 100) < 1e-12;
  }
  // RAD: check odd multiples of pi/2
  const halfPiRatio = value / (Math.PI / 2);
  const rounded = Math.round(halfPiRatio);
  return Math.abs(rounded % 2) === 1 && Math.abs(halfPiRatio - rounded) < 1e-12;
}

/**
 * Cleans IEEE-754 floating point artifacts (e.g. 0.1 + 0.2 -> 0.3, cos(90deg) -> 0)
 */
export function cleanNumber(val: number): number {
  if (!Number.isFinite(val)) return val;
  if (Math.abs(val) < 1e-13) return 0;
  // Format with 12 significant digits to eliminate 0.30000000000000004 artifacts
  const formatted = math.format(val, { precision: 12 });
  const parsed = Number(formatted);
  return Object.is(parsed, -0) ? 0 : parsed;
}

export function formatDisplayNumber(val: number): string {
  if (!Number.isFinite(val)) {
    return val > 0 ? 'Infinity' : val < 0 ? '-Infinity' : 'NaN';
  }
  const cleaned = cleanNumber(val);
  if (cleaned === 0) return '0';

  const abs = Math.abs(cleaned);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-9)) {
    return math.format(cleaned, { notation: 'exponential', precision: 10 });
  }
  return math.format(cleaned, { notation: 'auto', precision: 12, lowerExp: -9, upperExp: 12 });
}

/**
 * Normalizes user-friendly display tokens into mathjs-compatible syntax.
 */
export function normalizeExpression(raw: string): string {
  let expr = raw.trim();
  if (!expr) return '';

  // Visual operators & constants
  expr = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/φ/g, 'phi')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/√\(/g, 'sqrt(')
    .replace(/∛\(/g, 'cbrt(')
    .replace(/√(\d+(?:\.\d+)?)/g, 'sqrt($1)')
    .replace(/∛(\d+(?:\.\d+)?)/g, 'cbrt($1)');

  // Replace ANS case-insensitively when standalone identifier
  expr = expr.replace(/\bANS\b/gi, 'ans');

  // Support comma-separated nCr / nPr if entered as nCr(5,2) or infix if needed
  return expr;
}

/**
 * Checks whether an expression is clearly unfinished while typing (trailing operator, open paren).
 */
export function isLikelyIncomplete(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;

  // Trailing binary operator or open parenthesis or comma
  if (/[+\-*/^×÷−,(]$/.test(trimmed)) return true;
  if (/\bmod$/i.test(trimmed)) return true;

  // Unbalanced opening parentheses
  let depth = 0;
  for (const ch of trimmed) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
  }
  if (depth > 0) return true;

  return false;
}

function buildScope(angleMode: AngleMode, ans: number) {
  return {
    ans,
    phi: (1 + Math.sqrt(5)) / 2,
    sin: (x: number) => {
      if (typeof x !== 'number') throw new Error('DOMAIN_ERROR');
      return cleanNumber(Math.sin(toRadians(x, angleMode)));
    },
    cos: (x: number) => {
      if (typeof x !== 'number') throw new Error('DOMAIN_ERROR');
      return cleanNumber(Math.cos(toRadians(x, angleMode)));
    },
    tan: (x: number) => {
      if (typeof x !== 'number') throw new Error('DOMAIN_ERROR');
      if (isRightAngleOddMultiple(x, angleMode)) {
        throw new Error('DOMAIN_ERROR: tan undefined at asymptote');
      }
      return cleanNumber(Math.tan(toRadians(x, angleMode)));
    },
    asin: (x: number) => {
      if (typeof x !== 'number' || x < -1 || x > 1) {
        throw new Error('DOMAIN_ERROR: asin input must be between -1 and 1');
      }
      return cleanNumber(fromRadians(Math.asin(x), angleMode));
    },
    acos: (x: number) => {
      if (typeof x !== 'number' || x < -1 || x > 1) {
        throw new Error('DOMAIN_ERROR: acos input must be between -1 and 1');
      }
      return cleanNumber(fromRadians(Math.acos(x), angleMode));
    },
    atan: (x: number) => {
      if (typeof x !== 'number') throw new Error('DOMAIN_ERROR');
      return cleanNumber(fromRadians(Math.atan(x), angleMode));
    },
    sinh: (x: number) => cleanNumber(Math.sinh(x)),
    cosh: (x: number) => cleanNumber(Math.cosh(x)),
    tanh: (x: number) => cleanNumber(Math.tanh(x)),
    asinh: (x: number) => cleanNumber(Math.asinh(x)),
    acosh: (x: number) => {
      if (x < 1) throw new Error('DOMAIN_ERROR: acosh input must be >= 1');
      return cleanNumber(Math.acosh(x));
    },
    atanh: (x: number) => {
      if (x <= -1 || x >= 1) throw new Error('DOMAIN_ERROR: atanh input must be between -1 and 1');
      return cleanNumber(Math.atanh(x));
    },
    log: (x: number, base?: number) => {
      if (typeof x !== 'number' || x <= 0) {
        throw new Error('DOMAIN_ERROR: logarithm undefined for <= 0');
      }
      if (base !== undefined) {
        if (base <= 0 || base === 1) throw new Error('DOMAIN_ERROR: invalid log base');
        return cleanNumber(Math.log(x) / Math.log(base));
      }
      return cleanNumber(Math.log10(x));
    },
    ln: (x: number) => {
      if (typeof x !== 'number' || x <= 0) {
        throw new Error('DOMAIN_ERROR: ln undefined for <= 0');
      }
      return cleanNumber(Math.log(x));
    },
    exp: (x: number) => cleanNumber(Math.exp(x)),
    sqrt: (x: number) => {
      if (typeof x !== 'number' || x < 0) {
        throw new Error('DOMAIN_ERROR: sqrt of negative number');
      }
      return cleanNumber(Math.sqrt(x));
    },
    cbrt: (x: number) => cleanNumber(Math.cbrt(x)),
    nthRoot: (x: number, n: number) => {
      if (typeof x !== 'number' || typeof n !== 'number' || n === 0) {
        throw new Error('DOMAIN_ERROR: invalid root index');
      }
      if (x < 0 && Math.abs(n % 2) !== 1) {
        throw new Error('DOMAIN_ERROR: even root of negative number');
      }
      if (x < 0) {
        return cleanNumber(-Math.pow(-x, 1 / n));
      }
      return cleanNumber(Math.pow(x, 1 / n));
    },
    abs: (x: number) => cleanNumber(Math.abs(x)),
    nCr: (n: number, r: number) => {
      if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
        throw new Error('DOMAIN_ERROR: invalid nCr arguments');
      }
      return cleanNumber(Number(math.combinations(n, r)));
    },
    nPr: (n: number, r: number) => {
      if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
        throw new Error('DOMAIN_ERROR: invalid nPr arguments');
      }
      return cleanNumber(Number(math.permutations(n, r)));
    },
    fact: (n: number) => {
      if (!Number.isInteger(n) || n < 0) {
        throw new Error('DOMAIN_ERROR: factorial requires non-negative integer');
      }
      if (n > 170) throw new Error('OVERFLOW');
      return cleanNumber(Number(math.factorial(n)));
    },
  };
}

function classifyError(err: unknown): { code: MathErrorCode; message: string } {
  const rawMsg = err instanceof Error ? err.message : String(err);
  const lower = rawMsg.toLowerCase();

  if (lower.includes('division by zero') || lower.includes('divide by zero')) {
    return { code: 'DIVISION_BY_ZERO', message: 'Division by zero is undefined' };
  }
  if (lower.includes('overflow') || lower.includes('infinity')) {
    return { code: 'OVERFLOW', message: 'Result exceeds numeric range' };
  }
  if (lower.includes('domain_error') || lower.includes('non-negative') || lower.includes('complex')) {
    return { code: 'DOMAIN_ERROR', message: 'Math domain error (invalid input)' };
  }
  if (
    lower.includes('unexpected') ||
    lower.includes('parenthesis') ||
    lower.includes('syntax') ||
    lower.includes('undefined symbol') ||
    lower.includes('expected') ||
    lower.includes('value expected')
  ) {
    return { code: 'SYNTAX_ERROR', message: 'Invalid expression syntax' };
  }
  return { code: 'UNKNOWN', message: 'Unable to evaluate expression' };
}

export function evaluateExpression(
  rawExpression: string,
  options: { angleMode: AngleMode; ans: number; isPreview?: boolean }
): EvalResult {
  const { angleMode, ans, isPreview = false } = options;

  if (!rawExpression.trim()) {
    return { ok: true, value: null, formatted: '', errorCode: null, errorMessage: null };
  }

  // During live typing preview, skip error display if user is mid-expression (unless division by zero is already formed)
  if (isPreview && isLikelyIncomplete(rawExpression)) {
    return { ok: true, value: null, formatted: '', errorCode: 'INCOMPLETE', errorMessage: null };
  }

  const normalized = normalizeExpression(rawExpression);

  try {
    const scope = buildScope(angleMode, ans);
    const rawResult = math.evaluate(normalized, scope);

    if (typeof rawResult === 'function' || rawResult === undefined || rawResult === null) {
      return {
        ok: false,
        value: null,
        formatted: '',
        errorCode: 'SYNTAX_ERROR',
        errorMessage: 'Invalid expression syntax',
      };
    }

    // Handle mathjs Complex numbers or BigNumbers/Matrices safely
    if (typeof rawResult === 'object' && 're' in rawResult && 'im' in rawResult) {
      return {
        ok: false,
        value: null,
        formatted: '',
        errorCode: 'DOMAIN_ERROR',
        errorMessage: 'Math domain error (non-real result)',
      };
    }

    const num = Number(rawResult);

    if (Number.isNaN(num)) {
      return {
        ok: false,
        value: null,
        formatted: '',
        errorCode: 'DOMAIN_ERROR',
        errorMessage: 'Math domain error (undefined)',
      };
    }

    if (!Number.isFinite(num)) {
      // Check if likely division by zero vs overflow
      const hasZeroDivisor = /\/\s*0(?:\.0+)?(?:\D|$)/.test(normalized) || /\/\s*\(\s*0\s*\)/.test(normalized);
      if (hasZeroDivisor) {
        return {
          ok: false,
          value: null,
          formatted: '',
          errorCode: 'DIVISION_BY_ZERO',
          errorMessage: 'Division by zero is undefined',
        };
      }
      return {
        ok: false,
        value: null,
        formatted: '',
        errorCode: 'OVERFLOW',
        errorMessage: 'Result exceeds numeric range',
      };
    }

    const cleaned = cleanNumber(num);
    return {
      ok: true,
      value: cleaned,
      formatted: formatDisplayNumber(cleaned),
      errorCode: null,
      errorMessage: null,
    };
  } catch (err) {
    const classified = classifyError(err);
    return {
      ok: false,
      value: null,
      formatted: '',
      errorCode: classified.code,
      errorMessage: classified.message,
    };
  }
}
