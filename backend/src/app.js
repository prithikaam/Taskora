import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import healthRouter from './routes/health.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import { createAuthRouter } from './routes/auth.js';

export function createApp({
  jwtSecret = process.env.JWT_SECRET,
  clientOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
} = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || clientOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('CORS origin denied'));
      },
    })
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(
    morgan((tokens, req, res) =>
      [
        tokens.method(req, res),
        req.originalUrl.split('?')[0],
        tokens.status(req, res),
        `${tokens['response-time'](req, res)} ms`,
      ].join(' ')
    )
  );

  app.get('/api', (req, res) => {
    res.json({
      success: true,
      data: { service: 'taskora-api', version: 1 },
    });
  });
  app.use('/api/health', healthRouter);
  app.use('/api/auth', createAuthRouter({ jwtSecret }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
