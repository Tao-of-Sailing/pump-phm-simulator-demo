# 独立包验证记录 / Validation Record

本页严格区分**历史本地交付基线**、**本轮本地与线上实测记录**，以及**尚未验证的环境范围**。

---

## 1. 历史本地交付基线（2026-12-02，品牌接入与发布改造前）

- **测试环境：** 本机 Chrome 158 + Python Playwright（将目录复制到独立临时目录并模拟仓库子路径，阻断外网请求）。
- **结果：** 共 **110 项断言、15 组视口/字号布局**通过，页面／控制台／HTTP 错误为 0，外网请求为 0。

| 检查项 | 历史基线结果 |
| --- | --- |
| 仿真引擎来源 | 与提取时的原引擎逐字节相同 |
| 第三方模块 | Three.js、OrbitControls、Reflector 及许可原文与原本地副本逐字节相同 |
| 数据帧 | 四工况 × 0／20／260／420／600／750 h 共 24 个时刻，界面当前帧与原引擎逐字段一致 |
| 报警 | 各帧事件数量、420 h 五条、600 h 十条、回退过滤、重复渲染不累加通过 |
| 压力 | 初始静止、播放运动、暂停／拖动后停止、局部按钮不越过主播放、到 750 h 自动停通过 |
| 三维与控制 | 定位、部件标签点选、视角切换、拖动、滚轮、透明、爆炸、标注开关、旋转开关与全屏通过 |
| 字号 | 三档、刷新保存、独立存储键、字号变化不重置已稳定镜头通过 |
| 减少动态与卸载 | 初始旋转／压力设定、播放不强开压力相位、dispose 释放画布与计时器通过 |
| 页面边界 | 无整站导航、实测选项、导入或推送控件及旧页面 API |
| 子路径 | 模拟 `repo-name/` 路径加载通过 |

布局覆盖 `1920×1080`、`1672×941`、`1440×900`、`3840×2160`、`375×900` 每种三档字号，无横向溢出。

---

## 2. 本轮本地复验与预推送审计（2026-12-02，品牌接入与 Apache-2.0 许可完成后）

在引入 `航道 Tao.S` 本地品牌图标（`assets/brand/`）、顶栏品牌链接、抽屉「关于与许可」面板、`LICENSE` / `NOTICE` 与双语 README 后，执行了本轮本地复验：

- **模拟子路径加载：** `http://127.0.0.1:49567/pump-phm-simulator-demo/`，28 个本地请求全部返回 `200 OK`（另单独核验 `<link rel="icon">` 引用的 `assets/brand/logo-icon.svg` 返回 `200 OK`），失败请求 0，外网请求 0，控制台错误 0。
- **桌面端布局（`1920×1080` 与 `1440×900`）：** 顶栏单行对齐，品牌徽章图标与 `航道 Tao.S` 链接完整显示，三维 `<canvas>` 正常渲染，横向溢出 0。
- **手机端布局（`375×900`，三档字号）：** 首轮测试在 `large` 字号下发现顶栏 `.ss-brand-link` 与 `.ss-title-tools` 重叠 `17.1 px`；已通过 `styles/showroom.css` 弹性换行与 `order: -1` 修复并复测通过——`standard`、`larger`、`large` 三档均无重叠、无遮挡、无横向溢出。
- **核心交互与科学口径复核：** 暂停时出口压力波形静止（`压力待播`），播放时以 1/500 慢放（`压力慢放`），暂停即止；四工况（`healthy`、`valve`、`compound`、`cavitation`）KPI 与画面正常切换；时间轴 `600 h`（10 条报警）回退至 `200 h`（0 条）过滤正常；视角、透明度、爆炸、定位部件、主轴观看旋转与「关于与许可」抽屉链接均正常展开点击。
- **更新截图与预推送审计：** 已重新生成并目视核验中英文独立截图与演示动图：[英文桌面](demo-desktop-en.png)、[中文桌面](demo-desktop-zh.png)、[英文严重状态](demo-critical-en.png)、[中文严重状态](demo-critical-zh.png)、[英文手机大字](demo-mobile-en.png)、[中文手机大字](demo-mobile-zh.png)、[英文动图](demo-hero-en.gif)（1.93 MB）与[中文动图](demo-hero-zh.gif)（1.93 MB）；`scripts/verify.py` 扫描 27 个必备文件与 27 个文本文件（5 个 Markdown）0 错误；`audit_repo.py` 0 警告、0 错误。

---

## 3. 本轮双语、微引导与深链本地复验（2026-12-02）

- **纯英文与纯中文界面实测（本地 Chrome CDP，`en.html?guide=0` / `zh.html?guide=0`）：**
  - `en.html` 在 `1920×1080` 与 `375×900`（`Std` / `Lg` / `XL` 三档字号）下均无横向溢出、无顶栏重叠，可见界面仅在语言切换按钮保留 `中文` 字样，其余全部为纯英文；
  - `zh.html` 在 `1920×1080` 与 `375×900`（`标准` / `较大` / `大字` 三档字号）下均无横向溢出、无顶栏重叠；
  - 已构建 `scripts/verify.py`（纯 Python 3 标准库），支持外部开发者在干净克隆中直接复验必备文件、BOM、相对链接、Open Graph 标签与路径卫生。

---

## 4. 本轮线上 GitHub Pages 双语与深链实测（2026-12-02）

- **线上入口：**
  - 英文入口：`https://tao-of-sailing.github.io/pump-phm-simulator-demo/en.html`（`HTTP 200`）
  - 中文入口：`https://tao-of-sailing.github.io/pump-phm-simulator-demo/zh.html`（`HTTP 200`）
  - 场景直达示例：`https://tao-of-sailing.github.io/pump-phm-simulator-demo/en.html?scenario=cavitation&t=560`（`HTTP 200`）
- **资源加载与控制台：** 全程 0 控制台错误、0 失败请求、0 外部请求（全部资源加载自 `https://tao-of-sailing.github.io/pump-phm-simulator-demo/`）。
- **纯英文与纯中文界面：** `en.html` 可见界面仅语言切换按钮显示 `中文`，其余全为纯英文；`zh.html` 完整展示中文界面；点击顶栏 `#ssLang` 可在 `valve` 工况 `300 h` 状态下无损互切且不重置工况与时刻。
- **布局与三档字号：** `en.html` 与 `zh.html` 在 `1920×1080` 与 `375×900` 下的 `标准/Std`、`较大/Lg`、`大字/XL` 三档字号均 0 横向溢出、0 顶栏重叠。
- **微引导、深链与核心交互：**
  - 首次访问可见画布底部三步微引导（`#ssGuide`），点击关闭按钮 `#ssGuideClose` 后隐藏并写入持久化标记；
  - 出口压力波形保持暂停静止（`Pressure Idle`）、主播放 1/500 慢放（`Pressure 1/500×`）、再暂停静止；
  - 四工况（`healthy` / `valve` / `compound` / `cavitation`）、报警回退（`compound` `600 h` 10 条回退至 `200 h` 0 条）、抽屉 `#ssCopyLink`（「Copy Scene Link」→「Scene Link Copied」）与直达链接 `?scenario=cavitation&t=560`（直接进入严重报警与红光边界）均实测通过。

---

## 5. 启动器检查与未验证项

- **已检查启动器：** `start-macos.command` 已通过 bash 语法检查与本机实测；`launch.py` 仅使用 Python 3 标准库绑定 `127.0.0.1`；`start-windows.bat` 已通过静态编码检查（纯 ASCII、CRLF 换行、相对路径）。
- **未验证项：**
  - Windows 实体机运行 `start-windows.bat` 与 Windows PowerShell 启动；
  - Safari、Firefox 浏览器实测；
  - 实体手机、实体会议大屏与个人自定义域名。
