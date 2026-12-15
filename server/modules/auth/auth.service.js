import crypto from 'crypto';
import * as authRepository from './auth.repository.js';
import { hashPassword, comparePassword } from '../../utils/hashUtils.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/tokenUtils.js';
import ApiError from '../../utils/ApiError.js';
import { enqueueEmail } from '../../queues/email.queue.js';

// In-memory refresh token store placeholder — replace with Redis in production
// Key: userId string, Value: Set of refresh tokens
const refreshTokenStore = new Map();

export const register = async ({ name, email, password }) => {
  const existing = await authRepository.findByEmail(email);
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const passwordHash = await hashPassword(password);
  const user = await authRepository.createUser({ name, email, passwordHash });

  // Enqueue welcome / verification email
  await enqueueEmail('email:welcome', { userId: user._id.toString(), email, name });

  const accessToken = signAccessToken({ userId: user._id });
  const refreshToken = signRefreshToken({ userId: user._id });
  _storeRefreshToken(user._id.toString(), refreshToken);

  return { accessToken, refreshToken, user: _safeUser(user) };
};

export const login = async ({ email, password }) => {
  const user = await authRepository.findByEmail(email);
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) throw new ApiError(401, 'Invalid email or password');

  const accessToken = signAccessToken({ userId: user._id });
  const refreshToken = signRefreshToken({ userId: user._id });
  _storeRefreshToken(user._id.toString(), refreshToken);

  return { accessToken, refreshToken, user: _safeUser(user) };
};

export const logout = async (userId, refreshToken) => {
  _removeRefreshToken(userId.toString(), refreshToken);
};

export const refreshSession = async (refreshToken) => {
  const payload = verifyRefreshToken(refreshToken);
  const userId = payload.userId;

  const stored = refreshTokenStore.get(userId);
  if (!stored?.has(refreshToken)) {
    throw new ApiError(401, 'Refresh token is invalid or has been revoked');
  }

  // Rotate: remove old, issue new
  _removeRefreshToken(userId, refreshToken);
  const newAccessToken = signAccessToken({ userId });
  const newRefreshToken = signRefreshToken({ userId });
  _storeRefreshToken(userId, newRefreshToken);

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const forgotPassword = async (email) => {
  const user = await authRepository.findByEmail(email);
  // Silent if user not found — do not leak whether email exists
  if (!user) return;

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await authRepository.updateUser(user._id, {
    passwordResetToken: tokenHash,
    passwordResetExpires: expiresAt,
  });

  await enqueueEmail('email:password_reset', {
    email: user.email,
    name: user.name,
    token: rawToken,
  });
};

export const resetPassword = async ({ token, newPassword }) => {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await authRepository.findByResetToken(tokenHash);
  if (!user || user.passwordResetExpires < new Date()) {
    throw new ApiError(400, 'Reset token is invalid or has expired');
  }

  const passwordHash = await hashPassword(newPassword);
  await authRepository.updateUser(user._id, {
    passwordHash,
    passwordResetToken: null,
    passwordResetExpires: null,
  });

  // Invalidate all refresh tokens on password reset
  refreshTokenStore.delete(user._id.toString());
};

// ─── Helpers ────────────────────────────────────────────────────────────────

const _safeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  emailVerified: user.emailVerified,
  avatarUrl: user.avatarUrl,
  createdAt: user.createdAt,
});

const _storeRefreshToken = (userId, token) => {
  if (!refreshTokenStore.has(userId)) refreshTokenStore.set(userId, new Set());
  refreshTokenStore.get(userId).add(token);
};

const _removeRefreshToken = (userId, token) => {
  refreshTokenStore.get(userId)?.delete(token);
};
