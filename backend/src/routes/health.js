import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

router.get('/', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  const status = connected ? 'ok' : 'unavailable';

  res.status(connected ? 200 : 503).json({
    success: connected,
    code: connected ? 'HEALTHY' : 'DATABASE_UNAVAILABLE',
    message: connected ? 'Taskora API is ready.' : 'The database is not connected.',
    data: {
      service: 'taskora-api',
      status,
      database: connected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
