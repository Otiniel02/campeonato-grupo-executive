import crypto from 'node:crypto';

export const SESSION_COOKIE_NAME = 'exec_session';
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 dias
export const RESET_CODE_TTL_MS = 1000 * 60 * 15; // 15 minutos

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function generateResetCode() {
  const num = crypto.randomInt(100000, 999999);
  return String(num);
}

export function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  const parts = String(cookieHeader).split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(value);
      } catch {
        result[key] = value;
      }
    }
  }
  return result;
}

export function isSecureRequest(req) {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  const proto = String(req?.headers?.['x-forwarded-proto'] || '').toLowerCase();
  if (proto.includes('https')) return true;
  return Boolean(req?.socket?.encrypted);
}

export function buildSessionCookie(
  token,
  maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1000),
  secure = false
) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

export function buildClearSessionCookie(secure = false) {
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

export function validateEmail(email) {
  const cleaned = String(email || '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned);
}

export function validatePasswordStrength(password) {
  const pwd = String(password || '');
  if (pwd.length < 8) {
    return 'A palavra-passe deve ter pelo menos 8 caracteres.';
  }
  if (!/[A-Za-zÀ-ÿ]/.test(pwd) || !/[0-9]/.test(pwd)) {
    return 'A palavra-passe deve incluir pelo menos uma letra e um número.';
  }
  return null;
}
