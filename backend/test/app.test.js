import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';
import mongoose from 'mongoose';

const app = createApp({ jwtSecret: 'test-secret-with-at-least-32-characters' });
let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('health endpoint reports unavailable until MongoDB is connected', async () => {
  assert.notEqual(mongoose.connection.readyState, 1);

  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.equal(body.success, false);
  assert.equal(body.code, 'DATABASE_UNAVAILABLE');
  assert.equal(body.data.database, 'disconnected');
});

test('API returns a JSON 404 for unknown routes', async () => {
  const response = await fetch(`${baseUrl}/api/not-a-route`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.code, 'NOT_FOUND');
});

test('authentication endpoints reject missing credentials and missing bearer tokens', async () => {
  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  const loginBody = await login.json();
  assert.equal(login.status, 400);
  assert.equal(loginBody.code, 'INVALID_REQUEST');

  const session = await fetch(`${baseUrl}/api/auth/me`);
  const sessionBody = await session.json();
  assert.equal(session.status, 401);
  assert.equal(sessionBody.code, 'UNAUTHORIZED');

  const invalidSession = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: 'Bearer not-a-valid-token' },
  });
  assert.equal(invalidSession.status, 401);
});

test('API permits configured frontend origins and rejects unknown origins', async () => {
  const allowed = await fetch(`${baseUrl}/api`, {
    headers: { Origin: 'http://localhost:5173' },
  });
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:5173');

  const rejected = await fetch(`${baseUrl}/api`, {
    headers: { Origin: 'https://untrusted.example' },
  });
  const body = await rejected.json();
  assert.equal(rejected.status, 403);
  assert.equal(body.code, 'CORS_ORIGIN_DENIED');
});
