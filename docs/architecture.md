# TasselNCM 架构设计文档（v0.2）

> 面向个人使用的网易云音乐 Windows x64（NCM 3.1+ / CEF 91.2.2）轻量定制运行时。
> 零历史包袱、仅 Main 进程激活、现代 C++20 + 同仓 TypeScript。

## 1. 设计目标与五条铁律

1. **仅 Main 进程激活**：除透明转发 `msimg32.dll` 导出函数外，Renderer / GPU / Utility 子进程不做任何 Hook 或初始化，彻底消除跨进程 V8 绑定与崩溃隐患。
2. **零历史死重**：不兼容旧 `betterncm.*` / `betterncm_native.*`，不做 `.plugin` zip 解包、不做原生插件 DLL 加载、不做 HTML/JS 全量正则 MITM、不做内置插件市场与远程自动更新。
3. **能力严格由真实需求反推**：每一条原生 HTTP API 都必须服务于已确认的功能模块，禁止提前堆砌无用接口。
4. **单仓一体化 & AI 协作友好**：C++ 与 TS 同仓（告别 Git 子模块）、CMake + Ninja + vcpkg 标准化构建、强类型契约、核心纯逻辑可脱离网易云独立单测。
5. **故障隔离与一键熔断**：单模块异常不影响网易云本体及其他模块；设置环境变量 `TASSEL_DISABLED=1` 或移除 `msimg32.dll` 可瞬间无损退出。

## 2. 目录与运行位置约定

- 仓库路径：`e:\Code\ncm\TasselNCM`
- 默认数据目录：`%LOCALAPPDATA%\TasselNCM`（可通过环境变量 `TASSEL_DATA_DIR` 覆盖）
  - `config.json`：模块化配置（原子写入）
  - `tassel.log` / `tassel.log.1`：限大小滚动日志（单文件 2 MiB 上限）
  - `modules/`：外部热加载模块目录（也支持 `config.json["_tassel"]["devModules"]` 指向开发目录）
- 熔断开关：`TASSEL_DISABLED=1`

## 3. 仓库结构

```text
e:\Code\ncm\TasselNCM\
├── CMakeLists.txt              # C++20 + ASM_MASM，纯 x64
├── CMakePresets.json           # release / debug 预设（Ninja + vcpkg static-md）
├── vcpkg.json                  # 仅 3 个依赖：detours, cpp-httplib, nlohmann-json
├── docs/
│   └── architecture.md         # 本设计文档
├── third_party/
│   └── cef91/                  # 只读：最小 CEF 91.2.2 C API 头文件（无 libcef 静态库）
├── native/                     # 原生 C++20 DLL（纯 x64，仅 Main 进程）
│   ├── proxy/                  # msimg32.dll 5 导出转发 + proxy_jump.asm + DllMain
│   ├── cef/                    # 最小 3 个 libcef 导出 Hook + C 字符串 RAII 工具
│   ├── server/                 # 本地随机端口鉴权 HTTP 服务、媒体白名单、模块扫描
│   ├── probe/                  # 前端 URL 分类与只读观测统计
│   ├── core/                   # DataDir、RollingLogger、ConfigStore、Utf8、App 生命周期
│   └── generated/              # 构建期自动生成 runtime_bundle.h（gitignore）
├── runtime/                    # 同仓 TypeScript 运行时（esbuild，target chrome91）
│   ├── package.json            # 仅 typescript + esbuild
│   ├── tsconfig.json
│   ├── scripts/
│   │   └── embed-bundle.mjs    # 打包并生成 C++ 字节数组头文件（规避 MSVC C2026）
│   └── src/
│       ├── index.ts            # 入口：初始化 window.tassel 与内置模块
│       ├── types.ts            # TasselBootstrap / TasselModule / TasselContext 等契约
│       ├── bridge.ts           # 带 X-Tassel-Token 的强类型 HTTP 客户端
│       ├── module-host.ts      # 模块加载、页面过滤、异常隔离、自动资源回收
│       └── ncm/
│           └── index.ts        # 封装 dc.getStore() / dc.getDispatch() 及诊断探针
├── modules/                    # Phase 2+ 轻量内置模块
├── tests/
│   ├── native/test_core.cpp    # C++ 核心单元测试（CTest）
│   └── runtime/module-host.test.mjs # TS 运行时单元测试（node --test）
└── scripts/
    ├── build.ps1               # 构建 runtime -> 生成头文件 -> 编译 DLL -> 跑测试
    ├── deploy.ps1              # 备份原 msimg32.dll 并部署启动 CloudMusic
    └── rollback.ps1            # 停止 CloudMusic 并还原/移除 msimg32.dll
```

## 4. 依赖与体积收敛

| 维度 | 原 BetterNCM | TasselNCM |
|---|---|---|
| vcpkg 依赖 | 7 个（含 `fltk`、`kubazip`、`semver`、`pystring`） | **3 个**（`detours`、`cpp-httplib`、`nlohmann-json`） |
| 架构与构建 | x64 + x86 手工 `.vcxproj` | **纯 x64**，`CMake + Ninja + CMakePresets` |
| `libcef.dll` 链接 | 静态链接 `libcef_x64.lib` | **零静态链接**（纯 C API 头文件 + 运行期动态解析） |
| 前端工程 | 独立 Git 子模块 + React + Rome | **同仓目录** + 纯 TypeScript + esbuild |
| 进程侵入 | Main + Renderer + GPU/Utility | **仅 Main 进程** |

## 5. 原生 HTTP API 路由表（监听 `127.0.0.1:0`）

所有 `/api/*` 均需携带 `X-Tassel-Token` 请求头（64 位随机十六进制串，由 `BCryptGenRandom` 生成）；`/media/:id`（Phase 2）采用高熵随机 ID 鉴权。

| 路由 | 方法 | 状态 | 用途 |
|---|---|---|---|
| `/api/meta` | `GET` | Phase 1 | 返回 Tassel 版本、NCM 版本、数据目录、端口、前端探测摘要 |
| `/api/config` | `GET` | Phase 1 | 读取全部模块配置 |
| `/api/config/:moduleId` | `PUT` | Phase 1 | 原子保存单个模块配置（`.tmp` + `MoveFileExW`） |
| `/api/log` | `POST` | Phase 1 | 写入前端结构化日志到滚动日志 `tassel.log` |
| `/api/modules` | `GET` | Phase 1 | 列出 `<dataDir>/modules` 与 `devModules` 外部热加载模块 |
| `/api/modules/:id/*` | `GET` | Phase 1 | 安全提供模块目录下白名单静态文件（防 `..` 穿越） |
| `/api/window/corner` | `POST` | Phase 2 | `DwmSetWindowAttribute` 窗口圆角设置 |
| `/api/dialog/open-file` | `POST` | Phase 2 | Win32 文件选择框（背景图/视频） |
| `/api/media/register` | `POST` | Phase 2 | 将选定本地文件注册为受控只读媒体 ID |
| `/media/:id` | `GET` | Phase 2 | 支持 HTTP `Range` 的流式本地媒体服务 |

## 6. 共享前端服务与轻重分层模块

### 共享核心服务（`runtime/`）
- `tassel.ncm`：基于 `dc.getStore()` / `dc.getDispatch()` 的强类型播放状态与订阅总线（Phase 1 提供读取与 `inspectDc()` 探针）。
- `tassel.ncm.lyrics`（Phase 3）：统一拉取与解析 LRC / 翻译 / 罗马音 / YRC 逐字时间戳，同时服务 `refined-now-playing` 与 `taskbar-lyrics-bridge`。
- `tassel.theme`（Phase 4）：基于 `@material/material-color-utilities` 统一从专辑封面取色，写入 `--tassel-*` CSS 变量，配合 CSS `@layer` 分层消除主题冲突。

### 模块分层
- **7 个轻量内置模块（Phase 2-3，随 runtime 同包编译）**：
  1. `tiny-ncm`：字体、颜色、隐藏无用组件
  2. `round-corner`：Win11 DWM 窗口圆角
  3. `bg-enhanced`：本地图片/视频背景、模糊与透明度
  4. `action-enhancement`：粘贴歌曲链接搜索、右键复制 ID、声音图标滚轮调音量
  5. `list-scroll-fix`：歌单列表滚动修复
  6. `secondary-windows`：次级窗口（`subapp.html`）样式与圆角
  7. `taskbar-lyrics-bridge`：对接现成 `Taskbar-Lyrics` Direct2D 渲染后端（`127.0.0.1:27232`）
- **2 个重型独立热加载模块（Phase 4，走 `/api/modules` 独立构建秒级热重载）**：
  1. `material-you-theme`：完整 NCM 3.1 MD3 配色、组件样式与列表密度切换
  2. `refined-now-playing`：全屏沉浸播放页、模糊/渐变/WebGL 流光背景与虚拟列表逐字歌词

## 7. 四阶段实施路线

- **Phase 1（MVP 闭环，当前）**：搭建 `TasselNCM` 工程骨架、原生 C++20 底座与 TS 运行时，完成 CTest / `node --test` / PE 导出导入校验；部署实测注入、F12 DevTools、`tassel.meta()`、`tassel.ncm.getPlayingSong()`、`tassel.ncm.inspectDc()` 与配置落盘。
- **Phase 2**：补齐 DWM 圆角与 `Range` 媒体流挂载，逐个实现前 6 个轻量内置模块及零依赖 Shadow DOM 设置面板。
- **Phase 3**：实现 `tassel.ncm.lyrics`（LRC + YRC）与精准播放进度同步，打通 `taskbar-lyrics-bridge` → `127.0.0.1:27232`。
- **Phase 4**：落地 `tassel.theme` 共享 MD3 色板服务，重写轻量化无 MUI 的 `material-you-theme` 与 `refined-now-playing`。

## 8. 实测风险记录

1. **`dc` 的订阅与毫秒级进度来源**：需在 Phase 1 实机 DevTools 中调用 `tassel.ncm.inspectDc()` 确认。
2. **NCM 3.1 YRC 逐字歌词拉取路径**：Phase 3 实测 `3.1.33` 中最干净的获取通道。
3. **次级窗口创建方式**：若 `subapp` 走 `window.open` / `life_span_handler.on_before_popup`，Phase 2 需补挂 `get_life_span_handler` 追踪 HWND。
4. **Win11 DWM 圆角与无边框自绘窗口交互**：Phase 2 实机确认是否有黑边/阴影异常并微调裁切。
