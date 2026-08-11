import AppInfoParser from 'app-info-parser';

// APK 파일에서 versionCode/versionName/packageId 자동 파싱
export async function parseApk(filePath) {
  const parser = new AppInfoParser(filePath);
  const result = await parser.parse();

  const versionCode = parseInt(result.versionCode, 10);
  const versionName = String(result.versionName ?? '');
  const packageId = String(result.package ?? '');

  if (!Number.isInteger(versionCode) || versionCode <= 0) {
    throw new Error('APK에서 versionCode를 읽지 못했습니다');
  }
  if (!packageId) {
    throw new Error('APK에서 packageId를 읽지 못했습니다');
  }

  // 아이콘(data:image/...;base64,...) — 없을 수 있음
  const icon = typeof result.icon === 'string' && result.icon.startsWith('data:') ? result.icon : null;

  // 앱 라벨(표시 이름) — 자동등록 시 사용
  const label = typeof result.application?.label === 'string' ? result.application.label : null;

  return { versionCode, versionName, packageId, icon, label };
}
