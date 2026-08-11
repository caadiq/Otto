import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { HttpError } from './error.js';

// 관리 API 보호: Authorization: Bearer <JWT>
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'NO_TOKEN', '인증 토큰이 없습니다');
  try {
    req.user = jwt.verify(token, config.auth.jwtSecret);
    next();
  } catch {
    throw new HttpError(401, 'INVALID_TOKEN', '유효하지 않은 토큰입니다');
  }
}
