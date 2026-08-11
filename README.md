# Otto

셀프호스팅 방식의 **Flutter 앱 OTA(Over-The-Air) 배포 플랫폼**입니다.

APK를 서버에 올려두면, 각 앱이 실행될 때 서버를 확인해 새 버전을 **스스로 내려받아 설치**합니다.
스토어에 올리지 않는 개인용·내부용 앱을 갱신하기 위해 만들었습니다.

```
기존 :  flutter build  →  폰을 USB로 연결  →  adb install
Otto :  otto-publish "변경사항"  →  폰에서 앱을 켜면 업데이트 안내
```

폰이 손에 없어도, 외부에서 폰에 adb가 닿지 않아도 새 빌드를 전달할 수 있습니다.

---

## 시스템 구조

![Otto 시스템 구조도](docs/images/architecture.png)

## 구성

| 경로 | 내용 |
|---|---|
| `backend/` | Express 5 + Sequelize + MariaDB + S3 호환 스토리지 API |
| `frontend/` | React 19 + Vite + Tailwind 관리 콘솔 |
| `app/` | 컴패니언 Flutter 앱 — 등록된 앱 목록을 보고 설치·업데이트 (`lib/services/api.dart` 의 `_baseUrl` 을 자기 서버 주소로 바꿔 빌드) |
| `scripts/otto-publish` | 빌드부터 업로드까지 한 번에 처리하는 발행 스크립트 |
| `examples/flutter_client/` | 자기 앱에 자가 업데이트를 붙일 때 복사해 쓰는 참조 구현 |
| `deploy/` | 자가 호스팅용 리버스 프록시 설정 |

## 동작 방식

**발행** — `otto-publish` 가 arm64 릴리스 APK를 빌드해 `POST /api/publish` 로 업로드합니다.
서버는 APK를 직접 파싱해 `packageId`·`versionCode`·`versionName`·아이콘을 꺼내므로,
**앱을 미리 등록해 둘 필요가 없습니다.** 처음 보는 `packageId` 면 앱이 자동 생성됩니다.

**확인** — 앱은 실행 시 자기 `versionCode` 를 들고 서버에 묻습니다.
이미 최신이면 `204`, 새 버전이 있으면 서명된 다운로드 URL과 `sha256`·변경사항·필수 여부가 담긴
매니페스트를 돌려줍니다.

**설치** — `ota_update` 패키지가 APK를 받아 `sha256` 을 검증한 뒤 시스템 인스톨러로 넘깁니다.

> ⚠️ OTA 덮어쓰기 설치는 **기존 설치본과 같은 키로 서명**되어야 합니다.
> 서명 키가 다르면 사용자가 앱을 삭제 후 재설치해야 하며, 앱 데이터가 사라집니다.
> 자가 업데이트를 붙일 앱은 처음부터 고정된 릴리스 키스토어로 서명하세요.

---

## 자가 호스팅

### 준비물

- Docker 와 Docker Compose
- (선택) 도메인 — 폰에서 접근 가능한 주소가 필요하므로 실사용에는 사실상 필수입니다

### 1. 클론하고 설정 파일 만들기

```bash
git clone https://github.com/caadiq/Otto.git && cd Otto
cp backend/.env.example backend/.env
```

### 2. 값 채우기

`backend/.env` 를 아래 기준으로 채웁니다.

| 변수 | 설명 |
|---|---|
| `PUBLIC_BASE_URL` | Otto 를 서비스할 주소 (예: `https://otto.example.com`) |
| `DB_HOST` | 단독 실행 구성을 쓴다면 `db` |
| `DB_PASSWORD` | 아무 값이나 새로 정합니다 |
| `JWT_SECRET` | `openssl rand -hex 32` |
| `ADMIN_USER` / `ADMIN_PASSWORD_HASH` | 관리 콘솔 로그인 계정 (해시 생성법은 아래) |
| `APP_API_KEY` | 앱이 서버에 붙을 때 쓰는 키 — `openssl rand -hex 24` |
| `PUBLISH_TOKEN` | 발행 권한 토큰 — `openssl rand -hex 24` |
| `S3_ENDPOINT` | 단독 실행 구성을 쓴다면 `http://storage:9000` |
| `S3_PUBLIC_URL` | **폰에서 접근 가능한** 스토리지 주소 (APK 다운로드 서명 URL의 호스트) |
| `S3_ACCESS_KEY` / `S3_SECRET_KEY` | 스토리지 자격증명 (단독 구성에서는 이 값으로 MinIO 가 초기화됩니다) |

비밀번호 해시는 bcrypt 로 만듭니다:

```bash
docker run --rm -w /tmp node:22-alpine sh -c \
  "npm i -s bcryptjs@2 >/dev/null 2>&1 && \
   node -e \"console.log(require('bcryptjs').hashSync(process.argv[1],10))\" '쓸비밀번호'"
```

> 해시에는 `$` 가 들어갑니다. `.env` 에 넣을 때는 **작은따옴표로 감싸세요.**
> (`ADMIN_PASSWORD_HASH='$2a$10$...'`)
> 따옴표가 없으면 `$` 가 변수로 해석돼 해시가 깨지고 로그인이 실패합니다.

### 3. 실행

DB·스토리지·리버스 프록시까지 전부 포함된 단독 구성입니다. 외부 인프라가 필요 없습니다.

```bash
docker compose --env-file backend/.env -f docker-compose.standalone.yml up -d --build
```

`--env-file` 로 `backend/.env` 를 가리키는 이유는 설정 파일을 하나로 유지하기 위해서입니다.

### 4. 확인

```bash
curl http://localhost:8080/api/health     # {"ok":true}
```

브라우저로 `http://localhost:8080` 에 접속해 위에서 정한 계정으로 로그인하면 관리 콘솔이 열립니다.
포트는 `.env` 의 `HTTP_PORT`·`STORAGE_PORT` 로 바꿀 수 있습니다.

### HTTPS·도메인으로 운영하기

폰이 APK를 내려받아야 하므로, **Otto 와 스토리지 두 주소 모두 폰에서 접근 가능**해야 합니다.
`deploy/Caddyfile.standalone` 의 `:80` 을 도메인으로 바꾸면 Caddy 가 인증서를 자동 발급합니다.

```caddyfile
otto.example.com {
	handle /api/* { reverse_proxy otto-backend:3000 }
	handle        { reverse_proxy otto-frontend:5173 }
}

# 서명 URL이 이 주소로 발급되므로 Host 헤더가 보존돼야 서명이 유효합니다.
s3.example.com {
	reverse_proxy storage:9000
}
```

그리고 `.env` 를 맞춰 줍니다.

```
PUBLIC_BASE_URL=https://otto.example.com
S3_PUBLIC_URL=https://s3.example.com
```

### 이미 DB·스토리지·프록시가 있다면

공유 인프라에 붙이는 구성은 `docker-compose.yml` 쪽입니다.
외부 도커 네트워크(`app`, `db`)에 연결되고 백엔드·프론트엔드만 띄우므로,
DB·S3 호환 스토리지·리버스 프록시는 기존 것을 그대로 쓰면 됩니다.

---

## Flutter 앱에 자가 업데이트 붙이기

`examples/flutter_client/` 의 네 파일을 앱의 `lib/update/` 로 복사한 뒤:

**1.** 의존성을 추가합니다.

```yaml
dependencies:
  ota_update: ^7.1.0
  package_info_plus: ^8.0.0
  http: ^1.2.0
```

**2.** `android/app/build.gradle.kts` 에 desugaring 을 켭니다.

```kotlin
compileOptions { isCoreLibraryDesugaringEnabled = true }
dependencies { coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.4") }
```

**3.** `AndroidManifest.xml` 에 설치 권한과 `ota_update` 의 FileProvider·InstallResultReceiver 를
등록합니다. (`REQUEST_INSTALL_PACKAGES`, `res/xml/filepaths.xml` — 자세한 내용은 `ota_update` 문서 참고)

**4.** `update_config.dart` 의 `appId`·`baseUrl`·`appKey` 를 채웁니다.
`appId` 는 첫 발행 시 서버가 `packageId` 로부터 자동 생성한 slug 이며, 관리 콘솔의 앱 목록에서 확인할 수 있습니다.

**5.** 앱 첫 화면에서 확인을 호출합니다.

```dart
@override
void initState() {
  super.initState();
  WidgetsBinding.instance.addPostFrameCallback((_) {
    UpdateService().check(context);   // 실패는 조용히 무시됩니다
  });
}
```

> R8 축소(minify)를 켜면 네이티브 SDK 클래스가 제거돼 런타임에 죽는 경우가 있습니다.
> 문제가 생기면 `isMinifyEnabled = false` 로 두거나 keep 규칙을 추가하세요.

## 발행

앱 프로젝트 폴더에서 실행합니다.

```bash
export OTTO_URL=https://otto.example.com
export OTTO_TOKEN=<서버 .env 의 PUBLISH_TOKEN>

otto-publish "변경사항"          # 빌드번호 자동 +1 → arm64 빌드 → 업로드
otto-publish -m "긴급 수정"      # 필수 업데이트로 표시
otto-publish -v 1.1.0 "큰 개편"  # versionName 변경
```

`--split-per-abi` arm64 빌드를 전제하므로 `versionCode` 는 `2000 + 빌드번호` 가 됩니다.

## API

**앱용** (헤더 `X-App-Key`)

| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/api/apps/:appId/latest?versionCode=N` | 새 버전이면 매니페스트, 최신이면 `204` |
| GET | `/api/apps/:appId/download/:versionCode` | 서명된 다운로드 URL로 `302` |
| GET | `/api/apps/:appId/icon` | 아이콘 이미지 (키 불필요) |
| GET | `/api/catalog` | 등록된 앱 + 최신 릴리스 목록 |

**발행** (헤더 `X-Publish-Token`)

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/publish` | APK 업로드. 앱 자동 등록·아이콘 자동 추출 |

**관리 콘솔** (로그인 후 JWT) — `/api/auth/login`, `/api/apps`, `/api/apps/:appId/releases`, `/api/stats`

## 보안에 관하여

`APP_API_KEY` 는 앱 바이너리에 포함되므로 **APK 에서 추출될 수 있습니다.**
이 키는 검색엔진·크롤러로부터 배포 URL을 가리는 정도의 장벽이지, 강한 인증이 아닙니다.
민감한 앱을 배포한다면 Otto 를 공개 인터넷에 두지 말고 VPN 안에서 운영하세요.

`PUBLISH_TOKEN` 은 발행 권한이므로 서버와 개발 머신에만 두어야 합니다.

## 라이선스

[MIT](LICENSE)
