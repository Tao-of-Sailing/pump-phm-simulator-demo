<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-light.png" />
    <img alt="pump-phm-simulator-demo · 航道 Tao.S" src="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-light.png" width="100%" />
  </picture>
</p>

# pump-phm-simulator-demo

**零构建、纯静态 WebGL2 三维轴向柱塞泵全寿命退化与健康管理（PHM）教学仿真展台。**

仅用 6 个原生 ES Module 与本地内置 `Three.js r170` 构建，无需 `npm install`、无需打包步骤，无任何外部 API 或 CDN 依赖。支持四种退化工况、实时波形、磨损变色与按时刻过滤的报警记录：

- **打开中文界面：** **[https://tao-of-sailing.github.io/pump-phm-simulator-demo/zh.html](https://tao-of-sailing.github.io/pump-phm-simulator-demo/zh.html)**
- **打开英文界面（English UI）：** **[https://tao-of-sailing.github.io/pump-phm-simulator-demo/en.html](https://tao-of-sailing.github.io/pump-phm-simulator-demo/en.html)**
- **自动识别语言入口：** **[https://tao-of-sailing.github.io/pump-phm-simulator-demo/](https://tao-of-sailing.github.io/pump-phm-simulator-demo/)** *（场景直达示例：[`?scenario=cavitation&t=560`](https://tao-of-sailing.github.io/pump-phm-simulator-demo/zh.html?scenario=cavitation&t=560)）*

[![航道 Tao.S](https://img.shields.io/badge/%E8%88%AA%E9%81%93-Tao.S-C88A3B?style=flat-square&labelColor=1D2F38)](https://github.com/Tao-of-Sailing)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-586B72?style=flat-square&labelColor=1D2F38)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-5C95A8?style=flat-square&labelColor=1D2F38)](https://tao-of-sailing.github.io/pump-phm-simulator-demo/zh.html)
[![Static WebGL2](https://img.shields.io/badge/Runtime-Pure_Static_WebGL2-5C95A8?style=flat-square&labelColor=1D2F38)](#本地启动)

[English](README.md) | **简体中文**

---

![中文界面实时仿真演示动图](docs/demo-hero-zh.gif)

*4.2 秒实机演示：实时播放退化推进、切换气蚀耦合工况、触发严重报警红光与三维部件定位。静态高清截图：[桌面端（1920×1080）](docs/demo-desktop-zh.png) · [严重状态](docs/demo-critical-zh.png) · [手机端大字](docs/demo-mobile-zh.png)。界面中所有波形、磨损指数、健康指数与剩余寿命均为教学仿真数值。*

> **教学仿真边界声明**  
> **本项目的信号、磨损指数、健康指数（HI）与剩余寿命（RUL）均为教学仿真。** 它们不是企业实测数据、已验证诊断算法或真实寿命预测成绩。本页仅提供纯仿真模式，不包含实测回放、外部文件导入或网络推送功能。

---

## 本仓库提供什么与你需要什么

| 本仓库提供 | 使用者需要准备 |
| --- | --- |
| 纯静态双语网页（`index.html`、`en.html`、`zh.html`、`src/`、`styles/`、`.nojekyll`），全相对路径，直接适配 GitHub Pages 仓库子路径 | 支持 **WebGL 2** 与 **ES Modules** 的现代浏览器（当前在 Chrome 验证；详见[验证矩阵](#验证矩阵)） |
| 程序化三维九柱塞斜盘泵模型（本地内置 `Three.js r170` 于 `vendor/`，零外网 CDN 请求） | 若在本地运行：仅需 **Python 3**（标准库，用于 `launch.py` 或双端启动脚本） |
| 固定种子（`20261201`）确定性 PHM 仿真引擎，内置四种退化工况与可分享 URL 参数 | 可选：也可使用任意本地静态 HTTP 服务器托管本目录 |

不需要 `npm install`，不需要前端打包步骤，没有外部 API 或 CDN 依赖（所有静态资源均从同源加载）。

---

## 演示内容与四种工况

1. **健康基线**（`healthy`）：0—750 h 名义平稳运行参考工况。
2. **配流副渐进磨损**（`valve`）：配流副等效间隙随时间渐进增长。
3. **3／4号柱塞与滑靴并发磨损**（`compound`）：多部件耦合磨损（默认初始场景，停在 420 h）。
4. **入口低压与磨损耦合**（`cavitation`）：入口条件变化引发出口压力脉动与壳体振动升高。

**界面与交互特性：**

- **中英双语界面即时切换（`EN` / `中文`）：** 提供独立语言入口（`zh.html`、`en.html`），根目录 `index.html` 自动识别浏览器语言；顶栏一键切换语言时保留当前工况、运行时刻、三维镜头与字号设置。
- **无遮罩首次微引导与场景直达链接：** 首次打开时在画布底部展示可关闭的三步轻提示（不遮挡泵体；`?guide=0` 隐藏、`?tour=1` 强制显示）。可在「部件与显示 -> 复制当前场景链接」一键复制带 `scenario`、`t`、`metric`、`lang` 参数的直达网址。
- **I2 深蓝工业面板与三维交互：** 四项 KPI（`HI`、`RUL`、$\eta_v$、`ALM`）、可旋转点选九柱塞模型、预设视角、透明度滑块、爆炸装配、空间标注、磨损变色、严重边缘红光、4 主测点 + 4 辅助测点、RUL 预测分位带及按时刻过滤的报警回退。
- **无障碍与阅读适配：** 三档界面字号（标准／较大／大字，独立存储键名）、全屏演示与系统「减少动态效果」（`prefers-reduced-motion`）支持。

---

## 如何操作（三种独立时间／运动尺度）

- **1. 退化运行时刻轴（`0—750 h`）：** 初始停在 `420 h` 并处于暂停状态。选择 `1×`／`5×`／`20×` 播放时，每现实秒推进对应演示运行小时数（非泵真实物理运行时间）。回退时间轴时未来报警立即消失，无跨会话事件库。
- **2. 出口压力波形（`1/500×` 观看速度）：** 初始或主时间轴暂停时保持静止（`压力待播`）。点击主“播放”后按 `1/500` 速度慢放一转 256 点波形（`压力慢放`）；暂停即止。“压力定格”按钮仅可在播放期间单独定格波形，不能越过主播放按钮启动。
- **3. 主轴独立观看旋转：** 位于右侧「部件与显示」内的「主轴观看旋转」使用独立观看角速度，不能据此读出 `3000 r/min`。

---

## 本地启动

> **注意：** 不要直接以 `file://` 协议打开 `index.html` 或 `zh.html`，浏览器的 ES Modules 安全策略要求通过 `http://` 访问。

### 方式一：直接访问 GitHub Pages 在线演示（零配置）

在支持 WebGL 2 的浏览器中打开：**[https://tao-of-sailing.github.io/pump-phm-simulator-demo/zh.html](https://tao-of-sailing.github.io/pump-phm-simulator-demo/zh.html)**

### 方式二：macOS / Linux（Bash / Zsh）

双击 [start-macos.command](start-macos.command)（若首次缺少执行权限，可在仓库根目录运行 `chmod +x start-macos.command`），或在终端执行：

```bash
python3 launch.py
# 指定端口或无浏览器模式：
python3 launch.py --port 8768 --no-browser
```

### 方式三：Windows（PowerShell / 双击脚本）

双击 [start-windows.bat](start-windows.bat)（依次尝试 `py -3` 与 `python`），或在 PowerShell 中执行：

```powershell
py -3 launch.py
# 若已配置 python 到 PATH：
python launch.py --port 8768
```

`launch.py` 仅依赖 Python 3 标准库，只绑定本机 `127.0.0.1` 并自动挑选空闲端口，不干扰本机其他服务；在终端窗口按 `Ctrl+C` 即可停止。

---

<details>
<summary><strong>仿真模型口径与二次复用说明</strong></summary>

| 设置项 | 演示参数 |
| --- | --- |
| 名义压力／转速／斜盘角 | `28 MPa` ／ `3000 r/min` ／ `14°` |
| 柱塞数量 | `9` |
| 仿真时间轴 | `0—750 h` |
| 等效排量 | 约 `15.722 cm³/rev` |
| 失效演示判据 | 壳体泄油达到 `2.15 L/min`，或容积效率降至 `85%`，任一先达到 |
| 主压力分量 | `450 Hz`（主播放时按 `1/500` 速度慢放） |
| 压力采样窗口 | `256` 点，`12800 Hz` 仿真设置（覆盖名义转速下一转） |
| 固定随机种子 | `20261201` |

[src/phm-engine.js](src/phm-engine.js) 采用预设退化曲线、规则信号与情景模板，相同工况与运行时刻严格输出相同结果。几何尺寸、间隙与测点标签均为通用教学示意，非厂家 CAD、CFD 计算、试验台标定或油液汽化通用标准。

- **修改标题、配色或双语文案：** 编辑 `src/i18n.js`、`index.html`、`en.html`、`zh.html` 与 `styles/showroom.css`。
- **修改泵型参数或报警阈值：** 编辑 `src/phm-engine.js` 中的 `CONFIG`、`wearAt()` 与 `quantities()`，并同步核对图表、三维标注与文档口径表。

</details>

---

## 验证矩阵

以下严格区分历史本地基线、本轮本地与线上实测记录，以及尚未在目标硬件验证的范围：

| 验证范围 | 测试环境 | 结果与说明 |
| --- | --- | --- |
| **历史本地交付基线**（品牌与发布改造前，2026-12-02） | 本机 Chrome 158 + Python Playwright | **110 项断言、15 组视口/字号布局通过**（0 控制台/HTTP 错误，0 外网请求，含仓库子路径模拟）。详见 [docs/VALIDATION.md](docs/VALIDATION.md)。 |
| **包内便携脚本自检（`scripts/verify.py`）** | Python 3 标准库（从干净克隆可直接运行） | **已通过**：核查 27 个必备文件、无 UTF-8 BOM、相对链接完整、Open Graph 元数据与零本机路径泄露（`python3 scripts/verify.py`）。 |
| **双语布局与媒体实测**（2026-12-02） | 本机 Chrome 无头 CDP（`en.html`、`zh.html`） | **已通过**：中英文 `1920×1080` 与 `375×900`（三档字号）均 0 横向溢出、0 顶栏重叠；已生成纯中文与纯英文独立静态图及 `< 2 MB` 演示 GIF。 |
| **真实 GitHub Pages 线上地址**（2026-12-02） | `https://tao-of-sailing.github.io/pump-phm-simulator-demo/`（`en.html`、`zh.html` 与场景直达链接） | **已通过**：见 [docs/VALIDATION.md](docs/VALIDATION.md)（0 控制台/404/外部请求错误）。 |
| **Windows 双击启动器（`start-windows.bat`）** | Windows 10/11 实体机 | **已通过静态编码检查（CRLF、纯 ASCII、相对路径）；尚未在 Windows 实体机运行。** |
| **其余浏览器与终端** | Safari、Firefox、实体手机、实体会议屏、个人自定义域名 | **尚未实测。** |

---

## 文件结构

```text
pump-phm-simulator-demo/
├── index.html                  # 自动识别语言入口 + Open Graph 元数据
├── en.html / zh.html           # 独立纯英文 / 纯中文入口页与对应分享卡片
├── launch.py                   # Python 3 标准库本地服务启动器（仅绑定 127.0.0.1）
├── start-macos.command         # macOS 双击启动脚本
├── start-windows.bat           # Windows 双击启动脚本（CRLF、纯 ASCII）
├── scripts/verify.py           # 零依赖便携仓库自检脚本
├── .nojekyll                   # 禁用 GitHub Pages Jekyll 处理
├── LICENSE / NOTICE            # Apache License 2.0 与版权汇总声明
├── THIRD_PARTY_NOTICES.md      # Three.js MIT 与 SIL OFL 1.1 字体声明
├── ASSET_PROVENANCE.md         # 展厅背景图、品牌标志与程序化三维资产来源说明
├── src/
│   ├── main.js                 # 启动入口、独立字号存储键与生命周期
│   ├── i18n.js                 # 零依赖中英词典与 URL 语言/参数解析
│   ├── phm-showroom.js         # 纯仿真界面交互、微引导、场景直达与「关于与许可」
│   ├── phm-showroom-scene.js   # Three.js 三维泵体场景与交互控制
│   ├── valve-geometry.js       # 程序化配流盘几何生成
│   ├── phm-engine.js           # 固定种子教学仿真引擎
│   └── phm-showroom-charts.js  # SVG 波形与寿命趋势图表渲染
├── styles/                     # 基础重置、I2 深蓝工业布局与响应式断点
├── assets/                     # 包内本地 Tao.S L1 标志与 AI 空展厅底图
├── vendor/                     # 本地 Three.js r170、OrbitControls、Reflector 与 THREE-LICENSE.txt
└── docs/                       # 验证记录、独立中英文演示动图与静态截图
```

---

## 许可证与第三方声明

- **本项目许可：** **Apache License 2.0**（见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)），版权主体：`Copyright 2026 Tao-of-Sailing (航道 Tao.S)`。Apache-2.0 仅适用于本项目原创源码、程序化三维模型、仿真逻辑、文档与原创配图，不对第三方组件额外授权。
- **内置三维库：** `vendor/` 中的 `Three.js r170`、`OrbitControls` 与 `Reflector` 保留原有 **MIT License**（`Copyright © 2010-2024 three.js authors`；详见 [vendor/THREE-LICENSE.txt](vendor/THREE-LICENSE.txt) 与 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)）。
- **展厅底图与文档字体：** [assets/studio-background.png](assets/studio-background.png) 为本展台生成的原创 AI 空展厅底图，随本项目以 Apache-2.0 发布（详见 [ASSET_PROVENANCE.md](ASSET_PROVENANCE.md)）；文档横幅与落款所用开源字体按 SIL OFL 1.1 致谢于 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

---

## 日后更新与重新部署

本仓库直接由 `main` 分支根目录 `/` 托管于 GitHub Pages，无需构建命令：

1. 在本地修改代码或文档，并使用 `python3 launch.py` 启动核查效果；
2. 在仓库根目录运行便携自检脚本（确认无 BOM、断链或路径泄露）：
   ```bash
   python3 scripts/verify.py
   ```
3. 执行 `git add`、`git commit` 与 `git push origin main`，并在 GitHub 仓库的 **Actions / Pages** 页面查看构建与发布状态。

---

<table width="100%">
  <tr>
    <td align="left" valign="middle">
      <a href="https://github.com/Tao-of-Sailing">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/logo/logo-icon-inverse.svg" />
          <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/logo/logo-icon.svg" />
          <img alt="航道 Tao.S" src="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/logo/logo-icon.svg" width="26" align="absmiddle" />
        </picture>
      </a>
      &nbsp;<strong>航道 Tao.S</strong> · 顺风轻舵，自然而为。 · <em>Light on the helm, moving with the wind.</em>
    </td>
    <td align="right" valign="middle" width="210">
      <a href="https://github.com/Tao-of-Sailing">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/signature/signature-inverse.svg" />
          <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/signature/signature-primary.svg" />
          <img alt="Tao.S 航道签名" src="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/signature/signature-primary.svg" width="184" />
        </picture>
      </a>
    </td>
  </tr>
</table>
