import crypto from 'crypto';

export const OWNER_COOKIE_NAME = 'jg_owner_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export function isAuthConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

export function isStorageConfigured() {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN && process.env.BLOB_READ_WRITE_TOKEN.trim().length > 0
  );
}

function getSigningSecret() {
  if (process.env.GALLERY_AUTH_SECRET && process.env.GALLERY_AUTH_SECRET.trim().length > 0) {
    return process.env.GALLERY_AUTH_SECRET.trim();
  }
  const base = process.env.ADMIN_PASSWORD || '';
  return crypto.createHmac('sha256', 'jg-gallery-session-key-v1').update(base).digest('hex');
}

export function verifyOwnerPassword(candidatePassword) {
  if (!isAuthConfigured() || typeof candidatePassword !== 'string') {
    return false;
  }
  const expectedHash = crypto
    .createHash('sha256')
    .update(process.env.ADMIN_PASSWORD.trim())
    .digest();
  const actualHash = crypto
    .createHash('sha256')
    .update(candidatePassword.trim())
    .digest();
  return crypto.timingSafeEqual(expectedHash, actualHash);
}

export function createOwnerSessionToken() {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'owner',
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
      nonce: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');

  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${signature}`;
}

export function verifyOwnerSessionToken(token) {
  if (!isAuthConfigured() || !token || typeof token !== 'string') {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, providedSig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed?.role === 'owner' && typeof parsed?.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isOwnerRequestAuthenticated(request) {
  try {
    const token = request?.cookies?.get(OWNER_COOKIE_NAME)?.value;
    return verifyOwnerSessionToken(token);
  } catch {
    return false;
  }
}

export function getSessionCookieOptions(maxAge = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}
