import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db/store.js';
import {
  AuthenticatedRequest,
  authenticate,
  clearAuthCookie,
  optionalAuthenticate,
  setAuthCookie,
  signAuthToken,
} from '../middleware/auth.js';
import { DEFAULT_AVATAR_CONFIG } from '../../src/components/avatar/avatarOptions.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(80),
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(30)
      .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
    email: z.string().trim().email('Valid email required'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    confirmPassword: z.string(),
    accountType: z.enum(['freelancer', 'client']),
    termsAccepted: z.boolean().refine((v) => v === true, 'You must accept the terms of service'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z.string().trim().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
});

router.post('/register', authLimiter, async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Validation failed',
        errors: parsed.error.issues,
      });
    }

    const { fullName, username, email, password, accountType } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const normalizedUsername = username.toLowerCase();

    const existingEmail = await db.findOne('users', { email: normalizedEmail });
    if (existingEmail) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const existingUsername = await db.findOne('users', { username: normalizedUsername });
    if (existingUsername) {
      return res.status(409).json({ success: false, message: 'This username is already taken.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.insert('users', {
      fullName,
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
      role: accountType,
      status: 'active',
      termsAccepted: true,
    });

    if (accountType === 'freelancer') {
      await db.insert('freelancerProfiles', {
        userId: user._id,
        title: '',
        bio: '',
        country: '',
        city: '',
        industry: '',
        categoryId: '',
        skills: [],
        experienceYears: 0,
        languages: ['English'],
        startingPrice: 150,
        availability: 'Available',
        socialLinks: { website: '', github: '', linkedin: '', dribbble: '' },
        level: 0,
        levelName: 'Unranked',
        rating: 0,
        reviewCount: 0,
        completedProjects: 0,
        profileActivated: false,
        onboardingStep: 1,
      });

      await db.insert('avatars', {
        userId: user._id,
        avatarConfig: { ...DEFAULT_AVATAR_CONFIG },
        avatarVersion: 1,
        status: 'Not Started',
        reviewedAt: null,
        rejectionReason: null,
      });
    } else {
      await db.insert('clientProfiles', {
        userId: user._id,
        displayName: fullName,
        companyName: '',
        description: '',
        country: '',
        city: '',
        industry: '',
        website: '',
        contactPreference: 'Platform Messages',
        avatarConfig: { ...DEFAULT_AVATAR_CONFIG },
      });
    }

    const token = signAuthToken({ userId: user._id, role: accountType, username: user.username });
    setAuthCookie(res, req, token);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        user: {
          _id: user._id,
          fullName: user.fullName,
          username: user.username,
          email: user.email,
          role: user.role,
          status: user.status,
        },
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Registration failed', errors: [(err as Error).message] });
  }
});

router.post('/login', authLimiter, async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Validation failed',
      });
    }

    const email = parsed.data.email.toLowerCase();
    const user = await db.findOne('users', { email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'This account has been suspended.' });
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signAuthToken({ userId: user._id, role: user.role, username: user.username });
    setAuthCookie(res, req, token);

    return res.json({
      success: true,
      message: 'Signed in successfully',
      data: {
        user: {
          _id: user._id,
          fullName: user.fullName,
          username: user.username,
          email: user.email,
          role: user.role,
          status: user.status,
        },
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Login failed' });
  }
});

router.post('/logout', (req, res) => {
  clearAuthCookie(res, req);
  return res.json({ success: true, message: 'Signed out successfully', data: null });
});

router.get('/session', optionalAuthenticate, async (req: AuthenticatedRequest, res) => {
  const user = req.authUser;
  if (!user) {
    return res.json({
      success: true,
      message: 'No active session',
      data: {
        authenticated: false,
        user: null,
        avatar: null,
        profile: null,
        verificationStatus: null,
        unreadNotifications: 0,
      },
    });
  }
  let avatar = null;
  let profile = null;
  let verificationStatus: string | null = null;
  if (user.role === 'freelancer') {
    const [av, prof, verif] = await Promise.all([
      db.findOne('avatars', { userId: user._id }),
      db.findOne('freelancerProfiles', { userId: user._id }),
      db.findOne('identityVerifications', { userId: user._id }),
    ]);
    avatar = av;
    profile = prof;
    verificationStatus = verif?.status || 'Not Submitted';
  } else if (user.role === 'client') {
    profile = await db.findOne('clientProfiles', { userId: user._id });
  }
  const notifications = await db.find('notifications', { userId: user._id });
  const unreadNotifications = notifications.filter((n) => !n.read).length;

  return res.json({
    success: true,
    message: 'Session active',
    data: {
      authenticated: true,
      user,
      avatar,
      profile,
      verificationStatus,
      unreadNotifications,
    },
  });
});

router.get('/me', authenticate, async (req: AuthenticatedRequest, res) => {
  const user = req.authUser!;
  let avatar = null;
  let profile = null;
  let verificationStatus: string | null = null;
  if (user.role === 'freelancer') {
    const [av, prof, verif] = await Promise.all([
      db.findOne('avatars', { userId: user._id }),
      db.findOne('freelancerProfiles', { userId: user._id }),
      db.findOne('identityVerifications', { userId: user._id }),
    ]);
    avatar = av;
    profile = prof;
    verificationStatus = verif?.status || 'Not Submitted';
  } else if (user.role === 'client') {
    profile = await db.findOne('clientProfiles', { userId: user._id });
  }
  const notifications = await db.find('notifications', { userId: user._id });
  const unreadNotifications = notifications.filter((n) => !n.read).length;

  return res.json({
    success: true,
    message: 'Session active',
    data: {
      user,
      avatar,
      profile,
      verificationStatus,
      unreadNotifications,
    },
  });
});

router.post('/forgot-password', authLimiter, async (req, res) => {
  const schema = z.object({ email: z.string().trim().email() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Valid email required' });
  }

  const user = await db.findOne('users', { email: parsed.data.email.toLowerCase() });
  if (!user) {
    // Do not leak email existence
    return res.json({
      success: true,
      message: 'If an account matches that email, password reset instructions have been prepared.',
      data: {},
    });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  await db.updateById('users', user._id, {
    resetTokenHash: tokenHash,
    resetTokenExpiresAt: expiresAt,
  });

  // Since zero-cost MVP runs without mandatory email credentials, expose previewToken only in non-production
  const devData =
    process.env.NODE_ENV !== 'production'
      ? { devResetToken: rawToken, note: 'Development mode: email delivery is optional; use this reset token directly.' }
      : {};

  return res.json({
    success: true,
    message: 'Password reset token generated. It remains valid for 60 minutes.',
    data: devData,
  });
});

router.post('/reset-password', authLimiter, async (req, res) => {
  const schema = z
    .object({
      token: z.string().min(10),
      password: z.string().min(8).max(128),
      confirmPassword: z.string(),
    })
    .refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match' });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Validation failed' });
  }

  const tokenHash = crypto.createHash('sha256').update(parsed.data.token).digest('hex');
  const user = await db.findOne('users', { resetTokenHash: tokenHash });
  if (!user || !user.resetTokenExpiresAt || new Date(user.resetTokenExpiresAt).getTime() < Date.now()) {
    return res.status(400).json({ success: false, message: 'Reset token is invalid or has expired.' });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await db.updateById('users', user._id, {
    passwordHash,
    resetTokenHash: null,
    resetTokenExpiresAt: null,
  });

  return res.json({ success: true, message: 'Password updated successfully. You may now log in.', data: null });
});

export default router;
