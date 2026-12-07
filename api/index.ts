import express from 'express';
import { createApp } from '../server/app';
import { connectDatabase } from '../server/db/store';

const apiApp = createApp();
const serverlessApp = express();

serverlessApp.set('trust proxy', 1);

// Ensure MongoDB Atlas connection is established (or reused from warm cache) on every invocation
serverlessApp.use(async (_req, res, next) => {
  try {
    await connectDatabase();
    return next();
  } catch (err) {
    console.error('[vYou Vercel API] Database connection error:', (err as Error).message);
    return res.status(500).json({
      success: false,
      message: 'Database connection unavailable',
    });
  }
});

serverlessApp.use(apiApp);

export default serverlessApp;
