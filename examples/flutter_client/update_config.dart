// Otto 인앱 OTA 설정값. 앱마다 이 파일만 바꾸면 드롭인 적용됩니다.
//
// appKey 는 저장소에 올리지 마세요. gitignore 한 별도 파일(예: core/secrets.dart)에
// 두고 import 하거나, --dart-define 으로 주입하는 방식을 권장합니다.
class UpdateConfig {
  /// Otto 서버가 이 앱에 부여한 slug. 첫 발행 시 packageId 로부터 자동 생성되며,
  /// 관리 콘솔의 앱 목록에서 확인할 수 있습니다.
  static const String appId = 'my-app';

  /// 자가 호스팅 중인 Otto 서버 주소.
  static const String baseUrl = 'https://otto.example.com';

  /// 서버 .env 의 APP_API_KEY 와 같은 값.
  static const String appKey = String.fromEnvironment('OTTO_APP_KEY');
}
