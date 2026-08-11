import { App, Release } from '../models/index.js';
import { HttpError } from '../middleware/error.js';
import { config } from '../config/index.js';
import { uploadObject } from '../lib/s3.js';

function iconUrlFor(appId) {
  return `${config.publicBaseUrl}/api/apps/${appId}/icon?v=${Date.now()}`;
}

export async function listApps() {
  return App.findAll({ order: [['createdAt', 'DESC']] });
}

// 대시보드 집계: 앱 수, 총 릴리스, 총 용량, 최근 배포 시각
export async function getStats() {
  const [appCount, releaseCount, totalSize, lastReleaseAt] = await Promise.all([
    App.count(),
    Release.count(),
    Release.sum('size'),
    Release.max('createdAt'),
  ]);
  return {
    appCount,
    releaseCount,
    totalSize: Number(totalSize || 0),
    lastReleaseAt: lastReleaseAt || null,
  };
}

export async function getApp(appId) {
  const app = await App.findByPk(appId);
  if (!app) throw new HttpError(404, 'APP_NOT_FOUND', '앱을 찾을 수 없습니다');
  return app;
}

// packageId → slug. 역방향 도메인(앞 2세그먼트)을 떼고 나머지를 하이픈 결합.
// 예: com.caadiq.fromis9.unofficial → fromis9-unofficial, com.caadiq.restday → restday
function slugFromPackageId(packageId) {
  const parts = packageId.split('.').filter(Boolean);
  const rest = parts.length > 2 ? parts.slice(2) : parts;
  const slug = rest
    .join('-')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  // 비면 packageId 전체를 슬러그화
  return slug || packageId.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

// 슬러그 유니크 보장: 이미 있으면 -2, -3 …
async function uniqueSlug(base) {
  let slug = base;
  let n = 2;
  while (await App.findByPk(slug)) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

// packageId로 앱을 찾고, 없으면 자동 등록(발행 토큰 경로용).
export async function findOrCreateByPackageId(packageId, { name } = {}) {
  const existing = await App.findOne({ where: { packageId } });
  if (existing) return existing;
  const appId = await uniqueSlug(slugFromPackageId(packageId));
  return App.create({
    appId,
    name: name?.trim() || appId,
    packageId,
    iconUrl: null,
    iconKey: null,
  });
}

export async function createApp({ appId, name, packageId, iconUrl, iconBuffer, iconMime }) {
  if (!appId || !name || !packageId) {
    throw new HttpError(400, 'INVALID_BODY', 'appId, name, packageId는 필수입니다');
  }
  if (await App.findByPk(appId)) {
    throw new HttpError(409, 'APP_EXISTS', '이미 존재하는 appId입니다');
  }
  if (await App.findOne({ where: { packageId } })) {
    throw new HttpError(409, 'PACKAGE_EXISTS', '이미 존재하는 packageId입니다');
  }

  // 아이콘: 업로드 파일 우선, 없으면 외부 URL(선택)
  let iconKey = null;
  let resolvedUrl = iconUrl || null;
  if (iconBuffer) {
    iconKey = `otto/${appId}/icon.png`;
    await uploadObject(iconKey, iconBuffer, iconMime || 'image/png');
    resolvedUrl = iconUrlFor(appId);
  }

  return App.create({ appId, name, packageId, iconUrl: resolvedUrl, iconKey });
}

export async function updateApp(appId, { name, iconUrl }) {
  const app = await getApp(appId);
  if (name !== undefined) app.name = name;
  if (iconUrl !== undefined) app.iconUrl = iconUrl;
  await app.save();
  return app;
}

export async function deleteApp(appId) {
  const app = await getApp(appId);
  // 릴리스 행은 CASCADE로 삭제되지만, S3 객체 정리를 위해 키 목록을 반환
  const releases = await Release.findAll({ where: { appId } });
  const keys = releases.map((r) => r.apkKey);
  if (app.iconKey) keys.push(app.iconKey);
  await app.destroy();
  return keys;
}
