import 'dotenv/config';

function parsePort(value) {
  const port = Number(value || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }
  return port;
}

function parseOrigins(value) {
  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new Error('CLIENT_ORIGIN must contain at least one allowed origin.');
  }

  return origins.map((origin) => {
    let parsed;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`CLIENT_ORIGIN contains an invalid URL: ${origin}`);
    }

    if (!['http:', 'https:'].includes(parsed.protocol) || parsed.origin !== origin) {
      throw new Error(`CLIENT_ORIGIN must contain only HTTP(S) origins without paths: ${origin}`);
    }

    return parsed.origin;
  });
}

export function getConfig(env = process.env) {
  const mongoUri = env.MONGODB_URI?.trim();
  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<cluster-host>')) {
    throw new Error('Set MONGODB_URI in backend/.env to your MongoDB Atlas connection string.');
  }
  if (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://')) {
    throw new Error('MONGODB_URI must use the mongodb:// or mongodb+srv:// scheme.');
  }

  const jwtSecret = env.JWT_SECRET?.trim();
  if (
    !jwtSecret ||
    jwtSecret.length < 32 ||
    /^(replace-with|change-me)/i.test(jwtSecret)
  ) {
    throw new Error('Set JWT_SECRET in backend/.env to a random secret of at least 32 characters.');
  }

  const nodeEnv = env.NODE_ENV || 'development';
  if (!['development', 'test', 'production'].includes(nodeEnv)) {
    throw new Error('NODE_ENV must be development, test, or production.');
  }

  return {
    port: parsePort(env.PORT),
    mongoUri,
    jwtSecret,
    nodeEnv,
    clientOrigins: parseOrigins(
      env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173'
    ),
  };
}
