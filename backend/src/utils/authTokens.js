import jwt from 'jsonwebtoken';

const ISSUER = 'taskora-api';
const AUDIENCE = 'taskora-app';
const TOKEN_LIFETIME = '1h';

export function signAccessToken(user, secret) {
  return jwt.sign(
    { ver: user.tokenVersion ?? 0 },
    secret,
    {
      algorithm: 'HS256',
      audience: AUDIENCE,
      expiresIn: TOKEN_LIFETIME,
      issuer: ISSUER,
      subject: user.id,
    }
  );
}

export function verifyAccessToken(token, secret) {
  return jwt.verify(token, secret, {
    algorithms: ['HS256'],
    audience: AUDIENCE,
    issuer: ISSUER,
  });
}
