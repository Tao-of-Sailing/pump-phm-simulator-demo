# 第三方组件声明 / Third-Party Notices

本项目自身原创代码、程序化三维模型与文档采用 **Apache License 2.0**（见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)，`Copyright 2026 Tao-of-Sailing (航道 Tao.S)`）。该许可仅覆盖本项目原创文件，不改变以下第三方组件的原有许可。

---

## 1. 本地内置渲染库（MIT License）

| 组件 | 包内文件 | 版本／来源记录 | 许可 |
| --- | --- | --- | --- |
| Three.js | [three.module.js](vendor/three.module.js) | r170，文件含 REVISION 与许可头 | MIT |
| OrbitControls | [OrbitControls.js](vendor/OrbitControls.js) | 与现有 Three.js 一起使用的本地副本 | Three.js MIT |
| Reflector | [Reflector.js](vendor/Reflector.js) | 从 Three.js r170 示例引入的本地副本 | Three.js MIT |

完整许可文本见 [vendor/THREE-LICENSE.txt](vendor/THREE-LICENSE.txt)，版权行（`Copyright © 2010-2024 three.js authors`）按原文件保留。以上文件均以本地静态拷贝分发，未在打包或发布过程中升级或删改其许可头。

---

## 2. 文档横幅与落款引用字体（SIL OFL 1.1）

README 顶部亮/暗横幅与底部统一品牌落款（托管于 `Tao-of-Sailing/Tao-of-Sailing`）使用并包含以下开源字体及描摹轮廓：

- **Kaiyuan Small Seal Font（开元小篆）**
  - 上游仓库：[frankslin/kaiyuan-small-seal-font](https://github.com/frankslin/kaiyuan-small-seal-font)
  - 许可：**SIL Open Font License 1.1 (OFL-1.1)**
  - 底本来源：清同治十二年陈昌治刻本《说文解字》（1873 公版描摹）
  - 使用字形：`U+3E897`（𣃚，「航」之本字）、`U+3D55D`（道）
- **横幅静态渲染开源字体（均遵循 SIL OFL 1.1）：**
  - **LXGW WenKai（霞鹜文楷）**：[lxgw/LxgwWenKai](https://github.com/lxgw/LxgwWenKai)（静态横幅后备匹配系统楷体渲染）
  - **Source Sans 3**：[adobe-fonts/source-sans](https://github.com/adobe-fonts/source-sans)
  - **Noto Sans SC**：[notofonts/noto-cjk](https://github.com/notofonts/noto-cjk)
  - **Source Code Pro**：[adobe-fonts/source-code-pro](https://github.com/adobe-fonts/source-code-pro)

---

## 3. 运行时依赖边界

网页运行时不加载 CDN 字体、远程纹理、外部数据集或第三方遥测脚本。界面文字采用浏览器所在系统的字体，不随包分发字体文件。
