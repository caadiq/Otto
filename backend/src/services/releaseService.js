import { stat, unlink } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { Release } from '../models/index.js';
import { HttpError } from '../middleware/error.js';
import { config } from '../config/index.js';
import { parseApk } from './apkParser.js';
import { sha256File } from '../utils/hash.js';
import { uploadObject, deleteObject, getDownloadUrl } from '../lib/s3.js';
import { getApp } from './appService.js';

const APK_CONTENT_TYPE = 'application/vnd.android.package-archive';

// APK에서 추출한 아이콘(data URL)으로 앱 아이콘 동기화.
// 변경(해시 비교) 시에만 갱신. iconUrl의 ?v= 에 해시를 박아 별도 컬럼 없이 비교/캐시버스트.
async function syncAppIconFromApk(app, iconDataUrl) {
  const m = /^data:(image\/\w+);base64,(.+)$/s.exec(iconDataUrl || '');
  if (!m) return;
  const buffer = Buffer.from(m[2], 'base64');
  if (buffer.length === 0) return;
  const hash = createHash('sha256').update(buffer).digest('hex').slice(0, 12);

  let currentV = null;
  try {
    if (app.iconUrl) currentV = new URL(app.iconUrl).searchParams.get('v');
  } catch {
    currentV = null;
  }
  if (app.iconKey && currentV === hash) return; // 변경 없음

  const iconKey = `otto/${app.appId}/icon.png`;
  await uploadObject(iconKey, buffer, m[1]);
  app.iconKey = iconKey;
  app.iconUrl = `${config.publicBaseUrl}/api/apps/${app.appId}/icon?v=${hash}`;
  await app.save();
}

function apkKeyFor(appId, versionCode) {
  return `otto/${appId}/${appId}-${versionCode}.apk`;
}

export async function listReleases(appId) {
  await getApp(appId); // 존재 확인
  return Release.findAll({
    where: { appId },
    order: [['versionCode', 'DESC']],
  });
}

// 최신 릴리스(versionCode 최대). 없으면 null
export async function getLatestRelease(appId) {
  return Release.findOne({
    where: { appId },
    order: [['versionCode', 'DESC']],
  });
}

export async function getRelease(appId, versionCode) {
  const release = await Release.findOne({ where: { appId, versionCode } });
  if (!release) throw new HttpError(404, 'RELEASE_NOT_FOUND', '릴리스를 찾을 수 없습니다');
  return release;
}

// APK 업로드 → 파싱 → 해시/크기 → S3 업로드 → Release 생성
// filePath: multer가 저장한 임시 파일 경로
export async function createRelease(appId, filePath, { changelog, mandatory }) {
  const app = await getApp(appId);
  try {
    const { versionCode, versionName, packageId, icon } = await parseApk(filePath);

    // 패키지 일치 검증(엉뚱한 앱 APK 업로드 방지)
    if (packageId !== app.packageId) {
      throw new HttpError(
        400,
        'PACKAGE_MISMATCH',
        `APK packageId(${packageId})가 앱 등록값(${app.packageId})과 다릅니다`
      );
    }

    // 중복 versionCode 차단
    if (await Release.findOne({ where: { appId, versionCode } })) {
      throw new HttpError(409, 'VERSION_EXISTS', `versionCode ${versionCode}는 이미 존재합니다`);
    }

    const { size } = await stat(filePath);
    const sha256 = await sha256File(filePath);
    const apkKey = apkKeyFor(appId, versionCode);

    await uploadObject(apkKey, createReadStream(filePath), APK_CONTENT_TYPE);

    const release = await Release.create({
      appId,
      versionCode,
      versionName,
      apkKey,
      size,
      sha256,
      changelog: changelog || null,
      mandatory: mandatory === true || mandatory === 'true',
    });

    // APK 아이콘으로 앱 아이콘 동기화(변경 시에만). 실패해도 릴리스는 유지.
    await syncAppIconFromApk(app, icon).catch(() => {});

    return release;
  } finally {
    // 임시 파일 정리
    await unlink(filePath).catch(() => {});
  }
}

export async function deleteRelease(appId, versionCode) {
  const release = await getRelease(appId, versionCode);
  await deleteObject(release.apkKey).catch(() => {});
  await release.destroy();
}

// 앱용: 다운로드 서명 URL
export async function downloadUrlFor(appId, versionCode) {
  const release = await getRelease(appId, versionCode);
  return getDownloadUrl(release.apkKey);
}

// 앱용 latest 매니페스트(currentCode보다 최신이면 객체, 아니면 null)
export async function getUpdateManifest(appId, currentCode) {
  await getApp(appId); // 존재 확인(404 분기)
  const latest = await getLatestRelease(appId);
  if (!latest || latest.versionCode <= currentCode) return null;

  const downloadUrl = await getDownloadUrl(latest.apkKey);
  return {
    versionCode: latest.versionCode,
    versionName: latest.versionName,
    downloadUrl,
    changelog: latest.changelog,
    mandatory: latest.mandatory,
    size: Number(latest.size),
    sha256: latest.sha256,
  };
}
