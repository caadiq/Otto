import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../models.dart';

const _baseUrl = 'https://otto.caadiq.co.kr';

class ApiAuthException implements Exception {
  @override
  String toString() => '로그인이 필요합니다';
}

/// Otto 관리 API 클라이언트(JWT). 토큰은 shared_preferences에 보존.
class Api {
  Api._();
  static final Api instance = Api._();

  String? _token;

  Future<bool> hasToken() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('token');
    return _token != null && _token!.isNotEmpty;
  }

  Future<void> _saveToken(String token) async {
    _token = token;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('token', token);
  }

  Future<void> logout() async {
    _token = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
  }

  Future<dynamic> _get(String path) async {
    final res = await http.get(
      Uri.parse('$_baseUrl$path'),
      headers: {'Authorization': 'Bearer $_token'},
    );
    if (res.statusCode == 401) {
      await logout();
      throw ApiAuthException();
    }
    if (res.statusCode != 200) {
      throw Exception('요청 실패 (${res.statusCode})');
    }
    return jsonDecode(utf8.decode(res.bodyBytes));
  }

  Future<void> login(String username, String password) async {
    final res = await http.post(
      Uri.parse('$_baseUrl/api/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'username': username, 'password': password}),
    );
    if (res.statusCode != 200) {
      final body = jsonDecode(utf8.decode(res.bodyBytes)) as Map<String, dynamic>?;
      final msg = (body?['error'] as Map<String, dynamic>?)?['message'] as String?;
      throw Exception(msg ?? '로그인 실패 (${res.statusCode})');
    }
    final token = (jsonDecode(res.body) as Map<String, dynamic>)['token'] as String;
    await _saveToken(token);
  }

  Future<List<OttoAppInfo>> getApps() async {
    final list = await _get('/api/apps') as List<dynamic>;
    return list.map((e) => OttoAppInfo.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<OttoStats> getStats() async {
    return OttoStats.fromJson(await _get('/api/stats') as Map<String, dynamic>);
  }

  Future<List<OttoRelease>> getReleases(String appId) async {
    final list = await _get('/api/apps/$appId/releases') as List<dynamic>;
    return list.map((e) => OttoRelease.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<String> getDownloadUrl(String appId, int versionCode) async {
    final data = await _get('/api/apps/$appId/releases/$versionCode/download-url')
        as Map<String, dynamic>;
    return data['url'] as String;
  }
}
