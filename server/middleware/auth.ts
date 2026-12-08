import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';
import { db } from '../db/store.js';

const DEV_EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }
  return DEV_EPHEMERAL_SECRET;
}

export function getAllowedOriginHosts(): string[] {
  const raw = process.env.CLIENT_ORIGIN?.trim();
  if (!raw) return [];
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .flatMap((entry) => {
      try {
        return [new URL(entry).host];
      } catch {
        return [];
      }
    });
}

export interface AuthTokenPayload {
  userId: string;
  role: 'freelancer' | 'client' | 'admin';
  username: string;
}

export interface AuthenticatedRequest extends Request {
  authUser?: {
    _id: string;
    fullName: string;
    username: string;
    email: string;
    role: 'freelancer' | 'client' | 'admin';
    status: string;
  };
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  return jwt.verify(token, getJwtSecret()) as AuthTokenPayload;
}

export function setAuthCookie(res: Response, req: Request, token: string) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie('vyou_token', token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res: Response, req: Request) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.clearCookie('vyou_token', {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    path: '/',
  });
}

export async function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.vyou_token;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const decoded = verifyAuthToken(token);
    const user = await db.findById('users', decoded.userId);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Session user no longer exists' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Account is suspended. Contact support.' });
    }
    req.authUser = {
      _id: user._id,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
    };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired session' });
  }
}

export async function optionalAuthenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.vyou_token;
    if (token) {
      const decoded = verifyAuthToken(token);
      const user = await db.findById('users', decoded.userId);
      if (user && user.status !== 'suspended') {
        req.authUser = {
          _id: user._id,
          fullName: user.fullName,
          username: user.username,
          email: user.email,
          role: user.role,
          status: user.status,
        };
      }
    }
  } catch {
    // Ignore invalid optional cookie
  }
  next();
}

export function requireRole(...roles: ('freelancer' | 'client' | 'admin')[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    if (!roles.includes(req.authUser.role)) {
      return res.status(403).json({ success: false, message: 'Insufficient permissions for this action' });
    }
    return next();
  };
}

export function verifyOriginOnMutation(req: Request, res: Response, next: NextFunction) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const rawHost = req.headers['x-forwarded-host'] || req.headers.host;
  const host = Array.isArray(rawHost) ? rawHost[0] : rawHost;
  const allowedHosts = getAllowedOriginHosts();

  const checkUrlHost = (rawUrl: string): boolean => {
    const candidateHost = new URL(rawUrl).host;
    return Boolean(host && candidateHost === host) || allowedHosts.includes(candidateHost);
  };

  const origin = req.headers.origin;
  if (origin) {
    try {
      if (!checkUrlHost(origin)) {
        return res.status(403).json({ success: false, message: 'Cross-origin request blocked' });
      }
      return next();
    } catch {
      return res.status(403).json({ success: false, message: 'Invalid request origin' });
    }
  }

  const referer = req.headers.referer;
  if (referer) {
    try {
      if (!checkUrlHost(referer)) {
        return res.status(403).json({ success: false, message: 'Cross-origin referer blocked' });
      }
    } catch {
      return res.status(403).json({ success: false, message: 'Invalid request referer' });
    }
  }

  return next();
}
