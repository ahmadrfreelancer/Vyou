import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { isMongoMode } from './db/store.js';
import { getAllowedOriginHosts, verifyOriginOnMutation } from './middleware/auth.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import marketplaceRoutes from './routes/marketplaceRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import workflowRoutes from './routes/workflowRoutes.js';

export function createApp() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const allowedOriginHosts = getAllowedOriginHosts();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use((req, res, next) => {
    const rawHost = req.headers['x-forwarded-host'] || req.headers.host;
    const requestHost = Array.isArray(rawHost) ? rawHost[0] : rawHost;

    return cors({
      origin: (origin, callback) => {
        if (!origin || !isProd) {
          return callback(null, true);
        }
        try {
          const originHost = new URL(origin).host;
          if ((requestHost && originHost === requestHost) || allowedOriginHosts.includes(originHost)) {
            return callback(null, true);
          }
        } catch {
          // Invalid origin URL
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })(req, res, next);
  });

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // Serve local portfolio uploads only in non-serverless local development
  if (!isProd) {
    const uploadsDir = path.resolve(process.cwd(), 'uploads');
    fs.mkdirSync(uploadsDir, { recursive: true });
    app.use('/uploads', express.static(uploadsDir));
  }

  // Health check for Vercel & monitoring
  app.get('/api/v1/health', (_req, res) => {
    res.json({
      success: true,
      message: 'vYou API healthy',
      data: {
        status: 'ok',
        database: isMongoMode() ? 'mongodb' : 'local',
        timestamp: new Date().toISOString(),
      },
    });
  });

  // Protect cookie mutations from cross-origin CSRF
  app.use('/api/v1', verifyOriginOnMutation);

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1', uploadRoutes);
  app.use('/api/v1', marketplaceRoutes);
  app.use('/api/v1', workflowRoutes);
  app.use('/api/v1/admin', adminRoutes);

  // 404 handler for unknown API routes
  app.use('/api/v1', (_req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found' });
  });

  // JSON error handler for Multer, CORS, and unexpected errors
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err?.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: 'File exceeds maximum allowed size (8 MB).' });
    }
    if (err?.message === 'Not allowed by CORS') {
      return res.status(403).json({ success: false, message: 'Origin not allowed by CORS' });
    }
    console.error('[vYou API] Unhandled error:', err?.message || err);
    return res.status(err?.status || 500).json({
      success: false,
      message: !isProd && err?.message ? err.message : 'Internal server error',
    });
  });

  return app;
}
