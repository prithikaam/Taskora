import { createApp } from './app.js';
import { getConfig } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';

async function startServer() {
  let config;
  try {
    config = getConfig();
  } catch (error) {
    console.error(`[startup] Configuration error: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const app = createApp({
    clientOrigins: config.clientOrigins,
    jwtSecret: config.jwtSecret,
  });

  try {
    await connectDatabase(config.mongoUri);
  } catch (error) {
    console.error(`[startup] MongoDB connection failed: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const server = app.listen(config.port, () => {
    console.info(`[startup] Taskora API listening on http://localhost:${config.port}`);
  });

  server.on('error', (error) => {
    console.error(`[startup] HTTP server error: ${error.message}`);
    process.exitCode = 1;
    disconnectDatabase().catch((disconnectError) => {
      console.error(`[shutdown] MongoDB disconnect failed: ${disconnectError.message}`);
    });
  });

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.info(`[shutdown] Received ${signal}; closing server.`);

    server.close(async (error) => {
      if (error) {
        console.error(`[shutdown] HTTP server close failed: ${error.message}`);
        process.exitCode = 1;
      }

      try {
        await disconnectDatabase();
      } catch (disconnectError) {
        console.error(`[shutdown] MongoDB disconnect failed: ${disconnectError.message}`);
        process.exitCode = 1;
      }
    });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
