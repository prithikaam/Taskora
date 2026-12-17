import assert from 'node:assert/strict';
import test from 'node:test';
import { getConfig } from '../src/config/env.js';

const validEnv = {
  MONGODB_URI: 'mongodb+srv://taskora:test@cluster.example.mongodb.net/taskora',
  JWT_SECRET: 'test-secret-with-at-least-32-characters',
};

test('configuration parses defaults and frontend origins', () => {
  const config = getConfig(validEnv);

  assert.equal(config.port, 5000);
  assert.equal(config.nodeEnv, 'development');
  assert.deepEqual(config.clientOrigins, [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ]);
});

test('configuration rejects a missing MongoDB URI', () => {
  assert.throws(() => getConfig({}), /Set MONGODB_URI/);
});

test('configuration rejects a missing or weak JWT secret', () => {
  assert.throws(
    () => getConfig({ MONGODB_URI: validEnv.MONGODB_URI }),
    /Set JWT_SECRET/
  );
  assert.throws(
    () => getConfig({ ...validEnv, JWT_SECRET: 'short' }),
    /at least 32 characters/
  );
});

test('configuration rejects invalid ports and non-origin CORS URLs', () => {
  assert.throws(() => getConfig({ ...validEnv, PORT: '70000' }), /PORT must be an integer/);
  assert.throws(
    () => getConfig({ ...validEnv, CLIENT_ORIGIN: 'https://taskora.example/app' }),
    /without paths/
  );
});
