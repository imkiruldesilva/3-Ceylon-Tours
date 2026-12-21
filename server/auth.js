import crypto from 'node:crypto';
import { db } from './db.js';

const SESSION_COOKIE = 'ct3_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const RATE_LIMIT_MAX_ATTEMPTS = 6;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_LOCK_MS = 15 * 60 * 1000; // 15 minutes

// Ephemeral fallback secret if none configured in env (persisted warning logged at startup)
const runtimeSecret = process.env.SESSION_SECRET || crypto.randomBytes(48).toString('hex');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${key.toString('hex')}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexKey] = parts;
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  const expected = Buffer.from(hexKey, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashSessionToken(token) {
  return crypto.createHmac('sha256', runtimeSecret).update(token).digest('hex');
}

export function createSession(userId) {
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = Date.now() + SESSION_TTL_MS;
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    tokenHash,
    userId,
    expiresAt
  );
  return { rawToken, expiresAt };
}

export function destroySession(rawToken) {
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken);
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
}

export function destroyAllUserSessions(userId) {
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
}

export function getSessionUser(rawToken) {
  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);
  const row = db
    .prepare(`
      SELECT u.id, u.username, u.role, u.display_name, u.must_change_password, s.expires_at
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?
    `)
    .get(tokenHash);

  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    display_name: row.display_name,
    must_change_password: Boolean(row.must_change_password),
  };
}

export function setSessionCookie(res, rawToken, expiresAt) {
  res.cookie(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.FORCE_SECURE_COOKIE === 'true',
    expires: new Date(expiresAt),
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.[SESSION_COOKIE];
  const user = getSessionUser(token);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  req.user = user;
  req.sessionToken = token;
  next();
}

export function checkLoginRateLimit(key) {
  const now = Date.now();
  const row = db.prepare('SELECT attempts, locked_until, updated_at FROM login_attempts WHERE key = ?').get(key);
  if (!row) return { allowed: true, remaining: RATE_LIMIT_MAX_ATTEMPTS };
  if (row.locked_until > now) {
    const retryAfterSec = Math.ceil((row.locked_until - now) / 1000);
    return { allowed: false, retryAfterSec };
  }
  if (now - row.updated_at > RATE_LIMIT_WINDOW_MS) {
    db.prepare('DELETE FROM login_attempts WHERE key = ?').run(key);
    return { allowed: true, remaining: RATE_LIMIT_MAX_ATTEMPTS };
  }
  return { allowed: true, remaining: Math.max(0, RATE_LIMIT_MAX_ATTEMPTS - row.attempts) };
}

export function recordLoginFailure(key) {
  const now = Date.now();
  const row = db.prepare('SELECT attempts, updated_at FROM login_attempts WHERE key = ?').get(key);
  let attempts = 1;
  if (row && now - row.updated_at <= RATE_LIMIT_WINDOW_MS) {
    attempts = row.attempts + 1;
  }
  const lockedUntil = attempts >= RATE_LIMIT_MAX_ATTEMPTS ? now + RATE_LIMIT_LOCK_MS : 0;
  db.prepare(`
    INSERT INTO login_attempts (key, attempts, locked_until, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      attempts = excluded.attempts,
      locked_until = excluded.locked_until,
      updated_at = excluded.updated_at
  `).run(key, attempts, lockedUntil, now);
  return { attempts, lockedUntil };
}

export function clearLoginFailures(key) {
  db.prepare('DELETE FROM login_attempts WHERE key = ?').run(key);
}

export function cleanupExpiredSessions() {
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  db.prepare('DELETE FROM login_attempts WHERE updated_at < ? AND locked_until < ?').run(
    Date.now() - RATE_LIMIT_WINDOW_MS,
    Date.now()
  );
}

export { SESSION_COOKIE };
