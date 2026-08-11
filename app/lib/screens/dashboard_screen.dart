import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../models.dart';
import '../services/api.dart';
import '../ui.dart';
import 'app_detail_screen.dart';
import 'login_screen.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  List<OttoAppInfo>? _apps;
  OttoStats? _stats;
  String? _error;
  DateTime? _lastBackPressed;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final results = await Future.wait([
        Api.instance.getApps(),
        Api.instance.getStats(),
      ]);
      if (!mounted) return;
      setState(() {
        _apps = results[0] as List<OttoAppInfo>;
        _stats = results[1] as OttoStats;
        _error = null;
      });
    } on ApiAuthException {
      _toLogin();
    } catch (e) {
      if (mounted) setState(() => _error = '$e');
    }
  }

  void _toLogin() {
    if (!mounted) return;
    Navigator.of(context).pushAndRemoveUntil(
      MaterialPageRoute(builder: (_) => const LoginScreen()),
      (_) => false,
    );
  }

  Future<void> _logout() async {
    await Api.instance.logout();
    _toLogin();
  }

  void _onBack() {
    final now = DateTime.now();
    if (_lastBackPressed == null ||
        now.difference(_lastBackPressed!) > const Duration(seconds: 2)) {
      _lastBackPressed = now;
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(
          const SnackBar(
            content: Text('한 번 더 누르면 종료됩니다'),
            duration: Duration(seconds: 2),
            behavior: SnackBarBehavior.floating,
          ),
        );
      return;
    }
    SystemNavigator.pop();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _onBack();
      },
      child: Scaffold(
        backgroundColor: OttoColors.bg,
        body: SafeArea(
          child: RefreshIndicator(
            color: OttoColors.accent,
            onRefresh: _load,
            child: CustomScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              slivers: [
                SliverToBoxAdapter(child: _topBar()),
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
                  sliver: SliverList(
                    delegate: SliverChildListDelegate([
                      const Text(
                        '대시보드',
                        style: TextStyle(
                          fontSize: 28,
                          fontWeight: FontWeight.w800,
                          color: OttoColors.ink,
                        ),
                      ),
                      const SizedBox(height: 2),
                      const Text(
                        'Over-the-air로 자가 업데이트되는 앱들',
                        style: TextStyle(fontSize: 13, color: OttoColors.muted),
                      ),
                      const SizedBox(height: 18),
                      if (_error != null) _errorCard(),
                      if (_stats != null) ...[
                        Row(
                          children: [
                            Expanded(
                              child: StatTile(
                                label: '등록된 앱',
                                value: '${_stats!.appCount}',
                              ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: StatTile(
                                label: '총 릴리스',
                                value: '${_stats!.releaseCount}',
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 10),
                        Row(
                          children: [
                            Expanded(
                              child: StatTile(
                                label: '최근 배포',
                                value: formatDate(_stats!.lastReleaseAt),
                              ),
                            ),
                            const SizedBox(width: 10),
                            const Expanded(child: SizedBox()),
                          ],
                        ),
                        const SizedBox(height: 26),
                      ],
                      const Text(
                        '앱',
                        style: TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.w700,
                          color: OttoColors.ink,
                        ),
                      ),
                      const SizedBox(height: 12),
                      if (_apps == null && _error == null)
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 60),
                          child: Center(
                            child: CircularProgressIndicator(
                              color: OttoColors.accent,
                            ),
                          ),
                        ),
                      if (_apps != null)
                        for (final app in _apps!) ...[
                          _appCard(app),
                          const SizedBox(height: 10),
                        ],
                    ]),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _topBar() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 14, 12, 18),
      child: Row(
        children: [
          const BrandMark(size: 34),
          const SizedBox(width: 10),
          const Text(
            'Otto',
            style: TextStyle(
              fontSize: 19,
              fontWeight: FontWeight.w800,
              color: OttoColors.ink,
            ),
          ),
          const Spacer(),
          TextButton(
            onPressed: _logout,
            child: const Text(
              '로그아웃',
              style: TextStyle(color: OttoColors.muted, fontSize: 14),
            ),
          ),
        ],
      ),
    );
  }

  Widget _errorCard() {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: OttoCard(
        child: Column(
          children: [
            Text(
              _error!,
              textAlign: TextAlign.center,
              style: const TextStyle(color: OttoColors.muted, fontSize: 13),
            ),
            const SizedBox(height: 10),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: OttoColors.accent),
              onPressed: _load,
              child: const Text('다시 시도'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _appCard(OttoAppInfo app) {
    return InkWell(
      borderRadius: BorderRadius.circular(16),
      onTap: () => Navigator.of(
        context,
      ).push(MaterialPageRoute(builder: (_) => AppDetailScreen(app: app))),
      child: OttoCard(
        padding: const EdgeInsets.all(14),
        child: Row(
          children: [
            AppIcon(iconUrl: app.iconUrl, name: app.name, size: 48),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    app.name,
                    style: const TextStyle(
                      fontSize: 15.5,
                      fontWeight: FontWeight.w700,
                      color: OttoColors.ink,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    app.packageId,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: monoStyle.copyWith(
                      fontSize: 12,
                      color: OttoColors.muted,
                    ),
                  ),
                ],
              ),
            ),
            const Icon(
              Icons.chevron_right_rounded,
              color: OttoColors.borderStrong,
            ),
          ],
        ),
      ),
    );
  }
}
