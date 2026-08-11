import { Router } from 'express';
import { requireApiKey } from '../middleware/apiKey.js';
import { asyncHandler, HttpError } from '../middleware/error.js';
import { getUpdateManifest, downloadUrlFor } from '../services/releaseService.js';
import { getApp } from '../services/appService.js';
import { getObjectBuffer } from '../lib/s3.js';

// 앱용 read API (헤더 X-App-Key 필요)
// 같은 /api/apps 경로에 관리 라우터와 함께 마운트되므로, 라우터 단위 use 대신
// 라우트별로 requireApiKey를 건다(관리 라우트로의 미들웨어 누수 방지).
export const publicRouter = Router();

// GET /api/apps/:appId/latest?versionCode=N
//   최신이 N보다 크면 매니페스트, 아니면 204
publicRouter.get(
  '/:appId/latest',
  requireApiKey,
  asyncHandler(async (req, res) => {
    const currentCode = parseInt(req.query.versionCode ?? '0', 10);
    if (Number.isNaN(currentCode)) {
      throw new HttpError(400, 'INVALID_QUERY', 'versionCode가 올바르지 않습니다');
    }
    const manifest = await getUpdateManifest(req.params.appId, currentCode);
    if (!manifest) return res.status(204).end();
    res.json(manifest);
  })
);

// GET /api/apps/:appId/icon → 아이콘 이미지 스트림(공개, img 태그용)
publicRouter.get(
  '/:appId/icon',
  asyncHandler(async (req, res) => {
    const app = await getApp(req.params.appId);
    if (!app.iconKey) throw new HttpError(404, 'NO_ICON', '아이콘이 없습니다');
    const { buffer, contentType } = await getObjectBuffer(app.iconKey);
    res.setHeader('Content-Type', contentType || 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(buffer);
  })
);

// GET /api/apps/:appId/download/:versionCode → 302 서명 URL
publicRouter.get(
  '/:appId/download/:versionCode',
  requireApiKey,
  asyncHandler(async (req, res) => {
    const versionCode = parseInt(req.params.versionCode, 10);
    const url = await downloadUrlFor(req.params.appId, versionCode);
    res.redirect(302, url);
  })
);
