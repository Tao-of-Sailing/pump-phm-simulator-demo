<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-light.png" />
    <img alt="pump-phm-simulator-demo · 航道 Tao.S" src="https://raw.githubusercontent.com/Tao-of-Sailing/Tao-of-Sailing/main/assets/banners/banner-pump-phm-simulator-light.png" width="100%" />
  </picture>
</p>

# pump-phm-simulator-demo

**纯静态 WebGL2 三维轴向柱塞泵全寿命退化与健康管理（PHM）教学仿真展台。**

所有运行资源位于本目录，无需构建、无需安装前端依赖、无需云端 API，支持本地启动或直接访问——**[打开 GitHub Pages 在线演示](https://tao-of-sailing.github.io/pump-phm-simulator-demo/)**。

[![航道 Tao.S](https://img.shields.io/badge/%E8%88%AA%E9%81%93-Tao.S-C88A3B?style=flat-square&labelColor=1D2F38)](https://github.com/Tao-of-Sailing)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-586B72?style=flat-square&labelColor=1D2F38)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-5C95A8?style=flat-square&labelColor=1D2F38)](https://tao-of-sailing.github.io/pump-phm-simulator-demo/)
[![Static WebGL2](https://img.shields.io/badge/Runtime-Pure_Static_WebGL2-5C95A8?style=flat-square&labelColor=1D2F38)](#本地启动)

[English](README.md) | **简体中文**

---

![桌面端仿真演示界面](docs/demo-desktop.png)

*桌面端（1920×1080，标准字号）展示「柱塞与滑靴并发磨损」在 420 h 时的仿真状态。界面中的波形、磨损指数、健康指数与剩余寿命均为教学仿真数值。*

> **教学仿真边界声明**  
> **本项目的信号、磨损指数、健康指数（HI）与剩余寿命（RUL）均为教学仿真。** 它们不是企业实测数据、已验证诊断算法或真实寿命预测成绩。本页仅提供纯仿真模式，不包含实测回放、外部文件导入或网络推送功能。

---

## 本仓库提供什么与你需要什么

| 本仓库提供 | 使用者需要准备 |
| --- | --- |
| 纯静态网页（`index.html`、`src/`、`styles/`、`.nojekyll`），全相对路径，直接适配 GitHub Pages 仓库子路径 | 支持 **WebGL 2** 与 **ES Modules** 的现代浏览器（当前在 Chrome 验证；详见[验证矩阵](#验证矩阵)） |
| 程序化三维九柱塞斜盘泵模型（本地内置 `Three.js r170` 于 `vendor/`，零外网 CDN 请求） | 若在本地运行：仅需 **Python 3**（标准库，用于 `launch.py` 或双端启动脚本） |
| 固定种子（`20261201`）确定性 PHM 仿真引擎，内置四种退化工况 | 可选：也可使用任意本地静态 HTTP 服务器托管本目录 |

不需要 `npm install`，不需要前端打包步骤，运行时不发起任何外网请求。

---

## 演示内容与四种工况

1. **健康基线**（`healthy`）：0—750 h 名义平稳运行参考工况。
2. **配流副渐进磨损**（`valve`）：配流副等效间隙随时间渐进增长。
3. **3／4号柱塞与滑靴并发磨损**（`compound`）：多部件耦合磨损（默认初始场景，停在 420 h）。
4. **入口低压与磨损耦合**（`cavitation`）：入口条件变化引发出口压力脉动与壳体振动升高。

**界面与交互特性：**

- **I2 深蓝工业面板：** `HI`（健康指数）、`RUL`（剩余寿命）、$\eta_v$（容积效率）与 `ALM`（当前状态）四项核心指标。
- **可交互三维九柱塞模型：** 支持旋转、缩放、点选柱塞或子部件；提供预设视角（整泵总览、配流副、柱塞与缸孔、滑靴与斜盘、复位视角）、外壳透明度滑块、爆炸装配、空间标注开关及报警部件一键定位。
- **退化着色与状态提示：** 部件随演示退化指数变色；顶部诊断横幅联动定位受影响部件；进入严重报警时叠加页面边缘红光呼吸提示。
- **实时信号与寿命趋势：** 主面板展示出口压力（`PT-01`）、壳体泄油（`FT-02`）、主流量（`FT-03`）与壳体振动 RMS（`ACC-04`），抽屉内保留辅助测点；底部展示历史与预测曲线及 2.5%—97.5% 假设分位带。
- **按时刻过滤的报警记录：** 包含运行关注、磨损预警与严重报警三类事件；按当前工况与运行时刻重建，回退时间轴时未来事件立即消失，重复刷新不累加，无跨会话数据库。
- **无障碍与阅读适配：** 三档界面字号（标准／较大／大字，使用包内独立 `localStorage` 键名）、全屏演示与系统「减少动态效果」（`prefers-reduced-motion`）偏好支持。

---

## 如何操作

- **初始状态与时间轴：** 初始停在 `420 h` 并处于暂停状态。可拖动时间轴在 `0—750 h` 间浏览，或选择 `1×`／`5×`／`20×` 播放倍率（此处 `1×` 指每现实秒推进 1 个演示运行小时，而非真实泵运行时间）。
- **压力波形联动规则：** 未播放或主时间轴暂停时，压力波形保持静止（`压力待播`）。点击主“播放”后，出口压力按 `1/500` 观看速度慢放一转波形（`压力慢放`）；主“暂停”同时停止压力相位。右侧“压力定格”按钮可在播放期间单独定格波形，但不能越过主播放按钮强行启动。
- **主轴独立观看旋转：** 位于右侧“部件与显示”抽屉内的“主轴观看旋转”开关采用独立观看角速度，与退化时间轴互不耦合，不可据此读出 `3000 r/min`。

---

## 本地启动

> **注意：** 不要直接以 `file://` 协议双击打开 `index.html`，浏览器的 ES Modules 安全策略要求通过 `http://` 访问。

### 方式一：直接访问 GitHub Pages 在线演示（零配置）

在支持 WebGL 2 的浏览器中打开：**[https://tao-of-sailing.github.io/pump-phm-simulator-demo/](https://tao-of-sailing.github.io/pump-phm-simulator-demo/)**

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

## 仿真模型口径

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

[src/phm-engine.js](src/phm-engine.js) 采用预设退化曲线、规则信号与情景模板，相同工况与运行时刻严格输出相同结果。健康基线通常在预测窗口内不达限；运行历史不足 `20 h` 时不输出寿命预测。超过 `20 h` 后，模型基于过去最多 `80 h` 的局部趋势与正退化加速度构建 `41` 个假设成员并外推至阈值，阴影区域为 `2.5%—97.5%` 分位带（未校准实际覆盖率）。几何尺寸、间隙与测点标签均为通用教学示意，非厂家 CAD、CFD 计算、试验台标定或油液汽化通用标准。

---

## 验证矩阵

以下严格区分历史本地基线、本轮本地与线上实测记录，以及尚未在目标硬件验证的范围：

| 验证范围 | 测试环境 | 结果与说明 |
| --- | --- | --- |
| **历史本地交付基线**（品牌与发布改造前，2026-12-02） | 本机 Chrome 158 + Python Playwright | **110 项断言、15 组视口/字号布局通过**（0 控制台/HTTP 错误，0 外网请求，含仓库子路径模拟）。详见 [docs/VALIDATION.md](docs/VALIDATION.md)。 |
| **本轮本地复验与预推送审计**（2026-12-02） | 本机静态服务 + 子路径模拟（`/pump-phm-simulator-demo/`）+ `audit_repo.py` | **已通过**（品牌接入与 Apache-2.0 改造后 0 控制台/HTTP/外网请求错误；已修复手机端大字顶栏换行重叠；31 个文件 0 警告 0 错误）。详见 [docs/VALIDATION.md](docs/VALIDATION.md)。 |
| **真实 GitHub Pages 线上地址**（2026-12-02） | `https://tao-of-sailing.github.io/pump-phm-simulator-demo/`（webview 浏览器实测） | **已通过**：14 个本地子路径资源全部 `200 OK`，0 外网请求，0 控制台错误；`1920×1080` 与 `375×900`（三档字号）0 横向溢出；四工况、播放/暂停压力规则、3D 交互、抽屉「关于与许可」与 `600 h -> 200 h` 报警回退均实测通过（全屏按钮点击无报错，受宿主 webview 限制未切出系统全屏）。 |
| **Windows 双击启动器（`start-windows.bat`）** | Windows 10/11 实体机 | **已通过静态编码检查（CRLF、纯 ASCII、相对路径）；尚未在 Windows 实体机运行。** |
| **其余浏览器与终端** | Safari、Firefox、实体手机、实体会议屏、个人自定义域名 | **尚未实测。** |

---

## 文件结构

```text
pump-phm-simulator-demo/
├── index.html                  # 独立入口与相对路径 importmap
├── launch.py                   # Python 3 标准库本地服务启动器（仅绑定 127.0.0.1）
├── start-macos.command         # macOS 双击启动脚本
├── start-windows.bat           # Windows 双击启动脚本（CRLF、纯 ASCII）
├── .nojekyll                   # 禁用 GitHub Pages Jekyll 处理
├── LICENSE                     # Apache License 2.0 文本
├── NOTICE                      # 版权声明与内置第三方组件汇总
├── THIRD_PARTY_NOTICES.md      # Three.js MIT 与开元小篆 SIL OFL 1.1 详细声明
├── ASSET_PROVENANCE.md         # 展厅背景图、品牌标志与程序化三维资产来源说明
├── src/
│   ├── main.js                 # 启动入口、独立字号存储键与生命周期
│   ├── phm-showroom.js         # 纯仿真界面交互、播放联动与「关于与许可」区
│   ├── phm-showroom-scene.js   # Three.js 三维泵体场景与交互控制
│   ├── valve-geometry.js       # 程序化配流盘几何生成
│   ├── phm-engine.js           # 固定种子教学仿真引擎
│   └── phm-showroom-charts.js  # SVG 波形与寿命趋势图表渲染
├── styles/
│   ├── base.css                # 基础重置与三档字号变量
│   └── showroom.css            # I2 深蓝工业布局与响应式断点
├── assets/
│   ├── brand/                  # 包内本地 Tao.S L1 矢量标志（零外网运行时请求）
│   └── studio-background.png   # 原创 AI 生成空展厅环境底图
├── vendor/                     # 本地 Three.js r170、OrbitControls、Reflector 与 THREE-LICENSE.txt
└── docs/                       # 验证记录与仿真界面截图
```

---

## 许可证与第三方声明

- **本项目许可：** **Apache License 2.0**（见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)），版权主体：`Copyright 2026 Tao-of-Sailing (航道 Tao.S)`。Apache-2.0 仅适用于本项目原创源码、程序化三维模型、仿真逻辑、文档与原创配图，不对第三方组件额外授权。
- **内置三维库：** `vendor/` 中的 `Three.js r170`、`OrbitControls` 与 `Reflector` 保留原有 **MIT License**（`Copyright © 2010-2024 three.js authors`；详见 [vendor/THREE-LICENSE.txt](vendor/THREE-LICENSE.txt) 与 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)）。
- **展厅环境底图：** [assets/studio-background.png](assets/studio-background.png) 为本展台生成的原创 AI 空展厅底图，不含泵体与实测数据，随本项目一并以 Apache-2.0 发布（详见 [ASSET_PROVENANCE.md](ASSET_PROVENANCE.md)）。
- **README 落款引用字体：** 文末签名中的《说文》小篆矢量轮廓引用 `Kaiyuan Small Seal Font`（`U+3E897`、`U+3D55D`），遵循 **SIL OFL 1.1**（详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)）。

---

## 日后更新与重新部署

本仓库直接由 `main` 分支根目录 `/` 托管于 GitHub Pages，无需构建命令：

1. 在本地修改代码或文档，并使用 `python3 launch.py` 启动核查效果；
2. 运行预推送检查（确认无 BOM、无断链、无本机路径泄露）并核对 `git status`；
3. 执行 `git add`、`git commit` 与 `git push origin main`，GitHub Pages 将在约 1 分钟内自动重新构建并更新线上站点。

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
