/// Otto API 모델들
class OttoAppInfo {
  final String appId;
  final String name;
  final String packageId;
  final String? iconUrl;

  OttoAppInfo({
    required this.appId,
    required this.name,
    required this.packageId,
    required this.iconUrl,
  });

  factory OttoAppInfo.fromJson(Map<String, dynamic> j) => OttoAppInfo(
        appId: j['appId'] as String,
        name: j['name'] as String,
        packageId: j['packageId'] as String,
        iconUrl: j['iconUrl'] as String?,
      );
}

class OttoStats {
  final int appCount;
  final int releaseCount;
  final DateTime? lastReleaseAt;

  OttoStats({required this.appCount, required this.releaseCount, required this.lastReleaseAt});

  factory OttoStats.fromJson(Map<String, dynamic> j) => OttoStats(
        appCount: (j['appCount'] as num?)?.toInt() ?? 0,
        releaseCount: (j['releaseCount'] as num?)?.toInt() ?? 0,
        lastReleaseAt: j['lastReleaseAt'] == null
            ? null
            : DateTime.tryParse(j['lastReleaseAt'] as String),
      );
}

class OttoRelease {
  final int versionCode;
  final String versionName;
  final int size;
  final String sha256;
  final String? changelog;
  final bool mandatory;
  final DateTime? createdAt;

  OttoRelease({
    required this.versionCode,
    required this.versionName,
    required this.size,
    required this.sha256,
    required this.changelog,
    required this.mandatory,
    required this.createdAt,
  });

  factory OttoRelease.fromJson(Map<String, dynamic> j) => OttoRelease(
        versionCode: (j['versionCode'] as num).toInt(),
        versionName: j['versionName'] as String,
        size: (j['size'] as num?)?.toInt() ?? 0,
        sha256: j['sha256'] as String? ?? '',
        changelog: j['changelog'] as String?,
        mandatory: j['mandatory'] == true,
        createdAt: j['createdAt'] == null ? null : DateTime.tryParse(j['createdAt'] as String),
      );
}
