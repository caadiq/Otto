import 'dart:async';

import 'package:flutter/material.dart';
import 'package:ota_update/ota_update.dart';

import '../models.dart';
import '../services/api.dart';
import '../services/installed.dart';
import '../ui.dart';
import 'login_screen.dart';

class AppDetailScreen extends StatefulWidget {
  final OttoAppInfo app;
  final bool autoInstall; // 진입 시 업데이트 가능하면 바로 설치 시작
  const AppDetailScreen({super.key, required this.app, this.autoInstall = false});

  @override
  State<AppDetailScreen> createState() => _AppDetailScreenState();
}

class _AppDetailScreenState extends State<AppDetailScreen>
    with WidgetsBindingObserver {
  List<OttoRelease>? _releases;
  String? _error;
  int? _installedCode; // 폰에 설치된 versionCode(미설치면 null)

  double? _progress; // 설치 진행률(null=대기)
  StreamSubscription<OtaEvent>? _sub;
  bool _autoTriggered = false;

  OttoRelease? get _latest =>
      (_releases != null && _releases!.isNotEmpty) ? _releases!.first : null;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _load();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _sub?.cancel();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) _refreshInstalled();
  }

  Future<void> _load() async {
    try {
      final releases = await Api.instance.getReleases(widget.app.appId);
      final installed = await installedVersions([widget.app.packageId]);
      if (!mounted) return;
      setState(() {
        _releases = releases;
        _installedCode = installed[widget.app.packageId];
        _error = null;
      });
      // autoInstall: 업데이트 가능하면 진입 즉시 설치 시작(1회)
      final latest = _latest;
      if (widget.autoInstall &&
          !_autoTriggered &&
          latest != null &&
          (_installedCode == null || _installedCode! < latest.versionCode)) {
        _autoTriggered = true;
        _install();
      }
    } on ApiAuthException {
      if (!mounted) return;
      Navigator.of(context).pushAndRemoveUntil(
          MaterialPageRoute(builder: (_) => const LoginScreen()), (_) => false);
    } catch (e) {
      if (mounted) setState(() => _error = '$e');
    }
  }

  Future<void> _refreshInstalled() async {
    final installed = await installedVersions([widget.app.packageId]);
    if (mounted) {
      setState(() => _installedCode = installed[widget.app.packageId]);
    }
  }

  Future<void> _install() async {
    final latest = _latest;
    if (latest == null || _progress != null) return;
    setState(() => _progress = 0);

    String url;
    try {
      url = await Api.instance
          .getDownloadUrl(widget.app.appId, latest.versionCode);
    } catch (e) {
      setState(() => _progress = null);
      _snack('다운로드 주소를 받지 못했습니다: $e');
      return;
    }

    _sub = OtaUpdate()
        .execute(
      url,
      destinationFilename: '${widget.app.appId}-${latest.versionCode}.apk',
      sha256checksum: latest.sha256.isNotEmpty ? latest.sha256 : null,
      usePackageInstaller: true,
    )
        .listen(
      (event) {
        switch (event.status) {
          case OtaStatus.DOWNLOADING:
            setState(() =>
                _progress = (double.tryParse(event.value ?? '0') ?? 0) / 100);
            break;
          case OtaStatus.INSTALLING:
            setState(() => _progress = 1);
            break;
          case OtaStatus.INSTALLATION_DONE:
            setState(() => _progress = null);
            _refreshInstalled();
            break;
          case OtaStatus.CANCELED:
            setState(() => _progress = null);
            break;
          default:
            setState(() => _progress = null);
            _snack(event.status == OtaStatus.PERMISSION_NOT_GRANTED_ERROR
                ? '설치 권한이 필요합니다. "출처를 알 수 없는 앱 설치"를 허용해 주세요.'
                : '설치 실패 (${event.status.name})');
        }
      },
      onError: (e) {
        setState(() => _progress = null);
        _snack('설치 실패: $e');
      },
    );
  }

  void _snack(String msg) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(msg)));
  }

  @override
  Widget build(BuildContext context) {
    final app = widget.app;
    return Scaffold(
      backgroundColor: OttoColors.bg,
      body: SafeArea(
        child: Stack(
          children: [
            RefreshIndicator(
              color: OttoColors.accent,
              onRefresh: _load,
              child: CustomScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: [
                  SliverPadding(
                    padding: const EdgeInsets.fromLTRB(20, 10, 20, 28),
                    sliver: SliverList(
                      delegate: SliverChildListDelegate([
                        _backRow(),
                        const SizedBox(height: 14),
                        _appHeader(app),
                        const SizedBox(height: 16),
                        _installArea(),
                        const SizedBox(height: 18),
                        if (_latest != null) _statGrid(),
                        const SizedBox(height: 24),
                        const Text('릴리스 타임라인',
                            style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
                                color: OttoColors.ink)),
                        const SizedBox(height: 14),
                        if (_error != null)
                          Text(_error!,
                              style: const TextStyle(color: OttoColors.danger)),
                        if (_releases == null && _error == null)
                          const Padding(
                            padding: EdgeInsets.symmetric(vertical: 50),
                            child: Center(
                                child: CircularProgressIndicator(
                                    color: OttoColors.accent)),
                          ),
                        if (_releases != null) _timeline(),
                      ]),
                    ),
                  ),
                ],
              ),
            ),
            if (_progress != null)
              Positioned(left: 16, right: 16, bottom: 16, child: _progressCard()),
          ],
        ),
      ),
    );
  }

  Widget _backRow() {
    return GestureDetector(
      onTap: () => Navigator.of(context).pop(),
      behavior: HitTestBehavior.opaque,
      child: const Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(Icons.arrow_back_rounded, size: 18, color: OttoColors.muted),
          SizedBox(width: 6),
          Text('대시보드',
              style: TextStyle(fontSize: 14, color: OttoColors.muted)),
        ],
      ),
    );
  }

  Widget _appHeader(OttoAppInfo app) {
    return Row(
      children: [
        AppIcon(iconUrl: app.iconUrl, name: app.name, size: 56, radius: 16),
        const SizedBox(width: 14),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(app.name,
                  style: const TextStyle(
                      fontSize: 23,
                      fontWeight: FontWeight.w800,
                      color: OttoColors.ink)),
              const SizedBox(height: 2),
              Text(app.packageId,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: monoStyle.copyWith(
                      fontSize: 12.5, color: OttoColors.muted)),
            ],
          ),
        ),
      ],
    );
  }

  /// 설치/업데이트/최신 상태 영역
  Widget _installArea() {
    final latest = _latest;
    if (latest == null) return const SizedBox.shrink();

    final notInstalled = _installedCode == null;
    final upToDate =
        _installedCode != null && _installedCode! >= latest.versionCode;

    if (upToDate) {
      return Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(vertical: 11),
        decoration: BoxDecoration(
          color: OttoColors.good.withValues(alpha: 0.12),
          borderRadius: BorderRadius.circular(10),
        ),
        alignment: Alignment.center,
        child: const Text('최신 버전 설치됨',
            style: TextStyle(
                color: OttoColors.good,
                fontWeight: FontWeight.w700,
                fontSize: 14)),
      );
    }

    return SizedBox(
      width: double.infinity,
      child: FilledButton.icon(
        style: FilledButton.styleFrom(
          backgroundColor: OttoColors.accent,
          padding: const EdgeInsets.symmetric(vertical: 13),
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        ),
        onPressed: _progress == null ? _install : null,
        icon: Icon(
            notInstalled ? Icons.download_rounded : Icons.autorenew_rounded,
            size: 19),
        label: Text(
          notInstalled
              ? '설치 (v${latest.versionName})'
              : '업데이트 (v${latest.versionName})',
          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
        ),
      ),
    );
  }

  Widget _statGrid() {
    final latest = _latest!;
    return Column(
      children: [
        Row(children: [
          Expanded(
              child: StatTile(label: '배포중', value: 'v${latest.versionName}')),
          const SizedBox(width: 10),
          Expanded(
              child: StatTile(
                  label: 'versionCode',
                  value: '${latest.versionCode}',
                  mono: true)),
        ]),
        const SizedBox(height: 10),
        Row(children: [
          Expanded(
              child: StatTile(
                  label: '최근 배포', value: formatDate(latest.createdAt))),
          const SizedBox(width: 10),
          const Expanded(child: SizedBox()),
        ]),
      ],
    );
  }

  Widget _timeline() {
    final releases = _releases!;
    if (releases.isEmpty) {
      return const OttoCard(
        child: Center(
          child: Text('아직 릴리스가 없습니다',
              style: TextStyle(color: OttoColors.muted, fontSize: 13)),
        ),
      );
    }
    return Column(
      children: [
        for (var i = 0; i < releases.length; i++)
          _timelineItem(releases[i], i == 0, i == releases.length - 1),
      ],
    );
  }

  Widget _timelineItem(OttoRelease r, bool latest, bool last) {
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // 좌측 노드/라인
          SizedBox(
            width: 22,
            child: Column(
              children: [
                Container(
                  margin: const EdgeInsets.only(top: 18),
                  width: 14,
                  height: 14,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: latest ? OttoColors.accent : OttoColors.surface,
                    border: Border.all(
                        color: latest
                            ? OttoColors.accent
                            : OttoColors.borderStrong,
                        width: 2),
                  ),
                ),
                if (!last)
                  Expanded(
                    child: Container(width: 1.5, color: OttoColors.borderStrong),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 10),
          // 카드
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: OttoCard(
                padding: const EdgeInsets.all(14),
                borderColor: latest
                    ? OttoColors.accent.withValues(alpha: 0.45)
                    : null,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Wrap(
                      spacing: 8,
                      runSpacing: 6,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        Text('v${r.versionName}',
                            style: const TextStyle(
                                fontSize: 16.5,
                                fontWeight: FontWeight.w800,
                                color: OttoColors.ink)),
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: OttoColors.surface2,
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text('code ${r.versionCode}',
                              style: monoStyle.copyWith(
                                  fontSize: 11.5, color: OttoColors.muted)),
                        ),
                        if (latest) _pill('배포중', OttoColors.good),
                        if (r.mandatory) _pill('필수', OttoColors.warn),
                      ],
                    ),
                    if (r.changelog?.trim().isNotEmpty == true) ...[
                      const SizedBox(height: 8),
                      Text(r.changelog!.trim(),
                          style: const TextStyle(
                              fontSize: 13.5,
                              height: 1.45,
                              color: OttoColors.ink)),
                    ],
                    const SizedBox(height: 10),
                    Text('${formatSize(r.size)}  ·  ${formatDate(r.createdAt)}',
                        style: monoStyle.copyWith(
                            fontSize: 11.5, color: OttoColors.muted)),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _pill(String text, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.14),
        borderRadius: BorderRadius.circular(99),
      ),
      child: Text(text,
          style: TextStyle(
              fontSize: 11, fontWeight: FontWeight.w700, color: color)),
    );
  }

  Widget _progressCard() {
    final p = _progress ?? 0;
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.15),
            blurRadius: 16,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            p >= 1
                ? '${widget.app.name} 설치 중…'
                : '${widget.app.name} 다운로드 중… ${(p * 100).round()}%',
            style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          ClipRRect(
            borderRadius: BorderRadius.circular(99),
            child: LinearProgressIndicator(
              value: p > 0 ? p : null,
              minHeight: 5,
              color: OttoColors.accent,
              backgroundColor: OttoColors.accent.withValues(alpha: 0.15),
            ),
          ),
        ],
      ),
    );
  }
}
