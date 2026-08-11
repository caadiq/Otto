// 도메인 에러: status + code + message 를 담아 throw
export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// 공통 에러 핸들러: { error: { code, message } } 형식으로 응답
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const code = err.code || 'INTERNAL';
  const message = err.message || '서버 오류';
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({ error: { code, message } });
}

// 비동기 핸들러 래퍼(에러를 next로 전달)
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
