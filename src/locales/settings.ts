import type { AreaCatalog } from "../i18n";

// Translations for Settings.tsx (Settings and Appearance pages).
const catalog: AreaCatalog = {
  en: {
    "{count} assignment": {
      one: "{count} assignment",
      other: "{count} assignments",
    },
    "{count} cached file": {
      one: "{count} cached file",
      other: "{count} cached files",
    },
    "{count} class": {
      one: "{count} class",
      other: "{count} classes",
    },
    "{count} class name": {
      one: "{count} class name",
      other: "{count} class names",
    },
    "{count} colour": {
      one: "{count} colour",
      other: "{count} colours",
    },
    "{count} COLOURS": {
      one: "{count} COLOUR",
      other: "{count} COLOURS",
    },
    "{count} icon": {
      one: "{count} icon",
      other: "{count} icons",
    },
    "{count} muted class": {
      one: "{count} muted class",
      other: "{count} muted classes",
    },
    "{count} sender tagged on this computer": {
      one: "{count} sender tagged on this computer",
      other: "{count} senders tagged on this computer",
    },
    "{count} task hidden locally": {
      one: "{count} task hidden locally",
      other: "{count} tasks hidden locally",
    },
    "{count} task marked not overdue": {
      one: "{count} task marked not overdue",
      other: "{count} tasks marked not overdue",
    },
    "{count} teacher name": {
      one: "{count} teacher name",
      other: "{count} teacher names",
    },
  },

  zh: {
    "Overview": "概览",
    "Tasks": "任务",
    "Messages": "消息",
    "Notices": "通知",
    "Timetable": "课表",
    "Due soon": "即将到期",
    "Unread": "未读",
    "Tasks due in the next seven days.": "未来七天内到期的任务。",
    "Tasks Daymap lists as overdue.": "Daymap 列为已逾期的任务。",
    "Messages you have not opened yet.": "你尚未打开的消息。",
    "School bulletins and announcements.": "学校公告和通知。",
    "6-digit code": "6 位数字代码",
    "A background is a gradient or picture behind the app; it does not change the theme's panel or text colours. It continues behind every view — Overview, Tasks, Messages, Notices, Timetable and Appearance — and by default it shows in the main area only.":
      "背景是应用背后的渐变或图片，不会改变主题的面板或文字颜色。它会延续到每个视图——概览、任务、消息、通知、课表和外观——默认只显示在主区域。",
    "A background needs plain panels underneath, so only System, Light and Dark are available while one is on. Remove the background to use a colour theme.":
      "背景需要纯色面板衬托，因此开启背景时只能使用“系统”、“浅色”和“深色”。移除背景后即可使用彩色主题。",
    "A configuration is only ever sent to the device you choose, and only replaces the local setup — your Daymap account is untouched.":
      "配置只会发送到你选择的设备，并且只替换本机设置——你的 Daymap 账户不受影响。",
    "A guest session ends when you sign out or close the app. Nothing is saved.":
      "访客会话会在你退出或关闭应用时结束。不会保存任何内容。",
    "A theme sets the app's colours: panels, text, borders and buttons. System follows your Mac; Light and Dark override it. Colour themes paint a soft gradient across the window with frosted panels on top.":
      "主题设置应用的颜色：面板、文字、边框和按钮。“系统”跟随 Mac；“浅色”和“深色”可覆盖它。彩色主题会在窗口上绘制柔和渐变，并覆盖磨砂面板。",
    "A wallpaper from this device. It is resized, kept on this computer and never uploaded.":
      "来自本设备的壁纸。它会调整大小、保存在本电脑上，绝不会上传。",
    "About": "关于",
    "Accent colour": "强调色",
    "Account list is up to date. The other device gets any missing accounts in a moment.":
      "账户列表已是最新。另一台设备稍后会收到缺失的账户。",
    "Accounts": "账户",
    "Accounts saved on this device. Each keeps its own sign-in and offline data, so switching never mixes them. Use the {biometric} switch to choose which accounts ask for it when opened. Accounts shared from a paired device show Sign in needed until you sign in on this device.":
      "保存在本设备上的账户。每个账户都有自己的登录状态和离线数据，切换时不会混用。使用 {biometric} 开关选择哪些账户在打开时需要验证。从已配对设备共享的账户会显示“需要登录”，直到你在本设备上登录。",
    "Accounts synced: {parts}.": "账户已同步：{parts}。",
    "Add colour": "添加颜色",
    "Add extension": "添加扩展名",
    "Add {portal} account": "添加 {portal} 账户",
    "Address": "地址",
    "Advanced": "高级",
    "Advanced gradient": "高级渐变",
    "All": "全部",
    "An unofficial native client that talks to your school's own Daymap service. It is not affiliated with Daymap or your school. Everything you see comes from the account you sign in with.":
      "一个连接你学校自有 Daymap 服务的非官方原生客户端。它与 Daymap 或你的学校无关。你看到的一切都来自你登录的账户。",
    "Announcing this device's newest configuration…": "正在广播本设备的最新配置…",
    "Appearance": "外观",
    "Appearance stays on this computer and is never sent to Canvas or Daymap.":
      "外观只保存在本电脑上，绝不会发送到 Canvas 或 Daymap。",
    "Applied the configuration from {from}{summary}.": "已应用来自 {from} 的配置{summary}。",
    "Applies a configuration exported on another device.": "应用在另一台设备上导出的配置。",
    "Apply": "应用",
    "Applying it replaces the colours, names and picture set on this device.":
      "应用后会替换本设备上设置的颜色、名称和图片。",
    "Avatar colour": "头像颜色",
    "Background": "背景",
    "Background blur": "背景模糊",
    "Background dim": "背景变暗程度",
    "Background fit": "背景填充方式",
    "biometrics": "生物识别",
    "Blur": "模糊",
    "Build a gradient from up to five colours. Each colour has a place on screen, the rotation lays them out in a new direction, and blur softens the joins so they blend.":
      "用最多五种颜色构建渐变。每种颜色在屏幕上都有位置，旋转会让它们朝新方向排列，模糊会柔化交界，使它们自然融合。",
    "Buttons, links and highlights. Leave it unset to use the theme's own accent.":
      "按钮、链接和高亮颜色。留空则使用主题自带的强调色。",
    "Cache contacts": "缓存联系人",
    "Cache content": "缓存内容",
    "Cache files under 2 MB": "缓存小于 2 MB 的文件",
    "Caching": "缓存",
    "Cancel": "取消",
    "Canvas appearance": "Canvas 外观",
    "Canvas assignment, course and personal files up to 2 MB, downloaded in the background and kept for offline download.":
      "Canvas 作业、课程和个人文件中不超过 2 MB 的文件，会在后台下载并保留以供离线下载。",
    "Canvas has its own theme, colours, background and interface settings. Changes here stay in Canvas and do not change Daymap.":
      "Canvas 有自己的主题、颜色、背景和界面设置。此处的更改只保留在 Canvas 中，不会更改 Daymap。",
    "Canvas keeps its own appearance until a Daymap account is connected. Sign in to Daymap to share the theme and colours between the two portals.":
      "在连接 Daymap 账户之前，Canvas 会保留自己的外观。登录 Daymap 后，两个门户可共享主题和颜色。",
    "Canvas uses Daymap's theme, colours, background and interface settings. Changes here also apply to Daymap.":
      "Canvas 使用 Daymap 的主题、颜色、背景和界面设置。此处的更改也会应用到 Daymap。",
    "Canvas · {instance}": "Canvas · {instance}",
    "Change picture": "更换图片",
    "Change the name and avatar Canvas shows on this computer. Canvas still sees your real details.":
      "更改 Canvas 在本电脑上显示的名称和头像。Canvas 仍会看到你的真实信息。",
    "Change the name and avatar Daymap shows on this computer. Your school and Daymap still see your real details.":
      "更改 Daymap 在本电脑上显示的名称和头像。你的学校和 Daymap 仍会看到你的真实信息。",
    "Check for updates": "检查更新",
    "Checking how much space the cache uses…": "正在检查缓存占用的空间…",
    "Checking paired devices for accounts…": "正在检查已配对设备上的账户…",
    "Checking…": "正在检查…",
    "Checks the latest GitHub release when Daymap starts. The update banner only appears when Update alerts is on.":
      "Daymap 启动时会检查最新的 GitHub 发布版本。只有开启“更新提醒”后，更新横幅才会出现。",
    "Choose a configuration file": "选择配置文件",
    "Choose background picture": "选择背景图片",
    "Choose file": "选择文件",
    "Choose how often the dashboard refreshes.": "选择仪表板的刷新频率。",
    "Choose picture": "选择图片",
    "Choose profile picture": "选择个人资料图片",
    "Choose whether reopening this account asks for {biometric} before restoring the saved session. Each saved account has its own choice; the switch here controls the one open now.":
      "选择重新打开此账户时，在恢复已保存会话前是否要求 {biometric}。每个已保存账户都有各自的设置；此处的开关控制当前打开的账户。",
    "Choose which summary cards sit at the top of Overview. All four are on by default, and the cards keep this order whichever are shown.":
      "选择概览顶部的摘要卡片。默认全部开启，显示的卡片会保持此顺序。",
    "Class": "班级",
    "Class name or code": "班级名称或代码",
    "Class names and colours": "班级名称和颜色",
    "Class to mute": "要静音的班级",
    "Classes appear here after a refresh.": "刷新后，班级会显示在这里。",
    "Clear all": "全部清除",
    "Clear all data": "清除所有数据",
    "Clear cache": "清除缓存",
    "Clear contact search": "清除联系人搜索",
    "Clear keychain and cache": "清除钥匙串和缓存",
    "Clear keychain and cache?": "清除钥匙串和缓存？",
    "Clear offline data": "清除离线数据",
    "Clear offline data?": "清除离线数据？",
    "Clear the saved copy of Daymap and Canvas data if it looks out of date.":
      "如果 Daymap 和 Canvas 数据的已保存副本看起来已过期，请清除它。",
    "Clearing…": "正在清除…",
    "Collapse the sidebar to its icons and choose whether counts show beside pages. Appearance and Settings stay pinned at the bottom.":
      "将侧边栏折叠为图标，并选择是否在页面旁显示计数。外观和设置固定在底部。",
    "Collapse the sidebar to its icons, hide pages you don't use, and choose the page Daymap opens on. Appearance and Settings stay pinned at the bottom.":
      "将侧边栏折叠为图标，隐藏不用的页面，并选择 Daymap 启动时打开的页面。外观和设置固定在底部。",
    "Collapsed sidebar": "折叠侧边栏",
    "Colour for {name}": "{name} 的颜色",
    "Colour themes": "彩色主题",
    "Colour {number} position": "颜色 {number} 的位置",
    "Coloured on its own": "单独着色",
    "Comfortable": "舒适",
    "Compact": "紧凑",
    "Compact fits more rows on screen.": "紧凑模式可在屏幕上显示更多行。",
    "Compact rows": "紧凑行",
    "Completed": "已完成",
    "Configuration from {from}": "来自 {from} 的配置",
    "Configuration imported from the file{summary}.": "已从文件导入配置{summary}。",
    "Configuration sent to {address}.": "配置已发送到 {address}。",
    "Contact search is available in the desktop app.": "联系人搜索仅在桌面应用中可用。",
    "Course names and colours": "课程名称和颜色",
    "Courses appear here after a refresh.": "刷新后，课程会显示在这里。",
    "Current background picture": "当前背景图片",
    "Currently showing the name {portal} returns: “{name}”.":
      "当前显示 {portal} 返回的名称：“{name}”。",
    "CUSTOM": "自定义",
    "Dashboard refresh": "仪表板刷新",
    "Dashboard, timetable weeks, class overviews with attendance, lesson files, tasks, messages and class notes.":
      "仪表板、课表周、含考勤的班级概览、课程文件、任务、消息和课堂笔记。",
    "Date": "日期",
    "Day": "日",
    "Daymap and Canvas keep content on this device so they open without a connection. Daymap saves every timetable week, class overview, lesson file list and assignment it receives, and while nothing else is happening it also fills in the weeks around today. Canvas saves its dashboard, messages and file lists, and small files can be kept for offline download. Turning a switch off deletes what is already saved for it and stops it being saved again. Your accounts are not affected.":
      "Daymap 和 Canvas 会把内容保存在本设备上，以便在没有网络连接时也能打开。Daymap 会保存收到的每个课表周、班级概览、课程文件列表和作业，并在空闲时填充今天前后的周。Canvas 会保存仪表板、消息和文件列表，小文件也可以保留以供离线下载。关闭开关会删除该项已保存的内容，并停止继续保存。你的账户不受影响。",
    "Daymap and Canvas keep your last dashboard, messages, assignment details, timetable weeks, Canvas pages and cached files on this device so they open without a connection, and pages saved in the current run are shown without asking again. The reload button fetches everything fresh, starting with the page you are on. Sign-in tokens are stored separately in the operating system keychain and are not affected.":
      "Daymap 和 Canvas 会把上次的仪表板、消息、作业详情、课表周、Canvas 页面和缓存文件保存在本设备上，以便在没有连接时打开，本次运行中保存的页面也会直接显示而无需再次请求。重新加载按钮会重新获取全部内容，并从当前页面开始。登录令牌单独保存在操作系统钥匙串中，不受影响。",
    "Daymap asks for {biometric}, or your {fallback} as a fallback, when reopening this account.":
      "重新打开此账户时，Daymap 会要求 {biometric}，或以你的{fallback}作为备用验证。",
    "Daymap can mark work as overdue after it was handed in, or for a class you no longer take. Mute that class here, or mark a single task as not overdue from its task page.":
      "Daymap 可能会把已提交的作业或你已不再上的班级标记为逾期。在这里静音该班级，或在任务页面将单个任务标记为未逾期。",
    "Daymap checks for new tasks, messages and notices while the app is open.":
      "Daymap 会在应用打开期间检查新任务、消息和通知。",
    "Daymap didn't return a picture for this account, so the initials are used.":
      "Daymap 没有为此账户返回图片，因此使用姓名首字母。",
    "Daymap for {platform} {version}": "适用于 {platform} 的 Daymap {version}",
    "Daymap profile picture": "Daymap 个人资料图片",
    "Daymap {version}": "Daymap {version}",
    "Default task filter": "默认任务筛选",
    "Default task grouping": "默认任务分组",
    "Default task sorting": "默认任务排序",
    "Delete tile": "删除图块",
    "Delete {name}": "删除 {name}",
    "Density": "密度",
    "Dim": "变暗",
    "Discard": "放弃",
    "Display name": "显示名称",
    "Display name for {name}": "{name} 的显示名称",
    "Download": "下载",
    "Download and open the installer from here.": "从这里下载并打开安装程序。",
    "Download update": "下载更新",
    "Downloading to your Downloads folder.": "正在下载到“下载”文件夹。",
    "Downloading {percent}%": "正在下载 {percent}%",
    "Downloading…": "正在下载…",
    "Downloads keep their type: when Daymap lists a file without an extension, the app adds the one Daymap reports before saving it. Badge colours stay on this computer.":
      "下载会保留文件类型：当 Daymap 列出的文件没有扩展名时，应用会在保存前添加 Daymap 报告的扩展名。徽标颜色保存在本电脑上。",
    "Due date": "截止日期",
    "Dyslexia-friendly": "阅读障碍友好",
    "Dyslexia-friendly uses Atkinson Hyperlegible with looser letter and word spacing.":
      "阅读障碍友好字体会使用 Atkinson Hyperlegible，并加宽字母和单词间距。",
    "Enter a code": "输入代码",
    "Every 15 minutes": "每 15 分钟",
    "Every 30 minutes": "每 30 分钟",
    "Every 5 minutes": "每 5 分钟",
    "Every minute": "每分钟",
    "Exit preview": "退出预览",
    "Exit sample data": "退出示例数据",
    "Exit sample data?": "退出示例数据？",
    "Export": "导出",
    "Export to a file": "导出到文件",
    "Extension to colour": "要着色的扩展名",
    "Extra large": "特大",
    "File badge preview": "文件徽标预览",
    "File types": "文件类型",
    "Files in Tasks, the timetable and a class page carry a small badge with their extension, and each kind of file has a colour of its own. Pick a colour and the preview below changes straight away.":
      "任务、课表和班级页面中的文件会带有显示扩展名的小徽标，每种文件都有自己的颜色。选择颜色后，下方预览会立即变化。",
    "Fill the window": "填满窗口",
    "Fill the window, or show the whole picture with edges.":
      "填满窗口，或显示完整图片并保留边缘。",
    "Finds a device showing Receive, then sends this device's setup.":
      "查找正在显示“接收”的设备，然后发送本设备的设置。",
    "Fit": "适应",
    "Font": "字体",
    "Full-window background": "全窗口背景",
    "GITHUB RELEASES": "GITHUB 发布版本",
    "Give Canvas its own theme and colours instead of sharing them with Daymap.":
      "让 Canvas 使用自己的主题和颜色，而不是与 Daymap 共享。",
    "Gradient blur": "渐变模糊",
    "Gradient colour {number}": "渐变颜色 {number}",
    "Gradient rotation": "渐变旋转",
    "Gradient {number}": "渐变 {number}",
    "Gradients stay on this computer. Text and panel contrast switch automatically between light and dark depending on the colours you pick.":
      "渐变保存在本电脑上。文字和面板的对比度会根据你选择的颜色自动在浅色和深色之间切换。",
    "Group tasks by date or by class.": "按日期或班级分组任务。",
    "Guest": "访客",
    "GUEST": "访客",
    "Guest session · nothing is saved": "访客会话 · 不保存任何内容",
    "Hide {name}": "隐藏 {name}",
    "How much of each message appears in the list.": "列表中每条消息显示多少内容。",
    "How much the theme's surface colour veils the picture.":
      "主题表面色遮盖图片的程度。",
    "Icon for {name}": "{name} 的图标",
    "Import from a file": "从文件导入",
    "Interface": "界面",
    "Interface density": "界面密度",
    "It carries no names, colours or overdue rules.": "它不包含任何名称、颜色或逾期规则。",
    "It carries {parts}.": "它包含 {parts}。",
    "just now": "刚刚",
    "Keychain and offline cache": "钥匙串和离线缓存",
    "Large": "大",
    "Last synced {time}.": "上次同步：{time}。",
    "Listening for a device sending its configuration…": "正在监听发送配置的设备…",
    "Listens on your Wi-Fi and asks before replacing anything here.":
      "在 Wi-Fi 上监听，并在替换此处的任何内容前询问。",
    "Load my Daymap profile picture": "加载我的 Daymap 个人资料图片",
    "Load picture": "加载图片",
    "Loading your picture from Daymap…": "正在从 Daymap 加载你的图片…",
    "Loading…": "正在加载…",
    "Local display name": "本地显示名称",
    "Local profile": "本地个人资料",
    "Looking for another device on your Wi-Fi…": "正在你的 Wi-Fi 上查找另一台设备…",
    "Looking…": "正在查找…",
    "Mac password": "Mac 密码",
    "Makes the frosted theme panels opaque for easier reading.":
      "将磨砂主题面板变为不透明，便于阅读。",
    "Manually": "手动",
    "Marked not overdue": "已标记为未逾期",
    "Medium": "中",
    "Message names and colours": "消息名称和颜色",
    "Message previews": "消息预览",
    "Message senders": "消息发件人",
    "Monospace": "等宽",
    "Move {name} down": "将 {name} 下移",
    "Move {name} up": "将 {name} 上移",
    "Mute class": "静音班级",
    "Muted classes": "已静音的班级",
    "Name": "名称",
    "Names and colours stay on this computer and are not sent to {portal}.":
      "名称和颜色保存在本电脑上，不会发送到 {portal}。",
    "No classes muted yet.": "尚未静音任何班级。",
    "No conversation senders yet. Names and colours appear here after a refresh.":
      "暂无会话发件人。刷新后会在此显示名称和颜色。",
    "No matching contacts.": "没有匹配的联系人。",
    "No other senders yet. Names and colours appear here after a refresh.":
      "暂无其他发件人。刷新后会在此显示名称和颜色。",
    "No paired device answered yet. Keep both apps open; accounts follow when it answers.":
      "尚无已配对设备响应。请保持两个应用都打开；对方响应后账户会自动同步。",
    "No saved {portal} accounts.": "没有已保存的 {portal} 账户。",
    "None": "无",
    "NOT AVAILABLE WITH A BACKGROUND": "使用背景时不可用",
    "NOT SHARED": "未共享",
    "Off, so the initials are used and Daymap is never asked for a picture.":
      "关闭后会使用姓名首字母，并且绝不会向 Daymap 请求图片。",
    "Off, so the timetable always opens in Day view.": "关闭后，课表始终以日视图打开。",
    "Offline data": "离线数据",
    "Offline data cleared.": "离线数据已清除。",
    "On the other device: Settings → Paired devices → Enter a code, then type":
      "在另一台设备上：设置 → 已配对设备 → 输入代码，然后输入",
    "on this device": "本设备上",
    "On, the background continues behind the sidebar and top bar. Off, it stays in the main area. This is off by default.":
      "开启后，背景会延伸到侧边栏和顶栏后面。关闭后，背景只保留在主区域。默认关闭。",
    "One device shows six digits, the other one types them in.":
      "一台设备显示六位数字，另一台输入这些数字。",
    "OPEN": "已打开",
    "Open Daymap in browser": "在浏览器中打开 Daymap",
    "Open on": "启动时打开",
    "Open the release page in your browser to get it.": "在浏览器中打开发布页面以获取更新。",
    "Opening installer…": "正在打开安装程序…",
    "Opening the installer. Daymap will quit.": "正在打开安装程序。Daymap 将退出。",
    "Opens in {view} view, the last one you used.": "以{view}视图打开（上次使用的视图）。",
    "Optional icon": "可选图标",
    "Overdue": "已逾期",
    "Overdue work": "逾期作业",
    "Overview cards": "概览卡片",
    "Page to open on": "启动时打开的页面",
    "Pages": "页面",
    "Pair": "配对",
    "Pair another device": "配对其他设备",
    "Pair this device ({device}) with another device running Daymap on the same Wi-Fi. Once two devices are paired, a teacher or class you rename, a colour, theme or overdue rule you change on one of them appears on the other whenever both apps are open. Paired devices also share their account list: an account signed in on the newest device appears on the other device as Sign in needed until you sign in there. Sign-in tokens, passwords and anything from Daymap itself are never sent.":
      "将本设备（{device}）与同一 Wi-Fi 上运行 Daymap 的另一台设备配对。配对后，在一台设备上重命名的教师或班级、更改的颜色、主题或逾期规则，会在两台应用都打开时出现在另一台设备上。已配对设备还会共享账户列表：在最新设备上登录的账户会以“需要登录”出现在另一台设备上，直到你在那里登录。登录令牌、密码以及 Daymap 本身的任何内容绝不会发送。",
    "Pair with a code": "使用代码配对",
    "Paired devices": "已配对设备",
    "Paired. Changes follow once both apps are open.": "已配对。两个应用都打开后，更改会同步。",
    "Pairing code": "配对码",
    "passcode": "密码",
    "Portal": "门户",
    "Preparing…": "正在准备…",
    "PREVIEW": "预览",
    "Preview text": "预览文字",
    "Preview uses sample data and its own appearance. Leave preview to share appearance with Daymap.":
      "预览使用示例数据和自己的外观。退出预览后可与 Daymap 共享外观。",
    "Profile picture": "个人资料图片",
    "Receive configuration": "接收配置",
    "Receive from another device": "从另一台设备接收",
    "Received a configuration from {from}.": "已收到来自 {from} 的配置。",
    "Reduce motion": "减少动态效果",
    "Reduce transparency": "减少透明度",
    "Refresh": "刷新",
    "Refresh interval": "刷新间隔",
    "Refresh only runs while Daymap is open. You can also refresh from the top bar.":
      "刷新只在 Daymap 打开时运行。你也可以从顶栏刷新。",
    "Refreshing…": "正在刷新…",
    "Remember task view": "记住任务视图",
    "Remember timetable view": "记住课表视图",
    "Remove": "移除",
    "Remove colour {number}": "移除颜色 {number}",
    "Remove the saved session from the operating system keychain and delete all offline dashboard, message, timetable and assignment data from this computer.":
      "从操作系统钥匙串中移除已保存的会话，并删除本电脑上的所有离线仪表板、消息、课表和作业数据。",
    "Remove {extension}": "移除 {extension}",
    "Removes transitions and animated spinners where possible.":
      "尽可能移除过渡动画和旋转加载动画。",
    "Rename a class on this computer, give it an optional emoji or letter, and choose the colour it uses in the timetable, task lists and overview. Daymap still sees the original name.":
      "在本电脑上重命名班级，可添加表情符号或字母，并选择它在课表、任务列表和概览中使用的颜色。Daymap 仍会看到原始名称。",
    "Rename a course on this computer, give it an optional emoji or letter, and choose the colour it uses in Canvas tasks, courses and overview. Canvas still sees the original name.":
      "在本电脑上重命名课程，可添加表情符号或字母，并选择它在 Canvas 任务、课程和概览中使用的颜色。Canvas 仍会看到原始名称。",
    "Rename the people who appear in your Canvas conversations and give each one a colour.":
      "重命名 Canvas 会话中显示的人员，并为每个人设置颜色。",
    "Rename the teachers and senders who appear in your messages, and give each one a colour. Search for anyone else Daymap knows.":
      "重命名消息中显示的教师和发件人，并为每个人设置颜色。也可以搜索 Daymap 认识的其他任何人。",
    "Reopen Tasks with the filter, sort and grouping you last used.":
      "重新打开任务页时沿用上次的筛选、排序和分组。",
    "REORDER OR HIDE": "重新排序或隐藏",
    "Require {biometric}": "需要 {biometric}",
    "Require {biometric} for {name}": "{name} 需要 {biometric}",
    "Reset": "重置",
    "Reset colours": "重置颜色",
    "Reset gradient": "重置渐变",
    "Reset local profile": "重置本地个人资料",
    "Reset saved data": "重置已保存的数据",
    "Restore all": "全部恢复",
    "Restores the Daymap name and default avatar, and clears colours, class and teacher names.":
      "恢复 Daymap 名称和默认头像，并清除颜色、班级和教师名称。",
    "Restores the default name and avatar, and clears colours, course and sender names.":
      "恢复默认名称和头像，并清除颜色、课程和发件人名称。",
    "Role": "角色",
    "Rotation": "旋转",
    "Rounded": "圆体",
    "Sample": "示例",
    "SAMPLE DATA": "示例数据",
    "Sample data": "示例数据",
    "Sample School": "示例学校",
    "Save": "保存",
    "Save as tile": "保存为图块",
    "Saved": "已保存",
    "Saved colours": "已保存的颜色",
    "Saved dashboard, messages, assignment details and timetable weeks will be removed from this computer. Your Daymap account and sign-in are not affected.":
      "将从此电脑移除已保存的仪表板、消息、作业详情和课表周。你的 Daymap 账户和登录状态不受影响。",
    "Saved gradient name": "已保存渐变的名称",
    "Saved offline data": "已保存的离线数据",
    "Saved on this computer for this Daymap account. Nothing here is sent to Daymap.":
      "保存在本电脑上，此 Daymap 账户专用。此处的任何内容都不会发送到 Daymap。",
    "Saved on this computer. Nothing here is sent to Canvas or Daymap.":
      "保存在本电脑上。此处的任何内容都不会发送到 Canvas 或 Daymap。",
    "Saved to {path}": "已保存到 {path}",
    "Saves a JSON file you can move to another device.":
      "保存一个 JSON 文件，你可以将其移动到另一台设备。",
    "Scales the interface without moving anything out of place.":
      "缩放界面，同时不会让内容错位。",
    "School": "学校",
    "School code": "学校代码",
    "Search contacts by name (minimum 3 characters)": "按姓名搜索联系人（至少 3 个字符）",
    "Search contacts for a colour": "搜索联系人以设置颜色",
    "Send configuration": "发送配置",
    "Send once or use a file": "发送一次或使用文件",
    "Send the theme, colours, class and teacher names, display name and picture from this device to another one running Daymap on the same Wi-Fi. A file does the same job when the devices aren't on the same network. Nothing from Daymap itself travels either way.":
      "将本设备的主题、颜色、班级和教师名称、显示名称和图片发送到同一 Wi-Fi 上运行 Daymap 的另一台设备。当设备不在同一网络时，文件也能完成同样的工作。任何来自 Daymap 本身的内容都不会传输。",
    "Send to another device": "发送到另一台设备",
    "SEPARATE": "独立",
    "Separate Canvas appearance": "独立的 Canvas 外观",
    "Serif": "衬线",
    "Session": "会话",
    "Settings": "设置",
    "Settings sections": "设置分区",
    "SHARED": "共享",
    "Show a code": "显示代码",
    "Show icons only until you expand it again.": "仅显示图标，直到再次展开。",
    "Show overdue and unread counts beside the pages.": "在页面旁显示逾期和未读计数。",
    "Show the whole picture": "显示完整图片",
    "Show {name}": "显示 {name}",
    "Show {name} card": "显示“{name}”卡片",
    "Showing “{name}” instead of “{original}”.": "正在显示“{name}”，而不是“{original}”。",
    "Shows the update banner once for each new version, then stays quiet until a newer one is published. Off by default; a check here always answers.":
      "每个新版本只显示一次更新横幅，之后保持安静，直到发布更新的版本。默认关闭；在此手动检查总会给出结果。",
    "Sidebar": "侧边栏",
    "Sidebar badges": "侧边栏徽标",
    "Sign in": "登录",
    "Sign in needed": "需要登录",
    "SIGN IN NEEDED": "需要登录",
    "Sign out": "退出登录",
    "Sign Out": "退出登录",
    "Sign out of Canvas": "退出 Canvas",
    "Sign out of Canvas?": "退出 Canvas？",
    "Sign out of Daymap?": "退出 Daymap？",
    "Sign out of guest": "退出访客会话",
    "Sign out of guest?": "退出访客会话？",
    "Sign-in tokens are kept in the operating system keychain. Your password is never stored by this app.":
      "登录令牌保存在操作系统钥匙串中。本应用绝不会保存你的密码。",
    "SIGNED IN": "已登录",
    "Signed in with Daymap": "已使用 Daymap 登录",
    "Signing out removes only that account. Other saved accounts stay signed in.":
      "退出登录只会移除该账户。其他已保存的账户仍保持登录。",
    "Signs you out and clears saved tokens plus cached Daymap data.":
      "退出登录并清除已保存的令牌和缓存的 Daymap 数据。",
    "Small": "小",
    "Softens the colours so they blend into each other.": "柔化颜色，使它们相互融合。",
    "Softens the picture so panels and text stay readable.":
      "柔化图片，使面板和文字保持可读。",
    "Spacing and text size apply across the whole app. Reduced motion removes transitions, and reduced transparency makes panels solid instead of frosted.":
      "间距和文字大小会应用于整个应用。减少动态效果会移除过渡，减少透明度会让面板变为不透明而不是磨砂。",
    "Staff and student names used for recipient search.": "用于收件人搜索的教职工和学生姓名。",
    "Stop": "停止",
    "Storage used": "已用存储",
    "Student": "学生",
    "Student ID": "学生 ID",
    "Subject only": "仅主题",
    "Switch": "切换",
    "Switch to Canvas": "切换到 Canvas",
    "Switch to Daymap": "切换到 Daymap",
    "SWITCH WITHOUT SIGNING OUT": "无需退出即可切换",
    "Sync accounts": "同步账户",
    "Sync now": "立即同步",
    "Syncing accounts…": "正在同步账户…",
    "System": "系统",
    "Task filter": "任务筛选",
    "Task grouping": "任务分组",
    "Task sorting": "任务排序",
    "Teacher": "教师",
    "Teachers in your subjects": "你科目中的教师",
    "Text size": "文字大小",
    "That picture couldn't be read.": "无法读取该图片。",
    "The code stops working after two minutes, and both devices must be on this Wi-Fi.":
      "代码在两分钟后失效，两台设备必须连接到同一个 Wi-Fi。",
    "The direction the colours are laid out along.": "颜色的排列方向。",
    "The icon is optional, assignment colours are set on each task, and everything here stays on this computer.":
      "图标为可选项，作业颜色在每个任务上设置，此处的所有内容都保存在本电脑上。",
    "The order inside each group.": "每组内的顺序。",
    "The page Daymap shows when it starts.": "Daymap 启动时显示的页面。",
    "The timetable opens in Day view unless you ask it to remember the last view. Task filters, sorting and grouping, and message previews live here too.":
      "课表默认以日视图打开，除非你让它记住上次的视图。任务筛选、排序和分组以及消息预览也在这里设置。",
    "Theme": "主题",
    "These overrides stay on this computer and are not sent to Daymap. Your school and Daymap still see the original status.":
      "这些覆盖设置保存在本电脑上，不会发送到 Daymap。你的学校和 Daymap 仍会看到原始状态。",
    "This account opens without the {biometric} prompt.":
      "打开此账户时不需要 {biometric}。",
    "This account's saved sign-in will be removed. Other saved accounts stay signed in.":
      "将移除此账户保存的登录信息。其他已保存的账户仍保持登录。",
    "This is an app unlock, not extra keychain encryption. Your saved Daymap tokens stay in the {keychain} keychain.":
      "这是应用解锁，不是额外的钥匙串加密。你保存的 Daymap 令牌仍保存在{keychain}钥匙串中。",
    "This signs you out and removes your saved session from the operating system keychain. Offline dashboard, messages, timetable and assignment data will also be deleted. Your Daymap account is not affected.":
      "这会让你退出登录，并从操作系统钥匙串中移除已保存的会话。离线仪表板、消息、课表和作业数据也会被删除。你的 Daymap 账户不受影响。",
    "This will close the sample dashboard.": "这将关闭示例仪表板。",
    "Turn the switch off to share one appearance across both portals again. Your appearance stays on this computer.":
      "关闭开关即可重新在两个门户间共享同一外观。你的外观保存在本电脑上。",
    "Unlink": "取消配对",
    "Unlock": "解锁",
    "Unmute {name}": "取消静音 {name}",
    "Upcoming": "即将到来",
    "Update alerts": "更新提醒",
    "Update download progress": "更新下载进度",
    "Updates": "更新",
    "Use a picture from this device. It is cropped to a circle and stays on this computer.":
      "使用本设备上的图片。它会被裁剪为圆形并保存在本电脑上。",
    "Used behind your initials instead of the default gradient.":
      "用作姓名首字母的背景，替代默认渐变。",
    "User ID": "用户 ID",
    "Version {version} is available": "版本 {version} 可用",
    "View defaults": "视图默认值",
    "Week": "周",
    "Which tasks Tasks opens on.": "任务页打开时显示的筛选。",
    "With contact caching off, names are requested from Daymap on each search, the same way the Daymap website does it.":
      "关闭联系人缓存后，每次搜索都会向 Daymap 请求姓名，与 Daymap 网站的做法相同。",
    "You're on the latest version.": "你已是最新版本。",
    "Your data stays in place.": "你的数据会保留在原处。",
    "Your guest session will end and nothing is kept.": "访客会话将结束，不会保留任何内容。",
    "Your own extensions": "自定义扩展名",
    "Your own picture": "自定义图片",
    "Your school picture, loaded once and kept on this computer. A picture you choose below takes its place.":
      "你的学校图片，只加载一次并保存在本电脑上。你在下方选择的图片会替代它。",
    "{classes} and {assignments} set.": "已设置 {classes} 和 {assignments}。",
    "{count} assignment": "{count} 个作业",
    "{count} cached file": "{count} 个缓存文件",
    "{count} class": "{count} 个班级",
    "{count} class name": "{count} 个班级名称",
    "{count} colour": "{count} 种颜色",
    "{count} COLOURS": "{count} 种颜色",
    "{count} CUSTOM": "{count} 个自定义",
    "{count} HIDDEN": "已隐藏 {count} 个",
    "{count} icon": "{count} 个图标",
    "{count} muted class": "{count} 个已静音班级",
    "{count} new": "新增 {count} 个",
    "{count} sender tagged on this computer": "本电脑上已标记 {count} 个发件人",
    "{count} SET": "已设置 {count} 个",
    "{count} TAGGED": "已标记 {count} 个",
    "{count} task hidden locally": "本地隐藏了 {count} 个任务",
    "{count} task marked not overdue": "{count} 个任务已标记为未逾期",
    "{count} teacher name": "{count} 个教师名称",
    "{count} updated": "更新了 {count} 个",
    "{extension} colour": "{extension} 的颜色",
    "{group} colour": "{group}的颜色",
    "{hours} h ago": "{hours} 小时前",
    "{minutes} min ago": "{minutes} 分钟前",
    "{name} paired. Changes and account lists now follow between the two devices.":
      "已与 {name} 配对。更改和账户列表现在会在两台设备间同步。",
    "{shown} of {total}": "{shown}/{total}",
    "{subjects} teacher": "{subjects} 教师",
  },
  ja: {
    "Overview": "概要",
    "Tasks": "タスク",
    "Messages": "メッセージ",
    "Notices": "お知らせ",
    "Timetable": "時間割",
    "Due soon": "まもなく期限",
    "Unread": "未読",
    "Tasks due in the next seven days.": "今後 7 日以内に期限が来るタスク。",
    "Tasks Daymap lists as overdue.": "Daymap が期限切れとして表示しているタスク。",
    "Messages you have not opened yet.": "まだ開いていないメッセージ。",
    "School bulletins and announcements.": "学校からのお知らせと連絡。",
    "6-digit code": "6桁のコード",
    "A background is a gradient or picture behind the app; it does not change the theme's panel or text colours. It continues behind every view — Overview, Tasks, Messages, Notices, Timetable and Appearance — and by default it shows in the main area only.":
      "背景はアプリの後ろに表示するグラデーションまたは画像で、テーマのパネルや文字の色は変わりません。概要、タスク、メッセージ、お知らせ、時間割、外観のすべての画面の後ろに続き、既定ではメイン領域にのみ表示されます。",
    "A background needs plain panels underneath, so only System, Light and Dark are available while one is on. Remove the background to use a colour theme.":
      "背景には単色のパネルが必要なため、背景をオンにしている間はシステム、ライト、ダークのみ使えます。背景を削除するとカラーテーマを使えます。",
    "A configuration is only ever sent to the device you choose, and only replaces the local setup — your Daymap account is untouched.":
      "設定は選んだデバイスにのみ送信され、このデバイスの設定だけを置き換えます。Daymap のアカウントには影響しません。",
    "A guest session ends when you sign out or close the app. Nothing is saved.":
      "ゲストセッションはサインアウトするかアプリを閉じると終了します。何も保存されません。",
    "A theme sets the app's colours: panels, text, borders and buttons. System follows your Mac; Light and Dark override it. Colour themes paint a soft gradient across the window with frosted panels on top.":
      "テーマはパネル、文字、枠線、ボタンの色を決めます。システムは Mac に従い、ライトとダークはそれを上書きします。カラーテーマはウィンドウ全体にやわらかいグラデーションを描き、その上にすりガラスのパネルを重ねます。",
    "A wallpaper from this device. It is resized, kept on this computer and never uploaded.":
      "このデバイスの壁紙です。サイズを調整してこのコンピューターに保存し、アップロードはしません。",
    "About": "このアプリについて",
    "Accent colour": "アクセントカラー",
    "Account list is up to date. The other device gets any missing accounts in a moment.":
      "アカウント一覧は最新です。もう一方のデバイスにも不足しているアカウントがまもなく届きます。",
    "Accounts": "アカウント",
    "Accounts saved on this device. Each keeps its own sign-in and offline data, so switching never mixes them. Use the {biometric} switch to choose which accounts ask for it when opened. Accounts shared from a paired device show Sign in needed until you sign in on this device.":
      "このデバイスに保存されたアカウントです。各アカウントが独自のサインインとオフラインデータを保持するため、切り替えても混ざりません。{biometric} のスイッチで、開くときに確認するアカウントを選べます。ペアリングしたデバイスから共有されたアカウントは、このデバイスでサインインするまで「サインインが必要」と表示されます。",
    "Accounts synced: {parts}.": "アカウントを同期しました：{parts}。",
    "Add colour": "色を追加",
    "Add extension": "拡張子を追加",
    "Add {portal} account": "{portal} アカウントを追加",
    "Address": "アドレス",
    "Advanced": "詳細設定",
    "Advanced gradient": "詳細グラデーション",
    "All": "すべて",
    "An unofficial native client that talks to your school's own Daymap service. It is not affiliated with Daymap or your school. Everything you see comes from the account you sign in with.":
      "学校の Daymap サービスに接続する非公式のネイティブクライアントです。Daymap や学校とは関係ありません。表示される内容はすべてサインインしたアカウントからのものです。",
    "Announcing this device's newest configuration…": "このデバイスの最新の設定を通知しています…",
    "Appearance": "外観",
    "Appearance stays on this computer and is never sent to Canvas or Daymap.":
      "外観はこのコンピューターにのみ保存され、Canvas や Daymap に送信されることはありません。",
    "Applied the configuration from {from}{summary}.": "{from} の設定を適用しました{summary}。",
    "Applies a configuration exported on another device.": "別のデバイスでエクスポートした設定を適用します。",
    "Apply": "適用",
    "Applying it replaces the colours, names and picture set on this device.":
      "適用すると、このデバイスで設定した色、名前、画像が置き換わります。",
    "Avatar colour": "アバターの色",
    "Background": "背景",
    "Background blur": "背景のぼかし",
    "Background dim": "背景の暗さ",
    "Background fit": "背景の合わせ方",
    "biometrics": "生体認証",
    "Blur": "ぼかし",
    "Build a gradient from up to five colours. Each colour has a place on screen, the rotation lays them out in a new direction, and blur softens the joins so they blend.":
      "最大 5 色でグラデーションを作ります。各色の画面上の位置、色の並びを変える回転、境界をなじませるぼかしを設定できます。",
    "Buttons, links and highlights. Leave it unset to use the theme's own accent.":
      "ボタン、リンク、強調表示の色です。未設定のままにするとテーマ自身のアクセントカラーを使います。",
    "Cache contacts": "連絡先をキャッシュ",
    "Cache content": "コンテンツをキャッシュ",
    "Cache files under 2 MB": "2 MB 未満のファイルをキャッシュ",
    "Caching": "キャッシュ",
    "Cancel": "キャンセル",
    "Canvas appearance": "Canvas の外観",
    "Canvas assignment, course and personal files up to 2 MB, downloaded in the background and kept for offline download.":
      "2 MB までの Canvas の課題、コース、個人ファイルをバックグラウンドでダウンロードし、オフライン用に保存します。",
    "Canvas has its own theme, colours, background and interface settings. Changes here stay in Canvas and do not change Daymap.":
      "Canvas は独自のテーマ、色、背景、インターフェース設定を使います。ここでの変更は Canvas だけに適用され、Daymap は変わりません。",
    "Canvas keeps its own appearance until a Daymap account is connected. Sign in to Daymap to share the theme and colours between the two portals.":
      "Daymap アカウントを接続するまで、Canvas は独自の外観を使います。Daymap にサインインすると、2 つのポータルでテーマと色を共有できます。",
    "Canvas uses Daymap's theme, colours, background and interface settings. Changes here also apply to Daymap.":
      "Canvas は Daymap のテーマ、色、背景、インターフェース設定を使います。ここでの変更は Daymap にも適用されます。",
    "Canvas · {instance}": "Canvas · {instance}",
    "Change picture": "画像を変更",
    "Change the name and avatar Canvas shows on this computer. Canvas still sees your real details.":
      "このコンピューターで Canvas に表示する名前とアバターを変更します。Canvas には実際の情報が表示されます。",
    "Change the name and avatar Daymap shows on this computer. Your school and Daymap still see your real details.":
      "このコンピューターで Daymap に表示する名前とアバターを変更します。学校と Daymap には実際の情報が表示されます。",
    "Check for updates": "アップデートを確認",
    "Checking how much space the cache uses…": "キャッシュの使用容量を確認しています…",
    "Checking paired devices for accounts…": "ペアリングしたデバイスのアカウントを確認しています…",
    "Checking…": "確認中…",
    "Checks the latest GitHub release when Daymap starts. The update banner only appears when Update alerts is on.":
      "Daymap の起動時に最新の GitHub リリースを確認します。アップデートのバナーは「アップデート通知」がオンのときだけ表示されます。",
    "Choose a configuration file": "設定ファイルを選ぶ",
    "Choose background picture": "背景画像を選ぶ",
    "Choose file": "ファイルを選ぶ",
    "Choose how often the dashboard refreshes.": "ダッシュボードを更新する頻度を選びます。",
    "Choose picture": "画像を選ぶ",
    "Choose profile picture": "プロフィール画像を選ぶ",
    "Choose whether reopening this account asks for {biometric} before restoring the saved session. Each saved account has its own choice; the switch here controls the one open now.":
      "このアカウントを開き直すとき、保存されたセッションを復元する前に {biometric} を求めるか選びます。保存されたアカウントごとに設定でき、ここのスイッチは現在開いているアカウントに適用されます。",
    "Choose which summary cards sit at the top of Overview. All four are on by default, and the cards keep this order whichever are shown.":
      "概要の上部に表示する概要カードを選びます。既定では 4 つすべてがオンで、表示するカードはこの順番を保ちます。",
    "Class": "クラス",
    "Class name or code": "クラス名またはコード",
    "Class names and colours": "クラス名と色",
    "Class to mute": "ミュートするクラス",
    "Classes appear here after a refresh.": "更新するとクラスがここに表示されます。",
    "Clear all": "すべてクリア",
    "Clear all data": "すべてのデータを消去",
    "Clear cache": "キャッシュを消去",
    "Clear contact search": "連絡先検索をクリア",
    "Clear keychain and cache": "キーチェーンとキャッシュを消去",
    "Clear keychain and cache?": "キーチェーンとキャッシュを消去しますか？",
    "Clear offline data": "オフラインデータを消去",
    "Clear offline data?": "オフラインデータを消去しますか？",
    "Clear the saved copy of Daymap and Canvas data if it looks out of date.":
      "Daymap と Canvas の保存データが古い場合は消去してください。",
    "Clearing…": "消去中…",
    "Collapse the sidebar to its icons and choose whether counts show beside pages. Appearance and Settings stay pinned at the bottom.":
      "サイドバーをアイコンだけに折りたたみ、ページ横に件数を表示するか選びます。外観と設定は下部に固定されます。",
    "Collapse the sidebar to its icons, hide pages you don't use, and choose the page Daymap opens on. Appearance and Settings stay pinned at the bottom.":
      "サイドバーをアイコンだけに折りたたみ、使わないページを隠し、Daymap を開いたときのページを選びます。外観と設定は下部に固定されます。",
    "Collapsed sidebar": "サイドバーを折りたたむ",
    "Colour for {name}": "{name} の色",
    "Colour themes": "カラーテーマ",
    "Colour {number} position": "色 {number} の位置",
    "Coloured on its own": "単独で色付け",
    "Comfortable": "ゆったり",
    "Compact": "コンパクト",
    "Compact fits more rows on screen.": "コンパクトにすると画面により多くの行が収まります。",
    "Compact rows": "コンパクト表示",
    "Completed": "完了",
    "Configuration from {from}": "{from} からの設定",
    "Configuration imported from the file{summary}.": "ファイルから設定をインポートしました{summary}。",
    "Configuration sent to {address}.": "{address} に設定を送信しました。",
    "Contact search is available in the desktop app.": "連絡先検索はデスクトップアプリでのみ使えます。",
    "Course names and colours": "コース名と色",
    "Courses appear here after a refresh.": "更新するとコースがここに表示されます。",
    "Current background picture": "現在の背景画像",
    "Currently showing the name {portal} returns: “{name}”.":
      "{portal} が返した名前「{name}」を表示しています。",
    "CUSTOM": "カスタム",
    "Dashboard refresh": "ダッシュボードの更新",
    "Dashboard, timetable weeks, class overviews with attendance, lesson files, tasks, messages and class notes.":
      "ダッシュボード、時間割の週、出席を含むクラス概要、授業ファイル、タスク、メッセージ、クラスノート。",
    "Date": "日付",
    "Day": "日",
    "Daymap and Canvas keep content on this device so they open without a connection. Daymap saves every timetable week, class overview, lesson file list and assignment it receives, and while nothing else is happening it also fills in the weeks around today. Canvas saves its dashboard, messages and file lists, and small files can be kept for offline download. Turning a switch off deletes what is already saved for it and stops it being saved again. Your accounts are not affected.":
      "Daymap と Canvas はオフラインでも開けるよう、コンテンツをこのデバイスに保存します。Daymap は受け取ったすべての時間割の週、クラス概要、授業ファイル一覧、課題を保存し、何もしていないときは今日前後の週も埋めます。Canvas はダッシュボード、メッセージ、ファイル一覧を保存し、小さいファイルはオフライン用に保存できます。スイッチをオフにすると、その項目の保存済みデータが削除され、今後も保存されません。アカウントには影響しません。",
    "Daymap and Canvas keep your last dashboard, messages, assignment details, timetable weeks, Canvas pages and cached files on this device so they open without a connection, and pages saved in the current run are shown without asking again. The reload button fetches everything fresh, starting with the page you are on. Sign-in tokens are stored separately in the operating system keychain and are not affected.":
      "Daymap と Canvas は最後のダッシュボード、メッセージ、課題の詳細、時間割の週、Canvas のページ、キャッシュしたファイルをこのデバイスに保存し、接続なしで開けるようにします。今回の起動中に保存したページは再読み込みせずに表示されます。再読み込みボタンは表示中のページから順にすべてを新しく取得します。サインイン用トークンは OS のキーチェーンに別途保存され、影響を受けません。",
    "Daymap asks for {biometric}, or your {fallback} as a fallback, when reopening this account.":
      "このアカウントを開き直すとき、Daymap は {biometric}、または代わりに{fallback}を求めます。",
    "Daymap can mark work as overdue after it was handed in, or for a class you no longer take. Mute that class here, or mark a single task as not overdue from its task page.":
      "Daymap は提出済みの課題や、もう受講していないクラスの課題を期限切れと表示することがあります。ここでクラスをミュートするか、タスク画面で個別のタスクを期限切れでないと印を付けます。",
    "Daymap checks for new tasks, messages and notices while the app is open.":
      "Daymap はアプリを開いている間、新しいタスク、メッセージ、お知らせを確認します。",
    "Daymap didn't return a picture for this account, so the initials are used.":
      "Daymap がこのアカウントの画像を返さなかったため、イニシャルを使います。",
    "Daymap for {platform} {version}": "{platform} 用 Daymap {version}",
    "Daymap profile picture": "Daymap のプロフィール画像",
    "Daymap {version}": "Daymap {version}",
    "Default task filter": "既定のタスクフィルター",
    "Default task grouping": "既定のタスクグループ",
    "Default task sorting": "既定のタスク並び順",
    "Delete tile": "タイルを削除",
    "Delete {name}": "{name} を削除",
    "Density": "密度",
    "Dim": "暗さ",
    "Discard": "破棄",
    "Display name": "表示名",
    "Display name for {name}": "{name} の表示名",
    "Download": "ダウンロード",
    "Download and open the installer from here.": "ここからインストーラーをダウンロードして開きます。",
    "Download update": "アップデートをダウンロード",
    "Downloading to your Downloads folder.": "ダウンロードフォルダにダウンロードしています。",
    "Downloading {percent}%": "ダウンロード中 {percent}%",
    "Downloading…": "ダウンロード中…",
    "Downloads keep their type: when Daymap lists a file without an extension, the app adds the one Daymap reports before saving it. Badge colours stay on this computer.":
      "ダウンロードはファイルの種類を保ちます。Daymap が拡張子なしのファイルを一覧にした場合、保存前に Daymap が示した拡張子を追加します。バッジの色はこのコンピューターに保存されます。",
    "Due date": "期限",
    "Dyslexia-friendly": "ディスレクシア対応",
    "Dyslexia-friendly uses Atkinson Hyperlegible with looser letter and word spacing.":
      "ディスレクシア対応では Atkinson Hyperlegible を使い、文字と単語の間隔を広げます。",
    "Enter a code": "コードを入力",
    "Every 15 minutes": "15 分ごと",
    "Every 30 minutes": "30 分ごと",
    "Every 5 minutes": "5 分ごと",
    "Every minute": "1 分ごと",
    "Exit preview": "プレビューを終了",
    "Exit sample data": "サンプルデータを終了",
    "Exit sample data?": "サンプルデータを終了しますか？",
    "Export": "エクスポート",
    "Export to a file": "ファイルにエクスポート",
    "Extension to colour": "色を付ける拡張子",
    "Extra large": "特大",
    "File badge preview": "ファイルバッジのプレビュー",
    "File types": "ファイルの種類",
    "Files in Tasks, the timetable and a class page carry a small badge with their extension, and each kind of file has a colour of its own. Pick a colour and the preview below changes straight away.":
      "タスク、時間割、クラスページのファイルには拡張子を示す小さなバッジが付き、種類ごとに色があります。色を選ぶと下のプレビューがすぐに変わります。",
    "Fill the window": "ウィンドウに合わせる",
    "Fill the window, or show the whole picture with edges.":
      "ウィンドウを埋めるか、画像全体を余白付きで表示します。",
    "Finds a device showing Receive, then sends this device's setup.":
      "「受信」を表示しているデバイスを見つけ、このデバイスの設定を送ります。",
    "Fit": "合わせ方",
    "Font": "フォント",
    "Full-window background": "ウィンドウ全体に背景を表示",
    "GITHUB RELEASES": "GITHUB リリース",
    "Give Canvas its own theme and colours instead of sharing them with Daymap.":
      "Daymap と共有せず、Canvas 独自のテーマと色を使います。",
    "Gradient blur": "グラデーションのぼかし",
    "Gradient colour {number}": "グラデーションの色 {number}",
    "Gradient rotation": "グラデーションの回転",
    "Gradient {number}": "グラデーション {number}",
    "Gradients stay on this computer. Text and panel contrast switch automatically between light and dark depending on the colours you pick.":
      "グラデーションはこのコンピューターに保存されます。文字とパネルのコントラストは選んだ色に応じて明るい表示と暗い表示を自動で切り替えます。",
    "Group tasks by date or by class.": "タスクを日付またはクラスでグループ化します。",
    "Guest": "ゲスト",
    "GUEST": "ゲスト",
    "Guest session · nothing is saved": "ゲストセッション · 何も保存されません",
    "Hide {name}": "{name} を隠す",
    "How much of each message appears in the list.": "一覧で各メッセージをどれだけ表示するか。",
    "How much the theme's surface colour veils the picture.":
      "テーマの表面色が画像をどれだけ覆うか。",
    "Icon for {name}": "{name} のアイコン",
    "Import from a file": "ファイルからインポート",
    "Interface": "インターフェース",
    "Interface density": "インターフェースの密度",
    "It carries no names, colours or overdue rules.": "名前、色、期限切れのルールは含まれていません。",
    "It carries {parts}.": "内容：{parts}。",
    "just now": "たった今",
    "Keychain and offline cache": "キーチェーンとオフラインキャッシュ",
    "Large": "大",
    "Last synced {time}.": "最終同期：{time}。",
    "Listening for a device sending its configuration…": "設定を送信しているデバイスを待っています…",
    "Listens on your Wi-Fi and asks before replacing anything here.":
      "Wi-Fi で待ち受け、ここを置き換える前に確認します。",
    "Load my Daymap profile picture": "Daymap のプロフィール画像を読み込む",
    "Load picture": "画像を読み込む",
    "Loading your picture from Daymap…": "Daymap から画像を読み込んでいます…",
    "Loading…": "読み込み中…",
    "Local display name": "ローカルの表示名",
    "Local profile": "ローカルプロフィール",
    "Looking for another device on your Wi-Fi…": "Wi-Fi 上の別のデバイスを探しています…",
    "Looking…": "検索中…",
    "Mac password": "Mac のパスワード",
    "Makes the frosted theme panels opaque for easier reading.":
      "すりガラスのテーマパネルを不透明にして読みやすくします。",
    "Manually": "手動",
    "Marked not overdue": "期限切れでないとマーク済み",
    "Medium": "中",
    "Message names and colours": "メッセージの名前と色",
    "Message previews": "メッセージのプレビュー",
    "Message senders": "メッセージの送信者",
    "Monospace": "等幅",
    "Move {name} down": "{name} を下へ移動",
    "Move {name} up": "{name} を上へ移動",
    "Mute class": "クラスをミュート",
    "Muted classes": "ミュートしたクラス",
    "Name": "名前",
    "Names and colours stay on this computer and are not sent to {portal}.":
      "名前と色はこのコンピューターに保存され、{portal} には送信されません。",
    "No classes muted yet.": "ミュートしたクラスはまだありません。",
    "No conversation senders yet. Names and colours appear here after a refresh.":
      "会話の送信者はまだいません。更新後に名前と色がここに表示されます。",
    "No matching contacts.": "一致する連絡先はありません。",
    "No other senders yet. Names and colours appear here after a refresh.":
      "ほかの送信者はまだいません。更新後に名前と色がここに表示されます。",
    "No paired device answered yet. Keep both apps open; accounts follow when it answers.":
      "ペアリングしたデバイスからまだ応答がありません。両方のアプリを開いたままにしてください。応答するとアカウントが届きます。",
    "No saved {portal} accounts.": "保存された {portal} アカウントはありません。",
    "None": "なし",
    "NOT AVAILABLE WITH A BACKGROUND": "背景では使えません",
    "NOT SHARED": "共有なし",
    "Off, so the initials are used and Daymap is never asked for a picture.":
      "オフのため、イニシャルを使い、Daymap に画像を要求しません。",
    "Off, so the timetable always opens in Day view.": "オフのため、時間割は常に日表示で開きます。",
    "Offline data": "オフラインデータ",
    "Offline data cleared.": "オフラインデータを消去しました。",
    "On the other device: Settings → Paired devices → Enter a code, then type":
      "もう一方のデバイスで：設定 → ペアリングしたデバイス → コードを入力、その後で次を入力",
    "on this device": "このデバイスに",
    "On, the background continues behind the sidebar and top bar. Off, it stays in the main area. This is off by default.":
      "オンにすると、背景がサイドバーと上部バーの後ろまで続きます。オフではメイン領域だけに表示されます。既定ではオフです。",
    "One device shows six digits, the other one types them in.":
      "一方のデバイスが 6 桁の数字を表示し、もう一方でそれを入力します。",
    "OPEN": "使用中",
    "Open Daymap in browser": "ブラウザーで Daymap を開く",
    "Open on": "開くページ",
    "Open the release page in your browser to get it.":
      "ブラウザーでリリースページを開いて入手します。",
    "Opening installer…": "インストーラーを開いています…",
    "Opening the installer. Daymap will quit.": "インストーラーを開いています。Daymap は終了します。",
    "Opens in {view} view, the last one you used.": "{view}表示で開きます（最後に使った表示）。",
    "Optional icon": "アイコン（任意）",
    "Overdue": "期限切れ",
    "Overdue work": "期限切れの課題",
    "Overview cards": "概要カード",
    "Page to open on": "開くページ",
    "Pages": "ページ",
    "Pair": "ペアリング",
    "Pair another device": "ほかのデバイスをペアリング",
    "Pair this device ({device}) with another device running Daymap on the same Wi-Fi. Once two devices are paired, a teacher or class you rename, a colour, theme or overdue rule you change on one of them appears on the other whenever both apps are open. Paired devices also share their account list: an account signed in on the newest device appears on the other device as Sign in needed until you sign in there. Sign-in tokens, passwords and anything from Daymap itself are never sent.":
      "このデバイス（{device}）を、同じ Wi-Fi 上の Daymap を使う別のデバイスとペアリングします。ペアリングすると、一方で変更した教師やクラスの名前、色、テーマ、期限切れのルールが、両方のアプリを開いているときに他方へ反映されます。ペアリングしたデバイスはアカウント一覧も共有します。最新のデバイスでサインインしたアカウントは、もう一方でサインインするまで「サインインが必要」と表示されます。サインイン用トークン、パスワード、Daymap 自体のデータは送信されません。",
    "Pair with a code": "コードでペアリング",
    "Paired devices": "ペアリングしたデバイス",
    "Paired. Changes follow once both apps are open.":
      "ペアリング済み。両方のアプリを開くと変更が反映されます。",
    "Pairing code": "ペアリングコード",
    "passcode": "パスコード",
    "Portal": "ポータル",
    "Preparing…": "準備中…",
    "PREVIEW": "プレビュー",
    "Preview text": "プレビューの文字",
    "Preview uses sample data and its own appearance. Leave preview to share appearance with Daymap.":
      "プレビューはサンプルデータと独自の外観を使います。プレビューを終了すると Daymap と外観を共有できます。",
    "Profile picture": "プロフィール画像",
    "Receive configuration": "設定を受信",
    "Receive from another device": "ほかのデバイスから受信",
    "Received a configuration from {from}.": "{from} から設定を受信しました。",
    "Reduce motion": "動きを減らす",
    "Reduce transparency": "透明度を減らす",
    "Refresh": "更新",
    "Refresh interval": "更新間隔",
    "Refresh only runs while Daymap is open. You can also refresh from the top bar.":
      "更新は Daymap を開いている間だけ実行されます。上部のバーからも更新できます。",
    "Refreshing…": "更新中…",
    "Remember task view": "タスクの表示を記憶",
    "Remember timetable view": "時間割の表示を記憶",
    "Remove": "削除",
    "Remove colour {number}": "色 {number} を削除",
    "Remove the saved session from the operating system keychain and delete all offline dashboard, message, timetable and assignment data from this computer.":
      "OS のキーチェーンから保存されたセッションを削除し、このコンピューターのオフラインのダッシュボード、メッセージ、時間割、課題データをすべて削除します。",
    "Remove {extension}": "{extension} を削除",
    "Removes transitions and animated spinners where possible.":
      "可能な場合はトランジションと回転する読み込み表示を無効にします。",
    "Rename a class on this computer, give it an optional emoji or letter, and choose the colour it uses in the timetable, task lists and overview. Daymap still sees the original name.":
      "このコンピューターでクラスの名前を変更し、任意の絵文字や文字を付け、時間割、タスク一覧、概要で使う色を選びます。Daymap には元の名前が表示されます。",
    "Rename a course on this computer, give it an optional emoji or letter, and choose the colour it uses in Canvas tasks, courses and overview. Canvas still sees the original name.":
      "このコンピューターでコースの名前を変更し、任意の絵文字や文字を付け、Canvas のタスク、コース、概要で使う色を選びます。Canvas には元の名前が表示されます。",
    "Rename the people who appear in your Canvas conversations and give each one a colour.":
      "Canvas の会話に表示される人の名前を変更し、それぞれに色を付けます。",
    "Rename the teachers and senders who appear in your messages, and give each one a colour. Search for anyone else Daymap knows.":
      "メッセージに表示される教師と送信者の名前を変更し、それぞれに色を付けます。Daymap が知っているほかの人も検索できます。",
    "Reopen Tasks with the filter, sort and grouping you last used.":
      "タスクを開き直したときに、最後に使ったフィルター、並び順、グループを使います。",
    "REORDER OR HIDE": "並べ替えや非表示",
    "Require {biometric}": "{biometric} を必須にする",
    "Require {biometric} for {name}": "{name} に {biometric} を必須にする",
    "Reset": "リセット",
    "Reset colours": "色をリセット",
    "Reset gradient": "グラデーションをリセット",
    "Reset local profile": "ローカルプロフィールをリセット",
    "Reset saved data": "保存データをリセット",
    "Restore all": "すべて元に戻す",
    "Restores the Daymap name and default avatar, and clears colours, class and teacher names.":
      "Daymap の名前と既定のアバターに戻し、色、クラス名、教師名を消去します。",
    "Restores the default name and avatar, and clears colours, course and sender names.":
      "既定の名前とアバターに戻し、色、コース名、送信者名を消去します。",
    "Role": "役割",
    "Rotation": "回転",
    "Rounded": "丸みのある書体",
    "Sample": "サンプル",
    "SAMPLE DATA": "サンプルデータ",
    "Sample data": "サンプルデータ",
    "Sample School": "サンプル校",
    "Save": "保存",
    "Save as tile": "タイルとして保存",
    "Saved": "保存済み",
    "Saved colours": "保存した色",
    "Saved dashboard, messages, assignment details and timetable weeks will be removed from this computer. Your Daymap account and sign-in are not affected.":
      "保存されたダッシュボード、メッセージ、課題の詳細、時間割の週がこのコンピューターから削除されます。Daymap のアカウントとサインインには影響しません。",
    "Saved gradient name": "保存したグラデーションの名前",
    "Saved offline data": "保存したオフラインデータ",
    "Saved on this computer for this Daymap account. Nothing here is sent to Daymap.":
      "このコンピューターに、この Daymap アカウント用として保存されます。ここでの内容は Daymap に送信されません。",
    "Saved on this computer. Nothing here is sent to Canvas or Daymap.":
      "このコンピューターに保存されます。ここでの内容は Canvas や Daymap に送信されません。",
    "Saved to {path}": "{path} に保存しました",
    "Saves a JSON file you can move to another device.":
      "ほかのデバイスに移せる JSON ファイルを保存します。",
    "Scales the interface without moving anything out of place.":
      "表示を崩さずにインターフェースの大きさを変えます。",
    "School": "学校",
    "School code": "学校コード",
    "Search contacts by name (minimum 3 characters)":
      "名前で連絡先を検索（3 文字以上）",
    "Search contacts for a colour": "色を付ける連絡先を検索",
    "Send configuration": "設定を送信",
    "Send once or use a file": "一度だけ送信、またはファイルを使う",
    "Send the theme, colours, class and teacher names, display name and picture from this device to another one running Daymap on the same Wi-Fi. A file does the same job when the devices aren't on the same network. Nothing from Daymap itself travels either way.":
      "テーマ、色、クラス名と教師名、表示名、画像を、同じ Wi-Fi 上の別の Daymap デバイスに送ります。同じネットワークにない場合はファイルでも同じことができます。Daymap 自体のデータは送信されません。",
    "Send to another device": "ほかのデバイスに送信",
    "SEPARATE": "個別",
    "Separate Canvas appearance": "Canvas の外観を個別にする",
    "Serif": "セリフ体",
    "Session": "セッション",
    "Settings": "設定",
    "Settings sections": "設定のセクション",
    "SHARED": "共有",
    "Show a code": "コードを表示",
    "Show icons only until you expand it again.": "再び展開するまでアイコンだけを表示します。",
    "Show overdue and unread counts beside the pages.":
      "ページの横に期限切れと未読の件数を表示します。",
    "Show the whole picture": "画像全体を表示",
    "Show {name}": "{name} を表示",
    "Show {name} card": "「{name}」カードを表示",
    "Showing “{name}” instead of “{original}”.":
      "「{original}」ではなく「{name}」を表示しています。",
    "Shows the update banner once for each new version, then stays quiet until a newer one is published. Off by default; a check here always answers.":
      "新しいバージョンごとにアップデートのバナーを一度表示し、さらに新しいバージョンが出るまで表示しません。既定ではオフですが、ここで確認すると必ず結果を表示します。",
    "Sidebar": "サイドバー",
    "Sidebar badges": "サイドバーのバッジ",
    "Sign in": "サインイン",
    "Sign in needed": "サインインが必要",
    "SIGN IN NEEDED": "サインインが必要",
    "Sign out": "サインアウト",
    "Sign Out": "サインアウト",
    "Sign out of Canvas": "Canvas からサインアウト",
    "Sign out of Canvas?": "Canvas からサインアウトしますか？",
    "Sign out of Daymap?": "Daymap からサインアウトしますか？",
    "Sign out of guest": "ゲストからサインアウト",
    "Sign out of guest?": "ゲストからサインアウトしますか？",
    "Sign-in tokens are kept in the operating system keychain. Your password is never stored by this app.":
      "サインイン用トークンは OS のキーチェーンに保存されます。パスワードがこのアプリに保存されることはありません。",
    "SIGNED IN": "サインイン済み",
    "Signed in with Daymap": "Daymap でサインイン済み",
    "Signing out removes only that account. Other saved accounts stay signed in.":
      "サインアウトするとそのアカウントだけが削除されます。ほかの保存済みアカウントはサインインしたままです。",
    "Signs you out and clears saved tokens plus cached Daymap data.":
      "サインアウトし、保存されたトークンとキャッシュした Daymap データを消去します。",
    "Small": "小",
    "Softens the colours so they blend into each other.": "色をなじませて互いに溶け込むようにします。",
    "Softens the picture so panels and text stay readable.":
      "画像をやわらげ、パネルと文字を読みやすくします。",
    "Spacing and text size apply across the whole app. Reduced motion removes transitions, and reduced transparency makes panels solid instead of frosted.":
      "間隔と文字サイズはアプリ全体に適用されます。動きを減らすとトランジションがなくなり、透明度を減らすとパネルがすりガラスではなく不透明になります。",
    "Staff and student names used for recipient search.":
      "宛先検索に使う教職員と生徒の名前。",
    "Stop": "停止",
    "Storage used": "使用容量",
    "Student": "生徒",
    "Student ID": "生徒 ID",
    "Subject only": "件名のみ",
    "Switch": "切り替え",
    "Switch to Canvas": "Canvas に切り替え",
    "Switch to Daymap": "Daymap に切り替え",
    "SWITCH WITHOUT SIGNING OUT": "サインアウトせずに切り替え",
    "Sync accounts": "アカウントを同期",
    "Sync now": "今すぐ同期",
    "Syncing accounts…": "アカウントを同期中…",
    "System": "システム",
    "Task filter": "タスクのフィルター",
    "Task grouping": "タスクのグループ",
    "Task sorting": "タスクの並び順",
    "Teacher": "教師",
    "Teachers in your subjects": "担当科目の教師",
    "Text size": "文字サイズ",
    "That picture couldn't be read.": "この画像を読み込めませんでした。",
    "The code stops working after two minutes, and both devices must be on this Wi-Fi.":
      "コードは 2 分後に使えなくなり、両方のデバイスがこの Wi-Fi に接続している必要があります。",
    "The direction the colours are laid out along.": "色を並べる方向です。",
    "The icon is optional, assignment colours are set on each task, and everything here stays on this computer.":
      "アイコンは任意です。課題の色は各タスクで設定し、ここでの内容はすべてこのコンピューターに保存されます。",
    "The order inside each group.": "各グループ内の順番。",
    "The page Daymap shows when it starts.": "Daymap を開いたときに表示するページ。",
    "The timetable opens in Day view unless you ask it to remember the last view. Task filters, sorting and grouping, and message previews live here too.":
      "時間割は、最後の表示を記憶する設定にしない限り日表示で開きます。タスクのフィルター、並び順、グループ、メッセージのプレビューもここで設定します。",
    "Theme": "テーマ",
    "These overrides stay on this computer and are not sent to Daymap. Your school and Daymap still see the original status.":
      "これらの上書きはこのコンピューターに保存され、Daymap には送信されません。学校と Daymap には元の状態が表示されます。",
    "This account opens without the {biometric} prompt.":
      "このアカウントは {biometric} の確認なしで開きます。",
    "This account's saved sign-in will be removed. Other saved accounts stay signed in.":
      "このアカウントの保存されたサインインが削除されます。ほかの保存済みアカウントはサインインしたままです。",
    "This is an app unlock, not extra keychain encryption. Your saved Daymap tokens stay in the {keychain} keychain.":
      "これはアプリのロック解除で、キーチェーンの暗号化を追加するものではありません。保存された Daymap のトークンは {keychain} のキーチェーンに残ります。",
    "This signs you out and removes your saved session from the operating system keychain. Offline dashboard, messages, timetable and assignment data will also be deleted. Your Daymap account is not affected.":
      "サインアウトし、OS のキーチェーンから保存されたセッションを削除します。オフラインのダッシュボード、メッセージ、時間割、課題データも削除されます。Daymap のアカウントには影響しません。",
    "This will close the sample dashboard.": "サンプルのダッシュボードを閉じます。",
    "Turn the switch off to share one appearance across both portals again. Your appearance stays on this computer.":
      "スイッチをオフにすると、2 つのポータルで再び 1 つの外観を共有します。外観はこのコンピューターに保存されます。",
    "Unlink": "リンク解除",
    "Unlock": "ロック解除",
    "Unmute {name}": "{name} のミュートを解除",
    "Upcoming": "これから",
    "Update alerts": "アップデート通知",
    "Update download progress": "アップデートのダウンロード進捗",
    "Updates": "アップデート",
    "Use a picture from this device. It is cropped to a circle and stays on this computer.":
      "このデバイスの画像を使います。円形に切り抜かれ、このコンピューターに保存されます。",
    "Used behind your initials instead of the default gradient.":
      "既定のグラデーションの代わりにイニシャルの背景に使います。",
    "User ID": "ユーザー ID",
    "Version {version} is available": "バージョン {version} が利用できます",
    "View defaults": "表示の既定値",
    "Week": "週",
    "Which tasks Tasks opens on.": "タスクを開いたときに表示するタスク。",
    "With contact caching off, names are requested from Daymap on each search, the same way the Daymap website does it.":
      "連絡先のキャッシュがオフのときは、Daymap のウェブサイトと同じように検索のたびに Daymap に名前を問い合わせます。",
    "You're on the latest version.": "最新バージョンです。",
    "Your data stays in place.": "データはそのまま残ります。",
    "Your guest session will end and nothing is kept.":
      "ゲストセッションが終了し、何も保持されません。",
    "Your own extensions": "独自の拡張子",
    "Your own picture": "独自の画像",
    "Your school picture, loaded once and kept on this computer. A picture you choose below takes its place.":
      "学校の画像です。一度読み込んでこのコンピューターに保存します。下で選んだ画像があればそちらが使われます。",
    "{classes} and {assignments} set.": "{classes}と{assignments}を設定済み。",
    "{count} assignment": "{count} 件の課題",
    "{count} cached file": "{count} 個のキャッシュファイル",
    "{count} class": "{count} 個のクラス",
    "{count} class name": "{count} 個のクラス名",
    "{count} colour": "{count} 色",
    "{count} COLOURS": "{count} 色",
    "{count} CUSTOM": "カスタム {count} 件",
    "{count} HIDDEN": "{count} 件を非表示",
    "{count} icon": "{count} 個のアイコン",
    "{count} muted class": "{count} 個のミュートしたクラス",
    "{count} new": "新規 {count} 件",
    "{count} sender tagged on this computer": "このコンピューターでタグ付けした送信者 {count} 人",
    "{count} SET": "{count} 件を設定",
    "{count} TAGGED": "{count} 件にタグ付け",
    "{count} task hidden locally": "ローカルで非表示にしたタスク {count} 件",
    "{count} task marked not overdue": "期限切れでないとマークしたタスク {count} 件",
    "{count} teacher name": "{count} 個の教師名",
    "{count} updated": "{count} 件を更新",
    "{extension} colour": "{extension} の色",
    "{group} colour": "{group} の色",
    "{hours} h ago": "{hours} 時間前",
    "{minutes} min ago": "{minutes} 分前",
    "{name} paired. Changes and account lists now follow between the two devices.":
      "{name} とペアリングしました。2 台のデバイス間で変更とアカウント一覧が同期されます。",
    "{shown} of {total}": "{total} 件中 {shown} 件",
    "{subjects} teacher": "{subjects} の教師",
  },
  hi: {
    "Overview": "अवलोकन",
    "Tasks": "कार्य",
    "Messages": "संदेश",
    "Notices": "सूचनाएँ",
    "Timetable": "समय-सारिणी",
    "Due soon": "जल्द देय",
    "Unread": "अपठित",
    "Tasks due in the next seven days.": "अगले सात दिनों में देय कार्य।",
    "Tasks Daymap lists as overdue.": "Daymap द्वारा अतिदेय बताए गए कार्य।",
    "Messages you have not opened yet.": "वे संदेश जिन्हें आपने अभी तक नहीं खोला।",
    "School bulletins and announcements.": "स्कूल की सूचनाएँ और घोषणाएँ।",
    "6-digit code": "6 अंकों का कोड",
    "A background is a gradient or picture behind the app; it does not change the theme's panel or text colours. It continues behind every view — Overview, Tasks, Messages, Notices, Timetable and Appearance — and by default it shows in the main area only.":
      "पृष्ठभूमि ऐप के पीछे एक ग्रेडिएंट या चित्र है; यह थीम के पैनल या टेक्स्ट के रंग नहीं बदलती। यह हर दृश्य — अवलोकन, कार्य, संदेश, सूचनाएँ, समय-सारिणी और दिखावट — के पीछे चलती रहती है और डिफ़ॉल्ट रूप से केवल मुख्य क्षेत्र में दिखती है।",
    "A background needs plain panels underneath, so only System, Light and Dark are available while one is on. Remove the background to use a colour theme.":
      "पृष्ठभूमि के नीचे सादे पैनल चाहिए, इसलिए इसे चालू रखने पर केवल सिस्टम, हल्का और गहरा उपलब्ध हैं। रंगीन थीम उपयोग करने के लिए पृष्ठभूमि हटाएँ।",
    "A configuration is only ever sent to the device you choose, and only replaces the local setup — your Daymap account is untouched.":
      "कॉन्फ़िगरेशन हमेशा केवल उस डिवाइस पर भेजा जाता है जिसे आप चुनते हैं, और केवल इस डिवाइस की सेटिंग बदलता है — आपका Daymap खाता अछूता रहता है।",
    "A guest session ends when you sign out or close the app. Nothing is saved.":
      "साइन आउट करने या ऐप बंद करने पर अतिथि सत्र समाप्त हो जाता है। कुछ भी सहेजा नहीं जाता।",
    "A theme sets the app's colours: panels, text, borders and buttons. System follows your Mac; Light and Dark override it. Colour themes paint a soft gradient across the window with frosted panels on top.":
      "थीम ऐप के रंग तय करती है: पैनल, टेक्स्ट, किनारे और बटन। सिस्टम आपके Mac का अनुसरण करता है; हल्का और गहरा उसे बदल देते हैं। रंगीन थीम विंडो पर हल्का ग्रेडिएंट बनाती हैं और ऊपर धुंधले पैनल रखती हैं।",
    "A wallpaper from this device. It is resized, kept on this computer and never uploaded.":
      "इस डिवाइस से वॉलपेपर। इसे आकार देकर इस कंप्यूटर पर रखा जाता है और कभी अपलोड नहीं किया जाता।",
    "About": "ऐप के बारे में",
    "Accent colour": "एक्सेंट रंग",
    "Account list is up to date. The other device gets any missing accounts in a moment.":
      "खाता सूची अद्यतित है। दूसरे डिवाइस को कमी वाले खाते कुछ ही देर में मिल जाएँगे।",
    "Accounts": "खाते",
    "Accounts saved on this device. Each keeps its own sign-in and offline data, so switching never mixes them. Use the {biometric} switch to choose which accounts ask for it when opened. Accounts shared from a paired device show Sign in needed until you sign in on this device.":
      "इस डिवाइस पर सहेजे गए खाते। हर खाते का अपना साइन-इन और ऑफ़लाइन डेटा होता है, इसलिए बदलने पर कुछ नहीं मिलता। {biometric} स्विच से चुनें कि खोलने पर कौन-से खाते इसकी माँग करें। पेयर किए गए डिवाइस से साझा खाते तब तक “साइन इन चाहिए” दिखाते हैं जब तक आप इस डिवाइस पर साइन इन नहीं करते।",
    "Accounts synced: {parts}.": "खाते सिंक हुए: {parts}।",
    "Add colour": "रंग जोड़ें",
    "Add extension": "एक्सटेंशन जोड़ें",
    "Add {portal} account": "{portal} खाता जोड़ें",
    "Address": "पता",
    "Advanced": "उन्नत",
    "Advanced gradient": "उन्नत ग्रेडिएंट",
    "All": "सभी",
    "An unofficial native client that talks to your school's own Daymap service. It is not affiliated with Daymap or your school. Everything you see comes from the account you sign in with.":
      "यह एक अनौपचारिक नेटिव क्लाइंट है जो आपके स्कूल की अपनी Daymap सेवा से जुड़ता है। इसका Daymap या आपके स्कूल से कोई संबंध नहीं है। आपको दिखने वाली हर चीज़ उसी खाते से आती है जिससे आप साइन इन करते हैं।",
    "Announcing this device's newest configuration…":
      "इस डिवाइस का नवीनतम कॉन्फ़िगरेशन घोषित किया जा रहा है…",
    "Appearance": "दिखावट",
    "Appearance stays on this computer and is never sent to Canvas or Daymap.":
      "दिखावट इस कंप्यूटर पर ही रहती है और कभी Canvas या Daymap को नहीं भेजी जाती।",
    "Applied the configuration from {from}{summary}.":
      "{from} का कॉन्फ़िगरेशन लागू किया गया{summary}।",
    "Applies a configuration exported on another device.":
      "दूसरे डिवाइस पर निर्यात किया गया कॉन्फ़िगरेशन लागू करता है।",
    "Apply": "लागू करें",
    "Applying it replaces the colours, names and picture set on this device.":
      "इसे लागू करने से इस डिवाइस पर सेट रंग, नाम और चित्र बदल जाते हैं।",
    "Avatar colour": "अवतार का रंग",
    "Background": "पृष्ठभूमि",
    "Background blur": "पृष्ठभूमि धुंधलापन",
    "Background dim": "पृष्ठभूमि की गहराई",
    "Background fit": "पृष्ठभूमि का फ़िट",
    "biometrics": "बायोमेट्रिक्स",
    "Blur": "धुंधलापन",
    "Build a gradient from up to five colours. Each colour has a place on screen, the rotation lays them out in a new direction, and blur softens the joins so they blend.":
      "अधिकतम पाँच रंगों से ग्रेडिएंट बनाएँ। हर रंग की स्क्रीन पर जगह होती है, घुमाव उन्हें नई दिशा में बिछाता है और धुंधलापन जोड़ों को कोमल बनाकर मिलाता है।",
    "Buttons, links and highlights. Leave it unset to use the theme's own accent.":
      "बटन, लिंक और हाइलाइट। खाली छोड़ने पर थीम का अपना एक्सेंट रंग उपयोग होता है।",
    "Cache contacts": "संपर्क कैश करें",
    "Cache content": "सामग्री कैश करें",
    "Cache files under 2 MB": "2 MB से छोटी फ़ाइलें कैश करें",
    "Caching": "कैशिंग",
    "Cancel": "रद्द करें",
    "Canvas appearance": "Canvas की दिखावट",
    "Canvas assignment, course and personal files up to 2 MB, downloaded in the background and kept for offline download.":
      "2 MB तक की Canvas असाइनमेंट, कोर्स और व्यक्तिगत फ़ाइलें बैकग्राउंड में डाउनलोड होती हैं और ऑफ़लाइन डाउनलोड के लिए रखी जाती हैं।",
    "Canvas has its own theme, colours, background and interface settings. Changes here stay in Canvas and do not change Daymap.":
      "Canvas की अपनी थीम, रंग, पृष्ठभूमि और इंटरफ़ेस सेटिंग्स हैं। यहाँ के बदलाव Canvas में ही रहते हैं और Daymap नहीं बदलते।",
    "Canvas keeps its own appearance until a Daymap account is connected. Sign in to Daymap to share the theme and colours between the two portals.":
      "Daymap खाता जुड़ने तक Canvas अपनी दिखावट रखता है। थीम और रंग दोनों पोर्टलों में साझा करने के लिए Daymap में साइन इन करें।",
    "Canvas uses Daymap's theme, colours, background and interface settings. Changes here also apply to Daymap.":
      "Canvas, Daymap की थीम, रंग, पृष्ठभूमि और इंटरफ़ेस सेटिंग्स उपयोग करता है। यहाँ के बदलाव Daymap पर भी लागू होते हैं।",
    "Canvas · {instance}": "Canvas · {instance}",
    "Change picture": "चित्र बदलें",
    "Change the name and avatar Canvas shows on this computer. Canvas still sees your real details.":
      "इस कंप्यूटर पर Canvas जो नाम और अवतार दिखाता है उसे बदलें। Canvas को आपकी असली जानकारी अभी भी दिखती है।",
    "Change the name and avatar Daymap shows on this computer. Your school and Daymap still see your real details.":
      "इस कंप्यूटर पर Daymap जो नाम और अवतार दिखाता है उसे बदलें। आपके स्कूल और Daymap को आपकी असली जानकारी अभी भी दिखती है।",
    "Check for updates": "अपडेट जाँचें",
    "Checking how much space the cache uses…":
      "कैश कितनी जगह लेता है, जाँचा जा रहा है…",
    "Checking paired devices for accounts…":
      "पेयर किए गए डिवाइस पर खाते जाँचे जा रहे हैं…",
    "Checking…": "जाँचा जा रहा है…",
    "Checks the latest GitHub release when Daymap starts. The update banner only appears when Update alerts is on.":
      "Daymap शुरू होने पर नवीनतम GitHub रिलीज़ जाँचता है। अपडेट बैनर केवल तब दिखता है जब अपडेट अलर्ट चालू हो।",
    "Choose a configuration file": "कॉन्फ़िगरेशन फ़ाइल चुनें",
    "Choose background picture": "पृष्ठभूमि चित्र चुनें",
    "Choose file": "फ़ाइल चुनें",
    "Choose how often the dashboard refreshes.": "चुनें कि डैशबोर्ड कितनी बार रीफ़्रेश हो।",
    "Choose picture": "चित्र चुनें",
    "Choose profile picture": "प्रोफ़ाइल चित्र चुनें",
    "Choose whether reopening this account asks for {biometric} before restoring the saved session. Each saved account has its own choice; the switch here controls the one open now.":
      "चुनें कि इस खाते को फिर खोलने पर सहेजा गया सत्र बहाल करने से पहले {biometric} माँगा जाए या नहीं। हर सहेजे खाते का अपना चुनाव होता है; यहाँ का स्विच अभी खुले खाते को नियंत्रित करता है।",
    "Choose which summary cards sit at the top of Overview. All four are on by default, and the cards keep this order whichever are shown.":
      "चुनें कि अवलोकन के ऊपर कौन-से सारांश कार्ड हों। डिफ़ॉल्ट रूप से चारों चालू हैं और दिखने वाले कार्ड यही क्रम रखते हैं।",
    "Class": "कक्षा",
    "Class name or code": "कक्षा का नाम या कोड",
    "Class names and colours": "कक्षा के नाम और रंग",
    "Class to mute": "म्यूट करने वाली कक्षा",
    "Classes appear here after a refresh.": "रीफ़्रेश के बाद कक्षाएँ यहाँ दिखेंगी।",
    "Clear all": "सभी हटाएँ",
    "Clear all data": "सारा डेटा हटाएँ",
    "Clear cache": "कैश हटाएँ",
    "Clear contact search": "संपर्क खोज हटाएँ",
    "Clear keychain and cache": "कीचेन और कैश हटाएँ",
    "Clear keychain and cache?": "कीचेन और कैश हटाएँ?",
    "Clear offline data": "ऑफ़लाइन डेटा हटाएँ",
    "Clear offline data?": "ऑफ़लाइन डेटा हटाएँ?",
    "Clear the saved copy of Daymap and Canvas data if it looks out of date.":
      "यदि Daymap और Canvas डेटा की सहेजी प्रति पुरानी लगे तो उसे हटाएँ।",
    "Clearing…": "हटाया जा रहा है…",
    "Collapse the sidebar to its icons and choose whether counts show beside pages. Appearance and Settings stay pinned at the bottom.":
      "साइडबार को केवल आइकन तक समेटें और चुनें कि पेजों के पास गिनती दिखे या नहीं। दिखावट और सेटिंग्स नीचे स्थिर रहती हैं।",
    "Collapse the sidebar to its icons, hide pages you don't use, and choose the page Daymap opens on. Appearance and Settings stay pinned at the bottom.":
      "साइडबार को केवल आइकन तक समेटें, अनुपयोगी पेज छिपाएँ और चुनें कि Daymap किस पेज पर खुले। दिखावट और सेटिंग्स नीचे स्थिर रहती हैं।",
    "Collapsed sidebar": "सिकुड़ा साइडबार",
    "Colour for {name}": "{name} का रंग",
    "Colour themes": "रंगीन थीमें",
    "Colour {number} position": "रंग {number} की स्थिति",
    "Coloured on its own": "अकेले रंगा",
    "Comfortable": "आरामदायक",
    "Compact": "कॉम्पैक्ट",
    "Compact fits more rows on screen.": "कॉम्पैक्ट में स्क्रीन पर अधिक पंक्तियाँ आती हैं।",
    "Compact rows": "कॉम्पैक्ट पंक्तियाँ",
    "Completed": "पूर्ण",
    "Configuration from {from}": "{from} का कॉन्फ़िगरेशन",
    "Configuration imported from the file{summary}.":
      "फ़ाइल से कॉन्फ़िगरेशन आयात किया गया{summary}।",
    "Configuration sent to {address}.": "कॉन्फ़िगरेशन {address} पर भेजा गया।",
    "Contact search is available in the desktop app.": "संपर्क खोज केवल डेस्कटॉप ऐप में उपलब्ध है।",
    "Course names and colours": "कोर्स के नाम और रंग",
    "Courses appear here after a refresh.": "रीफ़्रेश के बाद कोर्स यहाँ दिखेंगे।",
    "Current background picture": "मौजूदा पृष्ठभूमि चित्र",
    "Currently showing the name {portal} returns: “{name}”.":
      "{portal} द्वारा लौटाया नाम दिख रहा है: “{name}”।",
    "CUSTOM": "कस्टम",
    "Dashboard refresh": "डैशबोर्ड रीफ़्रेश",
    "Dashboard, timetable weeks, class overviews with attendance, lesson files, tasks, messages and class notes.":
      "डैशबोर्ड, समय-सारिणी के सप्ताह, उपस्थिति सहित कक्षा अवलोकन, पाठ फ़ाइलें, कार्य, संदेश और कक्षा नोट्स।",
    "Date": "तारीख़",
    "Day": "दिन",
    "Daymap and Canvas keep content on this device so they open without a connection. Daymap saves every timetable week, class overview, lesson file list and assignment it receives, and while nothing else is happening it also fills in the weeks around today. Canvas saves its dashboard, messages and file lists, and small files can be kept for offline download. Turning a switch off deletes what is already saved for it and stops it being saved again. Your accounts are not affected.":
      "Daymap और Canvas सामग्री को इस डिवाइस पर रखते हैं ताकि बिना कनेक्शन के भी खुलें। Daymap हर समय-सारिणी सप्ताह, कक्षा अवलोकन, पाठ फ़ाइल सूची और असाइनमेंट सहेजता है, और जब कुछ नहीं हो रहा होता तो आज के आसपास के सप्ताह भी भर देता है। Canvas अपना डैशबोर्ड, संदेश और फ़ाइल सूचियाँ सहेजता है, और छोटी फ़ाइलें ऑफ़लाइन डाउनलोड के लिए रखी जा सकती हैं। स्विच बंद करने पर उसकी पहले से सहेजी गई सामग्री हट जाती है और आगे सहेजना बंद हो जाता है। आपके खाते प्रभावित नहीं होते।",
    "Daymap and Canvas keep your last dashboard, messages, assignment details, timetable weeks, Canvas pages and cached files on this device so they open without a connection, and pages saved in the current run are shown without asking again. The reload button fetches everything fresh, starting with the page you are on. Sign-in tokens are stored separately in the operating system keychain and are not affected.":
      "Daymap और Canvas आपका आख़िरी डैशबोर्ड, संदेश, असाइनमेंट विवरण, समय-सारिणी के सप्ताह, Canvas पेज और कैश फ़ाइलें इस डिवाइस पर रखते हैं ताकि बिना कनेक्शन के खुलें, और इस बार सहेजे गए पेज दोबारा पूछे बिना दिखते हैं। रीलोड बटन सब कुछ नया लाता है, शुरुआत उसी पेज से करता है जिस पर आप हैं। साइन-इन टोकन अलग से ऑपरेटिंग सिस्टम की कीचेन में रहते हैं और प्रभावित नहीं होते।",
    "Daymap asks for {biometric}, or your {fallback} as a fallback, when reopening this account.":
      "इस खाते को फिर खोलने पर Daymap {biometric} माँगता है, या विकल्प के रूप में आपका {fallback}।",
    "Daymap can mark work as overdue after it was handed in, or for a class you no longer take. Mute that class here, or mark a single task as not overdue from its task page.":
      "Daymap जमा किए जा चुके काम को या ऐसी कक्षा के काम को जो अब आप नहीं पढ़ते, अतिदेय बता सकता है। उस कक्षा को यहाँ म्यूट करें, या कार्य पेज पर किसी एक कार्य को “अतिदेय नहीं” चिह्नित करें।",
    "Daymap checks for new tasks, messages and notices while the app is open.":
      "ऐप खुला रहने पर Daymap नए कार्य, संदेश और सूचनाएँ जाँचता है।",
    "Daymap didn't return a picture for this account, so the initials are used.":
      "Daymap ने इस खाते के लिए चित्र नहीं लौटाया, इसलिए नाम के पहले अक्षर उपयोग हुए हैं।",
    "Daymap for {platform} {version}": "{platform} के लिए Daymap {version}",
    "Daymap profile picture": "Daymap प्रोफ़ाइल चित्र",
    "Daymap {version}": "Daymap {version}",
    "Default task filter": "डिफ़ॉल्ट कार्य फ़िल्टर",
    "Default task grouping": "डिफ़ॉल्ट कार्य समूहन",
    "Default task sorting": "डिफ़ॉल्ट कार्य क्रम",
    "Delete tile": "टाइल हटाएँ",
    "Delete {name}": "{name} हटाएँ",
    "Density": "घनत्व",
    "Dim": "गहराई",
    "Discard": "छोड़ें",
    "Display name": "प्रदर्शित नाम",
    "Display name for {name}": "{name} का प्रदर्शित नाम",
    "Download": "डाउनलोड",
    "Download and open the installer from here.": "यहाँ से इंस्टॉलर डाउनलोड करके खोलें।",
    "Download update": "अपडेट डाउनलोड करें",
    "Downloading to your Downloads folder.": "आपके Downloads फ़ोल्डर में डाउनलोड हो रहा है।",
    "Downloading {percent}%": "डाउनलोड हो रहा है {percent}%",
    "Downloading…": "डाउनलोड हो रहा है…",
    "Downloads keep their type: when Daymap lists a file without an extension, the app adds the one Daymap reports before saving it. Badge colours stay on this computer.":
      "डाउनलोड अपना प्रकार बनाए रखते हैं: जब Daymap किसी फ़ाइल को बिना एक्सटेंशन के सूचीबद्ध करता है, तो ऐप सहेजने से पहले Daymap द्वारा बताया एक्सटेंशन जोड़ता है। बैज के रंग इस कंप्यूटर पर रहते हैं।",
    "Due date": "देय तारीख़",
    "Dyslexia-friendly": "डिस्लेक्सिया-अनुकूल",
    "Dyslexia-friendly uses Atkinson Hyperlegible with looser letter and word spacing.":
      "डिस्लेक्सिया-अनुकूल में Atkinson Hyperlegible और अक्षर व शब्दों में अधिक जगह उपयोग होती है।",
    "Enter a code": "कोड दर्ज करें",
    "Every 15 minutes": "हर 15 मिनट में",
    "Every 30 minutes": "हर 30 मिनट में",
    "Every 5 minutes": "हर 5 मिनट में",
    "Every minute": "हर मिनट",
    "Exit preview": "पूर्वावलोकन बंद करें",
    "Exit sample data": "नमूना डेटा से बाहर निकलें",
    "Exit sample data?": "नमूना डेटा से बाहर निकलें?",
    "Export": "निर्यात करें",
    "Export to a file": "फ़ाइल में निर्यात करें",
    "Extension to colour": "रंगने वाला एक्सटेंशन",
    "Extra large": "अतिरिक्त बड़ा",
    "File badge preview": "फ़ाइल बैज पूर्वावलोकन",
    "File types": "फ़ाइल के प्रकार",
    "Files in Tasks, the timetable and a class page carry a small badge with their extension, and each kind of file has a colour of its own. Pick a colour and the preview below changes straight away.":
      "कार्य, समय-सारिणी और कक्षा पेज की फ़ाइलों पर उनके एक्सटेंशन वाला छोटा बैज होता है और हर प्रकार की फ़ाइल का अपना रंग होता है। रंग चुनते ही नीचे का पूर्वावलोकन बदल जाता है।",
    "Fill the window": "विंडो भरें",
    "Fill the window, or show the whole picture with edges.":
      "विंडो भरें, या पूरा चित्र किनारों सहित दिखाएँ।",
    "Finds a device showing Receive, then sends this device's setup.":
      "“प्राप्त करें” दिखाने वाला डिवाइस ढूँढता है, फिर इस डिवाइस की सेटिंग भेजता है।",
    "Fit": "फ़िट",
    "Font": "फ़ॉन्ट",
    "Full-window background": "पूरी विंडो में पृष्ठभूमि",
    "GITHUB RELEASES": "GITHUB रिलीज़",
    "Give Canvas its own theme and colours instead of sharing them with Daymap.":
      "Canvas को Daymap के साथ साझा करने के बजाय अपनी थीम और रंग दें।",
    "Gradient blur": "ग्रेडिएंट धुंधलापन",
    "Gradient colour {number}": "ग्रेडिएंट रंग {number}",
    "Gradient rotation": "ग्रेडिएंट घुमाव",
    "Gradient {number}": "ग्रेडिएंट {number}",
    "Gradients stay on this computer. Text and panel contrast switch automatically between light and dark depending on the colours you pick.":
      "ग्रेडिएंट इस कंप्यूटर पर रहते हैं। आपके चुने रंगों के अनुसार टेक्स्ट और पैनल का कंट्रास्ट अपने आप हल्के और गहरे के बीच बदलता है।",
    "Group tasks by date or by class.": "कार्यों को तारीख़ या कक्षा के अनुसार समूहित करें।",
    "Guest": "अतिथि",
    "GUEST": "अतिथि",
    "Guest session · nothing is saved": "अतिथि सत्र · कुछ भी सहेजा नहीं जाता",
    "Hide {name}": "{name} छिपाएँ",
    "How much of each message appears in the list.": "सूची में हर संदेश कितना दिखे।",
    "How much the theme's surface colour veils the picture.":
      "थीम का सतही रंग चित्र को कितना ढकता है।",
    "Icon for {name}": "{name} का आइकन",
    "Import from a file": "फ़ाइल से आयात करें",
    "Interface": "इंटरफ़ेस",
    "Interface density": "इंटरफ़ेस घनत्व",
    "It carries no names, colours or overdue rules.":
      "इसमें कोई नाम, रंग या अतिदेय नियम नहीं हैं।",
    "It carries {parts}.": "इसमें {parts} हैं।",
    "just now": "अभी-अभी",
    "Keychain and offline cache": "कीचेन और ऑफ़लाइन कैश",
    "Large": "बड़ा",
    "Last synced {time}.": "आख़िरी बार सिंक हुआ: {time}।",
    "Listening for a device sending its configuration…":
      "कॉन्फ़िगरेशन भेजने वाले डिवाइस की प्रतीक्षा है…",
    "Listens on your Wi-Fi and asks before replacing anything here.":
      "आपके Wi-Fi पर सुनता है और यहाँ कुछ बदलने से पहले पूछता है।",
    "Load my Daymap profile picture": "मेरा Daymap प्रोफ़ाइल चित्र लोड करें",
    "Load picture": "चित्र लोड करें",
    "Loading your picture from Daymap…": "Daymap से आपका चित्र लोड हो रहा है…",
    "Loading…": "लोड हो रहा है…",
    "Local display name": "स्थानीय प्रदर्शित नाम",
    "Local profile": "स्थानीय प्रोफ़ाइल",
    "Looking for another device on your Wi-Fi…":
      "आपके Wi-Fi पर दूसरा डिवाइस खोजा जा रहा है…",
    "Looking…": "खोजा जा रहा है…",
    "Mac password": "Mac पासवर्ड",
    "Makes the frosted theme panels opaque for easier reading.":
      "धुंधले थीम पैनल को अपारदर्शी बनाकर पढ़ना आसान करता है।",
    "Manually": "मैन्युअल रूप से",
    "Marked not overdue": "अतिदेय नहीं चिह्नित",
    "Medium": "मध्यम",
    "Message names and colours": "संदेश के नाम और रंग",
    "Message previews": "संदेश पूर्वावलोकन",
    "Message senders": "संदेश प्रेषक",
    "Monospace": "मोनोस्पेस",
    "Move {name} down": "{name} को नीचे ले जाएँ",
    "Move {name} up": "{name} को ऊपर ले जाएँ",
    "Mute class": "कक्षा म्यूट करें",
    "Muted classes": "म्यूट की गई कक्षाएँ",
    "Name": "नाम",
    "Names and colours stay on this computer and are not sent to {portal}.":
      "नाम और रंग इस कंप्यूटर पर रहते हैं और {portal} को नहीं भेजे जाते।",
    "No classes muted yet.": "अभी कोई कक्षा म्यूट नहीं है।",
    "No conversation senders yet. Names and colours appear here after a refresh.":
      "अभी कोई बातचीत प्रेषक नहीं। रीफ़्रेश के बाद नाम और रंग यहाँ दिखेंगे।",
    "No matching contacts.": "कोई मेल खाता संपर्क नहीं।",
    "No other senders yet. Names and colours appear here after a refresh.":
      "अभी कोई अन्य प्रेषक नहीं। रीफ़्रेश के बाद नाम और रंग यहाँ दिखेंगे।",
    "No paired device answered yet. Keep both apps open; accounts follow when it answers.":
      "अभी किसी पेयर डिवाइस ने उत्तर नहीं दिया। दोनों ऐप खुले रखें; उत्तर आने पर खाते मिल जाएँगे।",
    "No saved {portal} accounts.": "कोई सहेजा {portal} खाता नहीं।",
    "None": "कोई नहीं",
    "NOT AVAILABLE WITH A BACKGROUND": "पृष्ठभूमि के साथ उपलब्ध नहीं",
    "NOT SHARED": "साझा नहीं",
    "Off, so the initials are used and Daymap is never asked for a picture.":
      "बंद है, इसलिए नाम के पहले अक्षर उपयोग होते हैं और Daymap से कभी चित्र नहीं माँगा जाता।",
    "Off, so the timetable always opens in Day view.":
      "बंद है, इसलिए समय-सारिणी हमेशा दिन दृश्य में खुलती है।",
    "Offline data": "ऑफ़लाइन डेटा",
    "Offline data cleared.": "ऑफ़लाइन डेटा हटाया गया।",
    "On the other device: Settings → Paired devices → Enter a code, then type":
      "दूसरे डिवाइस पर: सेटिंग्स → पेयर किए गए डिवाइस → कोड दर्ज करें, फिर टाइप करें",
    "on this device": "इस डिवाइस पर",
    "On, the background continues behind the sidebar and top bar. Off, it stays in the main area. This is off by default.":
      "चालू होने पर पृष्ठभूमि साइडबार और ऊपरी बार के पीछे भी चलती है। बंद होने पर यह मुख्य क्षेत्र में रहती है। यह डिफ़ॉल्ट रूप से बंद है।",
    "One device shows six digits, the other one types them in.":
      "एक डिवाइस छह अंक दिखाता है, दूसरे पर वे टाइप किए जाते हैं।",
    "OPEN": "खुला",
    "Open Daymap in browser": "Daymap ब्राउज़र में खोलें",
    "Open on": "खोलने पर",
    "Open the release page in your browser to get it.":
      "इसे पाने के लिए ब्राउज़र में रिलीज़ पेज खोलें।",
    "Opening installer…": "इंस्टॉलर खोला जा रहा है…",
    "Opening the installer. Daymap will quit.":
      "इंस्टॉलर खोला जा रहा है। Daymap बंद हो जाएगा।",
    "Opens in {view} view, the last one you used.":
      "{view} दृश्य में खुलता है, जो आपने आख़िरी बार उपयोग किया था।",
    "Optional icon": "वैकल्पिक आइकन",
    "Overdue": "अतिदेय",
    "Overdue work": "अतिदेय काम",
    "Overview cards": "अवलोकन कार्ड",
    "Page to open on": "खोलने वाला पेज",
    "Pages": "पेज",
    "Pair": "पेयर करें",
    "Pair another device": "दूसरा डिवाइस पेयर करें",
    "Pair this device ({device}) with another device running Daymap on the same Wi-Fi. Once two devices are paired, a teacher or class you rename, a colour, theme or overdue rule you change on one of them appears on the other whenever both apps are open. Paired devices also share their account list: an account signed in on the newest device appears on the other device as Sign in needed until you sign in there. Sign-in tokens, passwords and anything from Daymap itself are never sent.":
      "इस डिवाइस ({device}) को उसी Wi-Fi पर Daymap चलाने वाले दूसरे डिवाइस के साथ पेयर करें। पेयर होने के बाद, जब दोनों ऐप खुले हों, एक पर बदला गया शिक्षक या कक्षा का नाम, रंग, थीम या अतिदेय नियम दूसरे पर दिखता है। पेयर किए गए डिवाइस अपनी खाता सूची भी साझा करते हैं: नवीनतम डिवाइस पर साइन इन खाता दूसरे डिवाइस पर “साइन इन चाहिए” दिखता है जब तक आप वहाँ साइन इन नहीं करते। साइन-इन टोकन, पासवर्ड और Daymap की कोई भी सामग्री कभी नहीं भेजी जाती।",
    "Pair with a code": "कोड से पेयर करें",
    "Paired devices": "पेयर किए गए डिवाइस",
    "Paired. Changes follow once both apps are open.":
      "पेयर है। दोनों ऐप खुलने पर बदलाव मिल जाते हैं।",
    "Pairing code": "पेयरिंग कोड",
    "passcode": "पासकोड",
    "Portal": "पोर्टल",
    "Preparing…": "तैयार किया जा रहा है…",
    "PREVIEW": "पूर्वावलोकन",
    "Preview text": "पूर्वावलोकन टेक्स्ट",
    "Preview uses sample data and its own appearance. Leave preview to share appearance with Daymap.":
      "पूर्वावलोकन नमूना डेटा और अपनी दिखावट उपयोग करता है। Daymap के साथ दिखावट साझा करने के लिए पूर्वावलोकन छोड़ें।",
    "Profile picture": "प्रोफ़ाइल चित्र",
    "Receive configuration": "कॉन्फ़िगरेशन प्राप्त करें",
    "Receive from another device": "दूसरे डिवाइस से प्राप्त करें",
    "Received a configuration from {from}.": "{from} से कॉन्फ़िगरेशन प्राप्त हुआ।",
    "Reduce motion": "गति कम करें",
    "Reduce transparency": "पारदर्शिता कम करें",
    "Refresh": "रीफ़्रेश",
    "Refresh interval": "रीफ़्रेश अंतराल",
    "Refresh only runs while Daymap is open. You can also refresh from the top bar.":
      "रीफ़्रेश केवल Daymap खुला होने पर चलता है। आप ऊपरी बार से भी रीफ़्रेश कर सकते हैं।",
    "Refreshing…": "रीफ़्रेश हो रहा है…",
    "Remember task view": "कार्य दृश्य याद रखें",
    "Remember timetable view": "समय-सारिणी दृश्य याद रखें",
    "Remove": "हटाएँ",
    "Remove colour {number}": "रंग {number} हटाएँ",
    "Remove the saved session from the operating system keychain and delete all offline dashboard, message, timetable and assignment data from this computer.":
      "ऑपरेटिंग सिस्टम की कीचेन से सहेजा सत्र हटाएँ और इस कंप्यूटर से सारा ऑफ़लाइन डैशबोर्ड, संदेश, समय-सारिणी और असाइनमेंट डेटा हटाएँ।",
    "Remove {extension}": "{extension} हटाएँ",
    "Removes transitions and animated spinners where possible.":
      "जहाँ संभव हो, ट्रांज़िशन और घूमते लोडिंग संकेत हटाता है।",
    "Rename a class on this computer, give it an optional emoji or letter, and choose the colour it uses in the timetable, task lists and overview. Daymap still sees the original name.":
      "इस कंप्यूटर पर कक्षा का नाम बदलें, चाहें तो इमोजी या अक्षर जोड़ें, और समय-सारिणी, कार्य सूची और अवलोकन में उसका रंग चुनें। Daymap को मूल नाम अभी भी दिखता है।",
    "Rename a course on this computer, give it an optional emoji or letter, and choose the colour it uses in Canvas tasks, courses and overview. Canvas still sees the original name.":
      "इस कंप्यूटर पर कोर्स का नाम बदलें, चाहें तो इमोजी या अक्षर जोड़ें, और Canvas कार्य, कोर्स और अवलोकन में उसका रंग चुनें। Canvas को मूल नाम अभी भी दिखता है।",
    "Rename the people who appear in your Canvas conversations and give each one a colour.":
      "Canvas बातचीत में दिखने वाले लोगों के नाम बदलें और हर एक को रंग दें।",
    "Rename the teachers and senders who appear in your messages, and give each one a colour. Search for anyone else Daymap knows.":
      "संदेशों में दिखने वाले शिक्षकों और प्रेषकों के नाम बदलें और हर एक को रंग दें। Daymap के जाने हुए किसी और को भी खोजें।",
    "Reopen Tasks with the filter, sort and grouping you last used.":
      "कार्य फिर खोलने पर आख़िरी बार उपयोग किया फ़िल्टर, क्रम और समूहन रखें।",
    "REORDER OR HIDE": "क्रम बदलें या छिपाएँ",
    "Require {biometric}": "{biometric} आवश्यक करें",
    "Require {biometric} for {name}": "{name} के लिए {biometric} आवश्यक करें",
    "Reset": "रीसेट करें",
    "Reset colours": "रंग रीसेट करें",
    "Reset gradient": "ग्रेडिएंट रीसेट करें",
    "Reset local profile": "स्थानीय प्रोफ़ाइल रीसेट करें",
    "Reset saved data": "सहेजा डेटा रीसेट करें",
    "Restore all": "सभी वापस लाएँ",
    "Restores the Daymap name and default avatar, and clears colours, class and teacher names.":
      "Daymap का नाम और डिफ़ॉल्ट अवतार वापस लाता है, और रंग, कक्षा व शिक्षकों के नाम साफ़ करता है।",
    "Restores the default name and avatar, and clears colours, course and sender names.":
      "डिफ़ॉल्ट नाम और अवतार वापस लाता है, और रंग, कोर्स व प्रेषकों के नाम साफ़ करता है।",
    "Role": "भूमिका",
    "Rotation": "घुमाव",
    "Rounded": "गोल किनारे वाला",
    "Sample": "नमूना",
    "SAMPLE DATA": "नमूना डेटा",
    "Sample data": "नमूना डेटा",
    "Sample School": "नमूना स्कूल",
    "Save": "सहेजें",
    "Save as tile": "टाइल के रूप में सहेजें",
    "Saved": "सहेजा गया",
    "Saved colours": "सहेजे गए रंग",
    "Saved dashboard, messages, assignment details and timetable weeks will be removed from this computer. Your Daymap account and sign-in are not affected.":
      "सहेजा डैशबोर्ड, संदेश, असाइनमेंट विवरण और समय-सारिणी सप्ताह इस कंप्यूटर से हटाए जाएँगे। आपका Daymap खाता और साइन-इन प्रभावित नहीं होंगे।",
    "Saved gradient name": "सहेजे ग्रेडिएंट का नाम",
    "Saved offline data": "सहेजा ऑफ़लाइन डेटा",
    "Saved on this computer for this Daymap account. Nothing here is sent to Daymap.":
      "इस कंप्यूटर पर इस Daymap खाते के लिए सहेजा गया। यहाँ की कोई चीज़ Daymap को नहीं भेजी जाती।",
    "Saved on this computer. Nothing here is sent to Canvas or Daymap.":
      "इस कंप्यूटर पर सहेजा गया। यहाँ की कोई चीज़ Canvas या Daymap को नहीं भेजी जाती।",
    "Saved to {path}": "{path} में सहेजा गया",
    "Saves a JSON file you can move to another device.":
      "एक JSON फ़ाइल सहेजता है जिसे आप दूसरे डिवाइस पर ले जा सकते हैं।",
    "Scales the interface without moving anything out of place.":
      "कुछ खिसके बिना इंटरफ़ेस का आकार बदलता है।",
    "School": "स्कूल",
    "School code": "स्कूल कोड",
    "Search contacts by name (minimum 3 characters)":
      "नाम से संपर्क खोजें (कम से कम 3 अक्षर)",
    "Search contacts for a colour": "रंग के लिए संपर्क खोजें",
    "Send configuration": "कॉन्फ़िगरेशन भेजें",
    "Send once or use a file": "एक बार भेजें या फ़ाइल उपयोग करें",
    "Send the theme, colours, class and teacher names, display name and picture from this device to another one running Daymap on the same Wi-Fi. A file does the same job when the devices aren't on the same network. Nothing from Daymap itself travels either way.":
      "इस डिवाइस से थीम, रंग, कक्षा और शिक्षकों के नाम, प्रदर्शित नाम और चित्र उसी Wi-Fi पर Daymap चलाने वाले दूसरे डिवाइस पर भेजें। डिवाइस एक ही नेटवर्क पर न हों तो फ़ाइल वही काम करती है। Daymap की कोई भी सामग्री किसी भी तरह नहीं जाती।",
    "Send to another device": "दूसरे डिवाइस पर भेजें",
    "SEPARATE": "अलग",
    "Separate Canvas appearance": "Canvas की दिखावट अलग रखें",
    "Serif": "सेरिफ़",
    "Session": "सत्र",
    "Settings": "सेटिंग्स",
    "Settings sections": "सेटिंग्स अनुभाग",
    "SHARED": "साझा",
    "Show a code": "कोड दिखाएँ",
    "Show icons only until you expand it again.": "दोबारा फैलाने तक केवल आइकन दिखाएँ।",
    "Show overdue and unread counts beside the pages.":
      "पेजों के पास अतिदेय और अपठित गिनती दिखाएँ।",
    "Show the whole picture": "पूरा चित्र दिखाएँ",
    "Show {name}": "{name} दिखाएँ",
    "Show {name} card": "“{name}” कार्ड दिखाएँ",
    "Showing “{name}” instead of “{original}”.":
      "“{original}” के बजाय “{name}” दिखाया जा रहा है।",
    "Shows the update banner once for each new version, then stays quiet until a newer one is published. Off by default; a check here always answers.":
      "हर नए संस्करण के लिए अपडेट बैनर एक बार दिखाता है, फिर नया संस्करण आने तक शांत रहता है। डिफ़ॉल्ट रूप से बंद; यहाँ जाँचने पर हमेशा उत्तर मिलता है।",
    "Sidebar": "साइडबार",
    "Sidebar badges": "साइडबार बैज",
    "Sign in": "साइन इन",
    "Sign in needed": "साइन इन चाहिए",
    "SIGN IN NEEDED": "साइन इन चाहिए",
    "Sign out": "साइन आउट",
    "Sign Out": "साइन आउट",
    "Sign out of Canvas": "Canvas से साइन आउट करें",
    "Sign out of Canvas?": "Canvas से साइन आउट करें?",
    "Sign out of Daymap?": "Daymap से साइन आउट करें?",
    "Sign out of guest": "अतिथि से साइन आउट करें",
    "Sign out of guest?": "अतिथि से साइन आउट करें?",
    "Sign-in tokens are kept in the operating system keychain. Your password is never stored by this app.":
      "साइन-इन टोकन ऑपरेटिंग सिस्टम की कीचेन में रहते हैं। आपका पासवर्ड इस ऐप द्वारा कभी सहेजा नहीं जाता।",
    "SIGNED IN": "साइन इन",
    "Signed in with Daymap": "Daymap से साइन इन",
    "Signing out removes only that account. Other saved accounts stay signed in.":
      "साइन आउट करने पर केवल वही खाता हटता है। अन्य सहेजे खाते साइन इन रहते हैं।",
    "Signs you out and clears saved tokens plus cached Daymap data.":
      "आपको साइन आउट करता है और सहेजे टोकन तथा कैश किया Daymap डेटा साफ़ करता है।",
    "Small": "छोटा",
    "Softens the colours so they blend into each other.":
      "रंगों को कोमल बनाकर उन्हें एक-दूसरे में मिलाता है।",
    "Softens the picture so panels and text stay readable.":
      "चित्र को कोमल बनाकर पैनल और टेक्स्ट पढ़ने योग्य रखता है।",
    "Spacing and text size apply across the whole app. Reduced motion removes transitions, and reduced transparency makes panels solid instead of frosted.":
      "अंतराल और टेक्स्ट आकार पूरे ऐप पर लागू होते हैं। गति कम करने पर ट्रांज़िशन हटते हैं, और पारदर्शिता कम करने पर पैनल धुंधले के बजाय सादे हो जाते हैं।",
    "Staff and student names used for recipient search.":
      "प्राप्तकर्ता खोज के लिए उपयोग होने वाले स्टाफ़ और छात्रों के नाम।",
    "Stop": "रोकें",
    "Storage used": "उपयोग हुई जगह",
    "Student": "छात्र",
    "Student ID": "छात्र ID",
    "Subject only": "केवल विषय",
    "Switch": "बदलें",
    "Switch to Canvas": "Canvas पर जाएँ",
    "Switch to Daymap": "Daymap पर जाएँ",
    "SWITCH WITHOUT SIGNING OUT": "साइन आउट किए बिना बदलें",
    "Sync accounts": "खाते सिंक करें",
    "Sync now": "अभी सिंक करें",
    "Syncing accounts…": "खाते सिंक हो रहे हैं…",
    "System": "सिस्टम",
    "Task filter": "कार्य फ़िल्टर",
    "Task grouping": "कार्य समूहन",
    "Task sorting": "कार्य क्रम",
    "Teacher": "शिक्षक",
    "Teachers in your subjects": "आपके विषयों के शिक्षक",
    "Text size": "टेक्स्ट आकार",
    "That picture couldn't be read.": "यह चित्र पढ़ा नहीं जा सका।",
    "The code stops working after two minutes, and both devices must be on this Wi-Fi.":
      "कोड दो मिनट बाद काम करना बंद कर देता है, और दोनों डिवाइस इस Wi-Fi पर होने चाहिए।",
    "The direction the colours are laid out along.":
      "जिस दिशा में रंग बिछाए जाते हैं।",
    "The icon is optional, assignment colours are set on each task, and everything here stays on this computer.":
      "आइकन वैकल्पिक है, असाइनमेंट के रंग हर कार्य पर सेट होते हैं, और यहाँ की हर चीज़ इस कंप्यूटर पर रहती है।",
    "The order inside each group.": "हर समूह के अंदर का क्रम।",
    "The page Daymap shows when it starts.": "Daymap शुरू होने पर जो पेज दिखाता है।",
    "The timetable opens in Day view unless you ask it to remember the last view. Task filters, sorting and grouping, and message previews live here too.":
      "समय-सारिणी दिन दृश्य में खुलती है, जब तक आप उसे आख़िरी दृश्य याद रखने को न कहें। कार्य फ़िल्टर, क्रम, समूहन और संदेश पूर्वावलोकन भी यहीं हैं।",
    "Theme": "थीम",
    "These overrides stay on this computer and are not sent to Daymap. Your school and Daymap still see the original status.":
      "ये बदलाव इस कंप्यूटर पर रहते हैं और Daymap को नहीं भेजे जाते। आपके स्कूल और Daymap को मूल स्थिति अभी भी दिखती है।",
    "This account opens without the {biometric} prompt.":
      "यह खाता {biometric} की माँग के बिना खुलता है।",
    "This account's saved sign-in will be removed. Other saved accounts stay signed in.":
      "इस खाते का सहेजा साइन-इन हटा दिया जाएगा। अन्य सहेजे खाते साइन इन रहते हैं।",
    "This is an app unlock, not extra keychain encryption. Your saved Daymap tokens stay in the {keychain} keychain.":
      "यह ऐप अनलॉक है, कीचेन का अतिरिक्त एन्क्रिप्शन नहीं। आपके सहेजे Daymap टोकन {keychain} की कीचेन में रहते हैं।",
    "This signs you out and removes your saved session from the operating system keychain. Offline dashboard, messages, timetable and assignment data will also be deleted. Your Daymap account is not affected.":
      "यह आपको साइन आउट करता है और ऑपरेटिंग सिस्टम की कीचेन से सहेजा सत्र हटाता है। ऑफ़लाइन डैशबोर्ड, संदेश, समय-सारिणी और असाइनमेंट डेटा भी हट जाएगा। आपका Daymap खाता प्रभावित नहीं होता।",
    "This will close the sample dashboard.": "यह नमूना डैशबोर्ड बंद कर देगा।",
    "Turn the switch off to share one appearance across both portals again. Your appearance stays on this computer.":
      "दोनों पोर्टलों में फिर एक दिखावट साझा करने के लिए स्विच बंद करें। आपकी दिखावट इस कंप्यूटर पर रहती है।",
    "Unlink": "लिंक हटाएँ",
    "Unlock": "अनलॉक",
    "Unmute {name}": "{name} को अनम्यूट करें",
    "Upcoming": "आने वाले",
    "Update alerts": "अपडेट अलर्ट",
    "Update download progress": "अपडेट डाउनलोड की प्रगति",
    "Updates": "अपडेट",
    "Use a picture from this device. It is cropped to a circle and stays on this computer.":
      "इस डिवाइस का चित्र उपयोग करें। यह गोल आकार में काटा जाता है और इस कंप्यूटर पर रहता है।",
    "Used behind your initials instead of the default gradient.":
      "डिफ़ॉल्ट ग्रेडिएंट के बजाय नाम के पहले अक्षरों के पीछे उपयोग होता है।",
    "User ID": "उपयोगकर्ता ID",
    "Version {version} is available": "संस्करण {version} उपलब्ध है",
    "View defaults": "दृश्य डिफ़ॉल्ट",
    "Week": "सप्ताह",
    "Which tasks Tasks opens on.": "कार्य खुलने पर कौन-से कार्य दिखें।",
    "With contact caching off, names are requested from Daymap on each search, the same way the Daymap website does it.":
      "संपर्क कैशिंग बंद होने पर हर खोज में नाम Daymap से माँगे जाते हैं, जैसे Daymap की वेबसाइट करती है।",
    "You're on the latest version.": "आप नवीनतम संस्करण पर हैं।",
    "Your data stays in place.": "आपका डेटा जगह पर रहता है।",
    "Your guest session will end and nothing is kept.":
      "आपका अतिथि सत्र समाप्त हो जाएगा और कुछ नहीं रखा जाएगा।",
    "Your own extensions": "आपके एक्सटेंशन",
    "Your own picture": "आपका चित्र",
    "Your school picture, loaded once and kept on this computer. A picture you choose below takes its place.":
      "आपके स्कूल का चित्र, एक बार लोड होकर इस कंप्यूटर पर रहता है। नीचे चुना चित्र इसकी जगह लेता है।",
    "{classes} and {assignments} set.": "{classes} और {assignments} सेट हैं।",
    "{count} assignment": { one: "{count} असाइनमेंट", other: "{count} असाइनमेंट" },
    "{count} cached file": { one: "{count} कैश फ़ाइल", other: "{count} कैश फ़ाइलें" },
    "{count} class": { one: "{count} कक्षा", other: "{count} कक्षाएँ" },
    "{count} class name": { one: "{count} कक्षा का नाम", other: "{count} कक्षा के नाम" },
    "{count} colour": { one: "{count} रंग", other: "{count} रंग" },
    "{count} COLOURS": "{count} रंग",
    "{count} CUSTOM": "{count} कस्टम",
    "{count} HIDDEN": "{count} छिपे",
    "{count} icon": { one: "{count} आइकन", other: "{count} आइकन" },
    "{count} muted class": { one: "{count} म्यूट कक्षा", other: "{count} म्यूट कक्षाएँ" },
    "{count} new": "{count} नए",
    "{count} sender tagged on this computer": { one: "इस कंप्यूटर पर {count} प्रेषक टैग", other: "इस कंप्यूटर पर {count} प्रेषक टैग" },
    "{count} SET": "{count} सेट",
    "{count} TAGGED": "{count} टैग",
    "{count} task hidden locally": { one: "स्थानीय रूप से {count} कार्य छिपा", other: "स्थानीय रूप से {count} कार्य छिपे" },
    "{count} task marked not overdue": { one: "{count} कार्य अतिदेय नहीं चिह्नित", other: "{count} कार्य अतिदेय नहीं चिह्नित" },
    "{count} teacher name": { one: "{count} शिक्षक का नाम", other: "{count} शिक्षकों के नाम" },
    "{count} updated": "{count} अपडेट",
    "{extension} colour": "{extension} का रंग",
    "{group} colour": "{group} का रंग",
    "{hours} h ago": "{hours} घंटे पहले",
    "{minutes} min ago": "{minutes} मिनट पहले",
    "{name} paired. Changes and account lists now follow between the two devices.":
      "{name} से पेयर हो गया। अब दोनों डिवाइस के बीच बदलाव और खाता सूची आती-जाती है।",
    "{shown} of {total}": "{total} में से {shown}",
    "{subjects} teacher": "{subjects} शिक्षक",
  },
  ko: {
    "Overview": "개요",
    "Tasks": "할 일",
    "Messages": "메시지",
    "Notices": "공지",
    "Timetable": "시간표",
    "Due soon": "마감 임박",
    "Unread": "안 읽음",
    "Tasks due in the next seven days.": "앞으로 7일 안에 마감인 할 일.",
    "Tasks Daymap lists as overdue.": "Daymap이 기한 지남으로 표시한 할 일.",
    "Messages you have not opened yet.": "아직 열지 않은 메시지.",
    "School bulletins and announcements.": "학교 공지와 안내.",
    "6-digit code": "6자리 코드",
    "A background is a gradient or picture behind the app; it does not change the theme's panel or text colours. It continues behind every view — Overview, Tasks, Messages, Notices, Timetable and Appearance — and by default it shows in the main area only.":
      "배경은 앱 뒤에 표시되는 그라디언트나 그림이며 테마의 패널이나 글자 색은 바꾸지 않습니다. 개요, 할 일, 메시지, 공지, 시간표, 모양 등 모든 화면 뒤에 이어지고 기본적으로 기본 영역에만 표시됩니다.",
    "A background needs plain panels underneath, so only System, Light and Dark are available while one is on. Remove the background to use a colour theme.":
      "배경 아래에는 단색 패널이 필요하므로 배경이 켜져 있는 동안에는 시스템, 라이트, 다크만 사용할 수 있습니다. 컬러 테마를 사용하려면 배경을 제거하세요.",
    "A configuration is only ever sent to the device you choose, and only replaces the local setup — your Daymap account is untouched.":
      "설정은 선택한 기기에만 전송되며 이 기기의 설정만 바꿉니다. Daymap 계정은 그대로 유지됩니다.",
    "A guest session ends when you sign out or close the app. Nothing is saved.":
      "게스트 세션은 로그아웃하거나 앱을 닫으면 끝납니다. 아무것도 저장되지 않습니다.",
    "A theme sets the app's colours: panels, text, borders and buttons. System follows your Mac; Light and Dark override it. Colour themes paint a soft gradient across the window with frosted panels on top.":
      "테마는 패널, 글자, 테두리, 버튼의 색을 정합니다. 시스템은 Mac을 따르며 라이트와 다크가 이를 덮어씁니다. 컬러 테마는 창 전체에 부드러운 그라디언트를 그리고 그 위에 반투명 패널을 올립니다.",
    "A wallpaper from this device. It is resized, kept on this computer and never uploaded.":
      "이 기기의 배경 사진입니다. 크기를 조정해 이 컴퓨터에 보관하며 업로드하지 않습니다.",
    "About": "정보",
    "Accent colour": "강조 색상",
    "Account list is up to date. The other device gets any missing accounts in a moment.":
      "계정 목록이 최신입니다. 다른 기기에도 없는 계정이 곧 전달됩니다.",
    "Accounts": "계정",
    "Accounts saved on this device. Each keeps its own sign-in and offline data, so switching never mixes them. Use the {biometric} switch to choose which accounts ask for it when opened. Accounts shared from a paired device show Sign in needed until you sign in on this device.":
      "이 기기에 저장된 계정입니다. 계정마다 로그인과 오프라인 데이터를 따로 보관하므로 전환해도 섞이지 않습니다. {biometric} 스위치로 열 때 확인을 요구할 계정을 선택하세요. 페어링한 기기에서 공유된 계정은 이 기기에서 로그인할 때까지 '로그인 필요'로 표시됩니다.",
    "Accounts synced: {parts}.": "계정을 동기화했습니다: {parts}.",
    "Add colour": "색상 추가",
    "Add extension": "확장자 추가",
    "Add {portal} account": "{portal} 계정 추가",
    "Address": "주소",
    "Advanced": "고급",
    "Advanced gradient": "고급 그라디언트",
    "All": "모두",
    "An unofficial native client that talks to your school's own Daymap service. It is not affiliated with Daymap or your school. Everything you see comes from the account you sign in with.":
      "학교의 Daymap 서비스에 연결하는 비공식 네이티브 클라이언트입니다. Daymap이나 학교와 관련이 없습니다. 보이는 모든 내용은 로그인한 계정에서 가져옵니다.",
    "Announcing this device's newest configuration…": "이 기기의 최신 설정을 알리는 중…",
    "Appearance": "모양",
    "Appearance stays on this computer and is never sent to Canvas or Daymap.":
      "모양은 이 컴퓨터에만 저장되며 Canvas나 Daymap으로 전송되지 않습니다.",
    "Applied the configuration from {from}{summary}.": "{from}의 설정을 적용했습니다{summary}.",
    "Applies a configuration exported on another device.":
      "다른 기기에서 내보낸 설정을 적용합니다.",
    "Apply": "적용",
    "Applying it replaces the colours, names and picture set on this device.":
      "적용하면 이 기기에 설정된 색상, 이름, 사진이 바뀝니다.",
    "Avatar colour": "아바타 색상",
    "Background": "배경",
    "Background blur": "배경 흐림",
    "Background dim": "배경 어둡게",
    "Background fit": "배경 맞춤",
    "biometrics": "생체 인증",
    "Blur": "흐림",
    "Build a gradient from up to five colours. Each colour has a place on screen, the rotation lays them out in a new direction, and blur softens the joins so they blend.":
      "최대 다섯 가지 색으로 그라디언트를 만듭니다. 색마다 화면 위치를 정하고, 회전으로 배치 방향을 바꾸고, 흐림으로 경계를 부드럽게 이어 줍니다.",
    "Buttons, links and highlights. Leave it unset to use the theme's own accent.":
      "버튼, 링크, 강조 표시 색상입니다. 비워 두면 테마의 강조 색상을 사용합니다.",
    "Cache contacts": "연락처 캐시",
    "Cache content": "콘텐츠 캐시",
    "Cache files under 2 MB": "2MB 미만 파일 캐시",
    "Caching": "캐시",
    "Cancel": "취소",
    "Canvas appearance": "Canvas 모양",
    "Canvas assignment, course and personal files up to 2 MB, downloaded in the background and kept for offline download.":
      "2MB 이하의 Canvas 과제, 코스, 개인 파일을 백그라운드에서 다운로드해 오프라인용으로 보관합니다.",
    "Canvas has its own theme, colours, background and interface settings. Changes here stay in Canvas and do not change Daymap.":
      "Canvas는 자체 테마, 색상, 배경, 인터페이스 설정을 사용합니다. 여기의 변경은 Canvas에만 적용되고 Daymap은 바뀌지 않습니다.",
    "Canvas keeps its own appearance until a Daymap account is connected. Sign in to Daymap to share the theme and colours between the two portals.":
      "Daymap 계정을 연결할 때까지 Canvas는 자체 모양을 사용합니다. Daymap에 로그인하면 두 포털이 테마와 색상을 공유합니다.",
    "Canvas uses Daymap's theme, colours, background and interface settings. Changes here also apply to Daymap.":
      "Canvas는 Daymap의 테마, 색상, 배경, 인터페이스 설정을 사용합니다. 여기의 변경은 Daymap에도 적용됩니다.",
    "Canvas · {instance}": "Canvas · {instance}",
    "Change picture": "사진 변경",
    "Change the name and avatar Canvas shows on this computer. Canvas still sees your real details.":
      "이 컴퓨터에서 Canvas에 표시되는 이름과 아바타를 바꿉니다. Canvas에는 실제 정보가 계속 표시됩니다.",
    "Change the name and avatar Daymap shows on this computer. Your school and Daymap still see your real details.":
      "이 컴퓨터에서 Daymap에 표시되는 이름과 아바타를 바꿉니다. 학교와 Daymap에는 실제 정보가 계속 표시됩니다.",
    "Check for updates": "업데이트 확인",
    "Checking how much space the cache uses…": "캐시 사용 공간을 확인하는 중…",
    "Checking paired devices for accounts…": "페어링한 기기의 계정을 확인하는 중…",
    "Checking…": "확인 중…",
    "Checks the latest GitHub release when Daymap starts. The update banner only appears when Update alerts is on.":
      "Daymap을 시작할 때 최신 GitHub 릴리스를 확인합니다. 업데이트 배너는 업데이트 알림이 켜져 있을 때만 표시됩니다.",
    "Choose a configuration file": "설정 파일 선택",
    "Choose background picture": "배경 사진 선택",
    "Choose file": "파일 선택",
    "Choose how often the dashboard refreshes.":
      "대시보드를 새로 고치는 빈도를 선택합니다.",
    "Choose picture": "사진 선택",
    "Choose profile picture": "프로필 사진 선택",
    "Choose whether reopening this account asks for {biometric} before restoring the saved session. Each saved account has its own choice; the switch here controls the one open now.":
      "이 계정을 다시 열 때 저장된 세션을 복원하기 전에 {biometric}을(를) 요구할지 선택합니다. 저장된 계정마다 따로 설정하며 여기의 스위치는 현재 열린 계정에 적용됩니다.",
    "Choose which summary cards sit at the top of Overview. All four are on by default, and the cards keep this order whichever are shown.":
      "개요 상단에 표시할 요약 카드를 선택합니다. 기본적으로 네 개 모두 켜져 있고 표시되는 카드는 이 순서를 유지합니다.",
    "Class": "수업",
    "Class name or code": "수업 이름 또는 코드",
    "Class names and colours": "수업 이름 및 색상",
    "Class to mute": "숨길 수업",
    "Classes appear here after a refresh.": "새로 고치면 수업이 여기에 표시됩니다.",
    "Clear all": "모두 지우기",
    "Clear all data": "모든 데이터 지우기",
    "Clear cache": "캐시 지우기",
    "Clear contact search": "연락처 검색 지우기",
    "Clear keychain and cache": "키체인 및 캐시 지우기",
    "Clear keychain and cache?": "키체인 및 캐시를 지울까요?",
    "Clear offline data": "오프라인 데이터 지우기",
    "Clear offline data?": "오프라인 데이터를 지울까요?",
    "Clear the saved copy of Daymap and Canvas data if it looks out of date.":
      "Daymap 및 Canvas 데이터의 저장 사본이 오래된 경우 지우세요.",
    "Clearing…": "지우는 중…",
    "Collapse the sidebar to its icons and choose whether counts show beside pages. Appearance and Settings stay pinned at the bottom.":
      "사이드바를 아이콘만 보이게 접고 페이지 옆에 개수를 표시할지 선택합니다. 모양과 설정은 하단에 고정됩니다.",
    "Collapse the sidebar to its icons, hide pages you don't use, and choose the page Daymap opens on. Appearance and Settings stay pinned at the bottom.":
      "사이드바를 아이콘만 보이게 접고 사용하지 않는 페이지를 숨기며 Daymap이 열릴 페이지를 선택합니다. 모양과 설정은 하단에 고정됩니다.",
    "Collapsed sidebar": "사이드바 접기",
    "Colour for {name}": "{name} 색상",
    "Colour themes": "컬러 테마",
    "Colour {number} position": "색상 {number} 위치",
    "Coloured on its own": "단독 색상",
    "Comfortable": "여유",
    "Compact": "컴팩트",
    "Compact fits more rows on screen.": "컴팩트하면 화면에 더 많은 행이 들어갑니다.",
    "Compact rows": "컴팩트 행",
    "Completed": "완료",
    "Configuration from {from}": "{from}의 설정",
    "Configuration imported from the file{summary}.":
      "파일에서 설정을 가져왔습니다{summary}.",
    "Configuration sent to {address}.": "{address}에 설정을 보냈습니다.",
    "Contact search is available in the desktop app.":
      "연락처 검색은 데스크톱 앱에서만 사용할 수 있습니다.",
    "Course names and colours": "코스 이름 및 색상",
    "Courses appear here after a refresh.": "새로 고치면 코스가 여기에 표시됩니다.",
    "Current background picture": "현재 배경 사진",
    "Currently showing the name {portal} returns: “{name}”.":
      "{portal}에서 반환한 이름 “{name}”을(를) 표시하는 중입니다.",
    "CUSTOM": "사용자 지정",
    "Dashboard refresh": "대시보드 새로 고침",
    "Dashboard, timetable weeks, class overviews with attendance, lesson files, tasks, messages and class notes.":
      "대시보드, 시간표 주, 출석이 포함된 수업 개요, 수업 파일, 할 일, 메시지, 수업 노트.",
    "Date": "날짜",
    "Day": "일",
    "Daymap and Canvas keep content on this device so they open without a connection. Daymap saves every timetable week, class overview, lesson file list and assignment it receives, and while nothing else is happening it also fills in the weeks around today. Canvas saves its dashboard, messages and file lists, and small files can be kept for offline download. Turning a switch off deletes what is already saved for it and stops it being saved again. Your accounts are not affected.":
      "Daymap과 Canvas는 연결 없이도 열 수 있도록 콘텐츠를 이 기기에 보관합니다. Daymap은 받은 모든 시간표 주, 수업 개요, 수업 파일 목록, 과제를 저장하고 다른 작업이 없을 때 오늘 전후의 주도 채웁니다. Canvas는 대시보드, 메시지, 파일 목록을 저장하며 작은 파일은 오프라인 다운로드용으로 보관할 수 있습니다. 스위치를 끄면 해당 항목의 저장된 내용이 삭제되고 더 이상 저장되지 않습니다. 계정에는 영향이 없습니다.",
    "Daymap and Canvas keep your last dashboard, messages, assignment details, timetable weeks, Canvas pages and cached files on this device so they open without a connection, and pages saved in the current run are shown without asking again. The reload button fetches everything fresh, starting with the page you are on. Sign-in tokens are stored separately in the operating system keychain and are not affected.":
      "Daymap과 Canvas는 마지막 대시보드, 메시지, 과제 상세, 시간표 주, Canvas 페이지, 캐시한 파일을 이 기기에 보관해 연결 없이 열 수 있게 하며, 이번 실행에서 저장된 페이지는 다시 묻지 않고 표시합니다. 새로 고침 버튼은 현재 페이지부터 모든 것을 새로 가져옵니다. 로그인 토큰은 운영체제 키체인에 따로 저장되며 영향을 받지 않습니다.",
    "Daymap asks for {biometric}, or your {fallback} as a fallback, when reopening this account.":
      "이 계정을 다시 열 때 Daymap은 {biometric} 또는 대체 수단으로 {fallback}을(를) 요구합니다.",
    "Daymap can mark work as overdue after it was handed in, or for a class you no longer take. Mute that class here, or mark a single task as not overdue from its task page.":
      "Daymap은 제출한 과제나 더 이상 듣지 않는 수업의 과제를 기한 지남으로 표시할 수 있습니다. 여기에서 해당 수업을 숨기거나 할 일 페이지에서 개별 할 일을 기한 지남 아님으로 표시하세요.",
    "Daymap checks for new tasks, messages and notices while the app is open.":
      "Daymap은 앱이 열려 있는 동안 새 할 일, 메시지, 공지를 확인합니다.",
    "Daymap didn't return a picture for this account, so the initials are used.":
      "Daymap이 이 계정의 사진을 반환하지 않아 이니셜을 사용합니다.",
    "Daymap for {platform} {version}": "{platform}용 Daymap {version}",
    "Daymap profile picture": "Daymap 프로필 사진",
    "Daymap {version}": "Daymap {version}",
    "Default task filter": "기본 할 일 필터",
    "Default task grouping": "기본 할 일 그룹",
    "Default task sorting": "기본 할 일 정렬",
    "Delete tile": "타일 삭제",
    "Delete {name}": "{name} 삭제",
    "Density": "밀도",
    "Dim": "어둡게",
    "Discard": "버리기",
    "Display name": "표시 이름",
    "Display name for {name}": "{name}의 표시 이름",
    "Download": "다운로드",
    "Download and open the installer from here.":
      "여기에서 설치 프로그램을 다운로드해 엽니다.",
    "Download update": "업데이트 다운로드",
    "Downloading to your Downloads folder.": "다운로드 폴더로 다운로드하는 중입니다.",
    "Downloading {percent}%": "다운로드 중 {percent}%",
    "Downloading…": "다운로드 중…",
    "Downloads keep their type: when Daymap lists a file without an extension, the app adds the one Daymap reports before saving it. Badge colours stay on this computer.":
      "다운로드는 파일 형식을 유지합니다. Daymap이 확장자 없는 파일을 표시하면 저장하기 전에 Daymap이 알려 준 확장자를 추가합니다. 배지 색상은 이 컴퓨터에 저장됩니다.",
    "Due date": "마감일",
    "Dyslexia-friendly": "난독증 친화",
    "Dyslexia-friendly uses Atkinson Hyperlegible with looser letter and word spacing.":
      "난독증 친화 글꼴은 Atkinson Hyperlegible을 사용하며 글자와 단어 간격을 넓힙니다.",
    "Enter a code": "코드 입력",
    "Every 15 minutes": "15분마다",
    "Every 30 minutes": "30분마다",
    "Every 5 minutes": "5분마다",
    "Every minute": "1분마다",
    "Exit preview": "미리 보기 종료",
    "Exit sample data": "샘플 데이터 종료",
    "Exit sample data?": "샘플 데이터를 종료할까요?",
    "Export": "내보내기",
    "Export to a file": "파일로 내보내기",
    "Extension to colour": "색상 지정할 확장자",
    "Extra large": "특대",
    "File badge preview": "파일 배지 미리 보기",
    "File types": "파일 형식",
    "Files in Tasks, the timetable and a class page carry a small badge with their extension, and each kind of file has a colour of its own. Pick a colour and the preview below changes straight away.":
      "할 일, 시간표, 수업 페이지의 파일에는 확장자를 보여 주는 작은 배지가 있고 파일 종류마다 색상이 있습니다. 색상을 고르면 아래 미리 보기가 바로 바뀝니다.",
    "Fill the window": "창 채우기",
    "Fill the window, or show the whole picture with edges.":
      "창을 채우거나 여백과 함께 전체 그림을 표시합니다.",
    "Finds a device showing Receive, then sends this device's setup.":
      "'받기'를 표시하는 기기를 찾아 이 기기의 설정을 보냅니다.",
    "Fit": "맞춤",
    "Font": "글꼴",
    "Full-window background": "전체 창 배경",
    "GITHUB RELEASES": "GITHUB 릴리스",
    "Give Canvas its own theme and colours instead of sharing them with Daymap.":
      "Daymap과 공유하지 않고 Canvas에 자체 테마와 색상을 사용합니다.",
    "Gradient blur": "그라디언트 흐림",
    "Gradient colour {number}": "그라디언트 색상 {number}",
    "Gradient rotation": "그라디언트 회전",
    "Gradient {number}": "그라디언트 {number}",
    "Gradients stay on this computer. Text and panel contrast switch automatically between light and dark depending on the colours you pick.":
      "그라디언트는 이 컴퓨터에 저장됩니다. 선택한 색상에 따라 글자와 패널 대비가 밝게/어둡게 자동으로 전환됩니다.",
    "Group tasks by date or by class.": "할 일을 날짜 또는 수업별로 묶습니다.",
    "Guest": "게스트",
    "GUEST": "게스트",
    "Guest session · nothing is saved": "게스트 세션 · 아무것도 저장되지 않음",
    "Hide {name}": "{name} 숨기기",
    "How much of each message appears in the list.":
      "목록에서 각 메시지를 얼마나 표시할지 정합니다.",
    "How much the theme's surface colour veils the picture.":
      "테마 표면 색이 그림을 얼마나 덮을지 정합니다.",
    "Icon for {name}": "{name} 아이콘",
    "Import from a file": "파일에서 가져오기",
    "Interface": "인터페이스",
    "Interface density": "인터페이스 밀도",
    "It carries no names, colours or overdue rules.":
      "이름, 색상 또는 기한 지남 규칙이 없습니다.",
    "It carries {parts}.": "포함 항목: {parts}.",
    "just now": "방금",
    "Keychain and offline cache": "키체인 및 오프라인 캐시",
    "Large": "크게",
    "Last synced {time}.": "마지막 동기화: {time}.",
    "Listening for a device sending its configuration…":
      "설정을 보내는 기기를 기다리는 중…",
    "Listens on your Wi-Fi and asks before replacing anything here.":
      "Wi-Fi에서 수신하며 여기의 내용을 바꾸기 전에 확인합니다.",
    "Load my Daymap profile picture": "내 Daymap 프로필 사진 불러오기",
    "Load picture": "사진 불러오기",
    "Loading your picture from Daymap…": "Daymap에서 사진을 불러오는 중…",
    "Loading…": "불러오는 중…",
    "Local display name": "로컬 표시 이름",
    "Local profile": "로컬 프로필",
    "Looking for another device on your Wi-Fi…": "Wi-Fi의 다른 기기를 찾는 중…",
    "Looking…": "찾는 중…",
    "Mac password": "Mac 암호",
    "Makes the frosted theme panels opaque for easier reading.":
      "반투명 테마 패널을 불투명하게 만들어 읽기 쉽게 합니다.",
    "Manually": "수동",
    "Marked not overdue": "기한 지남 아님으로 표시됨",
    "Medium": "보통",
    "Message names and colours": "메시지 이름 및 색상",
    "Message previews": "메시지 미리 보기",
    "Message senders": "메시지 보낸 사람",
    "Monospace": "고정폭",
    "Move {name} down": "{name} 아래로 이동",
    "Move {name} up": "{name} 위로 이동",
    "Mute class": "수업 숨기기",
    "Muted classes": "숨긴 수업",
    "Name": "이름",
    "Names and colours stay on this computer and are not sent to {portal}.":
      "이름과 색상은 이 컴퓨터에 저장되며 {portal}에 보내지 않습니다.",
    "No classes muted yet.": "아직 숨긴 수업이 없습니다.",
    "No conversation senders yet. Names and colours appear here after a refresh.":
      "아직 대화 보낸 사람이 없습니다. 새로 고치면 이름과 색상이 여기에 표시됩니다.",
    "No matching contacts.": "일치하는 연락처가 없습니다.",
    "No other senders yet. Names and colours appear here after a refresh.":
      "아직 다른 보낸 사람이 없습니다. 새로 고치면 이름과 색상이 여기에 표시됩니다.",
    "No paired device answered yet. Keep both apps open; accounts follow when it answers.":
      "아직 응답한 페어링 기기가 없습니다. 두 앱을 모두 열어 두세요. 응답하면 계정이 전달됩니다.",
    "No saved {portal} accounts.": "저장된 {portal} 계정이 없습니다.",
    "None": "없음",
    "NOT AVAILABLE WITH A BACKGROUND": "배경과 함께 사용할 수 없음",
    "NOT SHARED": "공유 안 함",
    "Off, so the initials are used and Daymap is never asked for a picture.":
      "꺼져 있어 이니셜을 사용하며 Daymap에 사진을 요청하지 않습니다.",
    "Off, so the timetable always opens in Day view.":
      "꺼져 있어 시간표가 항상 일 보기로 열립니다.",
    "Offline data": "오프라인 데이터",
    "Offline data cleared.": "오프라인 데이터를 지웠습니다.",
    "On the other device: Settings → Paired devices → Enter a code, then type":
      "다른 기기에서: 설정 → 페어링한 기기 → 코드 입력, 그 다음 입력",
    "on this device": "이 기기에",
    "On, the background continues behind the sidebar and top bar. Off, it stays in the main area. This is off by default.":
      "켜면 배경이 사이드바와 상단 바 뒤까지 이어집니다. 끄면 기본 영역에만 표시됩니다. 기본값은 꺼짐입니다.",
    "One device shows six digits, the other one types them in.":
      "한 기기에서 여섯 자리 숫자를 표시하고 다른 기기에서 입력합니다.",
    "OPEN": "열림",
    "Open Daymap in browser": "브라우저에서 Daymap 열기",
    "Open on": "열 때",
    "Open the release page in your browser to get it.":
      "받으려면 브라우저에서 릴리스 페이지를 엽니다.",
    "Opening installer…": "설치 프로그램 여는 중…",
    "Opening the installer. Daymap will quit.":
      "설치 프로그램을 여는 중입니다. Daymap이 종료됩니다.",
    "Opens in {view} view, the last one you used.":
      "{view} 보기로 엽니다(마지막으로 사용한 보기).",
    "Optional icon": "선택 아이콘",
    "Overdue": "기한 지남",
    "Overdue work": "기한 지난 할 일",
    "Overview cards": "개요 카드",
    "Page to open on": "열 페이지",
    "Pages": "페이지",
    "Pair": "페어링",
    "Pair another device": "다른 기기 페어링",
    "Pair this device ({device}) with another device running Daymap on the same Wi-Fi. Once two devices are paired, a teacher or class you rename, a colour, theme or overdue rule you change on one of them appears on the other whenever both apps are open. Paired devices also share their account list: an account signed in on the newest device appears on the other device as Sign in needed until you sign in there. Sign-in tokens, passwords and anything from Daymap itself are never sent.":
      "이 기기({device})를 같은 Wi-Fi에서 Daymap을 실행하는 다른 기기와 페어링합니다. 페어링하면 두 앱이 모두 열려 있을 때 한쪽에서 바꾼 교사·수업 이름, 색상, 테마, 기한 지남 규칙이 다른 쪽에 나타납니다. 페어링한 기기는 계정 목록도 공유합니다. 최신 기기에서 로그인한 계정은 다른 기기에서 로그인할 때까지 '로그인 필요'로 표시됩니다. 로그인 토큰, 비밀번호, Daymap 자체의 내용은 전혀 전송되지 않습니다.",
    "Pair with a code": "코드로 페어링",
    "Paired devices": "페어링한 기기",
    "Paired. Changes follow once both apps are open.":
      "페어링됨. 두 앱을 열면 변경 사항이 반영됩니다.",
    "Pairing code": "페어링 코드",
    "passcode": "암호",
    "Portal": "포털",
    "Preparing…": "준비 중…",
    "PREVIEW": "미리 보기",
    "Preview text": "미리 보기 텍스트",
    "Preview uses sample data and its own appearance. Leave preview to share appearance with Daymap.":
      "미리 보기는 샘플 데이터와 자체 모양을 사용합니다. Daymap과 모양을 공유하려면 미리 보기를 종료하세요.",
    "Profile picture": "프로필 사진",
    "Receive configuration": "설정 받기",
    "Receive from another device": "다른 기기에서 받기",
    "Received a configuration from {from}.": "{from}에서 설정을 받았습니다.",
    "Reduce motion": "동작 줄이기",
    "Reduce transparency": "투명도 줄이기",
    "Refresh": "새로 고침",
    "Refresh interval": "새로 고침 간격",
    "Refresh only runs while Daymap is open. You can also refresh from the top bar.":
      "새로 고침은 Daymap이 열려 있을 때만 실행됩니다. 상단 바에서도 새로 고칠 수 있습니다.",
    "Refreshing…": "새로 고치는 중…",
    "Remember task view": "할 일 보기 기억",
    "Remember timetable view": "시간표 보기 기억",
    "Remove": "제거",
    "Remove colour {number}": "색상 {number} 제거",
    "Remove the saved session from the operating system keychain and delete all offline dashboard, message, timetable and assignment data from this computer.":
      "운영체제 키체인에서 저장된 세션을 제거하고 이 컴퓨터의 모든 오프라인 대시보드, 메시지, 시간표, 과제 데이터를 삭제합니다.",
    "Remove {extension}": "{extension} 제거",
    "Removes transitions and animated spinners where possible.":
      "가능한 경우 전환 효과와 회전 로딩 표시를 없앱니다.",
    "Rename a class on this computer, give it an optional emoji or letter, and choose the colour it uses in the timetable, task lists and overview. Daymap still sees the original name.":
      "이 컴퓨터에서 수업 이름을 바꾸고 원하는 이모지나 글자를 넣으며 시간표, 할 일 목록, 개요에서 쓰는 색상을 고릅니다. Daymap에는 원래 이름이 계속 표시됩니다.",
    "Rename a course on this computer, give it an optional emoji or letter, and choose the colour it uses in Canvas tasks, courses and overview. Canvas still sees the original name.":
      "이 컴퓨터에서 코스 이름을 바꾸고 원하는 이모지나 글자를 넣으며 Canvas 할 일, 코스, 개요에서 쓰는 색상을 고릅니다. Canvas에는 원래 이름이 계속 표시됩니다.",
    "Rename the people who appear in your Canvas conversations and give each one a colour.":
      "Canvas 대화에 표시되는 사람의 이름을 바꾸고 각각 색상을 지정합니다.",
    "Rename the teachers and senders who appear in your messages, and give each one a colour. Search for anyone else Daymap knows.":
      "메시지에 표시되는 교사와 보낸 사람의 이름을 바꾸고 각각 색상을 지정합니다. Daymap이 아는 다른 사람도 검색할 수 있습니다.",
    "Reopen Tasks with the filter, sort and grouping you last used.":
      "할 일을 다시 열 때 마지막으로 사용한 필터, 정렬, 그룹을 유지합니다.",
    "REORDER OR HIDE": "순서 변경 또는 숨기기",
    "Require {biometric}": "{biometric} 요구",
    "Require {biometric} for {name}": "{name}에 {biometric} 요구",
    "Reset": "재설정",
    "Reset colours": "색상 재설정",
    "Reset gradient": "그라디언트 재설정",
    "Reset local profile": "로컬 프로필 재설정",
    "Reset saved data": "저장 데이터 재설정",
    "Restore all": "모두 복원",
    "Restores the Daymap name and default avatar, and clears colours, class and teacher names.":
      "Daymap 이름과 기본 아바타로 되돌리고 색상, 수업·교사 이름을 지웁니다.",
    "Restores the default name and avatar, and clears colours, course and sender names.":
      "기본 이름과 아바타로 되돌리고 색상, 코스·보낸 사람 이름을 지웁니다.",
    "Role": "역할",
    "Rotation": "회전",
    "Rounded": "둥근 글꼴",
    "Sample": "샘플",
    "SAMPLE DATA": "샘플 데이터",
    "Sample data": "샘플 데이터",
    "Sample School": "샘플 학교",
    "Save": "저장",
    "Save as tile": "타일로 저장",
    "Saved": "저장됨",
    "Saved colours": "저장된 색상",
    "Saved dashboard, messages, assignment details and timetable weeks will be removed from this computer. Your Daymap account and sign-in are not affected.":
      "저장된 대시보드, 메시지, 과제 상세, 시간표 주가 이 컴퓨터에서 삭제됩니다. Daymap 계정과 로그인에는 영향이 없습니다.",
    "Saved gradient name": "저장한 그라디언트 이름",
    "Saved offline data": "저장한 오프라인 데이터",
    "Saved on this computer for this Daymap account. Nothing here is sent to Daymap.":
      "이 컴퓨터에 이 Daymap 계정용으로 저장됩니다. 여기의 내용은 Daymap에 전송되지 않습니다.",
    "Saved on this computer. Nothing here is sent to Canvas or Daymap.":
      "이 컴퓨터에 저장됩니다. 여기의 내용은 Canvas나 Daymap에 전송되지 않습니다.",
    "Saved to {path}": "{path}에 저장했습니다",
    "Saves a JSON file you can move to another device.":
      "다른 기기로 옮길 수 있는 JSON 파일을 저장합니다.",
    "Scales the interface without moving anything out of place.":
      "배치를 흐트러뜨리지 않고 인터페이스 크기를 조절합니다.",
    "School": "학교",
    "School code": "학교 코드",
    "Search contacts by name (minimum 3 characters)":
      "이름으로 연락처 검색(3자 이상)",
    "Search contacts for a colour": "색상을 지정할 연락처 검색",
    "Send configuration": "설정 보내기",
    "Send once or use a file": "한 번 보내기 또는 파일 사용",
    "Send the theme, colours, class and teacher names, display name and picture from this device to another one running Daymap on the same Wi-Fi. A file does the same job when the devices aren't on the same network. Nothing from Daymap itself travels either way.":
      "이 기기의 테마, 색상, 수업·교사 이름, 표시 이름, 사진을 같은 Wi-Fi에서 Daymap을 실행하는 다른 기기로 보냅니다. 같은 네트워크가 아니면 파일로도 할 수 있습니다. Daymap 자체의 내용은 전송되지 않습니다.",
    "Send to another device": "다른 기기로 보내기",
    "SEPARATE": "분리",
    "Separate Canvas appearance": "Canvas 모양 분리",
    "Serif": "명조",
    "Session": "세션",
    "Settings": "설정",
    "Settings sections": "설정 섹션",
    "SHARED": "공유",
    "Show a code": "코드 표시",
    "Show icons only until you expand it again.":
      "다시 펼칠 때까지 아이콘만 표시합니다.",
    "Show overdue and unread counts beside the pages.":
      "페이지 옆에 기한 지남과 안 읽은 개수를 표시합니다.",
    "Show the whole picture": "전체 그림 표시",
    "Show {name}": "{name} 표시",
    "Show {name} card": "“{name}” 카드 표시",
    "Showing “{name}” instead of “{original}”.":
      "“{original}” 대신 “{name}”을(를) 표시하는 중입니다.",
    "Shows the update banner once for each new version, then stays quiet until a newer one is published. Off by default; a check here always answers.":
      "새 버전마다 업데이트 배너를 한 번 표시한 뒤 더 새로운 버전이 나올 때까지 표시하지 않습니다. 기본값은 꺼짐이며 여기에서 확인하면 항상 결과를 보여 줍니다.",
    "Sidebar": "사이드바",
    "Sidebar badges": "사이드바 배지",
    "Sign in": "로그인",
    "Sign in needed": "로그인 필요",
    "SIGN IN NEEDED": "로그인 필요",
    "Sign out": "로그아웃",
    "Sign Out": "로그아웃",
    "Sign out of Canvas": "Canvas 로그아웃",
    "Sign out of Canvas?": "Canvas에서 로그아웃할까요?",
    "Sign out of Daymap?": "Daymap에서 로그아웃할까요?",
    "Sign out of guest": "게스트 로그아웃",
    "Sign out of guest?": "게스트에서 로그아웃할까요?",
    "Sign-in tokens are kept in the operating system keychain. Your password is never stored by this app.":
      "로그인 토큰은 운영체제 키체인에 보관됩니다. 비밀번호는 이 앱에 저장되지 않습니다.",
    "SIGNED IN": "로그인됨",
    "Signed in with Daymap": "Daymap으로 로그인됨",
    "Signing out removes only that account. Other saved accounts stay signed in.":
      "로그아웃하면 해당 계정만 제거됩니다. 다른 저장된 계정은 로그인 상태로 남습니다.",
    "Signs you out and clears saved tokens plus cached Daymap data.":
      "로그아웃하고 저장된 토큰과 캐시된 Daymap 데이터를 지웁니다.",
    "Small": "작게",
    "Softens the colours so they blend into each other.":
      "색상을 부드럽게 만들어 서로 어우러지게 합니다.",
    "Softens the picture so panels and text stay readable.":
      "그림을 부드럽게 만들어 패널과 글자를 읽기 쉽게 합니다.",
    "Spacing and text size apply across the whole app. Reduced motion removes transitions, and reduced transparency makes panels solid instead of frosted.":
      "간격과 글자 크기는 앱 전체에 적용됩니다. 동작 줄이기는 전환 효과를 없애고, 투명도 줄이기는 패널을 반투명 대신 불투명하게 만듭니다.",
    "Staff and student names used for recipient search.":
      "받는 사람 검색에 사용하는 교직원과 학생 이름.",
    "Stop": "중지",
    "Storage used": "사용 공간",
    "Student": "학생",
    "Student ID": "학생 ID",
    "Subject only": "제목만",
    "Switch": "전환",
    "Switch to Canvas": "Canvas로 전환",
    "Switch to Daymap": "Daymap으로 전환",
    "SWITCH WITHOUT SIGNING OUT": "로그아웃 없이 전환",
    "Sync accounts": "계정 동기화",
    "Sync now": "지금 동기화",
    "Syncing accounts…": "계정 동기화 중…",
    "System": "시스템",
    "Task filter": "할 일 필터",
    "Task grouping": "할 일 그룹",
    "Task sorting": "할 일 정렬",
    "Teacher": "교사",
    "Teachers in your subjects": "담당 과목 교사",
    "Text size": "글자 크기",
    "That picture couldn't be read.": "사진을 읽을 수 없습니다.",
    "The code stops working after two minutes, and both devices must be on this Wi-Fi.":
      "코드는 2분 후 사용할 수 없게 되며 두 기기 모두 이 Wi-Fi에 연결되어 있어야 합니다.",
    "The direction the colours are laid out along.":
      "색상을 배치하는 방향입니다.",
    "The icon is optional, assignment colours are set on each task, and everything here stays on this computer.":
      "아이콘은 선택 사항이며, 과제 색상은 각 할 일에서 설정하고 여기의 모든 내용은 이 컴퓨터에 저장됩니다.",
    "The order inside each group.": "각 그룹 안의 순서입니다.",
    "The page Daymap shows when it starts.": "Daymap을 시작할 때 표시하는 페이지입니다.",
    "The timetable opens in Day view unless you ask it to remember the last view. Task filters, sorting and grouping, and message previews live here too.":
      "시간표는 마지막 보기를 기억하도록 설정하지 않는 한 일 보기로 열립니다. 할 일 필터, 정렬, 그룹과 메시지 미리 보기도 여기에 있습니다.",
    "Theme": "테마",
    "These overrides stay on this computer and are not sent to Daymap. Your school and Daymap still see the original status.":
      "이 변경 사항은 이 컴퓨터에 저장되며 Daymap에 전송되지 않습니다. 학교와 Daymap에는 원래 상태가 표시됩니다.",
    "This account opens without the {biometric} prompt.":
      "이 계정은 {biometric} 확인 없이 열립니다.",
    "This account's saved sign-in will be removed. Other saved accounts stay signed in.":
      "이 계정의 저장된 로그인이 제거됩니다. 다른 저장된 계정은 로그인 상태로 남습니다.",
    "This is an app unlock, not extra keychain encryption. Your saved Daymap tokens stay in the {keychain} keychain.":
      "앱 잠금 해제이며 키체인 암호화가 추가되는 것은 아닙니다. 저장된 Daymap 토큰은 {keychain} 키체인에 남습니다.",
    "This signs you out and removes your saved session from the operating system keychain. Offline dashboard, messages, timetable and assignment data will also be deleted. Your Daymap account is not affected.":
      "로그아웃하고 운영체제 키체인에서 저장된 세션을 제거합니다. 오프라인 대시보드, 메시지, 시간표, 과제 데이터도 삭제됩니다. Daymap 계정에는 영향이 없습니다.",
    "This will close the sample dashboard.": "샘플 대시보드를 닫습니다.",
    "Turn the switch off to share one appearance across both portals again. Your appearance stays on this computer.":
      "스위치를 끄면 두 포털이 다시 하나의 모양을 공유합니다. 모양은 이 컴퓨터에 저장됩니다.",
    "Unlink": "연결 해제",
    "Unlock": "잠금 해제",
    "Unmute {name}": "{name} 숨김 해제",
    "Upcoming": "예정",
    "Update alerts": "업데이트 알림",
    "Update download progress": "업데이트 다운로드 진행률",
    "Updates": "업데이트",
    "Use a picture from this device. It is cropped to a circle and stays on this computer.":
      "이 기기의 사진을 사용합니다. 원형으로 잘리고 이 컴퓨터에 저장됩니다.",
    "Used behind your initials instead of the default gradient.":
      "기본 그라디언트 대신 이니셜 뒤에 사용합니다.",
    "User ID": "사용자 ID",
    "Version {version} is available": "버전 {version} 사용 가능",
    "View defaults": "보기 기본값",
    "Week": "주",
    "Which tasks Tasks opens on.": "할 일을 열 때 표시할 할 일입니다.",
    "With contact caching off, names are requested from Daymap on each search, the same way the Daymap website does it.":
      "연락처 캐시가 꺼져 있으면 Daymap 웹사이트처럼 검색할 때마다 Daymap에 이름을 요청합니다.",
    "You're on the latest version.": "최신 버전을 사용 중입니다.",
    "Your data stays in place.": "데이터는 그대로 유지됩니다.",
    "Your guest session will end and nothing is kept.":
      "게스트 세션이 끝나고 아무것도 보관되지 않습니다.",
    "Your own extensions": "내 확장자",
    "Your own picture": "내 사진",
    "Your school picture, loaded once and kept on this computer. A picture you choose below takes its place.":
      "학교 사진이며 한 번 불러와 이 컴퓨터에 보관합니다. 아래에서 고른 사진이 있으면 대신 사용합니다.",
    "{classes} and {assignments} set.": "{classes} 및 {assignments} 설정됨.",
    "{count} assignment": "{count}개 과제",
    "{count} cached file": "{count}개 캐시 파일",
    "{count} class": "{count}개 수업",
    "{count} class name": "{count}개 수업 이름",
    "{count} colour": "{count}가지 색상",
    "{count} COLOURS": "{count}가지 색상",
    "{count} CUSTOM": "사용자 지정 {count}개",
    "{count} HIDDEN": "{count}개 숨김",
    "{count} icon": "{count}개 아이콘",
    "{count} muted class": "{count}개 숨긴 수업",
    "{count} new": "새 {count}개",
    "{count} sender tagged on this computer": "이 컴퓨터에서 태그한 보낸 사람 {count}명",
    "{count} SET": "{count}개 설정",
    "{count} TAGGED": "{count}개 태그",
    "{count} task hidden locally": "로컬에서 숨긴 할 일 {count}개",
    "{count} task marked not overdue": "기한 지남 아님으로 표시한 할 일 {count}개",
    "{count} teacher name": "{count}개 교사 이름",
    "{count} updated": "{count}개 업데이트",
    "{extension} colour": "{extension} 색상",
    "{group} colour": "{group} 색상",
    "{hours} h ago": "{hours}시간 전",
    "{minutes} min ago": "{minutes}분 전",
    "{name} paired. Changes and account lists now follow between the two devices.":
      "{name}과(와) 페어링했습니다. 이제 두 기기 사이에서 변경 사항과 계정 목록이 동기화됩니다.",
    "{shown} of {total}": "{total}개 중 {shown}개",
    "{subjects} teacher": "{subjects} 교사",
  },
  ru: {
    "Overview": "Обзор",
    "Tasks": "Задачи",
    "Messages": "Сообщения",
    "Notices": "Объявления",
    "Timetable": "Расписание",
    "Due soon": "Скоро срок",
    "Unread": "Непрочитанные",
    "Tasks due in the next seven days.": "Задачи со сроком в ближайшие семь дней.",
    "Tasks Daymap lists as overdue.": "Задачи, которые Daymap считает просроченными.",
    "Messages you have not opened yet.": "Сообщения, которые вы ещё не открывали.",
    "School bulletins and announcements.": "Школьные объявления и новости.",
    "6-digit code": "6-значный код",
    "A background is a gradient or picture behind the app; it does not change the theme's panel or text colours. It continues behind every view — Overview, Tasks, Messages, Notices, Timetable and Appearance — and by default it shows in the main area only.":
      "Фон — это градиент или изображение за приложением; он не меняет цвета панелей и текста темы. Он продолжается за всеми экранами — Обзор, Задачи, Сообщения, Объявления, Расписание и Оформление — и по умолчанию виден только в основной области.",
    "A background needs plain panels underneath, so only System, Light and Dark are available while one is on. Remove the background to use a colour theme.":
      "Для фона нужны однотонные панели, поэтому при включённом фоне доступны только «Системная», «Светлая» и «Тёмная». Удалите фон, чтобы использовать цветную тему.",
    "A configuration is only ever sent to the device you choose, and only replaces the local setup — your Daymap account is untouched.":
      "Конфигурация отправляется только на выбранное вами устройство и заменяет только настройки этого устройства — ваш аккаунт Daymap остаётся нетронутым.",
    "A guest session ends when you sign out or close the app. Nothing is saved.":
      "Гостевой сеанс заканчивается, когда вы выходите или закрываете приложение. Ничего не сохраняется.",
    "A theme sets the app's colours: panels, text, borders and buttons. System follows your Mac; Light and Dark override it. Colour themes paint a soft gradient across the window with frosted panels on top.":
      "Тема задаёт цвета приложения: панелей, текста, рамок и кнопок. «Системная» следует Mac; «Светлая» и «Тёмная» её переопределяют. Цветные темы рисуют мягкий градиент на окне и полупрозрачные панели поверх.",
    "A wallpaper from this device. It is resized, kept on this computer and never uploaded.":
      "Обои с этого устройства. Изображение уменьшается, хранится на этом компьютере и никуда не загружается.",
    "About": "О приложении",
    "Accent colour": "Акцентный цвет",
    "Account list is up to date. The other device gets any missing accounts in a moment.":
      "Список аккаунтов актуален. Недостающие аккаунты скоро придут на другое устройство.",
    "Accounts": "Аккаунты",
    "Accounts saved on this device. Each keeps its own sign-in and offline data, so switching never mixes them. Use the {biometric} switch to choose which accounts ask for it when opened. Accounts shared from a paired device show Sign in needed until you sign in on this device.":
      "Аккаунты, сохранённые на этом устройстве. У каждого свой вход и офлайн-данные, поэтому переключение ничего не смешивает. Переключателем «{biometric}» выберите, какие аккаунты запрашивать при открытии. Аккаунты с привязанного устройства показывают «Требуется вход», пока вы не войдёте на этом устройстве.",
    "Accounts synced: {parts}.": "Аккаунты синхронизированы: {parts}.",
    "Add colour": "Добавить цвет",
    "Add extension": "Добавить расширение",
    "Add {portal} account": "Добавить аккаунт {portal}",
    "Address": "Адрес",
    "Advanced": "Дополнительно",
    "Advanced gradient": "Расширенный градиент",
    "All": "Все",
    "An unofficial native client that talks to your school's own Daymap service. It is not affiliated with Daymap or your school. Everything you see comes from the account you sign in with.":
      "Неофициальный нативный клиент, который подключается к школьному сервису Daymap. Он не связан с Daymap и вашей школой. Всё, что вы видите, берётся из аккаунта, в который вы вошли.",
    "Announcing this device's newest configuration…":
      "Объявляем новейшую конфигурацию этого устройства…",
    "Appearance": "Оформление",
    "Appearance stays on this computer and is never sent to Canvas or Daymap.":
      "Оформление хранится на этом компьютере и никогда не отправляется в Canvas или Daymap.",
    "Applied the configuration from {from}{summary}.":
      "Применена конфигурация от {from}{summary}.",
    "Applies a configuration exported on another device.":
      "Применяет конфигурацию, экспортированную на другом устройстве.",
    "Apply": "Применить",
    "Applying it replaces the colours, names and picture set on this device.":
      "Применение заменит цвета, имена и изображение, заданные на этом устройстве.",
    "Avatar colour": "Цвет аватара",
    "Background": "Фон",
    "Background blur": "Размытие фона",
    "Background dim": "Затемнение фона",
    "Background fit": "Вписывание фона",
    "biometrics": "биометрия",
    "Blur": "Размытие",
    "Build a gradient from up to five colours. Each colour has a place on screen, the rotation lays them out in a new direction, and blur softens the joins so they blend.":
      "Соберите градиент из пяти цветов. У каждого цвета своё место на экране, вращение задаёт направление, а размытие смягчает переходы.",
    "Buttons, links and highlights. Leave it unset to use the theme's own accent.":
      "Кнопки, ссылки и выделения. Оставьте пустым, чтобы использовать акцентный цвет темы.",
    "Cache contacts": "Кэшировать контакты",
    "Cache content": "Кэшировать содержимое",
    "Cache files under 2 MB": "Кэшировать файлы до 2 МБ",
    "Caching": "Кэширование",
    "Cancel": "Отмена",
    "Canvas appearance": "Оформление Canvas",
    "Canvas assignment, course and personal files up to 2 MB, downloaded in the background and kept for offline download.":
      "Файлы Canvas (задания, курсы и личные) до 2 МБ скачиваются в фоне и хранятся для офлайн-скачивания.",
    "Canvas has its own theme, colours, background and interface settings. Changes here stay in Canvas and do not change Daymap.":
      "У Canvas свои тема, цвета, фон и настройки интерфейса. Изменения здесь остаются в Canvas и не меняют Daymap.",
    "Canvas keeps its own appearance until a Daymap account is connected. Sign in to Daymap to share the theme and colours between the two portals.":
      "Canvas сохраняет своё оформление, пока не подключён аккаунт Daymap. Войдите в Daymap, чтобы делиться темой и цветами между порталами.",
    "Canvas uses Daymap's theme, colours, background and interface settings. Changes here also apply to Daymap.":
      "Canvas использует тему, цвета, фон и настройки интерфейса Daymap. Изменения здесь применяются и к Daymap.",
    "Canvas · {instance}": "Canvas · {instance}",
    "Change picture": "Сменить изображение",
    "Change the name and avatar Canvas shows on this computer. Canvas still sees your real details.":
      "Изменить имя и аватар, которые Canvas показывает на этом компьютере. Canvas по-прежнему видит ваши настоящие данные.",
    "Change the name and avatar Daymap shows on this computer. Your school and Daymap still see your real details.":
      "Изменить имя и аватар, которые Daymap показывает на этом компьютере. Школа и Daymap по-прежнему видят ваши настоящие данные.",
    "Check for updates": "Проверить обновления",
    "Checking how much space the cache uses…": "Проверяем, сколько места занимает кэш…",
    "Checking paired devices for accounts…": "Проверяем аккаунты на привязанных устройствах…",
    "Checking…": "Проверка…",
    "Checks the latest GitHub release when Daymap starts. The update banner only appears when Update alerts is on.":
      "Daymap проверяет последний релиз GitHub при запуске. Баннер обновления появляется только при включённых уведомлениях об обновлениях.",
    "Choose a configuration file": "Выбрать файл конфигурации",
    "Choose background picture": "Выбрать фоновое изображение",
    "Choose file": "Выбрать файл",
    "Choose how often the dashboard refreshes.": "Выберите, как часто обновлять панель.",
    "Choose picture": "Выбрать изображение",
    "Choose profile picture": "Выбрать фото профиля",
    "Choose whether reopening this account asks for {biometric} before restoring the saved session. Each saved account has its own choice; the switch here controls the one open now.":
      "Выберите, запрашивать ли {biometric} при повторном открытии аккаунта перед восстановлением сеанса. У каждого сохранённого аккаунта свой выбор; переключатель здесь управляет текущим.",
    "Choose which summary cards sit at the top of Overview. All four are on by default, and the cards keep this order whichever are shown.":
      "Выберите, какие сводные карточки показывать вверху Обзора. По умолчанию включены все четыре, и карточки сохраняют этот порядок.",
    "Class": "Класс",
    "Class name or code": "Название или код класса",
    "Class names and colours": "Названия и цвета классов",
    "Class to mute": "Класс для скрытия",
    "Classes appear here after a refresh.": "Классы появятся здесь после обновления.",
    "Clear all": "Очистить всё",
    "Clear all data": "Удалить все данные",
    "Clear cache": "Очистить кэш",
    "Clear contact search": "Очистить поиск контактов",
    "Clear keychain and cache": "Очистить связку ключей и кэш",
    "Clear keychain and cache?": "Очистить связку ключей и кэш?",
    "Clear offline data": "Очистить офлайн-данные",
    "Clear offline data?": "Очистить офлайн-данные?",
    "Clear the saved copy of Daymap and Canvas data if it looks out of date.":
      "Очистите сохранённую копию данных Daymap и Canvas, если она устарела.",
    "Clearing…": "Очистка…",
    "Collapse the sidebar to its icons and choose whether counts show beside pages. Appearance and Settings stay pinned at the bottom.":
      "Сверните боковую панель до значков и выберите, показывать ли счётчики рядом со страницами. Оформление и Настройки закреплены внизу.",
    "Collapse the sidebar to its icons, hide pages you don't use, and choose the page Daymap opens on. Appearance and Settings stay pinned at the bottom.":
      "Сверните боковую панель до значков, скройте ненужные страницы и выберите страницу, которая открывается в Daymap. Оформление и Настройки закреплены внизу.",
    "Collapsed sidebar": "Свёрнутая боковая панель",
    "Colour for {name}": "Цвет для {name}",
    "Colour themes": "Цветные темы",
    "Colour {number} position": "Позиция цвета {number}",
    "Coloured on its own": "Отдельный цвет",
    "Comfortable": "Просторный",
    "Compact": "Компактный",
    "Compact fits more rows on screen.":
      "В компактном режиме на экран помещается больше строк.",
    "Compact rows": "Компактные строки",
    "Completed": "Выполнено",
    "Configuration from {from}": "Конфигурация от {from}",
    "Configuration imported from the file{summary}.":
      "Конфигурация импортирована из файла{summary}.",
    "Configuration sent to {address}.": "Конфигурация отправлена на {address}.",
    "Contact search is available in the desktop app.":
      "Поиск контактов доступен в настольном приложении.",
    "Course names and colours": "Названия и цвета курсов",
    "Courses appear here after a refresh.": "Курсы появятся здесь после обновления.",
    "Current background picture": "Текущее фоновое изображение",
    "Currently showing the name {portal} returns: “{name}”.":
      "Показано имя, которое возвращает {portal}: «{name}».",
    "CUSTOM": "СВОЁ",
    "Dashboard refresh": "Обновление панели",
    "Dashboard, timetable weeks, class overviews with attendance, lesson files, tasks, messages and class notes.":
      "Панель, недели расписания, обзор классов с посещаемостью, файлы уроков, задачи, сообщения и заметки классов.",
    "Date": "Дата",
    "Day": "День",
    "Daymap and Canvas keep content on this device so they open without a connection. Daymap saves every timetable week, class overview, lesson file list and assignment it receives, and while nothing else is happening it also fills in the weeks around today. Canvas saves its dashboard, messages and file lists, and small files can be kept for offline download. Turning a switch off deletes what is already saved for it and stops it being saved again. Your accounts are not affected.":
      "Daymap и Canvas хранят содержимое на этом устройстве, чтобы открываться без подключения. Daymap сохраняет каждую неделю расписания, обзор класса, список файлов урока и задание, а когда ничего не происходит, заполняет и недели вокруг сегодняшнего дня. Canvas сохраняет панель, сообщения и списки файлов, а небольшие файлы можно хранить для офлайн-скачивания. Выключение переключателя удаляет сохранённое для него и прекращает дальнейшее сохранение. Ваши аккаунты не затрагиваются.",
    "Daymap and Canvas keep your last dashboard, messages, assignment details, timetable weeks, Canvas pages and cached files on this device so they open without a connection, and pages saved in the current run are shown without asking again. The reload button fetches everything fresh, starting with the page you are on. Sign-in tokens are stored separately in the operating system keychain and are not affected.":
      "Daymap и Canvas хранят последнюю панель, сообщения, детали заданий, недели расписания, страницы Canvas и кэшированные файлы на этом устройстве, чтобы открываться без подключения; страницы, сохранённые в текущем запуске, показываются без повторного запроса. Кнопка обновления загружает всё заново, начиная с текущей страницы. Токены входа хранятся отдельно в связке ключей операционной системы и не затрагиваются.",
    "Daymap asks for {biometric}, or your {fallback} as a fallback, when reopening this account.":
      "При повторном открытии аккаунта Daymap запросит {biometric} или ваш {fallback} как запасной вариант.",
    "Daymap can mark work as overdue after it was handed in, or for a class you no longer take. Mute that class here, or mark a single task as not overdue from its task page.":
      "Daymap может помечать как просроченные уже сданные работы или работы класса, который вы больше не посещаете. Скройте такой класс здесь или отметьте отдельную задачу как не просроченную на её странице.",
    "Daymap checks for new tasks, messages and notices while the app is open.":
      "Daymap проверяет новые задачи, сообщения и объявления, пока приложение открыто.",
    "Daymap didn't return a picture for this account, so the initials are used.":
      "Daymap не вернул изображение для этого аккаунта, поэтому показаны инициалы.",
    "Daymap for {platform} {version}": "Daymap для {platform} {version}",
    "Daymap profile picture": "Фото профиля Daymap",
    "Daymap {version}": "Daymap {version}",
    "Default task filter": "Фильтр задач по умолчанию",
    "Default task grouping": "Группировка задач по умолчанию",
    "Default task sorting": "Сортировка задач по умолчанию",
    "Delete tile": "Удалить плитку",
    "Delete {name}": "Удалить {name}",
    "Density": "Плотность",
    "Dim": "Затемнение",
    "Discard": "Отклонить",
    "Display name": "Отображаемое имя",
    "Display name for {name}": "Отображаемое имя для {name}",
    "Download": "Скачать",
    "Download and open the installer from here.":
      "Скачайте и откройте установщик отсюда.",
    "Download update": "Скачать обновление",
    "Downloading to your Downloads folder.": "Скачивание в папку «Загрузки».",
    "Downloading {percent}%": "Скачивание {percent}%",
    "Downloading…": "Скачивание…",
    "Downloads keep their type: when Daymap lists a file without an extension, the app adds the one Daymap reports before saving it. Badge colours stay on this computer.":
      "При скачивании сохраняется тип файла: если Daymap показывает файл без расширения, приложение добавляет расширение, которое сообщает Daymap. Цвета значков хранятся на этом компьютере.",
    "Due date": "Срок сдачи",
    "Dyslexia-friendly": "Для дислексии",
    "Dyslexia-friendly uses Atkinson Hyperlegible with looser letter and word spacing.":
      "Шрифт для дислексии использует Atkinson Hyperlegible с увеличенными интервалами между буквами и словами.",
    "Enter a code": "Введите код",
    "Every 15 minutes": "Каждые 15 минут",
    "Every 30 minutes": "Каждые 30 минут",
    "Every 5 minutes": "Каждые 5 минут",
    "Every minute": "Каждую минуту",
    "Exit preview": "Выйти из предпросмотра",
    "Exit sample data": "Выйти из образца",
    "Exit sample data?": "Выйти из образца?",
    "Export": "Экспорт",
    "Export to a file": "Экспортировать в файл",
    "Extension to colour": "Расширение для цвета",
    "Extra large": "Очень большой",
    "File badge preview": "Предпросмотр значков файлов",
    "File types": "Типы файлов",
    "Files in Tasks, the timetable and a class page carry a small badge with their extension, and each kind of file has a colour of its own. Pick a colour and the preview below changes straight away.":
      "У файлов в Задачах, расписании и на странице класса есть небольшой значок с расширением, и у каждого типа свой цвет. Выберите цвет — и предпросмотр ниже сразу изменится.",
    "Fill the window": "Заполнить окно",
    "Fill the window, or show the whole picture with edges.":
      "Заполнить окно или показать всё изображение с полями.",
    "Finds a device showing Receive, then sends this device's setup.":
      "Находит устройство, на котором открыт приём, и отправляет настройки этого устройства.",
    "Fit": "Вписывание",
    "Font": "Шрифт",
    "Full-window background": "Фон на всё окно",
    "GITHUB RELEASES": "РЕЛИЗЫ GITHUB",
    "Give Canvas its own theme and colours instead of sharing them with Daymap.":
      "Дайте Canvas свои тему и цвета вместо общих с Daymap.",
    "Gradient blur": "Размытие градиента",
    "Gradient colour {number}": "Цвет градиента {number}",
    "Gradient rotation": "Поворот градиента",
    "Gradient {number}": "Градиент {number}",
    "Gradients stay on this computer. Text and panel contrast switch automatically between light and dark depending on the colours you pick.":
      "Градиенты хранятся на этом компьютере. Контраст текста и панелей автоматически переключается между светлым и тёмным в зависимости от выбранных цветов.",
    "Group tasks by date or by class.": "Группировать задачи по дате или классу.",
    "Guest": "Гость",
    "GUEST": "ГОСТЬ",
    "Guest session · nothing is saved": "Гостевой сеанс · ничего не сохраняется",
    "Hide {name}": "Скрыть {name}",
    "How much of each message appears in the list.":
      "Сколько каждого сообщения видно в списке.",
    "How much the theme's surface colour veils the picture.":
      "Насколько цвет поверхности темы перекрывает изображение.",
    "Icon for {name}": "Значок для {name}",
    "Import from a file": "Импортировать из файла",
    "Interface": "Интерфейс",
    "Interface density": "Плотность интерфейса",
    "It carries no names, colours or overdue rules.":
      "В ней нет имён, цветов или правил просрочки.",
    "It carries {parts}.": "В ней: {parts}.",
    "just now": "только что",
    "Keychain and offline cache": "Связка ключей и офлайн-кэш",
    "Large": "Большой",
    "Last synced {time}.": "Последняя синхронизация: {time}.",
    "Listening for a device sending its configuration…":
      "Ожидание устройства, отправляющего конфигурацию…",
    "Listens on your Wi-Fi and asks before replacing anything here.":
      "Слушает вашу сеть Wi-Fi и спрашивает перед заменой данных здесь.",
    "Load my Daymap profile picture": "Загрузить моё фото профиля Daymap",
    "Load picture": "Загрузить изображение",
    "Loading your picture from Daymap…": "Загрузка изображения из Daymap…",
    "Loading…": "Загрузка…",
    "Local display name": "Локальное отображаемое имя",
    "Local profile": "Локальный профиль",
    "Looking for another device on your Wi-Fi…":
      "Поиск другого устройства в вашей сети Wi-Fi…",
    "Looking…": "Поиск…",
    "Mac password": "Пароль Mac",
    "Makes the frosted theme panels opaque for easier reading.":
      "Делает полупрозрачные панели темы непрозрачными для удобного чтения.",
    "Manually": "Вручную",
    "Marked not overdue": "Отмечено как не просроченное",
    "Medium": "Средний",
    "Message names and colours": "Имена и цвета отправителей",
    "Message previews": "Предпросмотр сообщений",
    "Message senders": "Отправители сообщений",
    "Monospace": "Моноширинный",
    "Move {name} down": "Переместить {name} вниз",
    "Move {name} up": "Переместить {name} вверх",
    "Mute class": "Скрыть класс",
    "Muted classes": "Скрытые классы",
    "Name": "Имя",
    "Names and colours stay on this computer and are not sent to {portal}.":
      "Имена и цвета хранятся на этом компьютере и не отправляются в {portal}.",
    "No classes muted yet.": "Пока нет скрытых классов.",
    "No conversation senders yet. Names and colours appear here after a refresh.":
      "Пока нет отправителей бесед. Имена и цвета появятся здесь после обновления.",
    "No matching contacts.": "Подходящих контактов нет.",
    "No other senders yet. Names and colours appear here after a refresh.":
      "Пока нет других отправителей. Имена и цвета появятся здесь после обновления.",
    "No paired device answered yet. Keep both apps open; accounts follow when it answers.":
      "Ни одно привязанное устройство пока не ответило. Держите оба приложения открытыми; аккаунты придут, когда оно ответит.",
    "No saved {portal} accounts.": "Нет сохранённых аккаунтов {portal}.",
    "None": "Нет",
    "NOT AVAILABLE WITH A BACKGROUND": "НЕДОСТУПНО С ФОНОМ",
    "NOT SHARED": "НЕ ОБЩЕЕ",
    "Off, so the initials are used and Daymap is never asked for a picture.":
      "Выключено, поэтому используются инициалы и Daymap не запрашивает фото.",
    "Off, so the timetable always opens in Day view.":
      "Выключено, поэтому расписание всегда открывается в режиме дня.",
    "Offline data": "Офлайн-данные",
    "Offline data cleared.": "Офлайн-данные очищены.",
    "On the other device: Settings → Paired devices → Enter a code, then type":
      "На другом устройстве: Настройки → Привязанные устройства → Введите код, затем введите",
    "on this device": "на этом устройстве",
    "On, the background continues behind the sidebar and top bar. Off, it stays in the main area. This is off by default.":
      "Включено — фон продолжается за боковой панелью и верхней строкой. Выключено — остаётся в основной области. По умолчанию выключено.",
    "One device shows six digits, the other one types them in.":
      "Одно устройство показывает шесть цифр, на другом их вводят.",
    "OPEN": "ОТКРЫТ",
    "Open Daymap in browser": "Открыть Daymap в браузере",
    "Open on": "Открывать на странице",
    "Open the release page in your browser to get it.":
      "Откройте страницу релиза в браузере, чтобы получить его.",
    "Opening installer…": "Открытие установщика…",
    "Opening the installer. Daymap will quit.":
      "Открывает установщик. Daymap закроется.",
    "Opens in {view} view, the last one you used.":
      "Открывается в режиме «{view}», последнем использованном.",
    "Optional icon": "Необязательный значок",
    "Overdue": "Просрочено",
    "Overdue work": "Просроченные работы",
    "Overview cards": "Карточки обзора",
    "Page to open on": "Страница при запуске",
    "Pages": "Страницы",
    "Pair": "Привязать",
    "Pair another device": "Привязать другое устройство",
    "Pair this device ({device}) with another device running Daymap on the same Wi-Fi. Once two devices are paired, a teacher or class you rename, a colour, theme or overdue rule you change on one of them appears on the other whenever both apps are open. Paired devices also share their account list: an account signed in on the newest device appears on the other device as Sign in needed until you sign in there. Sign-in tokens, passwords and anything from Daymap itself are never sent.":
      "Привяжите это устройство ({device}) к другому устройству с Daymap в той же сети Wi-Fi. После привязки переименованный учитель или класс, изменённые цвет, тема или правило просрочки появятся на другом устройстве, когда оба приложения открыты. Привязанные устройства также делятся списком аккаунтов: аккаунт, в который вошли на новейшем устройстве, появится на другом как «Требуется вход», пока вы не войдёте там. Токены входа, пароли и данные самого Daymap никогда не отправляются.",
    "Pair with a code": "Привязать по коду",
    "Paired devices": "Привязанные устройства",
    "Paired. Changes follow once both apps are open.":
      "Привязано. Изменения придут, когда оба приложения будут открыты.",
    "Pairing code": "Код привязки",
    "passcode": "код-пароль",
    "Portal": "Портал",
    "Preparing…": "Подготовка…",
    "PREVIEW": "ПРЕДПРОСМОТР",
    "Preview text": "Текст предпросмотра",
    "Preview uses sample data and its own appearance. Leave preview to share appearance with Daymap.":
      "Предпросмотр использует образец данных и своё оформление. Выйдите из предпросмотра, чтобы делиться оформлением с Daymap.",
    "Profile picture": "Фото профиля",
    "Receive configuration": "Принять конфигурацию",
    "Receive from another device": "Получить с другого устройства",
    "Received a configuration from {from}.": "Получена конфигурация от {from}.",
    "Reduce motion": "Уменьшить движение",
    "Reduce transparency": "Уменьшить прозрачность",
    "Refresh": "Обновление",
    "Refresh interval": "Интервал обновления",
    "Refresh only runs while Daymap is open. You can also refresh from the top bar.":
      "Обновление работает только при открытом Daymap. Также можно обновить из верхней строки.",
    "Refreshing…": "Обновление…",
    "Remember task view": "Запоминать вид задач",
    "Remember timetable view": "Запоминать вид расписания",
    "Remove": "Удалить",
    "Remove colour {number}": "Удалить цвет {number}",
    "Remove the saved session from the operating system keychain and delete all offline dashboard, message, timetable and assignment data from this computer.":
      "Удалить сохранённый сеанс из связки ключей операционной системы и все офлайн-данные панели, сообщений, расписания и заданий с этого компьютера.",
    "Remove {extension}": "Удалить {extension}",
    "Removes transitions and animated spinners where possible.":
      "Убирает переходы и анимированные индикаторы загрузки, где возможно.",
    "Rename a class on this computer, give it an optional emoji or letter, and choose the colour it uses in the timetable, task lists and overview. Daymap still sees the original name.":
      "Переименуйте класс на этом компьютере, добавьте эмодзи или букву и выберите цвет для расписания, списков задач и обзора. Daymap по-прежнему видит исходное название.",
    "Rename a course on this computer, give it an optional emoji or letter, and choose the colour it uses in Canvas tasks, courses and overview. Canvas still sees the original name.":
      "Переименуйте курс на этом компьютере, добавьте эмодзи или букву и выберите цвет для заданий, курсов и обзора Canvas. Canvas по-прежнему видит исходное название.",
    "Rename the people who appear in your Canvas conversations and give each one a colour.":
      "Переименуйте людей в беседах Canvas и назначьте каждому цвет.",
    "Rename the teachers and senders who appear in your messages, and give each one a colour. Search for anyone else Daymap knows.":
      "Переименуйте учителей и отправителей в сообщениях и назначьте каждому цвет. Найдите любого другого, кого знает Daymap.",
    "Reopen Tasks with the filter, sort and grouping you last used.":
      "При повторном открытии Задач сохранять последние фильтр, сортировку и группировку.",
    "REORDER OR HIDE": "ПОРЯДОК ИЛИ СКРЫТЬ",
    "Require {biometric}": "Требовать {biometric}",
    "Require {biometric} for {name}": "Требовать {biometric} для {name}",
    "Reset": "Сбросить",
    "Reset colours": "Сбросить цвета",
    "Reset gradient": "Сбросить градиент",
    "Reset local profile": "Сбросить локальный профиль",
    "Reset saved data": "Сбросить сохранённые данные",
    "Restore all": "Восстановить все",
    "Restores the Daymap name and default avatar, and clears colours, class and teacher names.":
      "Возвращает имя Daymap и стандартный аватар и очищает цвета, имена классов и учителей.",
    "Restores the default name and avatar, and clears colours, course and sender names.":
      "Возвращает стандартные имя и аватар и очищает цвета, имена курсов и отправителей.",
    "Role": "Роль",
    "Rotation": "Поворот",
    "Rounded": "Округлый",
    "Sample": "Образец",
    "SAMPLE DATA": "ОБРАЗЕЦ ДАННЫХ",
    "Sample data": "Образец данных",
    "Sample School": "Школа из образца",
    "Save": "Сохранить",
    "Save as tile": "Сохранить как плитку",
    "Saved": "Сохранено",
    "Saved colours": "Сохранённые цвета",
    "Saved dashboard, messages, assignment details and timetable weeks will be removed from this computer. Your Daymap account and sign-in are not affected.":
      "Сохранённые панель, сообщения, детали заданий и недели расписания будут удалены с этого компьютера. Ваш аккаунт Daymap и вход не затрагиваются.",
    "Saved gradient name": "Имя сохранённого градиента",
    "Saved offline data": "Сохранённые офлайн-данные",
    "Saved on this computer for this Daymap account. Nothing here is sent to Daymap.":
      "Хранится на этом компьютере для этого аккаунта Daymap. Ничего отсюда не отправляется в Daymap.",
    "Saved on this computer. Nothing here is sent to Canvas or Daymap.":
      "Хранится на этом компьютере. Ничего отсюда не отправляется в Canvas или Daymap.",
    "Saved to {path}": "Сохранено в {path}",
    "Saves a JSON file you can move to another device.":
      "Сохраняет файл JSON, который можно перенести на другое устройство.",
    "Scales the interface without moving anything out of place.":
      "Масштабирует интерфейс, не сдвигая элементы.",
    "School": "Школа",
    "School code": "Код школы",
    "Search contacts by name (minimum 3 characters)":
      "Поиск контактов по имени (не менее 3 символов)",
    "Search contacts for a colour": "Найти контакт для цвета",
    "Send configuration": "Отправить конфигурацию",
    "Send once or use a file": "Отправить один раз или через файл",
    "Send the theme, colours, class and teacher names, display name and picture from this device to another one running Daymap on the same Wi-Fi. A file does the same job when the devices aren't on the same network. Nothing from Daymap itself travels either way.":
      "Отправьте тему, цвета, имена классов и учителей, отображаемое имя и изображение с этого устройства на другое с Daymap в той же сети Wi-Fi. Если устройства не в одной сети, то же сделает файл. Данные самого Daymap не передаются.",
    "Send to another device": "Отправить на другое устройство",
    "SEPARATE": "РАЗДЕЛЬНО",
    "Separate Canvas appearance": "Отдельное оформление Canvas",
    "Serif": "С засечками",
    "Session": "Сеанс",
    "Settings": "Настройки",
    "Settings sections": "Разделы настроек",
    "SHARED": "ОБЩЕЕ",
    "Show a code": "Показать код",
    "Show icons only until you expand it again.":
      "Показывать только значки, пока снова не развернуть.",
    "Show overdue and unread counts beside the pages.":
      "Показывать рядом со страницами счётчики просрочки и непрочитанных.",
    "Show the whole picture": "Показать всё изображение",
    "Show {name}": "Показать {name}",
    "Show {name} card": "Показать карточку «{name}»",
    "Showing “{name}” instead of “{original}”.":
      "Показано «{name}» вместо «{original}».",
    "Shows the update banner once for each new version, then stays quiet until a newer one is published. Off by default; a check here always answers.":
      "Показывает баннер обновления один раз для каждой новой версии и затем молчит до следующей. По умолчанию выключено; ручная проверка здесь всегда даёт ответ.",
    "Sidebar": "Боковая панель",
    "Sidebar badges": "Значки боковой панели",
    "Sign in": "Войти",
    "Sign in needed": "Требуется вход",
    "SIGN IN NEEDED": "ТРЕБУЕТСЯ ВХОД",
    "Sign out": "Выйти",
    "Sign Out": "Выйти",
    "Sign out of Canvas": "Выйти из Canvas",
    "Sign out of Canvas?": "Выйти из Canvas?",
    "Sign out of Daymap?": "Выйти из Daymap?",
    "Sign out of guest": "Выйти из гостевого режима",
    "Sign out of guest?": "Выйти из гостевого режима?",
    "Sign-in tokens are kept in the operating system keychain. Your password is never stored by this app.":
      "Токены входа хранятся в связке ключей операционной системы. Это приложение никогда не хранит ваш пароль.",
    "SIGNED IN": "ВЫПОЛНЕН ВХОД",
    "Signed in with Daymap": "Вход через Daymap выполнен",
    "Signing out removes only that account. Other saved accounts stay signed in.":
      "Выход удаляет только этот аккаунт. Другие сохранённые аккаунты остаются в системе.",
    "Signs you out and clears saved tokens plus cached Daymap data.":
      "Выполняет выход и очищает сохранённые токены и кэш Daymap.",
    "Small": "Маленький",
    "Softens the colours so they blend into each other.":
      "Смягчает цвета, чтобы они плавно переходили друг в друга.",
    "Softens the picture so panels and text stay readable.":
      "Смягчает изображение, чтобы панели и текст оставались читаемыми.",
    "Spacing and text size apply across the whole app. Reduced motion removes transitions, and reduced transparency makes panels solid instead of frosted.":
      "Отступы и размер текста применяются ко всему приложению. Уменьшение движения убирает переходы, а уменьшение прозрачности делает панели непрозрачными вместо полупрозрачных.",
    "Staff and student names used for recipient search.":
      "Имена сотрудников и учеников для поиска получателей.",
    "Stop": "Остановить",
    "Storage used": "Занято на устройстве",
    "Student": "Ученик",
    "Student ID": "ID ученика",
    "Subject only": "Только тема",
    "Switch": "Переключить",
    "Switch to Canvas": "Перейти в Canvas",
    "Switch to Daymap": "Перейти в Daymap",
    "SWITCH WITHOUT SIGNING OUT": "ПЕРЕКЛЮЧАТЬ БЕЗ ВЫХОДА",
    "Sync accounts": "Синхронизировать аккаунты",
    "Sync now": "Синхронизировать сейчас",
    "Syncing accounts…": "Синхронизация аккаунтов…",
    "System": "Системная",
    "Task filter": "Фильтр задач",
    "Task grouping": "Группировка задач",
    "Task sorting": "Сортировка задач",
    "Teacher": "Учитель",
    "Teachers in your subjects": "Учителя ваших предметов",
    "Text size": "Размер текста",
    "That picture couldn't be read.": "Не удалось прочитать изображение.",
    "The code stops working after two minutes, and both devices must be on this Wi-Fi.":
      "Код перестаёт работать через две минуты, и оба устройства должны быть в одной сети Wi-Fi.",
    "The direction the colours are laid out along.":
      "Направление, по которому располагаются цвета.",
    "The icon is optional, assignment colours are set on each task, and everything here stays on this computer.":
      "Значок необязателен, цвета заданий задаются для каждой задачи, и всё здесь хранится на этом компьютере.",
    "The order inside each group.": "Порядок внутри каждой группы.",
    "The page Daymap shows when it starts.": "Страница, которую Daymap показывает при запуске.",
    "The timetable opens in Day view unless you ask it to remember the last view. Task filters, sorting and grouping, and message previews live here too.":
      "Расписание открывается в режиме дня, пока вы не попросите запоминать последний вид. Фильтр, сортировка, группировка задач и предпросмотр сообщений тоже здесь.",
    "Theme": "Тема",
    "These overrides stay on this computer and are not sent to Daymap. Your school and Daymap still see the original status.":
      "Эти переопределения хранятся на этом компьютере и не отправляются в Daymap. Школа и Daymap по-прежнему видят исходный статус.",
    "This account opens without the {biometric} prompt.":
      "Этот аккаунт открывается без запроса {biometric}.",
    "This account's saved sign-in will be removed. Other saved accounts stay signed in.":
      "Сохранённый вход этого аккаунта будет удалён. Другие сохранённые аккаунты остаются в системе.",
    "This is an app unlock, not extra keychain encryption. Your saved Daymap tokens stay in the {keychain} keychain.":
      "Это разблокировка приложения, а не дополнительное шифрование связки ключей. Ваши токены Daymap остаются в связке ключей {keychain}.",
    "This signs you out and removes your saved session from the operating system keychain. Offline dashboard, messages, timetable and assignment data will also be deleted. Your Daymap account is not affected.":
      "Выполняет выход и удаляет сохранённый сеанс из связки ключей операционной системы. Офлайн-данные панели, сообщений, расписания и заданий также будут удалены. Ваш аккаунт Daymap не затрагивается.",
    "This will close the sample dashboard.": "Образец панели будет закрыт.",
    "Turn the switch off to share one appearance across both portals again. Your appearance stays on this computer.":
      "Выключите переключатель, чтобы снова делиться одним оформлением между порталами. Оформление остаётся на этом компьютере.",
    "Unlink": "Отвязать",
    "Unlock": "Разблокировка",
    "Unmute {name}": "Показать {name} снова",
    "Upcoming": "Предстоящие",
    "Update alerts": "Уведомления об обновлениях",
    "Update download progress": "Ход скачивания обновления",
    "Updates": "Обновления",
    "Use a picture from this device. It is cropped to a circle and stays on this computer.":
      "Использует изображение с этого устройства. Оно обрезается в круг и остаётся на этом компьютере.",
    "Used behind your initials instead of the default gradient.":
      "Используется фоном для инициалов вместо стандартного градиента.",
    "User ID": "ID пользователя",
    "Version {version} is available": "Доступна версия {version}",
    "View defaults": "Вид по умолчанию",
    "Week": "Неделя",
    "Which tasks Tasks opens on.": "Какие задачи открываются в разделе Задачи.",
    "With contact caching off, names are requested from Daymap on each search, the same way the Daymap website does it.":
      "Когда кэш контактов выключен, имена запрашиваются у Daymap при каждом поиске, как на сайте Daymap.",
    "You're on the latest version.": "У вас последняя версия.",
    "Your data stays in place.": "Ваши данные останутся на месте.",
    "Your guest session will end and nothing is kept.":
      "Гостевой сеанс завершится, и ничего не сохранится.",
    "Your own extensions": "Свои расширения",
    "Your own picture": "Своё изображение",
    "Your school picture, loaded once and kept on this computer. A picture you choose below takes its place.":
      "Школьное фото: загружается один раз и хранится на этом компьютере. Выбранное ниже изображение заменяет его.",
    "{classes} and {assignments} set.": "Задано: {classes} и {assignments}.",
    "{count} assignment": {
      one: "{count} задание",
      few: "{count} задания",
      many: "{count} заданий",
      other: "{count} задания",
    },
    "{count} cached file": "Файлов в кэше: {count}",
    "{count} class": {
      one: "{count} класс",
      few: "{count} класса",
      many: "{count} классов",
      other: "{count} класса",
    },
    "{count} class name": {
      one: "{count} название класса",
      few: "{count} названия классов",
      many: "{count} названий классов",
      other: "{count} названия классов",
    },
    "{count} colour": {
      one: "{count} цвет",
      few: "{count} цвета",
      many: "{count} цветов",
      other: "{count} цвета",
    },
    "{count} COLOURS": "{count} ЦВЕТОВ",
    "{count} CUSTOM": "СВОИХ: {count}",
    "{count} HIDDEN": "СКРЫТО: {count}",
    "{count} icon": {
      one: "{count} значок",
      few: "{count} значка",
      many: "{count} значков",
      other: "{count} значка",
    },
    "{count} muted class": {
      one: "{count} скрытый класс",
      few: "{count} скрытых класса",
      many: "{count} скрытых классов",
      other: "{count} скрытых класса",
    },
    "{count} new": "НОВЫХ: {count}",
    "{count} sender tagged on this computer": "Отмечено отправителей: {count}",
    "{count} SET": "ЗАДАНО: {count}",
    "{count} TAGGED": "ОТМЕЧЕНО: {count}",
    "{count} task hidden locally": "Скрыто локально задач: {count}",
    "{count} task marked not overdue": "Не просрочено задач: {count}",
    "{count} teacher name": {
      one: "{count} имя учителя",
      few: "{count} имени учителей",
      many: "{count} имён учителей",
      other: "{count} имени учителей",
    },
    "{count} updated": "ОБНОВЛЕНО: {count}",
    "{extension} colour": "Цвет {extension}",
    "{group} colour": "Цвет {group}",
    "{hours} h ago": "{hours} ч назад",
    "{minutes} min ago": "{minutes} мин назад",
    "{name} paired. Changes and account lists now follow between the two devices.":
      "Устройство {name} привязано. Изменения и списки аккаунтов теперь синхронизируются между устройствами.",
    "{shown} of {total}": "{shown} из {total}",
    "{subjects} teacher": "{subjects} — учитель",
  },
  de: {
    "Overview": "Übersicht",
    "Tasks": "Aufgaben",
    "Messages": "Nachrichten",
    "Notices": "Mitteilungen",
    "Timetable": "Stundenplan",
    "Due soon": "Bald fällig",
    "Unread": "Ungelesen",
    "Tasks due in the next seven days.": "Aufgaben, die in den nächsten sieben Tagen fällig sind.",
    "Tasks Daymap lists as overdue.": "Aufgaben, die Daymap als überfällig listet.",
    "Messages you have not opened yet.": "Nachrichten, die du noch nicht geöffnet hast.",
    "School bulletins and announcements.": "Schulmitteilungen und Ankündigungen.",
    "6-digit code": "6-stelliger Code",
    "A background is a gradient or picture behind the app; it does not change the theme's panel or text colours. It continues behind every view — Overview, Tasks, Messages, Notices, Timetable and Appearance — and by default it shows in the main area only.":
      "Ein Hintergrund ist ein Farbverlauf oder Bild hinter der App; er ändert nicht die Panel- oder Textfarben des Designs. Er läuft hinter allen Ansichten weiter — Übersicht, Aufgaben, Nachrichten, Mitteilungen, Stundenplan und Darstellung — und erscheint standardmäßig nur im Hauptbereich.",
    "A background needs plain panels underneath, so only System, Light and Dark are available while one is on. Remove the background to use a colour theme.":
      "Ein Hintergrund braucht schlichte Panels darunter, deshalb sind bei aktivem Hintergrund nur System, Hell und Dunkel verfügbar. Entferne den Hintergrund, um ein Farbdesign zu nutzen.",
    "A configuration is only ever sent to the device you choose, and only replaces the local setup — your Daymap account is untouched.":
      "Eine Konfiguration wird immer nur an das von dir gewählte Gerät gesendet und ersetzt nur die Einstellungen auf diesem Gerät — dein Daymap-Konto bleibt unberührt.",
    "A guest session ends when you sign out or close the app. Nothing is saved.":
      "Eine Gast-Sitzung endet, wenn du dich abmeldest oder die App schließt. Es wird nichts gespeichert.",
    "A theme sets the app's colours: panels, text, borders and buttons. System follows your Mac; Light and Dark override it. Colour themes paint a soft gradient across the window with frosted panels on top.":
      "Ein Design legt die Farben der App fest: Panels, Text, Rahmen und Schaltflächen. System folgt deinem Mac; Hell und Dunkel überschreiben es. Farbdesigns malen einen weichen Farbverlauf über das Fenster mit Milchglas-Panels darüber.",
    "A wallpaper from this device. It is resized, kept on this computer and never uploaded.":
      "Ein Hintergrundbild von diesem Gerät. Es wird verkleinert, auf diesem Computer gespeichert und nie hochgeladen.",
    "About": "Über",
    "Accent colour": "Akzentfarbe",
    "Account list is up to date. The other device gets any missing accounts in a moment.":
      "Die Kontoliste ist aktuell. Das andere Gerät erhält fehlende Konten in Kürze.",
    "Accounts": "Konten",
    "Accounts saved on this device. Each keeps its own sign-in and offline data, so switching never mixes them. Use the {biometric} switch to choose which accounts ask for it when opened. Accounts shared from a paired device show Sign in needed until you sign in on this device.":
      "Auf diesem Gerät gespeicherte Konten. Jedes hat seine eigene Anmeldung und Offline-Daten, daher mischt das Wechseln nichts. Mit dem Schalter „{biometric}“ wählst du, welche Konten beim Öffnen danach fragen. Von einem gekoppelten Gerät geteilte Konten zeigen „Anmeldung nötig“, bis du dich auf diesem Gerät anmeldest.",
    "Accounts synced: {parts}.": "Konten synchronisiert: {parts}.",
    "Add colour": "Farbe hinzufügen",
    "Add extension": "Erweiterung hinzufügen",
    "Add {portal} account": "{portal}-Konto hinzufügen",
    "Address": "Adresse",
    "Advanced": "Erweitert",
    "Advanced gradient": "Erweiterter Verlauf",
    "All": "Alle",
    "An unofficial native client that talks to your school's own Daymap service. It is not affiliated with Daymap or your school. Everything you see comes from the account you sign in with.":
      "Ein inoffizieller nativer Client, der mit dem Daymap-Dienst deiner Schule spricht. Er steht in keiner Verbindung zu Daymap oder deiner Schule. Alles, was du siehst, stammt aus dem Konto, mit dem du angemeldet bist.",
    "Announcing this device's newest configuration…":
      "Die neueste Konfiguration dieses Geräts wird angekündigt…",
    "Appearance": "Darstellung",
    "Appearance stays on this computer and is never sent to Canvas or Daymap.":
      "Die Darstellung bleibt auf diesem Computer und wird nie an Canvas oder Daymap gesendet.",
    "Applied the configuration from {from}{summary}.": "Konfiguration von {from} angewendet{summary}.",
    "Applies a configuration exported on another device.":
      "Wendet eine auf einem anderen Gerät exportierte Konfiguration an.",
    "Apply": "Anwenden",
    "Applying it replaces the colours, names and picture set on this device.":
      "Beim Anwenden werden die auf diesem Gerät eingestellten Farben, Namen und das Bild ersetzt.",
    "Avatar colour": "Avatarfarbe",
    "Background": "Hintergrund",
    "Background blur": "Hintergrund-Weichzeichnung",
    "Background dim": "Hintergrund-Abdunklung",
    "Background fit": "Hintergrund-Anpassung",
    "biometrics": "Biometrie",
    "Blur": "Weichzeichnen",
    "Build a gradient from up to five colours. Each colour has a place on screen, the rotation lays them out in a new direction, and blur softens the joins so they blend.":
      "Baue einen Farbverlauf aus bis zu fünf Farben. Jede Farbe hat einen Platz auf dem Bildschirm, die Drehung ordnet sie neu an und Weichzeichnen macht die Übergänge weich.",
    "Buttons, links and highlights. Leave it unset to use the theme's own accent.":
      "Schaltflächen, Links und Hervorhebungen. Leer lassen, um die Akzentfarbe des Designs zu nutzen.",
    "Cache contacts": "Kontakte zwischenspeichern",
    "Cache content": "Inhalte zwischenspeichern",
    "Cache files under 2 MB": "Dateien unter 2 MB zwischenspeichern",
    "Caching": "Zwischenspeicher",
    "Cancel": "Abbrechen",
    "Canvas appearance": "Canvas-Darstellung",
    "Canvas assignment, course and personal files up to 2 MB, downloaded in the background and kept for offline download.":
      "Canvas-Aufgaben-, Kurs- und persönliche Dateien bis 2 MB werden im Hintergrund heruntergeladen und für den Offline-Download aufbewahrt.",
    "Canvas has its own theme, colours, background and interface settings. Changes here stay in Canvas and do not change Daymap.":
      "Canvas hat eigenes Design, eigene Farben, Hintergrund und Oberflächeneinstellungen. Änderungen hier bleiben in Canvas und ändern Daymap nicht.",
    "Canvas keeps its own appearance until a Daymap account is connected. Sign in to Daymap to share the theme and colours between the two portals.":
      "Canvas behält seine eigene Darstellung, bis ein Daymap-Konto verbunden ist. Melde dich bei Daymap an, um Design und Farben zwischen beiden Portalen zu teilen.",
    "Canvas uses Daymap's theme, colours, background and interface settings. Changes here also apply to Daymap.":
      "Canvas nutzt Design, Farben, Hintergrund und Oberflächeneinstellungen von Daymap. Änderungen hier gelten auch für Daymap.",
    "Canvas · {instance}": "Canvas · {instance}",
    "Change picture": "Bild ändern",
    "Change the name and avatar Canvas shows on this computer. Canvas still sees your real details.":
      "Ändere den Namen und Avatar, die Canvas auf diesem Computer anzeigt. Canvas sieht weiterhin deine echten Daten.",
    "Change the name and avatar Daymap shows on this computer. Your school and Daymap still see your real details.":
      "Ändere den Namen und Avatar, die Daymap auf diesem Computer anzeigt. Deine Schule und Daymap sehen weiterhin deine echten Daten.",
    "Check for updates": "Nach Aktualisierungen suchen",
    "Checking how much space the cache uses…":
      "Speicherplatz des Zwischenspeichers wird geprüft…",
    "Checking paired devices for accounts…":
      "Gekoppelte Geräte werden nach Konten gefragt…",
    "Checking…": "Wird geprüft…",
    "Checks the latest GitHub release when Daymap starts. The update banner only appears when Update alerts is on.":
      "Daymap prüft beim Start die neueste GitHub-Version. Der Aktualisierungshinweis erscheint nur, wenn Aktualisierungsmeldungen an sind.",
    "Choose a configuration file": "Konfigurationsdatei wählen",
    "Choose background picture": "Hintergrundbild wählen",
    "Choose file": "Datei wählen",
    "Choose how often the dashboard refreshes.":
      "Wähle, wie oft das Dashboard aktualisiert wird.",
    "Choose picture": "Bild wählen",
    "Choose profile picture": "Profilbild wählen",
    "Choose whether reopening this account asks for {biometric} before restoring the saved session. Each saved account has its own choice; the switch here controls the one open now.":
      "Wähle, ob beim erneuten Öffnen dieses Kontos vor dem Wiederherstellen der Sitzung {biometric} abgefragt wird. Jedes gespeicherte Konto hat seine eigene Wahl; der Schalter hier steuert das aktuell geöffnete.",
    "Choose which summary cards sit at the top of Overview. All four are on by default, and the cards keep this order whichever are shown.":
      "Wähle, welche Übersichtskarten oben in der Übersicht stehen. Standardmäßig sind alle vier an, und die Karten behalten diese Reihenfolge.",
    "Class": "Klasse",
    "Class name or code": "Klassenname oder Code",
    "Class names and colours": "Klassennamen und Farben",
    "Class to mute": "Klasse zum Stummschalten",
    "Classes appear here after a refresh.":
      "Klassen erscheinen hier nach einer Aktualisierung.",
    "Clear all": "Alle löschen",
    "Clear all data": "Alle Daten löschen",
    "Clear cache": "Cache leeren",
    "Clear contact search": "Kontaktsuche leeren",
    "Clear keychain and cache": "Schlüsselbund und Cache leeren",
    "Clear keychain and cache?": "Schlüsselbund und Cache leeren?",
    "Clear offline data": "Offline-Daten löschen",
    "Clear offline data?": "Offline-Daten löschen?",
    "Clear the saved copy of Daymap and Canvas data if it looks out of date.":
      "Lösche die gespeicherte Kopie der Daymap- und Canvas-Daten, wenn sie veraltet wirkt.",
    "Clearing…": "Wird geleert…",
    "Collapse the sidebar to its icons and choose whether counts show beside pages. Appearance and Settings stay pinned at the bottom.":
      "Klappe die Seitenleiste auf ihre Symbole ein und wähle, ob Zähler neben den Seiten erscheinen. Darstellung und Einstellungen bleiben unten angeheftet.",
    "Collapse the sidebar to its icons, hide pages you don't use, and choose the page Daymap opens on. Appearance and Settings stay pinned at the bottom.":
      "Klappe die Seitenleiste auf ihre Symbole ein, blende ungenutzte Seiten aus und wähle die Seite, mit der Daymap öffnet. Darstellung und Einstellungen bleiben unten angeheftet.",
    "Collapsed sidebar": "Eingeklappte Seitenleiste",
    "Colour for {name}": "Farbe für {name}",
    "Colour themes": "Farbdesigns",
    "Colour {number} position": "Position von Farbe {number}",
    "Coloured on its own": "Eigene Farbe",
    "Comfortable": "Komfortabel",
    "Compact": "Kompakt",
    "Compact fits more rows on screen.": "Kompakt zeigt mehr Zeilen auf dem Bildschirm.",
    "Compact rows": "Kompakte Zeilen",
    "Completed": "Erledigt",
    "Configuration from {from}": "Konfiguration von {from}",
    "Configuration imported from the file{summary}.":
      "Konfiguration aus Datei importiert{summary}.",
    "Configuration sent to {address}.": "Konfiguration an {address} gesendet.",
    "Contact search is available in the desktop app.":
      "Die Kontaktsuche ist in der Desktop-App verfügbar.",
    "Course names and colours": "Kursnamen und Farben",
    "Courses appear here after a refresh.":
      "Kurse erscheinen hier nach einer Aktualisierung.",
    "Current background picture": "Aktuelles Hintergrundbild",
    "Currently showing the name {portal} returns: “{name}”.":
      "Angezeigt wird der Name, den {portal} liefert: „{name}“.",
    "CUSTOM": "EIGEN",
    "Dashboard refresh": "Dashboard-Aktualisierung",
    "Dashboard, timetable weeks, class overviews with attendance, lesson files, tasks, messages and class notes.":
      "Dashboard, Stundenplanwochen, Klassenübersichten mit Anwesenheit, Unterrichtsdateien, Aufgaben, Nachrichten und Klassennnotizen.",
    "Date": "Datum",
    "Day": "Tag",
    "Daymap and Canvas keep content on this device so they open without a connection. Daymap saves every timetable week, class overview, lesson file list and assignment it receives, and while nothing else is happening it also fills in the weeks around today. Canvas saves its dashboard, messages and file lists, and small files can be kept for offline download. Turning a switch off deletes what is already saved for it and stops it being saved again. Your accounts are not affected.":
      "Daymap und Canvas speichern Inhalte auf diesem Gerät, damit sie ohne Verbindung öffnen. Daymap speichert jede Stundenplanwoche, Klassenübersicht, Dateiliste und Aufgabe, die es erhält, und füllt bei Leerlauf auch die Wochen um heute. Canvas speichert Dashboard, Nachrichten und Dateilisten, und kleine Dateien können für Offline-Downloads aufbewahrt werden. Das Ausschalten eines Schalters löscht das bereits Gespeicherte und beendet das Speichern. Deine Konten bleiben unberührt.",
    "Daymap and Canvas keep your last dashboard, messages, assignment details, timetable weeks, Canvas pages and cached files on this device so they open without a connection, and pages saved in the current run are shown without asking again. The reload button fetches everything fresh, starting with the page you are on. Sign-in tokens are stored separately in the operating system keychain and are not affected.":
      "Daymap und Canvas speichern dein letztes Dashboard, Nachrichten, Aufgabendetails, Stundenplanwochen, Canvas-Seiten und zwischengespeicherte Dateien auf diesem Gerät, damit sie ohne Verbindung öffnen; in diesem Lauf gespeicherte Seiten erscheinen ohne erneute Abfrage. Die Schaltfläche „Neu laden“ lädt alles neu, beginnend mit der aktuellen Seite. Anmeldetoken liegen getrennt im Schlüsselbund des Betriebssystems und bleiben unberührt.",
    "Daymap asks for {biometric}, or your {fallback} as a fallback, when reopening this account.":
      "Beim erneuten Öffnen dieses Kontos fragt Daymap nach {biometric} oder als Ausweichmöglichkeit nach deinem {fallback}.",
    "Daymap can mark work as overdue after it was handed in, or for a class you no longer take. Mute that class here, or mark a single task as not overdue from its task page.":
      "Daymap kann eingereichte Arbeiten oder Arbeiten einer Klasse, die du nicht mehr besuchst, als überfällig markieren. Schalte diese Klasse hier stumm oder markiere eine einzelne Aufgabe auf ihrer Seite als nicht überfällig.",
    "Daymap checks for new tasks, messages and notices while the app is open.":
      "Daymap prüft neue Aufgaben, Nachrichten und Mitteilungen, solange die App geöffnet ist.",
    "Daymap didn't return a picture for this account, so the initials are used.":
      "Daymap hat für dieses Konto kein Bild geliefert, daher werden die Initialen verwendet.",
    "Daymap for {platform} {version}": "Daymap für {platform} {version}",
    "Daymap profile picture": "Daymap-Profilbild",
    "Daymap {version}": "Daymap {version}",
    "Default task filter": "Standard-Aufgabenfilter",
    "Default task grouping": "Standardgruppierung der Aufgaben",
    "Default task sorting": "Standardsortierung der Aufgaben",
    "Delete tile": "Kachel löschen",
    "Delete {name}": "{name} löschen",
    "Density": "Dichte",
    "Dim": "Abdunklung",
    "Discard": "Verwerfen",
    "Display name": "Anzeigename",
    "Display name for {name}": "Anzeigename für {name}",
    "Download": "Herunterladen",
    "Download and open the installer from here.":
      "Lade den Installer hier herunter und öffne ihn.",
    "Download update": "Aktualisierung herunterladen",
    "Downloading to your Downloads folder.":
      "Wird in deinen Ordner „Downloads“ heruntergeladen.",
    "Downloading {percent}%": "Wird heruntergeladen: {percent}%",
    "Downloading…": "Wird heruntergeladen…",
    "Downloads keep their type: when Daymap lists a file without an extension, the app adds the one Daymap reports before saving it. Badge colours stay on this computer.":
      "Downloads behalten ihren Typ: Wenn Daymap eine Datei ohne Erweiterung listet, ergänzt die App vor dem Speichern die von Daymap gemeldete Erweiterung. Abzeichenfarben bleiben auf diesem Computer.",
    "Due date": "Fällig am",
    "Dyslexia-friendly": "Legasthenie-freundlich",
    "Dyslexia-friendly uses Atkinson Hyperlegible with looser letter and word spacing.":
      "Legasthenie-freundlich nutzt Atkinson Hyperlegible mit lockereren Buchstaben- und Wortabständen.",
    "Enter a code": "Code eingeben",
    "Every 15 minutes": "Alle 15 Minuten",
    "Every 30 minutes": "Alle 30 Minuten",
    "Every 5 minutes": "Alle 5 Minuten",
    "Every minute": "Jede Minute",
    "Exit preview": "Vorschau beenden",
    "Exit sample data": "Beispieldaten beenden",
    "Exit sample data?": "Beispieldaten beenden?",
    "Export": "Exportieren",
    "Export to a file": "In Datei exportieren",
    "Extension to colour": "Farbige Erweiterung",
    "Extra large": "Sehr groß",
    "File badge preview": "Dateiabzeichen-Vorschau",
    "File types": "Dateitypen",
    "Files in Tasks, the timetable and a class page carry a small badge with their extension, and each kind of file has a colour of its own. Pick a colour and the preview below changes straight away.":
      "Dateien in Aufgaben, Stundenplan und Klassenseite tragen ein kleines Abzeichen mit ihrer Erweiterung, und jede Dateiart hat ihre eigene Farbe. Wähle eine Farbe und die Vorschau unten ändert sich sofort.",
    "Fill the window": "Fenster füllen",
    "Fill the window, or show the whole picture with edges.":
      "Fülle das Fenster oder zeige das ganze Bild mit Rändern.",
    "Finds a device showing Receive, then sends this device's setup.":
      "Findet ein Gerät, das Empfangen zeigt, und sendet die Einrichtung dieses Geräts.",
    "Fit": "Anpassung",
    "Font": "Schrift",
    "Full-window background": "Hintergrund für das ganze Fenster",
    "GITHUB RELEASES": "GITHUB-RELEASES",
    "Give Canvas its own theme and colours instead of sharing them with Daymap.":
      "Gib Canvas ein eigenes Design und eigene Farben, statt sie mit Daymap zu teilen.",
    "Gradient blur": "Verlauf-Weichzeichnung",
    "Gradient colour {number}": "Verlaufsfarbe {number}",
    "Gradient rotation": "Verlaufsdrehung",
    "Gradient {number}": "Verlauf {number}",
    "Gradients stay on this computer. Text and panel contrast switch automatically between light and dark depending on the colours you pick.":
      "Farbverläufe bleiben auf diesem Computer. Text- und Panelkontrast wechseln je nach gewählten Farben automatisch zwischen hell und dunkel.",
    "Group tasks by date or by class.": "Gruppiere Aufgaben nach Datum oder Klasse.",
    "Guest": "Gast",
    "GUEST": "GAST",
    "Guest session · nothing is saved": "Gast-Sitzung · nichts wird gespeichert",
    "Hide {name}": "{name} ausblenden",
    "How much of each message appears in the list.":
      "Wie viel von jeder Nachricht in der Liste erscheint.",
    "How much the theme's surface colour veils the picture.":
      "Wie stark die Oberflächenfarbe des Designs das Bild verhüllt.",
    "Icon for {name}": "Symbol für {name}",
    "Import from a file": "Aus Datei importieren",
    "Interface": "Oberfläche",
    "Interface density": "Oberflächendichte",
    "It carries no names, colours or overdue rules.":
      "Sie enthält keine Namen, Farben oder Überfälligkeitsregeln.",
    "It carries {parts}.": "Sie enthält: {parts}.",
    "just now": "gerade eben",
    "Keychain and offline cache": "Schlüsselbund und Offline-Cache",
    "Large": "Groß",
    "Last synced {time}.": "Zuletzt synchronisiert: {time}.",
    "Listening for a device sending its configuration…":
      "Warte auf ein Gerät, das seine Konfiguration sendet…",
    "Listens on your Wi-Fi and asks before replacing anything here.":
      "Lauscht in deinem Wi-Fi und fragt nach, bevor hier etwas ersetzt wird.",
    "Load my Daymap profile picture": "Mein Daymap-Profilbild laden",
    "Load picture": "Bild laden",
    "Loading your picture from Daymap…": "Dein Bild wird von Daymap geladen…",
    "Loading…": "Wird geladen…",
    "Local display name": "Lokaler Anzeigename",
    "Local profile": "Lokales Profil",
    "Looking for another device on your Wi-Fi…":
      "Suche nach einem anderen Gerät in deinem Wi-Fi…",
    "Looking…": "Wird gesucht…",
    "Mac password": "Mac-Passwort",
    "Makes the frosted theme panels opaque for easier reading.":
      "Macht die Milchglas-Panels des Designs undurchsichtig für leichteres Lesen.",
    "Manually": "Manuell",
    "Marked not overdue": "Als nicht überfällig markiert",
    "Medium": "Mittel",
    "Message names and colours": "Nachrichtennamen und Farben",
    "Message previews": "Nachrichtenvorschau",
    "Message senders": "Absender von Nachrichten",
    "Monospace": "Monospace",
    "Move {name} down": "{name} nach unten verschieben",
    "Move {name} up": "{name} nach oben verschieben",
    "Mute class": "Klasse stummschalten",
    "Muted classes": "Stummgeschaltete Klassen",
    "Name": "Name",
    "Names and colours stay on this computer and are not sent to {portal}.":
      "Namen und Farben bleiben auf diesem Computer und werden nicht an {portal} gesendet.",
    "No classes muted yet.": "Noch keine Klassen stummgeschaltet.",
    "No conversation senders yet. Names and colours appear here after a refresh.":
      "Noch keine Absender von Unterhaltungen. Namen und Farben erscheinen hier nach einer Aktualisierung.",
    "No matching contacts.": "Keine passenden Kontakte.",
    "No other senders yet. Names and colours appear here after a refresh.":
      "Noch keine anderen Absender. Namen und Farben erscheinen hier nach einer Aktualisierung.",
    "No paired device answered yet. Keep both apps open; accounts follow when it answers.":
      "Noch kein gekoppeltes Gerät hat geantwortet. Lass beide Apps offen; Konten folgen, sobald es antwortet.",
    "No saved {portal} accounts.": "Keine gespeicherten {portal}-Konten.",
    "None": "Keiner",
    "NOT AVAILABLE WITH A BACKGROUND": "NICHT MIT HINTERGRUND VERFÜGBAR",
    "NOT SHARED": "NICHT GETEILT",
    "Off, so the initials are used and Daymap is never asked for a picture.":
      "Aus, daher werden die Initialen verwendet und Daymap wird nie nach einem Bild gefragt.",
    "Off, so the timetable always opens in Day view.":
      "Aus, daher öffnet der Stundenplan immer in der Tagesansicht.",
    "Offline data": "Offline-Daten",
    "Offline data cleared.": "Offline-Daten gelöscht.",
    "On the other device: Settings → Paired devices → Enter a code, then type":
      "Auf dem anderen Gerät: Einstellungen → Gekoppelte Geräte → Code eingeben, dann tippen",
    "on this device": "auf diesem Gerät",
    "On, the background continues behind the sidebar and top bar. Off, it stays in the main area. This is off by default.":
      "An läuft der Hintergrund hinter Seitenleiste und oberer Leiste weiter. Aus bleibt er im Hauptbereich. Standardmäßig aus.",
    "One device shows six digits, the other one types them in.":
      "Ein Gerät zeigt sechs Ziffern, das andere gibt sie ein.",
    "OPEN": "GEÖFFNET",
    "Open Daymap in browser": "Daymap im Browser öffnen",
    "Open on": "Öffnen bei",
    "Open the release page in your browser to get it.":
      "Öffne die Release-Seite im Browser, um sie zu erhalten.",
    "Opening installer…": "Installer wird geöffnet…",
    "Opening the installer. Daymap will quit.":
      "Der Installer wird geöffnet. Daymap wird beendet.",
    "Opens in {view} view, the last one you used.":
      "Öffnet in der Ansicht „{view}“, der zuletzt genutzten.",
    "Optional icon": "Optionales Symbol",
    "Overdue": "Überfällig",
    "Overdue work": "Überfällige Arbeiten",
    "Overview cards": "Übersichtskarten",
    "Page to open on": "Seite beim Start",
    "Pages": "Seiten",
    "Pair": "Koppeln",
    "Pair another device": "Weiteres Gerät koppeln",
    "Pair this device ({device}) with another device running Daymap on the same Wi-Fi. Once two devices are paired, a teacher or class you rename, a colour, theme or overdue rule you change on one of them appears on the other whenever both apps are open. Paired devices also share their account list: an account signed in on the newest device appears on the other device as Sign in needed until you sign in there. Sign-in tokens, passwords and anything from Daymap itself are never sent.":
      "Koppele dieses Gerät ({device}) mit einem anderen Gerät mit Daymap im selben Wi-Fi. Nach dem Koppeln erscheinen umbenannte Lehrkräfte oder Klassen, geänderte Farben, Designs oder Überfälligkeitsregeln auf dem anderen Gerät, sobald beide Apps offen sind. Gekoppelte Geräte teilen auch ihre Kontoliste: Ein auf dem neuesten Gerät angemeldetes Konto erscheint auf dem anderen als „Anmeldung nötig“, bis du dich dort anmeldest. Anmeldetokens, Passwörter und Inhalte von Daymap selbst werden nie gesendet.",
    "Pair with a code": "Mit Code koppeln",
    "Paired devices": "Gekoppelte Geräte",
    "Paired. Changes follow once both apps are open.":
      "Gekoppelt. Änderungen folgen, sobald beide Apps offen sind.",
    "Pairing code": "Kopplungscode",
    "passcode": "Sperrcode",
    "Portal": "Portal",
    "Preparing…": "Wird vorbereitet…",
    "PREVIEW": "VORSCHAU",
    "Preview text": "Vorschautext",
    "Preview uses sample data and its own appearance. Leave preview to share appearance with Daymap.":
      "Die Vorschau nutzt Beispieldaten und eine eigene Darstellung. Beende die Vorschau, um die Darstellung mit Daymap zu teilen.",
    "Profile picture": "Profilbild",
    "Receive configuration": "Konfiguration empfangen",
    "Receive from another device": "Von anderem Gerät empfangen",
    "Received a configuration from {from}.":
      "Konfiguration von {from} empfangen.",
    "Reduce motion": "Bewegung reduzieren",
    "Reduce transparency": "Transparenz reduzieren",
    "Refresh": "Aktualisieren",
    "Refresh interval": "Aktualisierungsintervall",
    "Refresh only runs while Daymap is open. You can also refresh from the top bar.":
      "Aktualisieren läuft nur, solange Daymap offen ist. Du kannst auch über die obere Leiste aktualisieren.",
    "Refreshing…": "Wird aktualisiert…",
    "Remember task view": "Aufgabenansicht merken",
    "Remember timetable view": "Stundenplanansicht merken",
    "Remove": "Entfernen",
    "Remove colour {number}": "Farbe {number} entfernen",
    "Remove the saved session from the operating system keychain and delete all offline dashboard, message, timetable and assignment data from this computer.":
      "Entferne die gespeicherte Sitzung aus dem Schlüsselbund des Betriebssystems und lösche alle Offline-Daten für Dashboard, Nachrichten, Stundenplan und Aufgaben von diesem Computer.",
    "Remove {extension}": "{extension} entfernen",
    "Removes transitions and animated spinners where possible.":
      "Entfernt Übergänge und animierte Ladeanzeigen, wo möglich.",
    "Rename a class on this computer, give it an optional emoji or letter, and choose the colour it uses in the timetable, task lists and overview. Daymap still sees the original name.":
      "Benenne eine Klasse auf diesem Computer um, gib optional ein Emoji oder einen Buchstaben hinzu und wähle ihre Farbe für Stundenplan, Aufgabenlisten und Übersicht. Daymap sieht weiterhin den ursprünglichen Namen.",
    "Rename a course on this computer, give it an optional emoji or letter, and choose the colour it uses in Canvas tasks, courses and overview. Canvas still sees the original name.":
      "Benenne einen Kurs auf diesem Computer um, gib optional ein Emoji oder einen Buchstaben hinzu und wähle seine Farbe für Canvas-Aufgaben, Kurse und Übersicht. Canvas sieht weiterhin den ursprünglichen Namen.",
    "Rename the people who appear in your Canvas conversations and give each one a colour.":
      "Benenne Personen in deinen Canvas-Unterhaltungen um und gib jeder eine Farbe.",
    "Rename the teachers and senders who appear in your messages, and give each one a colour. Search for anyone else Daymap knows.":
      "Benenne Lehrkräfte und Absender in deinen Nachrichten um und gib jedem eine Farbe. Suche nach allen anderen, die Daymap kennt.",
    "Reopen Tasks with the filter, sort and grouping you last used.":
      "Öffne Aufgaben wieder mit dem zuletzt genutzten Filter, Sortierung und Gruppierung.",
    "REORDER OR HIDE": "UMSORTIEREN ODER AUSBLENDEN",
    "Require {biometric}": "{biometric} verlangen",
    "Require {biometric} for {name}": "{biometric} für {name} verlangen",
    "Reset": "Zurücksetzen",
    "Reset colours": "Farben zurücksetzen",
    "Reset gradient": "Verlauf zurücksetzen",
    "Reset local profile": "Lokales Profil zurücksetzen",
    "Reset saved data": "Gespeicherte Daten zurücksetzen",
    "Restore all": "Alle wiederherstellen",
    "Restores the Daymap name and default avatar, and clears colours, class and teacher names.":
      "Stellt den Daymap-Namen und Standard-Avatar wieder her und löscht Farben sowie Klassen- und Lehrernamen.",
    "Restores the default name and avatar, and clears colours, course and sender names.":
      "Stellt den Standardnamen und -avatar wieder her und löscht Farben sowie Kurs- und Absendernamen.",
    "Role": "Rolle",
    "Rotation": "Drehung",
    "Rounded": "Abgerundet",
    "Sample": "Beispiel",
    "SAMPLE DATA": "BEISPIELDATEN",
    "Sample data": "Beispieldaten",
    "Sample School": "Beispielschule",
    "Save": "Speichern",
    "Save as tile": "Als Kachel speichern",
    "Saved": "Gespeichert",
    "Saved colours": "Gespeicherte Farben",
    "Saved dashboard, messages, assignment details and timetable weeks will be removed from this computer. Your Daymap account and sign-in are not affected.":
      "Gespeichertes Dashboard, Nachrichten, Aufgabendetails und Stundenplanwochen werden von diesem Computer entfernt. Dein Daymap-Konto und deine Anmeldung bleiben unberührt.",
    "Saved gradient name": "Name des gespeicherten Verlaufs",
    "Saved offline data": "Gespeicherte Offline-Daten",
    "Saved on this computer for this Daymap account. Nothing here is sent to Daymap.":
      "Auf diesem Computer für dieses Daymap-Konto gespeichert. Nichts davon wird an Daymap gesendet.",
    "Saved on this computer. Nothing here is sent to Canvas or Daymap.":
      "Auf diesem Computer gespeichert. Nichts davon wird an Canvas oder Daymap gesendet.",
    "Saved to {path}": "Gespeichert in {path}",
    "Saves a JSON file you can move to another device.":
      "Speichert eine JSON-Datei, die du auf ein anderes Gerät kopieren kannst.",
    "Scales the interface without moving anything out of place.":
      "Skaliert die Oberfläche, ohne Elemente aus ihrer Position zu rücken.",
    "School": "Schule",
    "School code": "Schulcode",
    "Search contacts by name (minimum 3 characters)":
      "Kontakte nach Namen suchen (mindestens 3 Zeichen)",
    "Search contacts for a colour": "Kontakte für eine Farbe suchen",
    "Send configuration": "Konfiguration senden",
    "Send once or use a file": "Einmal senden oder Datei nutzen",
    "Send the theme, colours, class and teacher names, display name and picture from this device to another one running Daymap on the same Wi-Fi. A file does the same job when the devices aren't on the same network. Nothing from Daymap itself travels either way.":
      "Sende Design, Farben, Klassen- und Lehrernamen, Anzeigename und Bild von diesem Gerät an ein anderes Gerät mit Daymap im selben Wi-Fi. Eine Datei erledigt dasselbe, wenn sich die Geräte nicht im selben Netz befinden. Inhalte von Daymap selbst werden nie übertragen.",
    "Send to another device": "An anderes Gerät senden",
    "SEPARATE": "GETRENNT",
    "Separate Canvas appearance": "Getrennte Canvas-Darstellung",
    "Serif": "Serif",
    "Session": "Sitzung",
    "Settings": "Einstellungen",
    "Settings sections": "Einstellungsbereiche",
    "SHARED": "GEMEINSAM",
    "Show a code": "Code anzeigen",
    "Show icons only until you expand it again.":
      "Zeige nur Symbole, bis du wieder ausklappst.",
    "Show overdue and unread counts beside the pages.":
      "Zeige Zähler für Überfälliges und Ungelesenes neben den Seiten.",
    "Show the whole picture": "Ganzes Bild zeigen",
    "Show {name}": "{name} anzeigen",
    "Show {name} card": "Karte „{name}“ anzeigen",
    "Showing “{name}” instead of “{original}”.":
      "Angezeigt wird „{name}“ statt „{original}“.",
    "Shows the update banner once for each new version, then stays quiet until a newer one is published. Off by default; a check here always answers.":
      "Zeigt den Aktualisierungshinweis einmal je neuer Version und schweigt dann bis zur nächsten. Standardmäßig aus; eine Suche hier antwortet immer.",
    "Sidebar": "Seitenleiste",
    "Sidebar badges": "Abzeichen der Seitenleiste",
    "Sign in": "Anmelden",
    "Sign in needed": "Anmeldung nötig",
    "SIGN IN NEEDED": "ANMELDUNG NÖTIG",
    "Sign out": "Abmelden",
    "Sign Out": "Abmelden",
    "Sign out of Canvas": "Von Canvas abmelden",
    "Sign out of Canvas?": "Von Canvas abmelden?",
    "Sign out of Daymap?": "Von Daymap abmelden?",
    "Sign out of guest": "Gast abmelden",
    "Sign out of guest?": "Gast abmelden?",
    "Sign-in tokens are kept in the operating system keychain. Your password is never stored by this app.":
      "Anmeldetokens liegen im Schlüsselbund des Betriebssystems. Dein Passwort wird von dieser App nie gespeichert.",
    "SIGNED IN": "ANGEMELDET",
    "Signed in with Daymap": "Mit Daymap angemeldet",
    "Signing out removes only that account. Other saved accounts stay signed in.":
      "Abmelden entfernt nur dieses Konto. Andere gespeicherte Konten bleiben angemeldet.",
    "Signs you out and clears saved tokens plus cached Daymap data.":
      "Meldet dich ab und löscht gespeicherte Token sowie zwischengespeicherte Daymap-Daten.",
    "Small": "Klein",
    "Softens the colours so they blend into each other.":
      "Macht die Farben weicher, sodass sie ineinander übergehen.",
    "Softens the picture so panels and text stay readable.":
      "Macht das Bild weicher, damit Panels und Text lesbar bleiben.",
    "Spacing and text size apply across the whole app. Reduced motion removes transitions, and reduced transparency makes panels solid instead of frosted.":
      "Abstände und Textgröße gelten für die ganze App. Reduzierte Bewegung entfernt Übergänge, und reduzierte Transparenz macht Panels undurchsichtig statt milchig.",
    "Staff and student names used for recipient search.":
      "Namen von Personal und Schülern für die Empfängersuche.",
    "Stop": "Stoppen",
    "Storage used": "Belegter Speicher",
    "Student": "Schüler",
    "Student ID": "Schüler-ID",
    "Subject only": "Nur Betreff",
    "Switch": "Wechseln",
    "Switch to Canvas": "Zu Canvas wechseln",
    "Switch to Daymap": "Zu Daymap wechseln",
    "SWITCH WITHOUT SIGNING OUT": "WECHSELN OHNE ABMELDEN",
    "Sync accounts": "Konten synchronisieren",
    "Sync now": "Jetzt synchronisieren",
    "Syncing accounts…": "Konten werden synchronisiert…",
    "System": "System",
    "Task filter": "Aufgabenfilter",
    "Task grouping": "Aufgabengruppierung",
    "Task sorting": "Aufgabensortierung",
    "Teacher": "Lehrkraft",
    "Teachers in your subjects": "Lehrkräfte deiner Fächer",
    "Text size": "Textgröße",
    "That picture couldn't be read.": "Das Bild konnte nicht gelesen werden.",
    "The code stops working after two minutes, and both devices must be on this Wi-Fi.":
      "Der Code verfällt nach zwei Minuten, und beide Geräte müssen in diesem Wi-Fi sein.",
    "The direction the colours are laid out along.":
      "Die Richtung, in der die Farben angeordnet werden.",
    "The icon is optional, assignment colours are set on each task, and everything here stays on this computer.":
      "Das Symbol ist optional, Aufgabenfarben werden für jede Aufgabe gesetzt, und alles hier bleibt auf diesem Computer.",
    "The order inside each group.": "Die Reihenfolge innerhalb jeder Gruppe.",
    "The page Daymap shows when it starts.":
      "Die Seite, die Daymap beim Start zeigt.",
    "The timetable opens in Day view unless you ask it to remember the last view. Task filters, sorting and grouping, and message previews live here too.":
      "Der Stundenplan öffnet in der Tagesansicht, sofern du nicht die letzte Ansicht merken lässt. Aufgabenfilter, Sortierung, Gruppierung und Nachrichtenvorschau findest du ebenfalls hier.",
    "Theme": "Design",
    "These overrides stay on this computer and are not sent to Daymap. Your school and Daymap still see the original status.":
      "Diese Überschreibungen bleiben auf diesem Computer und werden nicht an Daymap gesendet. Deine Schule und Daymap sehen weiterhin den ursprünglichen Status.",
    "This account opens without the {biometric} prompt.":
      "Dieses Konto öffnet ohne die {biometric}-Abfrage.",
    "This account's saved sign-in will be removed. Other saved accounts stay signed in.":
      "Die gespeicherte Anmeldung dieses Kontos wird entfernt. Andere gespeicherte Konten bleiben angemeldet.",
    "This is an app unlock, not extra keychain encryption. Your saved Daymap tokens stay in the {keychain} keychain.":
      "Dies ist eine App-Entsperrung, keine zusätzliche Schlüsselbund-Verschlüsselung. Deine gespeicherten Daymap-Token bleiben im Schlüsselbund von {keychain}.",
    "This signs you out and removes your saved session from the operating system keychain. Offline dashboard, messages, timetable and assignment data will also be deleted. Your Daymap account is not affected.":
      "Dies meldet dich ab und entfernt deine gespeicherte Sitzung aus dem Schlüsselbund des Betriebssystems. Offline-Daten für Dashboard, Nachrichten, Stundenplan und Aufgaben werden ebenfalls gelöscht. Dein Daymap-Konto bleibt unberührt.",
    "This will close the sample dashboard.": "Das Beispiel-Dashboard wird geschlossen.",
    "Turn the switch off to share one appearance across both portals again. Your appearance stays on this computer.":
      "Schalte den Schalter aus, um wieder eine Darstellung für beide Portale zu teilen. Deine Darstellung bleibt auf diesem Computer.",
    "Unlink": "Trennen",
    "Unlock": "Entsperren",
    "Unmute {name}": "Stummschaltung von {name} aufheben",
    "Upcoming": "Anstehend",
    "Update alerts": "Aktualisierungsmeldungen",
    "Update download progress": "Fortschritt des Aktualisierungs-Downloads",
    "Updates": "Aktualisierungen",
    "Use a picture from this device. It is cropped to a circle and stays on this computer.":
      "Nutze ein Bild von diesem Gerät. Es wird rund zugeschnitten und bleibt auf diesem Computer.",
    "Used behind your initials instead of the default gradient.":
      "Wird hinter deinen Initialen statt des Standardverlaufs genutzt.",
    "User ID": "Benutzer-ID",
    "Version {version} is available": "Version {version} ist verfügbar",
    "View defaults": "Standardansichten",
    "Week": "Woche",
    "Which tasks Tasks opens on.": "Welche Aufgaben die Seite „Aufgaben“ öffnet.",
    "With contact caching off, names are requested from Daymap on each search, the same way the Daymap website does it.":
      "Ist der Kontakt-Cache aus, werden Namen bei jeder Suche bei Daymap angefragt, wie auf der Daymap-Website.",
    "You're on the latest version.": "Du bist auf der neuesten Version.",
    "Your data stays in place.": "Deine Daten bleiben erhalten.",
    "Your guest session will end and nothing is kept.":
      "Deine Gast-Sitzung endet und nichts wird aufbewahrt.",
    "Your own extensions": "Eigene Erweiterungen",
    "Your own picture": "Eigenes Bild",
    "Your school picture, loaded once and kept on this computer. A picture you choose below takes its place.":
      "Dein Schulbild, einmal geladen und auf diesem Computer gespeichert. Ein unten gewähltes Bild ersetzt es.",
    "{classes} and {assignments} set.": "{classes} und {assignments} gesetzt.",
    "{count} assignment": {
      one: "{count} Aufgabe",
      other: "{count} Aufgaben",
    },
    "{count} cached file": {
      one: "{count} zwischengespeicherte Datei",
      other: "{count} zwischengespeicherte Dateien",
    },
    "{count} class": {
      one: "{count} Klasse",
      other: "{count} Klassen",
    },
    "{count} class name": {
      one: "{count} Klassenname",
      other: "{count} Klassennamen",
    },
    "{count} colour": {
      one: "{count} Farbe",
      other: "{count} Farben",
    },
    "{count} COLOURS": "{count} FARBEN",
    "{count} CUSTOM": "{count} EIGEN",
    "{count} HIDDEN": "{count} AUSGEBLENDET",
    "{count} icon": {
      one: "{count} Symbol",
      other: "{count} Symbole",
    },
    "{count} muted class": {
      one: "{count} stummgeschaltete Klasse",
      other: "{count} stummgeschaltete Klassen",
    },
    "{count} new": "{count} neu",
    "{count} sender tagged on this computer": {
      one: "{count} Absender auf diesem Computer markiert",
      other: "{count} Absender auf diesem Computer markiert",
    },
    "{count} SET": "{count} GESETZT",
    "{count} TAGGED": "{count} MARKIERT",
    "{count} task hidden locally": {
      one: "{count} Aufgabe lokal ausgeblendet",
      other: "{count} Aufgaben lokal ausgeblendet",
    },
    "{count} task marked not overdue": {
      one: "{count} Aufgabe als nicht überfällig markiert",
      other: "{count} Aufgaben als nicht überfällig markiert",
    },
    "{count} teacher name": {
      one: "{count} Lehrername",
      other: "{count} Lehrernamen",
    },
    "{count} updated": "{count} aktualisiert",
    "{extension} colour": "Farbe für {extension}",
    "{group} colour": "Farbe für {group}",
    "{hours} h ago": "vor {hours} Std.",
    "{minutes} min ago": "vor {minutes} Min.",
    "{name} paired. Changes and account lists now follow between the two devices.":
      "{name} ist gekoppelt. Änderungen und Kontolisten folgen nun zwischen den beiden Geräten.",
    "{shown} of {total}": "{shown} von {total}",
    "{subjects} teacher": "Lehrkraft für {subjects}",
  },
};

export default catalog;
