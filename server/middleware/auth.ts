import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';
import { db } from '../db/store';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getJwtSecret(): string {
  return process.env.JWT_SECRET?.trim() || EPHEMERAL_SECRET;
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
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      const allowedOrigin = process.env.CLIENT_ORIGIN ? new URL(process.env.CLIENT_ORIGIN).host : null;
      if (originHost !== host && originHost !== allowedOrigin) {
        return res.status(403).json({ success: false, message: 'Cross-origin request blocked' });
      }
    } catch {
      return res.status(403).json({ success: false, message: 'Invalid request origin' });
    }
  }
  return next();
}
