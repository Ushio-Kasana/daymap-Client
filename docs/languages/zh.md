# Daymap Client

<p align="center">
  <img src="../../src-tauri/icons/app-icon.png" alt="Daymap 应用图标" width="128" />
</p>

**语言：** [English](../../README.md) · 简体中文 · [日本語](ja.md) · [हिन्दी](hi.md) · [한국어](ko.md) · [Русский](ru.md) · [Deutsch](de.md)

一款快速、非官方的 **Daymap 和 Canvas LMS** 客户端，支持 **macOS、Windows 和 Linux**，并提供 **iPhone 和 Android** 的早期版本，使用 Tauri、React 和 Rust 构建。

> [!WARNING]
> **非官方客户端——与 Daymap、Canvas、Instructure 或任何学校均无关联，也未获得其认可或支持。**
>
> - 使用风险由你自行承担。你所在学校的可接受使用政策可能会限制第三方客户端，而且只要 Daymap 或 Canvas 更改其 API，本应用就可能停止工作。
> - 它使用你自己的账号，与你所在学校的 Daymap 移动版网站使用相同的服务，或连接到你输入的 Canvas 地址，并且不会向任何第三方服务器发送任何内容。
> - 你的密码只会在你所在学校自己的登录页面上输入，Canvas 访问令牌只会在设置界面上输入。已保存的 Daymap 会话令牌和 Canvas 访问令牌保留在 Rust 后端中（在操作系统的钥匙串中，或在 Android 上的应用私有文件中），不会交回给 WebView。
> - 不提供任何形式的担保。在使用学校账号之前，请先阅读代码。

## 下载

[![下载 macOS 版](https://img.shields.io/badge/Download-macOS-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)
[![下载 Windows 版](https://img.shields.io/badge/Download-Windows-0078D4?style=for-the-badge&logo=windows11&logoColor=white)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)
[![下载 Linux 版](https://img.shields.io/badge/Download-Linux-F6C915?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)

每个按钮都会打开最新版本。选择适合你平台的文件：

| 平台 | 文件 | 指南 |
| --- | --- | --- |
| macOS | `.dmg` — Apple 芯片和 Intel | [该下载哪个文件？](../which-download.md) |
| Windows | `.exe` 安装程序或 `.msi` — x64、ARM64 和 32 位 | [该下载哪个文件？](../which-download.md) |
| Linux | `.AppImage`、`.deb` 或 `.rpm` — x86_64 和 ARM64 | [该下载哪个文件？](../which-download.md) |
| Android | `.apk` — Android 7.0 及更高版本 | [Android 安装](../android-install.md) |
| iPhone | `.ipa` — iOS 15.0 及更高版本，需在你自己的电脑上签名 | [iPhone 安装](../iphone-install.md) |

iPhone 和 Android 版本仍处于早期阶段。它们由本源码构建，并通过侧载（sideload）进行测试，因此尚未出现在下载按钮后面，也不在已发布的安装程序中；关于它们的构建方式，请参阅[手机版构建](#手机版构建)。**Android 版本可能在某些手机上可用，但在其他手机上不可用。** 目前还没有已确认可用的 Android 设备：它可以安装、打开并登录，但它是 Daymap 测试最少的版本，部分功能的表现仍与桌面版或 iPhone 版不同。

## Canvas LMS

Daymap Client 也可以作为非官方的 **Canvas LMS** 客户端使用。设置界面在 Daymap 旁边提供 **Canvas** 选项。选择 **Canvas**，输入你的大学在浏览器中使用的地址，然后粘贴来自 Canvas **账户 → 设置 → 新建访问令牌** 的访问令牌。应用在保存令牌之前会先向 Canvas 验证。令牌界面还有一个 **打开 Canvas 网站创建令牌** 按钮，以及用于查找该菜单的简短步骤。

Canvas 在与 Daymap 相同的界面中打开：**概览**、**任务**、**消息**、**公告**、**课程**、**文件**、**外观** 和 **设置**。你可以阅读作业说明，查看提交状态和已发布的成绩，通过上传文件、输入文本或链接来提交作业，下载课程文件，上传到你自己的 Canvas 文件，并在离线时继续使用已保存的数据。Canvas 没有自己的课程表，因此其 **课程表** 页面显示账号的日历事件，并且仅当账号有带日期的事件时才会出现。

Daymap 和 Canvas 彼此分开。每个账号都有自己的登录、存储的凭据、缓存、离线数据和本地配置文件，来自一个门户的页面绝不会与另一个门户的页面混在一起。你可以保存多个 Daymap 和 Canvas 账号，在它们之间切换，在配对的设备之间共享账号列表，并打开不保存任何内容的访客会话。**使用示例数据预览 Canvas** 选项让你无需账号即可试用 Canvas 页面。完整的 Canvas 功能集请参阅下方的[功能](#功能)列表，页面截图请参阅[截图 → Canvas 预览](#canvas-预览)。

## 发行说明

每个版本的变更以及当前排队等待下一个版本的工作，请参阅 [CHANGELOG.md](../../CHANGELOG.md)。

## 截图

这些截图是在应用的浏览器预览中以其示例数据模式在 1440×900 下截取的，使用的是虚构的示例数据，不使用任何学校账号。设置界面会显示浏览器预览登录提示；桌面版和手机版不会显示该提示。

### 页面

| 概览 | 任务 |
| --- | --- |
| ![概览](../screenshots/languages/zh/01-overview.jpg) | ![任务](../screenshots/languages/zh/02-tasks.jpg) |

| 消息 | 公告 |
| --- | --- |
| ![消息](../screenshots/languages/zh/03-messages.jpg) | ![公告](../screenshots/languages/zh/04-notices.jpg) |

| 课程表 — 日视图 | 课程表 — 周视图 |
| --- | --- |
| ![课程表 — 日视图](../screenshots/languages/zh/05-timetable.jpg) | ![课程表 — 周视图](../screenshots/languages/zh/06-timetable-week.jpg) |

| 外观 — 语言、主题和强调色 | 外观 — 班级名称和颜色 |
| --- | --- |
| ![语言、主题和强调色](../screenshots/languages/zh/07-appearance.jpg) | ![班级名称和颜色](../screenshots/languages/zh/08-appearance-colours.jpg) |

| 外观 — 背景 | 外观 — 界面选项 |
| --- | --- |
| ![背景](../screenshots/languages/zh/09-appearance-backgrounds.jpg) | ![界面选项](../screenshots/languages/zh/10-appearance-interface.jpg) |

| 设置 | 设置 — 更新、离线数据和关于 |
| --- | --- |
| ![设置](../screenshots/languages/zh/11-settings.jpg) | ![设置 — 更新、离线数据和关于](../screenshots/languages/zh/12-settings-more.jpg) |

| 设置与语言选择 | Canvas 预览 |
| --- | --- |
| ![设置与语言选择](../screenshots/languages/zh/13-setup.jpg) | ![Canvas 预览](../screenshots/languages/zh/14-canvas-overview.jpg) |

### Canvas 预览

示例数据预览中的 Canvas 页面。

| Canvas 预览 |
| --- |
| ![Canvas 预览](../screenshots/languages/zh/14-canvas-overview.jpg) |

### 彩色主题

**外观** 中的每个预设主题，均在概览页面上显示。高级编辑器可以用两到五种颜色绘制自己的渐变，已保存的渐变会作为额外的磁贴显示。

| 系统 | 浅色 |
| --- | --- |
| ![系统](../screenshots/languages/zh/themes/01-system.jpg) | ![浅色](../screenshots/languages/zh/themes/02-light.jpg) |

| 深色 | 蓝色 |
| --- | --- |
| ![深色](../screenshots/languages/zh/themes/03-dark.jpg) | ![蓝色](../screenshots/languages/zh/themes/04-blue.jpg) |

| 青色 | 粉色 |
| --- | --- |
| ![青色](../screenshots/languages/zh/themes/05-cyan.jpg) | ![粉色](../screenshots/languages/zh/themes/06-pink.jpg) |

| 紫色 | 蓝绿色 |
| --- | --- |
| ![紫色](../screenshots/languages/zh/themes/07-purple.jpg) | ![蓝绿色](../screenshots/languages/zh/themes/08-teal.jpg) |

| 绿色 | 紫罗兰时刻 |
| --- | --- |
| ![绿色](../screenshots/languages/zh/themes/09-green.jpg) | ![紫罗兰时刻](../screenshots/languages/zh/themes/10-violet-hour.jpg) |

### 其他语言

每种翻译语言的 README，包含相同的信息以及该语言版本的截图：

| 语言 | README |
| --- | --- |
| 英语 | [English](../../README.md) |
| 简体中文 | 简体中文 |
| 日语 | [日本語](ja.md) |
| 印地语 | [हिन्दी](hi.md) |
| 韩语 | [한국어](ko.md) |
| 俄语 | [Русский](ru.md) |
| 德语 | [Deutsch](de.md) |

## 功能

目前可用的功能：

- ✅ 通过内嵌 WebView 使用你所在学校自己的 Daymap / EdPass 账号登录。
- ✅ 会话保存在操作系统的钥匙串中，令牌绝不会暴露给界面。
- ✅ 概览页面显示即将到期、已逾期、未读和公告数量。
- ✅ 任务支持搜索、筛选、排序（按截止日期、班级或名称）、分组（按日期或班级）以及完整的任务详情，并且可以选择在多次启动之间记住该视图。
- ✅ 作业资源可下载，可通过 Daymap 自己的上传流程上传作业，并显示已发布的分数、成绩和相似度结果。
- ✅ 课程表的日视图和周视图，包含教室、教师和代课教师，以及周选择器。默认使用日视图，并可以记住上次的视图。
- ✅ 应用内对照 GitHub 发行版检查更新，显示下载进度，并提供匹配当前平台的安装程序。
- ✅ 消息支持文件夹、搜索、撰写、回复和文件附件，预览可以显示全文、仅主题或紧凑行。
- ✅ 在教职工和学生中搜索联系人；已发送消息的“人员”列表在 Daymap 只返回姓名时仍能显示收件人。
- ✅ 学校公告，带阅读视图。
- ✅ 外观页面提供十种主题、可保存渐变的自定义渐变编辑器、强调色、内置背景和本地壁纸、舒适或紧凑的间距、三种文字大小、班级和消息的颜色主题，以及减少动态效果和减少透明度选项。
- ✅ 本地班级和教师名称、班级图标和颜色标签。它们适用于课程表、概览、任务、班级概览和消息，并且仅按 Daymap 账号存储在这台电脑上。
- ✅ 可以重新排序或精简的侧栏、可将任意页面设为启动时打开的页面、仅显示图标的模式，以及可选的逾期和未读徽标。
- ✅ 无需令牌的离线缓存，覆盖仪表板、课程表周视图、带出勤信息的班级概览、课程文件、任务、消息和班级笔记——每项都保存获取日期，并在没有其他操作时于后台提前填充，因此没有网络连接也能打开某一周或某个班级。当前运行中已保存的任何内容都会直接显示，无需请求；只有刷新按钮、从未保存过的页面、重新启动，或新的一天第一次打开某个页面时，才会再次向 Daymap 请求。
- ✅ 在同一个设置界面上，Daymap 旁边提供 **Canvas LMS** 账号。Canvas 需要你的大学使用的地址以及来自 账户 → 设置 的访问令牌；令牌在保存前会先向 Canvas 验证。随后 Canvas 在与 Daymap 相同的界面中打开，数据来自 Canvas：概览、任务、消息、公告、按周显示的课程表，以及带有分数和文件的课程页面，并可通过从任务上传文件来提交作业。两个门户彼此分开——各自有登录、各自的钥匙串条目、各自的文件夹——它们的页面绝不会混在一起。
- ✅ 为 Daymap 和 Canvas 保存多个账号，带每个账号独立 Face ID/Touch ID 开关的账号切换器，可共享账号列表的配对设备，以及不在设备上保存任何内容的访客会话。
- ✅ 界面语言：英语、简体中文、日语、印地语、韩语、俄语和德语。当系统语言是这七种之一时，应用会以该语言启动并一直跟随系统语言，直到你选择一种语言。登录界面顶部有地球图标和语言下拉菜单，外观中也有语言选择器；所选语言会保存在设备上。日期、时间和数字会跟随所选语言。界面文本、设置界面、Canvas、更新通知和前端错误消息均已翻译；Rust 后端返回的错误消息仍为英语。各语言的翻译版 README 位于[其他语言](#其他语言)。
- ✅ 示例数据预览模式，无需账号即可四处查看。
- ✅ iPhone 和 Android 的早期版本，采用相同的界面：浮动标签栏，任务、消息和公告一次显示一个窗格，适合手机形状的登录页面，以及下拉刷新。在 iOS 上，标签栏使用系统的 Liquid Glass 材质绘制。
- ✅ iPhone 上的 Face ID 和 Mac 上的 Touch ID，名称与设备实际拥有的生物识别方式一致，保存的会话位于平台钥匙串中。
- ✅ 通过本地网络 **共享配置**，或将其导出为 JSON 文件并导入：主题、颜色、本地名称和图片会被传输；你的 Daymap 账号中的任何内容都不会被传输。
- ✅ 横向握持手机时会使用笔记本电脑布局，而不是手机布局。
- ✅ 一套代码库，可构建 macOS、Windows、Linux、iPhone 和 Android 版本。

计划在后续开发中实现：

- ☐ 针对新任务、新消息和新公告的原生桌面通知。
- ☐ 联系人导出（CSV）。
- ☐ 可选的菜单栏 / 托盘行为。
- ☐ 消息内更丰富的附件预览。
- ☐ 可在浏览器中运行、无需安装的网页版，以及可选的自托管版本，供学校或用户在自有服务器上运行。

完整的工作清单（包括已报告的 bug 和平台构建目标）请参阅 [TODO.md](../../TODO.md)。

## 开发

环境要求：

- Node.js 20 或更高版本。
- Rust 1.77.2 或更高版本。
- 常规的 Tauri 平台前置依赖。在 Linux 上，请安装 WebKitGTK 4.1、libdbus、libsecret 以及你的发行版所需的其他 Tauri 构建依赖；CI 工作流中列出了 Ubuntu 软件包。
- macOS：Xcode 命令行工具。
- Windows：WebView2 运行时（当前的 Windows 10/11 默认已安装）以及 MSVC 构建工具。

在此目录中运行：

```bash
npm install
npm run tauri dev
```

仅预览浏览器界面：

```bash
npm run dev
```

浏览器预览以示例数据模式启动。原生登录在桌面外壳之外有意不可用，因为它需要内嵌 WebView 和 Rust 钥匙串桥接。

### 构建安装程序

```bash
npm run tauri build
```

Tauri 会将平台安装包写入 `src-tauri/target/release/bundle/` 下：

- Windows：NSIS `.exe` 和 MSI。
- Linux：`.deb` 和 `.AppImage`（取决于已安装的打包工具）。
- macOS：`.app` 和 `.dmg`。

macOS DMG 使用 `src-tauri/assets/dmg-background.png`、128 px 应用图标，以及紧凑的 560×320 拖入 Applications 窗口。发布工作流在 CI 上显式保留 Tauri 的访达（Finder）布局，以便这些设置包含在已发布的安装程序中。

Windows 和 Linux 安装程序应在各自的操作系统上生成，或通过包含的 GitHub Actions 工作流生成。该工作流仅手动触发：从 `main` 分派 **Build desktop and mobile apps** 以构建所有目标——macOS Apple 芯片和 Intel、Windows x64、ARM64 和 32 位、Linux x86_64 和 ARM64，以及 Android APK 和未签名的 iOS IPA。将 `release_tag` 留空可生成测试产物，或将其设为版本标签，以使用匹配的 `CHANGELOG.md` 部分作为发行说明正文，将扁平化安装程序和手机版构建发布到某个发行版。推送分支和标签不会触发构建。

### Linux 桌面和平铺窗口管理器

现在窗口可以平铺缩小到 560×480。这低于 840 px 的桌面断点，因此窄的平铺窗口会按设计获得紧凑布局，而不是被截断的桌面布局。如果窗口在 Hyprland 或 Sway 等 Wayland 合成器下显示为空白或全黑，原因是 WebKitGTK 的 DMA-BUF 渲染器而不是 Daymap；请用以下命令启动：

```bash
WEBKIT_DISABLE_DMABUF_RENDERER=1 daymap
```

如果仍然表现异常，再添加 `WEBKIT_DISABLE_COMPOSITING_MODE=1`。两者都是 WebKitGTK 开关，因此也可以写在 `.desktop` 文件的 `Exec=` 行中。

### 手机版构建

iPhone 和 Android 版本来自同一个 `src-tauri` 项目。`src-tauri/gen/apple` 和 `src-tauri/gen/android` 由 Tauri 生成，不会提交到仓库，因此每次克隆后都要运行对应的 `init`。

iPhone（需安装 Xcode）：

```bash
npx tauri ios init
cd src-tauri && CI=true npx tauri ios build --ci --no-sign \
  --config '{"bundle":{"iOS":{"developmentTeam":"<TEAM_ID>"}}}'
```

`tauri ios init` 会用 Tauri 占位的双圆点标志填充生成的项目，构建过程不会替换它。因此请在 `init` 之后从仓库根目录运行 `bash scripts/ios-icons.sh`（工作流也会这样做），否则安装的 IPA 会使用默认图标。

这会在没有 Apple 账号的情况下写出一个未签名的 `src-tauri/gen/apple/build/arm64/Daymap.ipa`。IPA 只有签名后才能安装，因此在 Xcode 中添加你的 Apple ID（或描述文件），并在设置 `bundle.iOS.developmentTeam` 的情况下构建，而不是使用 `--no-sign`；如果没有，Xcode 会报告 `No Account for Team`。

Android（需 JDK 21 和 Android SDK：平台工具、一个平台、构建工具和 NDK）：

```bash
export JAVA_HOME=/path/to/jdk-21 ANDROID_HOME=$HOME/Library/Android/sdk \
  NDK_HOME=$ANDROID_HOME/ndk/<version>
npx tauri android init
bash scripts/android-icons.sh
npx tauri android build --apk --target aarch64
```

`scripts/android-icons.sh` 在 `init` 之后运行（工作流也会这样做）。除了复制启动器图标外，它还会将 `CHANGE_WIFI_MULTICAST_STATE` 添加到生成的清单中，以便 Android 传递配对和配置同步广播，并将 `targetSdk` 设为 36，同时针对 API 37 编译：Android 17 会阻止 API 37 应用的本地网络流量，直到授予运行时权限，而 Daymap 目前尚未请求该权限。

Tauri 的环境检查会查找 `cmdline-tools/bin/sdkmanager`，而当前的 cmdline-tools 只将其放在 `latest/bin` 下；用一个简短的包装脚本将该路径指向真实的二进制文件。发布的 APK 未签名，因此在 `adb install` 之前请先运行 `zipalign -f 4`，然后运行 `apksigner sign --ks <keystore>`。测试时使用调试密钥即可。

构建工作流也会生成两种手机版构建：一个通用 Android APK（arm64、armv7 和 x86_64 代码合在一个文件中，来自生成的 Gradle 项目的 `minSdkVersion` 24——Android 7.0——以及 `targetSdkVersion` 36，使用 Android 7.0 已支持的 v2 和 v3 APK 签名方案签名），以及一个部署目标为 15.0 的未签名 iOS IPA。每次运行都会将它们作为工作流产物上传，并在设置 `release_tag` 时附加到发行版。如果没有 `ANDROID_KEYSTORE_BASE64`、`ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS` 和 `ANDROID_KEY_PASSWORD` 密钥，APK 会使用一次性密钥签名，这适合测试，但不适合分发。

手机界面尚未在真机上运行；下文的**验证状态**记录了哪些内容已经检查、哪些尚未检查。

### 更新检查

桌面应用在启动时以及在设置中选择 **检查更新** 时，会向公共 GitHub Releases API 查询最新发布的版本。如果标签比当前运行的版本更新，应用会提供适用于当前平台的安装程序。它还会向 Rust 端查询电脑的架构，因此当某个发行版包含多个安装程序时，会提供为该机器构建的那个。

更新横幅由设置 → 更新 中的 **更新提醒** 开关控制，默认关闭。开启后，某个发行版只会通告一次，直到发布更新的版本之前不会再出现；已通告的版本会针对每个 Daymap 账号分别记住。关闭时，只有按下 **检查更新** 才会提到更新。

Daymap 会将安装程序下载到你的“下载”文件夹，并在更新横幅和设置中显示字节/百分比进度。如果提供了 GitHub 的 SHA-256 资源摘要，它还会用其校验文件。下载完成后，Daymap 会使用操作系统打开安装程序并退出，以便安装程序替换它。

在 macOS 上，这会打开 DMG。如果 macOS 询问 Daymap 是否可以访问你的“下载”文件夹，请选择“允许”。将 Daymap 拖入 Applications，替换旧副本，然后重新打开。在 Windows 和 Linux 上，按照安装程序或软件包的提示操作，然后重新打开 Daymap。如果没有匹配的安装程序可用，Daymap 会改为打开 GitHub 发行版页面。

在 iPhone 或 Android 手机上，没有可运行的安装程序，因此应用只会询问是否打开发行版页面，如果你同意，就在浏览器中打开。更新手机版构建意味着你需要自行安装新版本。该链接通过 Tauri 的 opener 插件打开，它会把 URL 交给系统浏览器；`open` crate 会启动桌面命令，在手机上会失败。

此流程依赖 GitHub 的 HTTPS 和发布账号的安全性。它不验证应用级更新签名，因此请只运行从本仓库发布的发行版。GitHub 的未认证 API 对每个 IP 每小时允许 60 次请求；正常使用是在每次启动或手动检查时发起一次请求。

要发布更新，请提升 `package.json`、`src-tauri/Cargo.toml` 和 `src-tauri/tauri.conf.json` 中的版本，将相关的 `CHANGELOG.md` 条目移到新版本下，然后提交并推送 `main`。从 `main` 运行 **Build desktop and mobile apps**，并将 `release_tag` 设为匹配的版本标签。该工作流会发布安装程序并创建应用将提供的发行版。

### 登录与安全

- 密码只会在内嵌 WebView 中你所在学校的 Daymap/EdPass 页面上输入。
- 访问令牌和刷新令牌保留在 Rust 中。React 层只接收个人资料/仪表板数据。
- 会话以单个 JSON 值的形式存储在操作系统的钥匙串中。
- 在 macOS 和 iOS 上，重新打开已保存的会话时，如果设备已录入生物识别信息，会要求进行设备生物识别验证——Mac 上是 Touch ID，iPhone 上是 Face ID——并以设备密码或登录密码作为系统后备方式。设置中的开关以该生物识别方式命名，用于关闭此功能；它默认开启。没有生物识别时，会使用普通的钥匙串提示。这是应用级解锁；钥匙串仍然保护已保存的令牌。
- 在 iOS 上，会话存储在 iOS 钥匙串中。Android 没有 `keyring` 可用的钥匙串，因此 Android 版本将会话保存在应用自身私有数据文件夹中的文件里（权限模式 0600）。它可以在重启后保留，并在退出登录时删除，但它不像钥匙串条目那样受到保护：任何能够读取该应用私有数据的程序都能读取它。
- Canvas 令牌只会附加到发往设置时输入的 Canvas 地址的请求。Canvas 通过预签名存储链接提供的课程文件会在不携带令牌的情况下下载，并且下载大小上限为 200 MB。
- Canvas 访问令牌存储在其自己的钥匙串条目中，与 Daymap 会话分开，因此连接或移除其中一个绝不会影响另一个。它只会发送到设置时输入的 Canvas 地址，并且不是 HTTPS 的地址会被拒绝。在没有钥匙串后端的 Android 上，它会像 Daymap 会话一样回退到应用私有数据文件夹中的文件。
- **共享配置** 只与同一网络上的另一台设备通信；不会向 Daymap 或任何服务器发送任何内容。macOS 和 iOS 首次会请求本地网络权限，macOS 15 及更高版本会在 系统设置 → 隐私与安全性 → 本地网络 中列出该应用。Android 版本以 API 36 为目标，因此本地网络广播使用普通的互联网权限，其清单请求 `CHANGE_WIFI_MULTICAST_STATE` 以便 Wi-Fi 协议栈传递广播。以后提升到 API 37 时，需要先请求 `ACCESS_LOCAL_NETWORK` 运行时权限。
- 设置 → **清除钥匙串和缓存** 会退出登录，从操作系统钥匙串中移除已保存的会话，并删除所有离线数据。你的 Daymap 账号不会改变。
- 应用不会记录令牌。钥匙串失败会在本地报告，而不会打印会话内容。
- HTTPS 验证使用操作系统的证书存储，包括一些学校安装的私有 CA。Windows 或 Linux 机器也必须信任该 CA。在 iPhone 和 Android 上，应用改用内置的 Mozilla 根证书存储，因为无法从那里读取系统存储，因此使用私有 CA 的学校需要将其证书放入手机版构建的包中。
- Linux 需要一个可用的 Secret Service 提供程序（GNOME Keyring、带 Secret Service 桥接的 KWallet 或同等组件）。没有它，应用仍可在当前会话中运行，但无法在重启后保持登录状态。

OIDC 回调由原生 WebView 的导航处理器检测。打开单独弹出窗口的第三方 SSO 提供程序可能需要额外处理；这需要针对每所学校的身份提供程序进行测试。

### 架构

```text
src/                 React 界面
  App.tsx            会话生命周期和身份验证事件
  components/        登录、外壳、概览、任务、消息、公告、课程表、外观
  appearance.ts      主题预设、自定义渐变和背景定义
  localProfile.ts    按账号保存的名称、图标、颜色和界面偏好
  profilePhoto.ts    本地头像和壁纸缩放
  messageRecipients.ts  从 Daymap 的“发送给”文本中解析收件人
  dates.ts           Daymap 日期解析和显示辅助函数
  i18n.ts            界面语言存储、翻译查找和区域格式设置
  locales/           英语、中文、日语、印地语、韩语、俄语、德语的界面文本
  demo.ts            示例仪表板
  updater.ts         GitHub 发行版检查、下载进度和安装程序交接
  configShare.ts     配置文档、本地网络和文件共享
  useNarrowScreen.ts 手机断点，与 CSS 共用
  nativeTabBar.ts    向 iOS Liquid Glass 标签栏提供分区、强调色和徽标

src-tauri/src/
  auth.rs            发现、PKCE、认证窗口、令牌刷新、钥匙串
  api.rs             经过身份验证的 Daymap 请求和仪表板归一化
  assignments.rs     任务详情、资源、下载和作业上传
  messages.rs        消息文件夹、会话线程、联系人、回复、撰写和附件
  updates.rs         更新下载、进度事件、安装程序启动和应用退出
  cache.rs           按账号隔离的离线缓存：仪表板、周、班级、文件、邮件
  prefetch.rs        空闲时在后台填充临近的周和班级概览
  touch_id.rs        LocalAuthentication 解锁（macOS 上的 Touch ID，iOS 上的 Face ID）
  share.rs           通过本地网络的 UDP/TCP 以及文件进行配置共享
  models.rs          与前端共享的桥接模型
```

API 调用由 Rust 而不是浏览器发起，因此 WebView 从不处理 bearer 令牌，Daymap 端点也不需要浏览器 CORS 支持。

### 验证状态

已在 macOS 上本地验证：

- `npm run build`（TypeScript 和 Vite 生产构建）。
- Rust 后端的 `cargo check`。
- 通过 `keyring` 完成的 macOS 钥匙串往返测试（写入、读取和删除）。
- 使用操作系统信任存储对学校的 Daymap 主机进行发现，成功完成。
- `npx tauri build --debug --no-bundle`。
- `npx tauri build --debug` 在本地机器上生成了 macOS 应用包和 DMG。
- 带样式的 macOS DMG 构建：在 `CI=true` 下应用 560×320 的访达窗口、128 px 图标、箭头背景以及 app/Applications 位置。
- 浏览器示例模式：概览、任务、消息、公告、课程表、外观和设置渲染时没有控制台错误或水平溢出，检查了全部十种主题和自定义渐变编辑器；还检查了撰写和消息详情状态。
- 界面语言：在浏览器预览中切换全部七种语言会更新侧栏、页面标题、日期、时间和数字，并在重新加载后保留选择。全部七种语言都在每个页面、外观卡片、Canvas 预览和设置界面上进行了检查；设置界面可在浏览器预览中通过 **退出预览** 进入。
- README 和翻译版 README 的截图是在浏览器预览的示例数据模式下以 1440×900 截取的，使用一个固定的随机种子，使每种语言和主题都显示相同的虚构名称、班级、任务和消息。它们涵盖全部七种语言的每个页面、设置界面、Canvas、外观和每个预设主题。设置界面显示浏览器预览登录提示，桌面版和手机版不显示该提示。
- 对照实际 GitHub 发行版检查更新、已是最新状态，以及模拟的更新版本（带匹配的平台下载标签和安装程序 URL）。
- macOS 原生更新下载/进度、摘要完成后的交接、DMG 挂载和退出，使用一个报告较旧版本的本地测试构建，使 v0.1.2 显示为可用更新。
- 真实登录：针对一个实际账号加载仪表板、任务、课程表、公告和消息。
- 实际账号上的外观设置，包括 **消息名称和颜色** 中的教师和消息发件人列表，以及 Daymap 只按姓名返回收件人时的消息“人员”对话框。
- 未签名的 iOS IPA 和 Android arm64 APK 可通过此源码树构建；二进制文件包含生物识别、共享和更新命令以及 iOS 的 `Info.plist` 键，打包的 macOS 应用包含共享命令和 `NSLocalNetworkUsageDescription`。

此处未验证：

- Daymap 个人资料图片。Daymap 没有文档化的图片路由，因此应用会检查账号记录中是否有链接，然后尝试少数可能的移动 API 路由；在真实账号尝试之前，不知道是否有学校会响应其中任何一个。该开关、本地图片覆盖和缓存副本独立于该路由，无论哪种情况都能工作。
- 消息附件端到端流程：上传使用 Daymap 的 SAS 流程，但确切的目的名称和附件字段是推断的，需要实际发送一次才能确认。
- 从开始到完成的一次完整作业上传（任务详情响应的修复已经构建，但发送学生作业需要一个你愿意提交的文件）。
- Windows 和 Linux 的编译和安装程序。请通过包含的工作流或在原生机器上构建。
- Linux 上运行时的 Secret Service 可用性。
- 手机上的任何内容：Face ID、本地网络权限提示和两台设备之间的广播、更新提示、Liquid Glass 标签栏以及横屏布局。
- Android 除 *它可以安装并打开* 之外的任何内容：一次 Samsung 测试仍然表现不正确，因此上文所述的会话存储和 Wi-Fi 多播锁是在没有设备确认的情况下构建的。在 Android 上，登录、记住会话以及与另一台设备配对或同步仍未验证，启动器图标、标签栏和手机布局也是如此。
- 在当前发布系列中通过应用内更新程序进行端到端升级。原生下载、进度、DMG 挂载和退出流程已使用本地测试构建对照 v0.1.2 进行了验证；之后的升级尚未在此处重新运行。

### 隐私检查

提交和推送会被扫描，以查找凭据、个人详细信息以及 `scripts/sensitive-terms.local` 中列出的姓名和代码：

```bash
scripts/install-hooks.sh                            # once per clone
python3 scripts/sensitive_gate.py --staged          # what pre-commit runs
python3 scripts/sensitive_gate.py --all-history     # what pre-push and CI run
```

术语列表已加入 gitignore，因此它保护的这些身份信息永远不会进入仓库。`Sensitive data gate` 工作流在每次推送到 `main` 时重复扫描，包括绕过钩子的推送。
