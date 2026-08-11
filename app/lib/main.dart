import 'package:flutter/material.dart';
import 'package:flutter_native_splash/flutter_native_splash.dart';

import 'screens/gate.dart';
import 'ui.dart';

void main() {
  final binding = WidgetsFlutterBinding.ensureInitialized();
  // 네이티브 스플래시를 게이트(토큰·업데이트 확인)가 끝날 때까지 유지
  FlutterNativeSplash.preserve(widgetsBinding: binding);
  runApp(const OttoApp());
}

class OttoApp extends StatelessWidget {
  const OttoApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Otto',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: OttoColors.bg,
        colorScheme: ColorScheme.fromSeed(
          seedColor: OttoColors.accent,
          surface: OttoColors.bg,
        ),
      ),
      home: const Gate(),
    );
  }
}
