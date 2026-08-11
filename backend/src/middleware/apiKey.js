import { config } from '../config/index.js';
import { HttpError } from './error.js';

// 앱용 read API 보호: 헤더 X-App-Key 가 APP_API_KEY 와 일치해야 함
export function requireApiKey(req, res, next) {
  const key = req.headers['x-app-key'];
  if (!config.auth.appApiKey || key !== config.auth.appApiKey) {
    throw new HttpError(401, 'INVALID_API_KEY', 'API 키가 유효하지 않습니다');
  }
  next();
}
