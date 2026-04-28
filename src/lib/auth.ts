// Uses Web Crypto API — compatible with both Edge Runtime (proxy.ts) and Node.js (API routes)

const SECRET = process.env.AUTH_SECRET || 'change-this-in-production';
export const COOKIE_NAME = 'ngo_session';

async function getKey(): Promise<CryptoKey> {
  const raw = new TextEncoder().encode(SECRET);
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

function toBase64url(bytes: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function fromBase64url(str: string): string {
  return atob(str.replace(/-/g, '+').replace(/_/g, '/'));
}

export async function signToken(username: string): Promise<string> {
  const payload = `${username}:${Date.now()}`;
  const key     = await getKey();
  const sig     = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const sigHex  = [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
  return toBase64url(new TextEncoder().encode(`${payload}::${sigHex}`));
}

export async function verifyToken(token: string): Promise<boolean> {
  try {
    const decoded = fromBase64url(token);
    const sepIdx  = decoded.lastIndexOf('::');
    if (sepIdx < 0) return false;
    const payload = decoded.slice(0, sepIdx);
    const sigHex  = decoded.slice(sepIdx + 2);
    const sigBytes = new Uint8Array((sigHex.match(/.{2}/g) ?? []).map(b => parseInt(b, 16)));
    const key     = await getKey();
    return crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(payload));
  } catch {
    return false;
  }
}

export function checkCredentials(username: string, password: string): boolean {
  const validUser = process.env.ADMIN_USERNAME || 'admin';
  const validPass = process.env.ADMIN_PASSWORD || 'change-me';
  // Both sides must be same length for the XOR comparison to be meaningful;
  // fall through to false if lengths differ.
  if (username.length !== validUser.length || password.length !== validPass.length) return false;
  let diff = 0;
  for (let i = 0; i < username.length; i++) diff |= username.charCodeAt(i) ^ validUser.charCodeAt(i);
  for (let i = 0; i < password.length; i++) diff |= password.charCodeAt(i) ^ validPass.charCodeAt(i);
  return diff === 0;
}
