import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import axios from 'axios';
import { User } from '../models/User';
import { config } from '../config/config';
import { AppError, asyncHandler } from '../utils/errorHandler';
import { sendEmail, passwordResetEmail } from '../utils/email';
import { AuthRequest } from '../types';
import { z } from 'zod';

const registerSchema = z.object({
  fullName: z.string().min(2).max(100).trim(),
  email: z.string().email().toLowerCase().trim(),
  password: z
    .string()
    .min(8)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
      message: 'Password must contain uppercase, lowercase, number, and special character',
    }),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

const loginSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
  password: z.string().min(1),
});

const signToken = (id: string, role: string): string =>
  jwt.sign({ id, role }, config.jwt.secret, { expiresIn: config.jwt.expiresIn } as any);

const signRefreshToken = (id: string): string =>
  jwt.sign({ id }, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpiresIn } as any);

const userPayload = (user: any) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  provider: user.provider,
  isEmailVerified: user.isEmailVerified,
});

// ── Register ──────────────────────────────────────────────────────────────────

export const register = asyncHandler(async (req: Request, res: Response) => {
  const validated = registerSchema.parse(req.body);
  const existing = await User.findOne({ email: validated.email });
  if (existing) throw new AppError('Email already registered', 409);

  const user = await User.create({
    fullName: validated.fullName,
    email: validated.email,
    passwordHash: validated.password,
    provider: 'local',
    isEmailVerified: true, // no verification required
  });

  const token = signToken(user._id.toString(), user.role);
  const refreshToken = signRefreshToken(user._id.toString());
  await User.findByIdAndUpdate(user._id, { refreshToken, lastLogin: new Date() });

  res.status(201).json({ success: true, token, refreshToken, user: userPayload(user) });
});

// ── Login ─────────────────────────────────────────────────────────────────────

export const login = asyncHandler(async (req: Request, res: Response) => {
  const validated = loginSchema.parse(req.body);
  const user = await User.findOne({ email: validated.email }).select('+passwordHash');

  if (!user || !(await user.comparePassword(validated.password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.provider === 'google') {
    throw new AppError('This account uses Google sign-in. Please use "Continue with Google".', 400);
  }

  const token = signToken(user._id.toString(), user.role);
  const refreshToken = signRefreshToken(user._id.toString());
  await User.findByIdAndUpdate(user._id, { refreshToken, lastLogin: new Date() });

  res.json({ success: true, token, refreshToken, user: userPayload(user) });
});

// ── Google OAuth ──────────────────────────────────────────────────────────────

export const googleAuth = asyncHandler(async (req: Request, res: Response) => {
  const { credential } = req.body;
  if (!credential) throw new AppError('Google credential required', 400);

  let googleUser: { sub: string; email: string; name: string; picture: string; email_verified: boolean };
  try {
    const { data } = await axios.get(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
    googleUser = data;
  } catch {
    throw new AppError('Invalid Google credential', 401);
  }

  if (!googleUser.email_verified) throw new AppError('Google account email is not verified', 400);

  let user = await User.findOne({ $or: [{ googleId: googleUser.sub }, { email: googleUser.email }] });

  if (!user) {
    user = await User.create({
      fullName: googleUser.name,
      email: googleUser.email,
      googleId: googleUser.sub,
      avatar: googleUser.picture,
      provider: 'google',
      isEmailVerified: true,
      role: 'educator',
    });
  } else {
    user.googleId = googleUser.sub;
    user.avatar = googleUser.picture;
    if (!user.isEmailVerified) user.isEmailVerified = true;
    if (!user.fullName) user.fullName = googleUser.name;
    user.lastLogin = new Date();
    await user.save();
  }

  const token = signToken(user._id.toString(), user.role);
  const refreshToken = signRefreshToken(user._id.toString());
  await User.findByIdAndUpdate(user._id, { refreshToken, lastLogin: new Date() });

  res.json({ success: true, token, refreshToken, user: userPayload(user) });
});

// ── Logout ────────────────────────────────────────────────────────────────────

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (req.user) await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
  res.json({ success: true, message: 'Logged out successfully' });
});

// ── Refresh Token ─────────────────────────────────────────────────────────────

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken: token } = req.body;
  if (!token) throw new AppError('Refresh token required', 400);

  const decoded = jwt.verify(token, config.jwt.refreshSecret) as { id: string };
  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) throw new AppError('Invalid refresh token', 401);

  const newToken = signToken(user._id.toString(), user.role);
  const newRefreshToken = signRefreshToken(user._id.toString());
  await User.findByIdAndUpdate(user._id, { refreshToken: newRefreshToken });

  res.json({ success: true, token: newToken, refreshToken: newRefreshToken });
});

// ── Forgot / Reset Password ───────────────────────────────────────────────────

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase().trim() });
  if (!user) {
    res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
    return;
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

  await User.findByIdAndUpdate(user._id, {
    passwordResetToken: hashedToken,
    passwordResetExpires: new Date(Date.now() + 3600000),
  });

  const resetUrl = `${config.frontendUrl}/reset-password?token=${resetToken}`;
  await sendEmail(user.email, 'CurricuForge – Password Reset', passwordResetEmail(resetUrl));
  res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body;
  if (!token || !password) throw new AppError('Token and password required', 400);

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordHash');

  if (!user) throw new AppError('Invalid or expired reset token', 400);

  z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/).parse(password);
  user.passwordHash = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.json({ success: true, message: 'Password reset successfully' });
});

// ── Profile ───────────────────────────────────────────────────────────────────

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user?._id);
  res.json({ success: true, user });
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { fullName } = req.body;
  const user = await User.findByIdAndUpdate(req.user?._id, { fullName }, { new: true, runValidators: true });
  res.json({ success: true, user });
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError('Current and new password required', 400);

  const user = await User.findById(req.user?._id).select('+passwordHash');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect', 401);
  }

  z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/).parse(newPassword);
  user.passwordHash = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password changed successfully' });
});
