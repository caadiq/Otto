import { Router } from 'express';
import { requireApiKey } from '../middleware/apiKey.js';
import { asyncHandler } from '../middleware/error.js';
import { App, Release } from '../models/index.js';
import { getDownloadUrl } from '../lib/s3.js';

// 컴패니언 앱용 카탈로그 (X-App-Key): 앱 목록 + 최신 릴리스 요약
export const catalogRouter = Router();

catalogRouter.get(
  '/',
  requireApiKey,
  asyncHandler(async (req, res) => {
    const apps = await App.findAll({ order: [['name', 'ASC']] });
    const result = await Promise.all(
      apps.map(async (app) => {
        const latest = await Release.findOne({
          where: { appId: app.appId },
          order: [['versionCode', 'DESC']],
        });
        return {
          appId: app.appId,
          name: app.name,
          packageId: app.packageId,
          iconUrl: app.iconUrl,
          latest: latest
            ? {
                versionCode: latest.versionCode,
                versionName: latest.versionName,
                size: Number(latest.size),
                sha256: latest.sha256,
                changelog: latest.changelog,
                createdAt: latest.createdAt,
                downloadUrl: await getDownloadUrl(latest.apkKey),
              }
            : null,
        };
      })
    );
    res.json(result);
  })
);
