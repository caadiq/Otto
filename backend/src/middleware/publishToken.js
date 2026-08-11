import { config } from '../config/index.js';
import { HttpError } from './error.js';

// 발행(publish) 보호: 헤더 X-Publish-Token 이 PUBLISH_TOKEN 과 일치해야 함.
// 토큰 1개로 어디서든 발행 가능(로그인 없음). 유출 시 env에서 회전.
export function requirePublishToken(req, res, next) {
  const token = req.headers['x-publish-token'];
  if (!config.auth.publishToken || token !== config.auth.publishToken) {
    throw new HttpError(401, 'INVALID_PUBLISH_TOKEN', '발행 토큰이 유효하지 않습니다');
  }
  next();
}
