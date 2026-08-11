import 'package:flutter/material.dart';
import 'package:flutter_native_splash/flutter_native_splash.dart';
import 'package:package_info_plus/package_info_plus.dart';

import '../models.dart';
import '../services/api.dart';
import '../ui.dart';
import 'app_detail_screen.dart';
import 'dashboard_screen.dart';
import 'login_screen.dart';

/// 첫 진입 게이트. 네이티브 스플래시를 유지한 채 토큰·업데이트를 확인하고,
/// 준비되면 스플래시를 제거하며 적절한 화면으로 전환한다.
/// (fromis9/lotte와 동일 — 별도 Dart 스플래시 위젯 없이 네이티브 스플래시 하나만 보임)
class Gate extends StatefulWidget {
  const Gate({super.key});

  @override
  State<Gate> createState() => _GateState();
}

class _GateState extends State<Gate> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _boot());
  }

  Future<void> _boot() async {
    final nav = Navigator.of(context);

    if (!await Api.instance.hasToken()) {
      FlutterNativeSplash.remove();
      nav.pushReplacement(
          MaterialPageRoute(builder: (_) => const LoginScreen()));
      return;
    }

    // 자기 자신 업데이트 확인(실패는 조용히 무시하고 진입)
    OttoAppInfo? self;
    OttoRelease? latest;
    try {
      final pkg = await PackageInfo.fromPlatform();
      final apps = await Api.instance.getApps();
      final matches =
          apps.where((a) => a.packageId == pkg.packageName).toList();
      if (matches.isNotEmpty) {
        final releases = await Api.instance.getReleases(matches.first.appId);
        final myCode = int.tryParse(pkg.buildNumber) ?? 0;
        if (releases.isNotEmpty && releases.first.versionCode > myCode) {
          self = matches.first;
          latest = releases.first;
        }
      }
    } on ApiAuthException {
      FlutterNativeSplash.remove();
      nav.pushReplacement(
          MaterialPageRoute(builder: (_) => const LoginScreen()));
      return;
    } catch (_) {
      // 무시
    }

    if (!mounted) return;
    // 대시보드로 전환 후 네이티브 스플래시 제거(대시보드가 뒤에 깔린 상태에서 다이얼로그)
    nav.pushReplacement(
        MaterialPageRoute(builder: (_) => const DashboardScreen()));
    FlutterNativeSplash.remove();

    if (self != null && latest != null) {
      final action = await _showUpdateDialog(latest);
      if (action == 'update' && mounted) {
        nav.push(MaterialPageRoute(
            builder: (_) => AppDetailScreen(app: self!, autoInstall: true)));
      }
    }
  }

  Future<String?> _showUpdateDialog(OttoRelease latest) {
    return showDialog<String>(
      context: context,
      barrierDismissible: !latest.mandatory,
      builder: (ctx) => PopScope(
        canPop: !latest.mandatory,
        child: AlertDialog(
          backgroundColor: OttoColors.surface,
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
          title: Row(
            children: [
              const Icon(Icons.system_update_rounded, color: OttoColors.accent),
              const SizedBox(width: 8),
              Text('새 버전 ${latest.versionName}',
                  style: const TextStyle(
                      fontSize: 18, fontWeight: FontWeight.w800)),
            ],
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (latest.mandatory)
                const Padding(
                  padding: EdgeInsets.only(bottom: 8),
                  child: Text('필수 업데이트입니다.',
                      style: TextStyle(
                          color: OttoColors.accent,
                          fontWeight: FontWeight.w700)),
                ),
              Text(
                latest.changelog?.trim().isNotEmpty == true
                    ? latest.changelog!.trim()
                    : '새로운 버전이 준비되었습니다.',
                style: const TextStyle(fontSize: 14, height: 1.5),
              ),
            ],
          ),
          actions: [
            if (!latest.mandatory)
              TextButton(
                onPressed: () => Navigator.of(ctx).pop(),
                child: const Text('나중에',
                    style: TextStyle(color: OttoColors.muted)),
              ),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: OttoColors.accent),
              onPressed: () => Navigator.of(ctx).pop('update'),
              child: const Text('업데이트'),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    // 네이티브 스플래시가 위에 떠 있으므로 배경만.
    return const Scaffold(backgroundColor: OttoColors.bg);
  }
}
