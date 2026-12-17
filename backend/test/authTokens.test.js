import assert from 'node:assert/strict';
import test from 'node:test';
import { signAccessToken, verifyAccessToken } from '../src/utils/authTokens.js';

const secret = 'test-secret-with-at-least-32-characters';

test('access tokens carry the user identity and session version', () => {
  const token = signAccessToken({ id: 'user-test', tokenVersion: 3 }, secret);
  const payload = verifyAccessToken(token, secret);

  assert.equal(payload.sub, 'user-test');
  assert.equal(payload.ver, 3);
});

test('access tokens cannot be verified with a different secret', () => {
  const token = signAccessToken({ id: 'user-test', tokenVersion: 0 }, secret);

  assert.throws(() => verifyAccessToken(token, `${secret}-different`));
});
