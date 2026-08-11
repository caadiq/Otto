import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

/// 웹 관리 UI(라이트)와 동일한 팔레트
class OttoColors {
  static const bg = Color(0xFFF3F4F6);
  static const surface = Colors.white;
  static const surface2 = Color(0xFFF3F4F6);
  static const border = Color(0xFFE5E7EB);
  static const borderStrong = Color(0xFFD2D6DD);
  static const ink = Color(0xFF16181D);
  static const muted = Color(0xFF6B7280);
  static const accent = Color(0xFFE2531D);
  static const accentSoft = Color(0xFFFDEAE1);
  static const good = Color(0xFF0E9E73);
  static const warn = Color(0xFFB4761A);
  static const danger = Color(0xFFD23F2A);
}

const monoStyle = TextStyle(fontFamily: 'monospace', letterSpacing: -0.2);

String formatSize(num bytes) {
  final b = bytes.toDouble();
  if (b >= 1024 * 1024) return '${(b / 1024 / 1024).toStringAsFixed(1)} MB';
  if (b >= 1024) return '${(b / 1024).toStringAsFixed(0)} KB';
  return '$bytes B';
}

String formatDate(DateTime? d) {
  if (d == null) return '—';
  return DateFormat('yyyy-MM-dd HH:mm').format(d.toLocal());
}

/// 웹 .otto-card 와 동일한 카드
class OttoCard extends StatelessWidget {
  final Widget child;
  final EdgeInsets padding;
  final Color? borderColor;
  const OttoCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.borderColor,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: OttoColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: borderColor ?? OttoColors.border),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF0F1219).withValues(alpha: 0.05),
            blurRadius: 16,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: child,
    );
  }
}

/// 상단 라벨(작은 대문자풍) + 큰 값 — 웹 상태 타일과 동일
class StatTile extends StatelessWidget {
  final String label;
  final String value;
  final bool mono;
  const StatTile({super.key, required this.label, required this.value, this.mono = false});

  @override
  Widget build(BuildContext context) {
    return OttoCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label.toUpperCase(),
              style: const TextStyle(
                  fontSize: 10.5,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 1.1,
                  color: OttoColors.muted)),
          const SizedBox(height: 6),
          // 긴 값(날짜 등)은 잘리지 않게 자동 축소
          FittedBox(
            fit: BoxFit.scaleDown,
            alignment: Alignment.centerLeft,
            child: Text(value,
                maxLines: 1,
                style: TextStyle(
                  fontSize: 19,
                  fontWeight: FontWeight.w800,
                  color: OttoColors.ink,
                  fontFamily: mono ? 'monospace' : null,
                )),
          ),
        ],
      ),
    );
  }
}

/// 앱 아이콘(iconUrl 또는 이니셜 폴백)
class AppIcon extends StatelessWidget {
  final String? iconUrl;
  final String name;
  final double size;
  final double radius;
  const AppIcon({super.key, required this.iconUrl, required this.name, this.size = 48, this.radius = 12});

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: SizedBox(
        width: size,
        height: size,
        child: iconUrl != null
            ? Image.network(iconUrl!, fit: BoxFit.cover, errorBuilder: (_, _, _) => _fallback())
            : _fallback(),
      ),
    );
  }

  Widget _fallback() {
    return Container(
      color: OttoColors.accentSoft,
      alignment: Alignment.center,
      child: Text(name.isNotEmpty ? name[0] : '?',
          style: TextStyle(
              fontSize: size * 0.38,
              fontWeight: FontWeight.w800,
              color: OttoColors.accent)),
    );
  }
}

/// 브랜드 마크(주황 라운드 사각형 + 상향 화살표)
class BrandMark extends StatelessWidget {
  final double size;
  const BrandMark({super.key, this.size = 34});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: OttoColors.accent,
        borderRadius: BorderRadius.circular(size * 0.3),
        boxShadow: [
          BoxShadow(
            color: OttoColors.accent.withValues(alpha: 0.35),
            blurRadius: 10,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: Icon(Icons.arrow_upward_rounded, color: Colors.white, size: size * 0.55),
    );
  }
}
