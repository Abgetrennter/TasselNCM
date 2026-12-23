# TasselNCM

面向网易云音乐 Windows x64（NCM 3.1+ / CEF 91.2.2）的轻量定制运行时。

采用现代 C++20 + CMake + 同仓 TypeScript 架构：**仅 Main 进程激活**、零 `libcef_x64.lib` 静态链接、零旧生态兼容包袱，所有功能通过模块与本地鉴权 HTTP 接口按需驱动。

## 核心特性

### 7 个轻量内置模块（随运行时同包编译）

| 模块 | 说明 |
| --- | --- |
| `round-corner` | Win11 DWM 原生窗口圆角 |
| `bg-enhanced` | 本地图片/视频背景（HTTP `Range` 流式播放），支持模糊、透明度与亮度 |
| `tiny-ncm` | 自定义全局字体、强调色变量及隐藏左侧无用导航入口 |
| `action-enhancement` | 快捷操作增强（粘贴链接搜索、右键复制 ID、声音图标滚轮调音量） |
| `list-scroll-fix` | 歌单列表滚动修复 |
| `secondary-windows` | 次级窗口（`subapp.html`）样式与圆角适配 |
| `taskbar-lyrics-bridge` | 复用网易云 LRC/YRC 逐字歌词与进度，推送至 [TasselLyrics](https://github.com/Abgetrennter/TasselLyrics)（`127.0.0.1:27232`） |

### 2 个外部热加载模块（零 MUI / Emotion，秒级热重载）

| 模块 | 说明 |
| --- | --- |
| `material-you-theme` | 基于 `@material/material-color-utilities` 实时从封面提取 MD3 色板，映射 NCM 3.1.33 设计 Token；支持壁纸毛玻璃联动与列表密度调节 |
| `refined-now-playing` | 完全隔离的 Shadow DOM 沉浸播放页；内置右侧磨砂设置抽屉、4 种背景（流光 / 模糊封面 / 纯色 / 壁纸）、圆角卡片 / 黑胶唱片、居中纯歌词布局、逐字卡拉 OK 高亮与点击跳句 |

## 常用快捷键与入口

- **`Ctrl + Shift + T`**：打开/关闭全局设置抽屉（顶栏提供「透视」预览和外部模块「热重载」按钮）
- **`Alt + P`** 或 **点击左下角封面**：打开/关闭沉浸播放页（按住 `Shift` 点击封面可进入原版黑胶页）
- **`Esc`**：分层关闭设置抽屉或沉浸播放页

## 环境要求与构建部署

### 环境依赖

- Visual Studio 2022（x64 MSVC v143）
- CMake 3.24+ 与 Ninja
- vcpkg（预设路径为 `C:/vcpkg`，可在 `CMakePresets.json` 中调整；依赖：`detours`、`cpp-httplib`、`nlohmann-json`）
- Node.js 20+

### 常用命令

```powershell
# 完整构建 TypeScript 运行时、外部模块、C++ DLL 并运行全部测试
.\scripts\build.ps1

# 仅构建并同步外部热加载模块（改完后在设置面板点「热重载」即可生效）
.\scripts\build-modules.ps1

# 部署 msimg32.dll 到网易云目录并启动（可选 -DebugPort 9229 开启 CDP 调试）
.\scripts\deploy.ps1

# 停止网易云并回滚移除/还原 msimg32.dll
.\scripts\rollback.ps1
```

## 数据目录与熔断开关

- **默认数据目录**：`%LOCALAPPDATA%\TasselNCM`（可通过环境变量 `TASSEL_DATA_DIR` 覆盖）
  - `config.json`：模块化配置（原子写入）
  - `tassel.log`：限大小滚动日志
  - `modules/`：外部热加载模块目录（也支持在 `config.json` 的 `_tassel.devModules` 中配置开发目录）
- **一键熔断**：设置环境变量 `TASSEL_DISABLED=1`，或删除网易云目录中的 `msimg32.dll` 即可瞬间无损退出。

更多架构细节请参阅 [docs/architecture.md](docs/architecture.md)。

## 许可证与致谢

本项目以 **GNU GPL-3.0** 许可证发布，详见 [LICENSE](LICENSE)。

### 致谢与参考项目

本项目的设计思路与功能规划参考了以下社区项目（均为独立重写实现）：

- **BetterNCM**（现已演进为 [std-microblock/chromatic](https://github.com/std-microblock/chromatic)）
- **TinyNCM**：[BetterNCM/TinyNCM](https://github.com/BetterNCM/TinyNCM)
- **BGEnhanced**：[BetterNCM/BGEnhanced](https://github.com/BetterNCM/BGEnhanced)
- **ActionEnhancement**：[BetterNCM/ActionEnhancement](https://github.com/BetterNCM/ActionEnhancement)
- **RoundCornerNCM**：[BetterNCM/RoundCornerNCM](https://github.com/BetterNCM/RoundCornerNCM)
- **ListScrollFix**：[BetterNCM/list-scroll-fix](https://github.com/BetterNCM/list-scroll-fix)
- **RevisedSecondaryWindows**：[Lukoning/RevisedSecondaryWindows](https://github.com/Lukoning/RevisedSecondaryWindows)
- **LibLyric**：[Steve-xmh/LibLyric](https://github.com/Steve-xmh/LibLyric)
- **Taskbar-Lyrics**：[mo-jinran/Taskbar-Lyrics](https://github.com/mo-jinran/Taskbar-Lyrics)
- **MaterialYouTheme**：[solstice23/material-you-theme-netease](https://github.com/solstice23/material-you-theme-netease)
- **RefinedNowPlaying**：[solstice23/refined-now-playing-netease](https://github.com/solstice23/refined-now-playing-netease)

使用的主要开源组件及其许可证：

- **CEF 91**（`third_party/cef91/` C API 头文件）：BSD-3-Clause
- **Microsoft Detours**：MIT
- **cpp-httplib**：MIT
- **nlohmann-json**：MIT
- **@material/material-color-utilities**：Apache-2.0
