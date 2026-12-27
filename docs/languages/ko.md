# Daymap Client

<p align="center">
  <img src="../../src-tauri/icons/app-icon.png" alt="Daymap 앱 아이콘" width="128" />
</p>

**언어:** [English](../../README.md) · [简体中文](zh.md) · [日本語](ja.md) · [हिन्दी](hi.md) · 한국어 · [Русский](ru.md) · [Deutsch](de.md)

Tauri, React, Rust로 만든 **macOS, Windows, Linux용** 빠르고 비공식적인 **Daymap 및 Canvas LMS** 클라이언트이며, **iPhone과 Android**용 초기 빌드도 있습니다.

> [!WARNING]
> **비공식 클라이언트 — Daymap, Canvas, Instructure 또는 어떤 학교와도 제휴, 보증, 후원 관계가 없습니다.**
>
> - 사용 책임은 사용자에게 있습니다. 학교의 허용 사용 정책이 제3자 클라이언트를
>   제한할 수 있으며, Daymap이나 Canvas가 API를 바꾸면 이 앱이 작동을 멈출 수 있습니다.
> - 학교 Daymap 모바일 사이트가 사용하는 같은 서비스나 직접 입력한 Canvas 주소와,
>   사용자 자신의 계정으로 통신하며 어떤 제3자 서버에도 아무것도 전송하지 않습니다.
> - 비밀번호는 학교 자체 로그인 페이지에서만 입력하고, Canvas 액세스 토큰은 설정
>   화면에서만 입력합니다. 저장된 Daymap 세션 토큰과 Canvas 액세스 토큰은 Rust 백엔드
>   (운영체제 키체인 또는 Android의 앱 전용 파일)에 보관되며 웹뷰로 다시 전달되지
>   않습니다.
> - 어떠한 보증도 없습니다. 학교 계정으로 신뢰하기 전에 코드를 읽어 보세요.

## 다운로드

[![macOS용 다운로드](https://img.shields.io/badge/Download-macOS-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)
[![Windows용 다운로드](https://img.shields.io/badge/Download-Windows-0078D4?style=for-the-badge&logo=windows11&logoColor=white)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)
[![Linux용 다운로드](https://img.shields.io/badge/Download-Linux-F6C915?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)

각 버튼은 최신 릴리스를 엽니다. 사용하는 플랫폼에 맞는 파일을 고르세요:

| 플랫폼 | 파일 | 안내 |
| --- | --- | --- |
| macOS | `.dmg` — Apple silicon 및 Intel | [어떤 파일을 받나요?](../which-download.md) |
| Windows | `.exe` 설치 프로그램 또는 `.msi` — x64, ARM64 및 32비트 | [어떤 파일을 받나요?](../which-download.md) |
| Linux | `.AppImage`, `.deb` 또는 `.rpm` — x86_64 및 ARM64 | [어떤 파일을 받나요?](../which-download.md) |
| Android | `.apk` — Android 7.0 이상 | [Android 설치](../android-install.md) |
| iPhone | `.ipa` — iOS 15.0 이상, 사용하는 컴퓨터에서 직접 서명 | [iPhone 설치](../iphone-install.md) |

iPhone과 Android 빌드는 초기 단계입니다. 이 소스에서 빌드해 테스트용으로 직접 설치하므로
아직 다운로드 버튼이나 게시된 설치 프로그램에 포함되지 않습니다. 빌드 방법은
[휴대폰 빌드](#휴대폰-빌드)를 참고하세요. **Android 빌드는 일부 휴대폰에서는 작동하지만
다른 휴대폰에서는 작동하지 않을 수 있습니다.** 아직 작동이 확인된 Android 기기는 없습니다.
설치, 실행, 로그인은 되지만 Daymap 빌드 중 테스트를 가장 적게 거쳤고, 일부 기능은 아직
데스크톱이나 iPhone처럼 동작하지 않습니다.

## Canvas LMS

Daymap Client는 비공식 **Canvas LMS** 클라이언트로도 동작합니다. 설정 화면에서 Daymap 옆에
**Canvas**가 있습니다. **Canvas**를 선택하고, 브라우저에서 대학이 사용하는 주소를 입력한 뒤
Canvas의 **계정 → 설정 → 새 액세스 토큰**에서 만든 액세스 토큰을 붙여 넣으세요. 앱은 토큰을
저장하기 전에 Canvas에서 확인합니다. 토큰 화면에는 **Canvas 사이트를 열어 토큰 만들기**
버튼과 메뉴를 찾는 짧은 단계도 있습니다.

Canvas는 Daymap과 같은 인터페이스로 열립니다: **개요**, **과제**, **메시지**, **공지**,
**과목**, **파일**, **모양**, **설정**. 과제 설명을 읽고, 제출 상태와 공개된 점수를 확인하고,
파일 업로드·직접 입력·링크로 과제를 제출하고, 과목 파일을 내려받고, 내 Canvas 파일에
업로드하고, 오프라인일 때도 저장된 데이터를 계속 사용할 수 있습니다. Canvas에는 자체
시간표가 없으므로 **시간표** 페이지에는 계정의 캘린더 일정이 표시되며, 계정에 날짜가 있는
일정이 있을 때만 나타납니다.

Daymap과 Canvas는 분리되어 있습니다. 계정마다 로그인, 저장된 자격 증명, 캐시, 오프라인
데이터, 로컬 프로필이 따로 있으며, 한 포털의 페이지가 다른 포털과 섞이지 않습니다. 여러
Daymap 및 Canvas 계정을 저장하고 전환하며, 페어링한 기기끼리 계정 목록을 공유하고,
아무것도 저장하지 않는 게스트 세션을 열 수 있습니다. **샘플 데이터로 Canvas 미리보기**
옵션을 쓰면 계정 없이 Canvas 페이지를 사용해 볼 수 있습니다. Canvas 기능 전체 목록은 아래
[기능](#기능) 목록을, 페이지는 [스크린샷 → Canvas 미리보기](#canvas-미리보기)를 참고하세요.

## 릴리스 노트

각 릴리스의 변경 사항과 다음 릴리스에 예정된 작업은
[CHANGELOG.md](../../CHANGELOG.md)를 참고하세요.

## 스크린샷

앱의 브라우저 미리보기를 샘플 데이터 모드에서 1440×900으로 촬영했으며, 가상의 샘플
데이터를 사용하고 학교 계정은 사용하지 않았습니다. 설정 화면에는 브라우저 미리보기 로그인
안내가 표시되지만 데스크톱과 휴대폰 빌드에는 표시되지 않습니다.

### 페이지

| 개요 | 과제 |
| --- | --- |
| ![개요](../screenshots/languages/ko/01-overview.jpg) | ![과제](../screenshots/languages/ko/02-tasks.jpg) |

| 메시지 | 공지 |
| --- | --- |
| ![메시지](../screenshots/languages/ko/03-messages.jpg) | ![공지](../screenshots/languages/ko/04-notices.jpg) |

| 시간표 — 일간 보기 | 시간표 — 주간 보기 |
| --- | --- |
| ![시간표 일간 보기](../screenshots/languages/ko/05-timetable.jpg) | ![시간표 주간 보기](../screenshots/languages/ko/06-timetable-week.jpg) |

| 모양 — 언어, 테마 및 강조 색상 | 모양 — 수업 및 메시지 색상 |
| --- | --- |
| ![모양: 언어, 테마 및 강조 색상](../screenshots/languages/ko/07-appearance.jpg) | ![모양: 수업 및 메시지 색상](../screenshots/languages/ko/08-appearance-colours.jpg) |

| 모양 — 배경 | 모양 — 인터페이스 옵션 |
| --- | --- |
| ![모양: 배경](../screenshots/languages/ko/09-appearance-backgrounds.jpg) | ![모양: 인터페이스 옵션](../screenshots/languages/ko/10-appearance-interface.jpg) |

| 설정 | 설정 — 업데이트, 오프라인 데이터 및 정보 |
| --- | --- |
| ![설정](../screenshots/languages/ko/11-settings.jpg) | ![설정: 업데이트, 오프라인 데이터 및 정보](../screenshots/languages/ko/12-settings-more.jpg) |

| 설정 화면과 언어 선택 | Canvas 미리보기 |
| --- | --- |
| ![설정 화면과 언어 선택](../screenshots/languages/ko/13-setup.jpg) | ![Canvas 개요](../screenshots/languages/ko/14-canvas-overview.jpg) |

### Canvas 미리보기

| Canvas 개요 |
| --- |
| ![Canvas 개요](../screenshots/languages/ko/14-canvas-overview.jpg) |

### 컬러 테마

**모양**의 모든 기본 테마를 개요 페이지에서 보여 줍니다. 고급 편집기에서는 두 가지에서 다섯
가지 색으로 자신만의 그라디언트를 만들 수 있으며, 저장한 그라디언트는 추가 타일로
표시됩니다.

| 시스템 | 라이트 |
| --- | --- |
| ![시스템](../screenshots/languages/ko/themes/01-system.jpg) | ![라이트](../screenshots/languages/ko/themes/02-light.jpg) |

| 다크 | 블루 |
| --- | --- |
| ![다크](../screenshots/languages/ko/themes/03-dark.jpg) | ![블루](../screenshots/languages/ko/themes/04-blue.jpg) |

| 시안 | 핑크 |
| --- | --- |
| ![시안](../screenshots/languages/ko/themes/05-cyan.jpg) | ![핑크](../screenshots/languages/ko/themes/06-pink.jpg) |

| 퍼플 | 틸 |
| --- | --- |
| ![퍼플](../screenshots/languages/ko/themes/07-purple.jpg) | ![틸](../screenshots/languages/ko/themes/08-teal.jpg) |

| 그린 | 바이올렛 아워 |
| --- | --- |
| ![그린](../screenshots/languages/ko/themes/09-green.jpg) | ![바이올렛 아워](../screenshots/languages/ko/themes/10-violet-hour.jpg) |

### 다른 언어

각 번역 언어의 README입니다. 같은 내용과 해당 언어의 스크린샷을 담고 있습니다:

| 언어 | README |
| --- | --- |
| English | [English](../../README.md) |
| 중국어 간체 | [简体中文](zh.md) |
| 일본어 | [日本語](ja.md) |
| 힌디어 | [हिन्दी](hi.md) |
| 한국어 | 한국어 |
| 러시아어 | [Русский](ru.md) |
| 독일어 | [Deutsch](de.md) |

## 기능

현재 작동하는 기능:

- ✅ 내장 웹뷰에서 학교의 Daymap / EdPass 계정으로 로그인합니다.
- ✅ 세션은 운영체제 키체인에 보관되며 토큰은 UI에 노출되지 않습니다.
- ✅ 마감 임박, 기한 지남, 읽지 않음, 공지 개수를 보여 주는 개요.
- ✅ 과제 검색, 필터, 정렬(마감일, 수업 또는 이름), 그룹(날짜 또는 수업), 전체 과제
  상세. 보기 설정은 실행 사이에 기억하도록 선택할 수 있습니다.
- ✅ 과제 자료 다운로드, Daymap 자체 업로드 흐름을 통한 과제 제출, 공개된
  점수·성적·유사도 결과.
- ✅ 교실, 교사, 대체 교사를 표시하는 일간 및 주간 시간표 보기와 주 선택기. 기본값은
  일간 보기이며 마지막 보기를 기억할 수 있습니다.
- ✅ GitHub 릴리스를 확인하는 앱 내 업데이트 확인, 다운로드 진행률, 플랫폼에 맞는 설치
  프로그램.
- ✅ 폴더, 검색, 새 메시지 작성, 답장, 파일 첨부를 지원하는 메시지와 전체 본문, 제목만,
  간단한 행 중에서 고를 수 있는 미리보기.
- ✅ 교직원과 학생을 아우르는 연락처 검색, 그리고 Daymap이 이름만 반환해도 받는 사람을
  표시하는 보낸 메시지의 받는 사람 목록.
- ✅ 읽기 화면이 있는 학교 공지.
- ✅ 모양 페이지: 테마 10가지, 저장한 그라디언트가 있는 사용자 지정 그라디언트 편집기,
  강조 색상, 기본 제공 배경과 로컬 배경 사진, 편안함 또는 간결한 간격, 글자 크기 3단계,
  수업 및 메시지 색상 테마, 동작 줄이기와 투명도 줄이기 옵션.
- ✅ 로컬 수업 및 교사 이름, 수업 아이콘, 색상 태그. 시간표, 개요, 과제, 수업 개요,
  메시지 전반에 적용되며 Daymap 계정별로 이 컴퓨터에만 저장됩니다.
- ✅ 순서를 바꾸거나 줄일 수 있는 사이드바, 시작 시 열 페이지 지정, 아이콘 전용 모드,
  기한 지남 및 읽지 않음 배지(선택).
- ✅ 토큰이 필요 없는 오프라인 캐시로 대시보드, 시간표 주, 출석 정보가 있는 수업 개요,
  수업 파일, 과제, 메시지, 수업 노트를 다룹니다. 각 항목은 받은 날짜와 함께 저장되고,
  다른 작업이 없을 때 백그라운드에서 미리 채워지므로 연결 없이도 주간 시간표나 수업을 열
  수 있습니다. 현재 실행 중 이미 저장된 내용은 요청 없이 표시되며, Daymap에는 새로고침
  버튼, 한 번도 저장하지 않은 페이지, 앱 재실행, 새 날의 첫 페이지 열기에서만 다시
  요청합니다.
- ✅ 같은 설정 화면에서 Daymap 옆에 있는 **Canvas LMS** 계정. Canvas는 대학이 사용하는
  주소와 계정 → 설정에서 만든 액세스 토큰을 요구하며, 토큰은 저장 전에 Canvas에서
  확인합니다. 그런 다음 Canvas는 Daymap과 같은 인터페이스로 열리고 Canvas 데이터로
  채워집니다. 개요, 과제, 메시지, 공지, 주간 시간표, 점수와 파일이 있는 과목 페이지가
  있으며, 과제에서 파일을 업로드해 제출할 수 있습니다. 두 포털은 분리되어 있어 각자의
  로그인, 키체인 항목, 폴더를 가지며 페이지가 서로 섞이지 않습니다.
- ✅ Daymap과 Canvas 모두 여러 계정을 저장할 수 있으며, 계정마다 Face ID/Touch ID 스위치가
  있는 계정 전환기, 계정 목록을 공유할 수 있는 페어링 기기, 기기에 아무것도 저장하지 않는
  게스트 세션이 있습니다.
- ✅ 인터페이스 언어: 영어, 중국어 간체, 일본어, 힌디어, 한국어, 러시아어, 독일어. 시스템
  언어가 이 일곱 가지 중 하나이면 앱이 해당 언어로 시작하고, 사용자가 언어를 고를 때까지
  시스템 언어를 따릅니다. 로그인 화면 맨 위에 지구본 아이콘과 언어 드롭다운이 있고 모양
  페이지에도 언어 선택기가 있으며, 선택한 언어는 기기에 저장됩니다. 날짜, 시간, 숫자는
  선택한 언어를 따릅니다. 인터페이스 텍스트, 설정 화면, Canvas, 업데이트 안내,
  프런트엔드 오류 메시지는 번역되지만 Rust 백엔드가 반환하는 오류 메시지는 아직
  영어입니다. 언어별 번역 README는 [다른 언어](#다른-언어)에 있습니다.
- ✅ 계정 없이 둘러볼 수 있는 샘플 데이터 미리보기 모드.
- ✅ 같은 인터페이스의 초기 iPhone 및 Android 빌드: 떠 있는 탭 바, 과제·메시지·공지에서
  한 번에 한 패널만 표시, 휴대폰 모양의 로그인 페이지, 아래로 당겨 새로고침. iOS에서는
  시스템의 Liquid Glass 재질로 탭 바를 그립니다.
- ✅ iPhone의 Face ID와 Mac의 Touch ID. 기기에 실제로 있는 생체 인증 이름을 사용하며
  저장된 세션은 플랫폼 키체인에 있습니다.
- ✅ **설정 공유**: 로컬 네트워크로 공유하거나 JSON 파일로 내보내고 가져올 수 있습니다.
  테마, 색상, 로컬 이름, 그림이 전달되며 Daymap 계정의 정보는 전달되지 않습니다.
- ✅ 휴대폰을 가로로 들면 휴대폰 레이아웃 대신 노트북 레이아웃이 표시됩니다.
- ✅ 하나의 코드베이스로 macOS, Windows, Linux, iPhone, Android용 빌드를 만듭니다.

나중에 계획된 작업:

- ☐ 새 과제, 메시지, 공지를 알려 주는 기본 데스크톱 알림.
- ☐ 연락처 내보내기(CSV).
- ☐ 선택적인 메뉴 막대/트레이 동작.
- ☐ 메시지 안에서 더 풍부한 첨부 파일 미리보기.
- ☐ 설치 없이 브라우저에서 실행되는 웹 버전과, 학교나 사용자가 자체 서버에서 실행할 수
  있는 선택적 자체 호스팅 버전.

신고된 버그와 플랫폼 빌드 대상을 포함한 전체 작업 목록은 [TODO.md](../../TODO.md)를
참고하세요.

## 개발

요구 사항:

- Node.js 20 이상.
- Rust 1.77.2 이상.
- 일반적인 Tauri 플랫폼 사전 요구 사항. Linux에서는 WebKitGTK 4.1, libdbus, libsecret과
  해당 배포판의 기타 Tauri 빌드 의존성을 설치하세요. CI 워크플로에 Ubuntu 패키지가
  나열되어 있습니다.
- macOS: Xcode 명령줄 도구.
- Windows: WebView2 런타임(현재 Windows 10/11에는 기본 설치됨)과 MSVC 빌드 도구.

이 디렉터리에서:

```bash
npm install
npm run tauri dev
```

브라우저 전용 인터페이스 미리보기:

```bash
npm run dev
```

브라우저 미리보기는 샘플 데이터 모드로 시작합니다. 네이티브 로그인은 내장 웹뷰와 Rust
키체인 브리지가 필요하므로 데스크톱 셸 밖에서는 의도적으로 사용할 수 없습니다.

### 설치 프로그램 빌드

```bash
npm run tauri build
```

Tauri는 플랫폼 번들을 `src-tauri/target/release/bundle/` 아래에 만듭니다:

- Windows: NSIS `.exe` 및 MSI.
- Linux: `.deb` 및 `.AppImage`(설치된 번들러 도구에 따라 다름).
- macOS: `.app` 및 `.dmg`.

macOS DMG는 `src-tauri/assets/dmg-background.png`, 128 px 앱 아이콘, 560×320 크기의
간결한 응용 프로그램으로 끌어다 놓기 창을 사용합니다. 릴리스 워크플로는 CI에서 Tauri의
Finder 레이아웃을 명시적으로 켜 두므로 이 설정이 게시된 설치 프로그램에 포함됩니다.

Windows 및 Linux 설치 프로그램은 해당 운영체제나 포함된 GitHub Actions 워크플로에서
만들어야 합니다. 워크플로는 수동으로만 실행됩니다. `main`에서 **Build desktop and mobile
apps**를 실행하면 모든 대상(macOS Apple silicon 및 Intel, Windows x64·ARM64·32비트, Linux
x86_64 및 ARM64, Android APK, 서명되지 않은 iOS IPA)을 빌드합니다. 테스트 아티팩트만
만들려면 `release_tag`를 비워 두고, 버전 태그를 설정하면 `CHANGELOG.md`의 해당 섹션을
릴리스 본문으로 사용해 설치 파일과 휴대폰 빌드를 릴리스에 게시합니다. 브랜치와 태그
푸시로는 빌드가 실행되지 않습니다.

### Linux 데스크톱과 타일링 창 관리자

이제 창을 560×480까지 타일링할 수 있습니다. 이는 840 px 데스크톱 기준점보다 작으므로 좁은
타일은 잘린 데스크톱 레이아웃 대신 의도적으로 간결한 레이아웃을 사용합니다. Hyprland나
Sway 같은 Wayland 컴포지터에서 창이 비어 있거나 검게 표시되면 원인은 Daymap이 아니라
WebKitGTK의 DMA-BUF 렌더러입니다. 다음 명령으로 실행하세요:

```bash
WEBKIT_DISABLE_DMABUF_RENDERER=1 daymap
```

그래도 문제가 있으면 `WEBKIT_DISABLE_COMPOSITING_MODE=1`도 추가하세요. 둘 다 WebKitGTK
스위치이므로 `.desktop` 파일의 `Exec=` 줄에서도 작동합니다.

### 휴대폰 빌드

iPhone과 Android는 같은 `src-tauri` 프로젝트에서 만듭니다. `src-tauri/gen/apple`과
`src-tauri/gen/android`는 Tauri가 생성하며 커밋되지 않으므로, 클론마다 해당 `init`을 한 번
실행하세요.

iPhone(Xcode 설치):

```bash
npx tauri ios init
cd src-tauri && CI=true npx tauri ios build --ci --no-sign \
  --config '{"bundle":{"iOS":{"developmentTeam":"<TEAM_ID>"}}}'
```

`tauri ios init`은 생성된 프로젝트를 Tauri의 자리 표시자 두 원 로고로 채우고 빌드 과정에서
이를 바꾸지 않습니다. 따라서 `init` 후 저장소 루트에서 `bash scripts/ios-icons.sh`를
실행하세요(워크플로도 같은 작업을 합니다). 그렇지 않으면 IPA가 기본 아이콘으로
설치됩니다.

이렇게 하면 Apple 계정 없이도 서명되지 않은
`src-tauri/gen/apple/build/arm64/Daymap.ipa`가 만들어집니다. IPA는 서명해야만 설치되므로
Xcode에서 Apple ID(또는 프로비저닝 프로파일)를 추가하고 `--no-sign` 대신
`bundle.iOS.developmentTeam`을 설정해 빌드하세요. 없으면 Xcode가 `No Account for Team`을
표시합니다.

Android(JDK 21과 Android SDK — 플랫폼 도구, 플랫폼, 빌드 도구, NDK):

```bash
export JAVA_HOME=/path/to/jdk-21 ANDROID_HOME=$HOME/Library/Android/sdk \
  NDK_HOME=$ANDROID_HOME/ndk/<version>
npx tauri android init
bash scripts/android-icons.sh
npx tauri android build --apk --target aarch64
```

`scripts/android-icons.sh`는 `init` 후에 실행합니다(워크플로도 같습니다). 런처 아이콘을
복사하는 것 외에도 생성된 매니페스트에 `CHANGE_WIFI_MULTICAST_STATE`를 추가해 Android가
페어링 및 구성 동기화 브로드캐스트를 전달하도록 하고, API 37로 컴파일하면서 `targetSdk`를
36으로 설정합니다. Android 17은 API 37 앱의 로컬 네트워크 트래픽을 런타임 권한을
허용할 때까지 차단하는데 Daymap은 아직 그 권한을 요청하지 않습니다.

Tauri의 환경 검사는 `cmdline-tools/bin/sdkmanager`를 찾지만 현재 cmdline-tools는
`latest/bin` 아래에만 제공합니다. 짧은 래퍼 스크립트로 이 경로를 실제 바이너리에
연결하세요. 릴리스 APK는 서명되지 않은 상태로 나오므로 `adb install` 전에 `zipalign -f 4`를
실행한 뒤 `apksigner sign --ks <keystore>`를 실행하세요. 테스트에는 디버그 키로
충분합니다.

빌드 워크플로는 두 휴대폰 빌드도 만듭니다. 하나의 범용 Android APK(arm64, armv7, x86_64
코드가 한 파일에 들어 있고, `minSdkVersion` 24 — Android 7.0 — 이며 생성된 Gradle
프로젝트의 `targetSdkVersion` 36, Android 7.0도 읽을 수 있는 v2 및 v3 APK 서명 방식으로
서명됨)와 배포 대상 15.0인 서명되지 않은 iOS IPA입니다. 매 실행마다 워크플로 아티팩트로
업로드되고, `release_tag`가 설정되면 릴리스에 첨부됩니다.
`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`,
`ANDROID_KEY_PASSWORD` 시크릿이 없으면 APK는 임시 키로 서명되며, 테스트에는 괜찮지만
배포에는 적합하지 않습니다.

휴대폰 인터페이스는 아직 실제 기기에서 실행해 보지 않았습니다. 아래 **검증 상태**에 확인한
것과 확인하지 않은 것이 정리되어 있습니다.

### 업데이트 확인

데스크톱 앱은 시작할 때와 설정에서 **업데이트 확인**을 선택할 때 공개 GitHub Releases API에
최신 게시 릴리스를 요청합니다. 태그가 실행 중인 버전보다 새로우면 현재 플랫폼에 맞는 설치
프로그램을 제안합니다. 또한 Rust 측에 컴퓨터 아키텍처를 물어보므로, 설치 프로그램이 여러
개인 릴리스에서는 그 컴퓨터용으로 빌드된 것을 제안합니다.

업데이트 배너는 설정 → 업데이트의 **업데이트 알림** 스위치로 제어하며 기본값은 꺼짐입니다.
켜면 새 릴리스를 한 번 알리고 더 새 버전이 게시될 때까지 다시 표시하지 않으며, 알린 버전은
Daymap 계정마다 기억됩니다. 끄면 **업데이트 확인**을 눌렀을 때만 업데이트를 알립니다.

Daymap은 설치 프로그램을 다운로드 폴더에 내려받고 업데이트 배너와 설정에 바이트/백분율
진행률을 표시합니다. GitHub이 SHA-256 자산 다이제스트를 제공하면 파일을 그 값과 비교해
확인합니다. 다운로드가 끝나면 Daymap은 운영체제로 설치 프로그램을 열고 종료해 설치
프로그램이 앱을 바꿀 수 있게 합니다.

macOS에서는 DMG를 엽니다. macOS가 Daymap의 다운로드 폴더 접근을 묻으면 허용을 선택하세요.
Daymap을 응용 프로그램으로 끌어다 이전 복사본을 바꾼 뒤 다시 여세요. Windows와
Linux에서는 설치 프로그램이나 패키지 안내를 따른 뒤 Daymap을 다시 여세요. 맞는 설치
프로그램이 없으면 Daymap이 대신 GitHub 릴리스 페이지를 엽니다.

iPhone이나 Android 휴대폰에는 실행할 설치 프로그램이 없으므로 앱은 릴리스 페이지를 열지
물어보고, 동의하면 브라우저에서 엽니다. 휴대폰 빌드를 업데이트하려면 새 빌드를 직접
설치해야 합니다. 링크는 Tauri의 opener 플러그인으로 열며 시스템 브라우저에 URL을
넘깁니다. `open` 크레이트는 데스크톱 명령을 실행하므로 휴대폰에서는 실패합니다.

이 흐름은 GitHub의 HTTPS와 릴리스 계정 보안에 의존합니다. 앱 수준의 업데이트 서명은
확인하지 않으므로 이 저장소에서 게시한 릴리스만 실행하세요. GitHub의 비인증 API는 IP당
시간당 60회 요청을 허용하며, 일반적인 사용은 실행당 또는 수동 확인당 한 번의 요청입니다.

업데이트를 게시하려면 `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`의
버전을 올리고 `CHANGELOG.md`의 관련 항목을 새 버전 아래로 옮긴 뒤 `main`에 커밋하고
푸시합니다. `main`에서 `release_tag`를 해당 버전 태그로 설정해 **Build desktop and mobile
apps**를 실행하세요. 워크플로가 설치 프로그램을 게시하고 앱이 제안할 릴리스를 만듭니다.

### 로그인과 보안

- 비밀번호는 내장 웹뷰의 학교 Daymap/EdPass 페이지에서만 입력합니다.
- 액세스 토큰과 리프레시 토큰은 Rust에 남아 있습니다. React 계층은 프로필/대시보드
  데이터만 받습니다.
- 세션은 운영체제 키체인에 JSON 값 하나로 저장됩니다.
- macOS와 iOS에서는 저장된 세션을 다시 열 때 생체 인증이 등록되어 있으면 기기의 생체
  인증(Mac의 Touch ID, iPhone의 Face ID)을 요구하며, 기기 암호나 로그인 비밀번호가 시스템
  대체 수단으로 쓰입니다. 설정의 스위치는 해당 생체 인증 이름을 가지며 이 기능을 끌 수
  있고 기본값은 켜짐입니다. 생체 인증이 없으면 일반 키체인 확인 창을 사용합니다. 이는
  앱 수준의 잠금 해제이며, 키체인이 여전히 저장된 토큰을 보호합니다.
- iOS에서는 세션을 iOS 키체인에 저장합니다. Android에는 `keyring`이 사용할 수 있는
  키체인이 없으므로 Android 빌드는 앱 전용 비공개 데이터 폴더 안의 파일(모드 0600)에
  세션을 보관합니다. 재시작 후에도 남아 있고 로그아웃하면 제거되지만, 키체인 항목처럼
  보호되지는 않습니다. 해당 앱의 비공개 데이터를 읽을 수 있는 것은 세션도 읽을 수
  있습니다.
- Canvas 토큰은 설정 중 입력한 Canvas 주소에 대한 요청에만 첨부됩니다. Canvas가 미리
  서명된 저장소 링크로 제공하는 과목 파일은 토큰 없이 내려받으며, 다운로드는 200 MB로
  제한됩니다.
- Canvas 액세스 토큰은 Daymap 세션과 분리된 자체 키체인 항목에 저장되므로 하나를
  연결하거나 제거해도 다른 하나에 영향을 주지 않습니다. 설정 중 입력한 Canvas 주소로만
  전송되며 HTTPS가 아닌 주소는 거부됩니다. 키체인 백엔드가 없는 Android에서는 Daymap
  세션처럼 앱의 비공개 데이터 폴더 파일로 대체됩니다.
- **설정 공유**는 같은 네트워크의 다른 기기와만 통신하며 Daymap이나 어떤 서버에도
  전송하지 않습니다. macOS와 iOS는 처음 사용할 때 로컬 네트워크 권한을 요청하며, macOS
  15 이상에서는 시스템 설정 → 개인정보 보호 및 보안 → 로컬 네트워크에 앱이 표시됩니다.
  Android 빌드는 API 36을 대상으로 하므로 로컬 네트워크 브로드캐스트에 일반 인터넷 권한을
  사용하고, 매니페스트에 `CHANGE_WIFI_MULTICAST_STATE`를 요청해 Wi-Fi 스택이 이를
  전달하게 합니다. 나중에 API 37로 올리려면 먼저 `ACCESS_LOCAL_NETWORK` 런타임 권한을
  요청해야 합니다.
- 설정 → **키체인 및 캐시 지우기**는 로그아웃하고 운영체제 키체인에서 저장된 세션을
  제거하며 모든 오프라인 데이터를 삭제합니다. Daymap 계정에는 영향이 없습니다.
- 앱은 토큰을 로그에 남기지 않습니다. 키체인 오류는 세션 내용을 출력하지 않고 로컬에서
  보고합니다.
- HTTPS 검증은 운영체제의 인증서 저장소를 사용하며, 일부 학교가 설치한 학교 전용 사설
  CA도 포함합니다. Windows 또는 Linux 컴퓨터도 그 CA를 신뢰해야 합니다. iPhone과
  Android에서는 시스템 저장소를 읽을 수 없으므로 대신 앱에 포함된 Mozilla 루트 저장소를
  사용합니다. 따라서 사설 CA를 쓰는 학교는 휴대폰 빌드용 번들에 그 인증서가 있어야
  합니다.
- Linux에는 작동하는 Secret Service 제공자(GNOME Keyring, Secret Service 브리지가 있는
  KWallet 또는 동등한 것)가 필요합니다. 없으면 현재 세션에서는 앱을 계속 실행할 수 있지만
  재시작 후에도 로그인을 유지할 수 없습니다.

OIDC 콜백은 네이티브 웹뷰의 탐색 핸들러가 감지합니다. 별도 팝업 창을 여는 제3자 SSO
제공자는 추가 처리가 필요할 수 있으며, 각 학교의 ID 제공자와 함께 테스트해야 합니다.

### 아키텍처

```text
src/                 React UI
  App.tsx            세션 수명 주기와 인증 이벤트
  components/        로그인, 셸, 개요, 과제, 메시지, 공지, 시간표, 모양
  appearance.ts      테마 프리셋, 사용자 지정 그라디언트, 배경 정의
  localProfile.ts    계정별 이름, 아이콘, 색상, 인터페이스 환경 설정
  profilePhoto.ts    로컬 아바타와 배경 사진 크기 조정
  messageRecipients.ts  Daymap의 보낸 사람 텍스트에서 추출한 받는 사람
  dates.ts           Daymap 날짜 구문 분석과 표시 도우미
  i18n.ts            인터페이스 언어 저장소, 번역 조회, 로케일 서식
  locales/           영어, 중국어, 일본어, 힌디어, 한국어, 러시아어, 독일어 인터페이스 텍스트
  demo.ts            샘플 대시보드
  updater.ts         GitHub 릴리스 확인, 다운로드 진행률, 설치 프로그램 전달
  configShare.ts     구성 문서, 로컬 네트워크 및 파일 공유
  useNarrowScreen.ts CSS와 공유하는 휴대폰 기준점
  nativeTabBar.ts    iOS Liquid Glass 탭 바에 섹션, 강조 색상, 배지 제공

src-tauri/src/
  auth.rs            검색, PKCE, 인증 창, 토큰 갱신, 키체인
  api.rs             인증된 Daymap 요청과 대시보드 정규화
  assignments.rs     과제 상세, 자료, 다운로드, 과제 업로드
  messages.rs        메시지 폴더, 대화 스레드, 연락처, 답장, 새 메시지, 첨부 파일
  updates.rs         업데이트 다운로드, 진행 이벤트, 설치 프로그램 실행, 앱 종료
  cache.rs           계정별 오프라인 캐시: 대시보드, 주, 수업, 파일, 메일
  prefetch.rs        유휴 시간에 주변 주와 수업 개요를 백그라운드에서 채움
  touch_id.rs        LocalAuthentication 잠금 해제(macOS Touch ID, iOS Face ID)
  share.rs           로컬 네트워크의 UDP/TCP 및 파일을 통한 구성 공유
  models.rs          프런트엔드와 공유하는 브리지 모델
```

API 호출은 브라우저가 아니라 Rust가 수행하므로 웹뷰가 베어러 토큰을 다루지 않으며,
Daymap 엔드포인트에 브라우저 CORS 지원이 필요하지 않습니다.

### 검증 상태

macOS에서 로컬로 확인한 항목:

- `npm run build`(TypeScript 및 Vite 프로덕션 빌드).
- Rust 백엔드의 `cargo check`.
- `keyring`을 통한 macOS 키체인 왕복(쓰기, 읽기, 삭제).
- 운영체제 신뢰 저장소를 사용해 학교 Daymap 호스트에 대한 검색이 성공합니다.
- `npx tauri build --debug --no-bundle`.
- `npx tauri build --debug`로 로컬 시스템에서 macOS 앱 번들과 DMG를 만들었습니다.
- 560×320 Finder 창, 128 px 아이콘, 화살표 배경, 앱/응용 프로그램 위치가 `CI=true`에서
  적용된 스타일 있는 macOS DMG 빌드.
- 브라우저 샘플 모드: 개요, 과제, 메시지, 공지, 시간표, 모양, 설정이 콘솔 오류나 가로
  넘침 없이 렌더링되었고, 테마 10가지와 사용자 지정 그라디언트 편집기를 확인했으며,
  새 메시지 작성과 메시지 상세 상태도 확인했습니다.
- 인터페이스 언어: 브라우저 미리보기에서 일곱 언어를 전환하면 사이드바, 페이지 제목,
  날짜, 시간, 숫자가 바뀌고 새로고침 후에도 선택이 유지되었습니다. 일곱 언어 모두에서 모든
  페이지, 모양 카드, Canvas 미리보기, 설정 화면을 확인했으며, 설정 화면은 브라우저
  미리보기에서 **미리보기 종료**로 열 수 있습니다.
- README와 번역된 README의 스크린샷은 브라우저 미리보기의 샘플 데이터 모드에서
  1440×900으로 촬영했으며, 하나의 고정된 무작위 시드를 사용해 모든 언어와 테마가 같은
  가상의 이름, 수업, 과제, 메시지를 보여 줍니다. 일곱 언어 모두에서 모든 페이지, 설정
  화면, Canvas, 모양, 모든 기본 테마를 담았습니다. 설정 화면에는 브라우저 미리보기 로그인
  안내가 표시되지만 데스크톱과 휴대폰 빌드에는 표시되지 않습니다.
- 실제 GitHub 릴리스, 최신 상태, 그리고 플랫폼에 맞는 다운로드 레이블과 설치 프로그램
  URL이 있는 모의 최신 릴리스로 업데이트 확인.
- 더 오래된 버전을 보고하는 로컬 테스트 빌드로 v0.1.2가 업데이트로 표시되게 하여 macOS
  네이티브 업데이트 다운로드/진행률, 다이제스트 완료 전달, DMG 마운트 및 종료를 확인.
- 실제 로그인: 실제 계정으로 대시보드, 과제, 시간표, 공지, 메시지가 로드됩니다.
- 실제 계정의 모양 페이지, **메시지 이름 및 색상**의 교사 및 메시지 보낸 사람 목록,
  Daymap이 이름만 반환하는 받는 사람이 표시되는 메시지 받는 사람 대화 상자.
- 이 트리에서 서명되지 않은 iOS IPA와 Android arm64 APK가 빌드됩니다. 바이너리에 생체
  인증, 공유, 업데이트 명령과 iOS `Info.plist` 키가 들어 있고, 패키지된 macOS 앱에 공유
  명령과 `NSLocalNetworkUsageDescription`이 들어 있습니다.

여기서 확인하지 않은 항목:

- Daymap 프로필 사진. Daymap에는 문서화된 사진 경로가 없으므로 앱은 계정 레코드에서
  링크를 확인한 뒤 몇 가지 유력한 모바일 API 경로를 확인합니다. 학교가 그중 하나에
  응답하는지는 실제 계정으로 시도하기 전까지 알 수 없습니다. 스위치, 로컬 사진
  덮어쓰기, 캐시된 사본은 그 경로와 별개이며 어느 경우든 작동합니다.
- 메시지 첨부 파일의 전체 흐름: 업로드는 Daymap의 SAS 흐름을 사용하지만 정확한 purpose
  이름과 첨부 필드는 추정값이므로 실제 전송으로 확인해야 합니다.
- 과제 업로드의 처음부터 끝까지 전체 흐름(과제 상세 응답에 대한 수정은 빌드되었지만 학생
  작업을 보내려면 제출해도 되는 파일이 필요합니다).
- Windows 및 Linux 컴파일과 설치 프로그램. 포함된 워크플로나 해당 운영체제 기기에서
  빌드해야 합니다.
- 런타임에서 Linux Secret Service 사용 가능 여부.
- 휴대폰의 모든 항목: Face ID, 로컬 네트워크 권한 요청과 두 기기 간 브로드캐스트, 업데이트
  안내, Liquid Glass 탭 바, 가로 방향 레이아웃.
- Android는 *설치되고 열린다*는 것 이상: Samsung 테스트도 제대로 동작하지 않았으므로
  위에서 설명한 세션 저장소와 Wi-Fi 멀티캐스트 잠금은 이를 확인할 기기 없이 만들어졌습니다.
  로그인, 세션 기억, 다른 기기와의 페어링이나 동기화는 물론 런처 아이콘, 탭 바, 휴대폰
  레이아웃도 Android에서 확인되지 않았습니다.
- 현재 릴리스 계열에서 앱 내 업데이터를 통한 처음부터 끝까지 업그레이드. 네이티브
  다운로드, 진행률, DMG 마운트, 종료 흐름은 v0.1.2를 대상으로 로컬 테스트 빌드에서
  검증했지만 이후 업그레이드는 여기서 다시 실행하지 않았습니다.

### 개인정보 보호 검사

커밋과 푸시는 자격 증명, 개인 정보, 그리고 `scripts/sensitive-terms.local`에 나열된 이름과
코드를 검사합니다:

```bash
scripts/install-hooks.sh                            # 클론마다 한 번
python3 scripts/sensitive_gate.py --staged          # pre-commit이 실행하는 검사
python3 scripts/sensitive_gate.py --all-history     # pre-push와 CI가 실행하는 검사
```

용어 목록은 gitignore되어 있으므로 목록이 보호하는 신원 정보는 저장소에 들어가지 않습니다.
`Sensitive data gate` 워크플로는 훅을 우회한 경우를 포함해 `main`에 푸시할 때마다 검사를
반복합니다.
