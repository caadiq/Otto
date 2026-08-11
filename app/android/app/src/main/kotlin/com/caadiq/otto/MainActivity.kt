package com.caadiq.otto

import android.content.pm.PackageManager
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val channel = "otto/packages"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, channel).setMethodCallHandler { call, result ->
            when (call.method) {
                // packageIds: List<String> → { packageId: versionCode(Long) } (미설치는 생략)
                "installedVersions" -> {
                    val ids = call.argument<List<String>>("packageIds") ?: emptyList()
                    val map = mutableMapOf<String, Long>()
                    for (id in ids) {
                        try {
                            val info = packageManager.getPackageInfo(id, 0)
                            @Suppress("DEPRECATION")
                            val code = if (android.os.Build.VERSION.SDK_INT >= 28) info.longVersionCode else info.versionCode.toLong()
                            map[id] = code
                        } catch (_: PackageManager.NameNotFoundException) {
                            // 미설치 — 생략
                        }
                    }
                    result.success(map)
                }
                else -> result.notImplemented()
            }
        }
    }
}
