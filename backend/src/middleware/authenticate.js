import { User } from '../models/user.js';
import { verifyAccessToken } from '../utils/authTokens.js';

function unauthorized(res) {
  return res.status(401).json({
    success: false,
    code: 'UNAUTHORIZED',
    message: 'A valid access token is required.',
  });
}

export function createAuthenticate(jwtSecret) {
  return async function authenticate(req, res, next) {
    const authorization = req.get('authorization');
    const match = authorization?.match(/^Bearer\s+(.+)$/i);
    if (!match) return unauthorized(res);
    if (!jwtSecret) {
      next(new Error('JWT_SECRET is not configured.'));
      return;
    }

    let payload;
    try {
      payload = verifyAccessToken(match[1], jwtSecret);
    } catch (error) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        return unauthorized(res);
      }
      next(error);
      return;
    }

    if (
      !payload ||
      typeof payload !== 'object' ||
      typeof payload.sub !== 'string' ||
      !Number.isInteger(payload.ver)
    ) {
      return unauthorized(res);
    }

    const user = await User.findOne({ id: payload.sub }).select('+tokenVersion');
    if (!user || user.status !== 'Active' || user.tokenVersion !== payload.ver) {
      return unauthorized(res);
    }

    req.authUser = user;
    next();
  };
}
