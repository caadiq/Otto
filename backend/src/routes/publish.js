import { Router } from 'express';
import multer from 'multer';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { requirePublishToken } from '../middleware/publishToken.js';
import { asyncHandler, HttpError } from '../middleware/error.js';
import { parseApk } from '../services/apkParser.js';
import { findOrCreateByPackageId } from '../services/appService.js';
import { createRelease } from '../services/releaseService.js';

// APK 임시 저장(.apk 확장자 보장)
const upload = multer({
  storage: multer.diskStorage({
    destination: tmpdir(),
    filename: (req, file, cb) => cb(null, `${randomUUID()}.apk`),
  }),
  limits: { fileSize: 500 * 1024 * 1024 },
});

export const publishRouter = Router();

// POST /api/publish  (헤더 X-Publish-Token, multipart: apk, changelog?, mandatory?)
// APK의 packageId로 앱을 find-or-create → 릴리스 생성(아이콘 자동추출 포함).
// appId를 보내지 않아도 APK가 어떤 앱인지 스스로 식별.
publishRouter.post(
  '/',
  requirePublishToken,
  upload.single('apk'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'NO_APK', 'apk 파일이 필요합니다');
    const { packageId, label } = await parseApk(req.file.path);
    const app = await findOrCreateByPackageId(packageId, { name: label });
    const release = await createRelease(app.appId, req.file.path, {
      changelog: req.body.changelog,
      mandatory: req.body.mandatory,
    });
    res.status(201).json({ app, release });
  })
);
