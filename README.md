# Agent 研习室 · 深入理解 AI Agent

把李博杰的[《深入理解 AI Agent：设计原理与工程实践》](https://github.com/bojieli/ai-agent-book)做成了一份离线学习网页。可以逐章读，也可以先动手改一个参数、看结果怎么变，再回到原书查证。这里是独立制作的非官方学习版。

**[下载单文件离线版（约 37 MB）](https://github.com/sdusry/ai-agent-study/releases/latest/download/agent-study.html)**　·　[版本与校验文件](https://github.com/sdusry/ai-agent-study/releases)　·　[20 讲与原书页码](docs/lessons.md)　·　[手机预览](docs/mobile.png)

![第 7 章的互动演示。把单次成功率调到 50%，独立运行三次，比较至少一次通过和每次都通过的概率。](docs/preview.png)

## 打开就能学

1. 下载 `agent-study.html`，保存到固定位置，用现代浏览器打开。电脑上可以直接双击。离线阅读和演示都无需账号、API 密钥或本地服务。
2. 第一次使用可以点「动画讲解」，选第 1 讲，把直达票价从 980 元调到 1,380 元。预算只有 1,200 元时，Agent 下一步应当做什么？
3. 暂停或逐步播放，观察工具结果怎样改变后续决策。做完小测，点「原文 1.1.5」回到 ReAct 循环。阅读时也可以在小节内展开同一段演示。
4. 想从头读，打开[学习首页](docs/home.png)的「开始学习」。按 `Ctrl / ⌘ + K` 或 `/` 搜索全书，点「查看原书」对照原版 PDF。

**手机和平板**使用同一个 HTML。窄屏下动画目录变为下拉菜单，图表和演示都可以放大。请用支持本地 HTML 和 JavaScript 的浏览器打开。部分系统的文件预览器会禁用脚本。已在 Chrome 模拟宽度 320–1376 px 测试，未覆盖所有真机。

## 里面有什么

| 学习任务 | 可以做什么 |
| --- | --- |
| 通读原书 | 中文 v3.0 的前言、10 章、后记和完整 326 页 PDF。可切换深浅色、调字号、复制代码、跳转原页。阅读进度按 318 个书内页计算，另有 8 页封面与目录。 |
| 查找图表 | 按章节浏览 115 幅插图、55 个表格片段（含续表）和 16 个独立公式片段。 |
| 理解过程 | 每章两讲，共 20 个可调参数的动画，每讲四步并带小测。涵盖 KV Cache、混合检索、工具调用、评估、GRPO 和多 Agent 协作等。 |
| 练习与回顾 | 从书中索引 111 个实验和 96 道思考题。按章节、难度和完成状态筛选，记录思路，把卡住的题加入「待复习」。 |
| 留下笔记 | 选中文字写笔记，收藏段落。导出 Markdown 方便整理，JSON 可用于恢复和合并记录。 |

动画使用浏览器本地的示例数据和计算，不调用真实模型，也不会发起交易。网页收录原书实验说明，运行实验所需的代码、环境和服务请查看[作者的配套仓库](https://github.com/bojieli/ai-agent-book)。访问外部资料需要联网。

## 保存与换设备

学习进度、书签和笔记保存在当前浏览器的本地存储中。网页不会把学习记录上传到服务器。隐私模式、清理浏览器数据、移动文件或更换浏览器都可能让旧记录无法读取。

- **备份**　在「我的笔记 → 备份与导出」选择「导出全部记录（JSON）」。
- **恢复**　在另一台设备打开同版网页，进入「我的笔记 → 导入」。同一段的笔记保留更新的一条，阅读位置采用备份中的位置。
- **分享**　只需发送 HTML。请妥善保存含个人记录的 JSON 和 Markdown 文件。

## 引用与许可

感谢李博杰开放原书、图表与配套实验。引用概念、原文、图表或习题时，请注明原书及具体章节、书内页码。引用交互演示或学习工具时，请注明本项目版本。使用两者时可以分别列出以下两条。

> 李博杰. [深入理解 AI Agent：设计原理与工程实践](https://github.com/bojieli/ai-agent-book). 中文 v3.0, 2026-12-07. 例如第 7.2.1 节，书内第 194 页（PDF 第 202 页）。

> Agent Study contributors. [Agent 研习室 · 深入理解 AI Agent 互动学习版](https://github.com/sdusry/ai-agent-study/releases/tag/v1.0.0). v1.0.0, 2026. 例如第 13 讲「多试几次，成功率为何一升一降」。

可下载 [CITATION.cff](CITATION.cff) 或 [BibTeX 条目](docs/references.bib)。[动画对照表](docs/lessons.md)列出了每讲的来源。书中引用的论文、项目及其他资料请继续查阅原书脚注。

- **原书**　保留[原版 PDF](book/AI-Agents-in-Depth-zh-CN.pdf)和原作者署名。正文经提取与重排，图表和公式从原页裁切，实验与思考题另编索引。如有排版或识别差异，请以原页为准。[上游许可](https://github.com/bojieli/ai-agent-book/blob/main/LICENSE)为 Apache-2.0，各独立子项目按其自身许可使用。
- **学习版**　网页阅读器、进度与笔记、动画、示例参数与小测由本项目新增，以 [Apache-2.0](LICENSE) 发布。完整归属和改动见 [NOTICE](NOTICE)，离线版首页底部也可查看。
- **原页渲染**　内嵌未经修改的 [PDF.js 4.10.38](https://github.com/mozilla/pdf.js/tree/v4.10.38)，保留 Mozilla Foundation 的[许可](https://github.com/mozilla/pdf.js/blob/v4.10.38/LICENSE)与声明。

## 从源码构建或参与改进

[构建与测试说明](src/README.md)包含依赖版本、原书校验值、完整构建和快速更新命令。源文件在 [src/](src/)，可直接下载的成品放在 [Releases](https://github.com/sdusry/ai-agent-study/releases)。

欢迎提交 Issue 或 Pull Request。报告文字或图片问题时请附原书小节和 PDF 页码，报告动画问题时请附演示名称、参数与浏览器版本。请先移除截图中的个人笔记和密钥。
