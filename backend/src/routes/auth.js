import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { HttpError, asyncHandler } from '../middleware/error.js';

export const authRouter = Router();

// POST /api/auth/login { username, password } → { token }
authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password) {
      throw new HttpError(400, 'INVALID_BODY', 'username, password는 필수입니다');
    }
    const ok =
      username === config.auth.adminUser &&
      config.auth.adminPasswordHash &&
      (await bcrypt.compare(password, config.auth.adminPasswordHash));
    if (!ok) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', '아이디 또는 비밀번호가 올바르지 않습니다');
    }
    const token = jwt.sign({ sub: username }, config.auth.jwtSecret, {
      expiresIn: config.auth.jwtExpiresIn,
    });
    res.json({ token });
  })
);
