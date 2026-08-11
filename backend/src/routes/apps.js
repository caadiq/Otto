import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import {
  listApps,
  createApp,
  updateApp,
  deleteApp,
} from '../services/appService.js';
import { deleteObject } from '../lib/s3.js';

// 아이콘 이미지 업로드(메모리, ≤1MB, 이미지만)
const iconUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('image/')),
});

// 관리 API: 앱 CRUD (JWT 필요)
// 라우트별로 requireAuth를 건다(같은 경로의 앱용 라우터로 미들웨어 누수 방지).
export const appsRouter = Router();

appsRouter.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await listApps());
  })
);

appsRouter.post(
  '/',
  requireAuth,
  iconUpload.single('icon'),
  asyncHandler(async (req, res) => {
    const app = await createApp({
      ...req.body,
      iconBuffer: req.file?.buffer,
      iconMime: req.file?.mimetype,
    });
    res.status(201).json(app);
  })
);

appsRouter.patch(
  '/:appId',
  requireAuth,
  asyncHandler(async (req, res) => {
    const app = await updateApp(req.params.appId, req.body || {});
    res.json(app);
  })
);

appsRouter.delete(
  '/:appId',
  requireAuth,
  asyncHandler(async (req, res) => {
    const apkKeys = await deleteApp(req.params.appId);
    // 연결된 APK 객체 정리(실패해도 앱 삭제는 완료)
    await Promise.all(apkKeys.map((k) => deleteObject(k).catch(() => {})));
    res.status(204).end();
  })
);
