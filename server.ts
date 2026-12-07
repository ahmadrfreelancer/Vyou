import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { createServer as createViteServer } from 'vite';
import { connectDatabase } from './server/db/store';
import { ensureSeeded } from './server/seed/seedData';
import { verifyOriginOnMutation } from './server/middleware/auth';
import authRoutes from './server/routes/authRoutes';
import marketplaceRoutes from './server/routes/marketplaceRoutes';
import workflowRoutes from './server/routes/workflowRoutes';
import adminRoutes from './server/routes/adminRoutes';

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);

  await connectDatabase();
  await ensureSeeded();

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  const allowedOrigin = process.env.CLIENT_ORIGIN?.trim();
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || !allowedOrigin || origin === allowedOrigin || !isProd) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // Serve local portfolio uploads securely when Vercel Blob token is not set
  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });
  app.use('/uploads', express.static(uploadsDir));

  // Health check for Render & monitoring
  app.get('/api/v1/health', (_req, res) => {
    res.json({ success: true, message: 'vYou API healthy', data: { status: 'ok', timestamp: new Date().toISOString() } });
  });

  // Protect cookie mutations from cross-origin CSRF
  app.use('/api/v1', verifyOriginOnMutation);

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1', marketplaceRoutes);
  app.use('/api/v1', workflowRoutes);
  app.use('/api/v1/admin', adminRoutes);

  // 404 handler for unknown API routes
  app.use('/api/v1', (_req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found' });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`[vYou Server] Listening on http://0.0.0.0:${port} (${isProd ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('[vYou Server] Fatal startup error:', err);
  process.exit(1);
});
