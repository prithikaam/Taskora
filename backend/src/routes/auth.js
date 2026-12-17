import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { User } from '../models/user.js';
import { createAuthenticate } from '../middleware/authenticate.js';
import { signAccessToken } from '../utils/authTokens.js';

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72;
const BCRYPT_ROUNDS = 12;

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    title: user.title,
    departmentId: user.departmentId,
    workspaceIds: user.workspaceIds,
    avatarColor: user.avatarColor,
    status: user.status,
    location: user.location,
    joinedAt: user.joinedAt,
  };
}

function invalidRequest(res, message) {
  return res.status(400).json({
    success: false,
    code: 'INVALID_REQUEST',
    message,
  });
}

function validEmail(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function createAuthRouter({ jwtSecret } = {}) {
  const router = Router();
  const authenticate = createAuthenticate(jwtSecret);

  router.post('/register', async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const departmentId =
      typeof req.body?.departmentId === 'string' ? req.body.departmentId.trim() : '';

    if (name.length < 2 || name.length > 100) {
      return invalidRequest(res, 'Name must be between 2 and 100 characters.');
    }
    if (!validEmail(email)) {
      return invalidRequest(res, 'Enter a valid email address.');
    }
    if (
      password.length < PASSWORD_MIN_LENGTH ||
      Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES
    ) {
      return invalidRequest(res, 'Password must be at least 8 characters and at most 72 bytes.');
    }
    if (departmentId.length > 100) {
      return invalidRequest(res, 'Department ID is too long.');
    }

    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not configured.');
    }

    try {
      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      const user = await User.create({
        id: `user-${randomUUID()}`,
        name,
        email,
        role: 'member',
        title: 'Team Member',
        departmentId: departmentId || null,
        workspaceIds: [],
        avatarColor: '#4338ca',
        status: 'Active',
        location: '',
        joinedAt: new Date().toISOString().slice(0, 10),
        passwordHash,
      });

      return res.status(201).json({
        success: true,
        data: {
          user: publicUser(user),
          token: signAccessToken(user, jwtSecret),
        },
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          code: 'EMAIL_IN_USE',
          message: 'An account with this email already exists.',
        });
      }
      throw error;
    }
  });

  router.post('/login', async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!validEmail(email) || password.length === 0) {
      return invalidRequest(res, 'A valid email address and password are required.');
    }
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not configured.');
    }

    const user = await User.findOne({ email }).select('+passwordHash +tokenVersion');
    if (
      !user ||
      user.status !== 'Active' ||
      !user.passwordHash ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_CREDENTIALS',
        message: 'Email or password is incorrect.',
      });
    }

    return res.json({
      success: true,
      data: {
        user: publicUser(user),
        token: signAccessToken(user, jwtSecret),
      },
    });
  });

  router.get('/me', authenticate, (req, res) => {
    res.json({ success: true, data: { user: publicUser(req.authUser) } });
  });

  router.post('/logout', authenticate, async (req, res) => {
    await User.updateOne({ id: req.authUser.id }, { $inc: { tokenVersion: 1 } });
    res.json({ success: true, data: { message: 'Signed out successfully.' } });
  });

  return router;
}
