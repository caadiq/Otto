import 'package:flutter/services.dart';

const _channel = MethodChannel('otto/packages');

/// 설치된 앱들의 versionCode 조회. 미설치 패키지는 결과에 없음.
Future<Map<String, int>> installedVersions(List<String> packageIds) async {
  final raw = await _channel.invokeMethod<Map<Object?, Object?>>(
    'installedVersions',
    {'packageIds': packageIds},
  );
  final map = <String, int>{};
  raw?.forEach((k, v) {
    if (k is String && v is int) map[k] = v;
    if (k is String && v is num) map[k] = v.toInt();
  });
  return map;
}
