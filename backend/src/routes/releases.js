import { Router } from 'express';
import multer from 'multer';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, HttpError } from '../middleware/error.js';
import {
  listReleases,
  createRelease,
  deleteRelease,
  downloadUrlFor,
} from '../services/releaseService.js';

// APK 임시 저장(파싱/해시 후 S3 업로드, 그 뒤 삭제). 최대 500MB.
// app-info-parser가 확장자로 타입을 판별하므로 .apk 확장자를 보장한다.
const upload = multer({
  storage: multer.diskStorage({
    destination: tmpdir(),
    filename: (req, file, cb) => cb(null, `${randomUUID()}.apk`),
  }),
  limits: { fileSize: 500 * 1024 * 1024 },
});

// 관리 API: 릴리스 (JWT 필요)
// 라우트별로 requireAuth를 건다(같은 경로의 앱용 라우터로 미들웨어 누수 방지).
export const releasesRouter = Router();

releasesRouter.get(
  '/:appId/releases',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await listReleases(req.params.appId));
  })
);

// GET /api/apps/:appId/releases/:versionCode/download-url → { url } (관리 UI 다운로드용)
releasesRouter.get(
  '/:appId/releases/:versionCode/download-url',
  requireAuth,
  asyncHandler(async (req, res) => {
    const versionCode = parseInt(req.params.versionCode, 10);
    const url = await downloadUrlFor(req.params.appId, versionCode);
    res.json({ url });
  })
);

// POST /api/apps/:appId/releases  (multipart: apk, changelog?, mandatory?)
releasesRouter.post(
  '/:appId/releases',
  requireAuth,
  upload.single('apk'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'NO_APK', 'apk 파일이 필요합니다');
    const release = await createRelease(req.params.appId, req.file.path, {
      changelog: req.body.changelog,
      mandatory: req.body.mandatory,
    });
    res.status(201).json(release);
  })
);

releasesRouter.delete(
  '/:appId/releases/:versionCode',
  requireAuth,
  asyncHandler(async (req, res) => {
    const versionCode = parseInt(req.params.versionCode, 10);
    await deleteRelease(req.params.appId, versionCode);
    res.status(204).end();
  })
);
