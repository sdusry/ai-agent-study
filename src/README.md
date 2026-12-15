# 构建和验证学习网页

阅读请直接[下载单文件版](https://github.com/sdusry/ai-agent-study/releases/latest/download/agent-study.html)。以下命令用于开发，均在仓库根目录执行。

## 数据版本

[book/AI-Agents-in-Depth-zh-CN.pdf](../book/AI-Agents-in-Depth-zh-CN.pdf) 是李博杰《深入理解 AI Agent：设计原理与工程实践》中文 v3.0，2026 年 12 月 7 日，共 326 页。上游的最新下载链接可能指向更新的文件。此项目固定使用下列 SHA-256 的文件。

```text
f049b291a569e7e47955a756507a2866b73d5fac2cbf2ce64849335873ada850
```

`edition.py` 默认选择仓库内的 PDF，可通过环境变量 `PDF` 指向内容相同的文件。构建前会检查摘要。若迁移到其他版本，需同步复核 `extract.py` 的裁切坐标和分页规则、正文段落编号、动画入口、页数与练习总数，更新测试和[引用对照](../docs/lessons.md)。数据结构不兼容时还需要更新存储键并考虑旧笔记迁移。

## 完整构建

环境为 Python 3.12、Node.js 与 npm。下面的命令适用于 macOS 和 Linux。安装依赖需要网络，生成的网页可离线使用。

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install PyMuPDF==1.27.2.3 Pillow==12.3.0
mkdir -p tmp/pdfs
npm ci --prefix src --ignore-scripts --omit=optional --no-audit --no-fund
python3 src/extract.py refresh
python3 src/build.py
```

输出为仓库根目录的 `深入理解 AI Agent · 学习版.html`。发行时复制为 `agent-study.html`，二者内容相同。`tmp/pdfs/` 存放中间文件。PyMuPDF 和 Pillow 用于离线提取与编码，不随网页分发。包依赖各自适用其原许可。网页只嵌入 PDF.js 的两个渲染模块及其许可文件。

## 快速更新

只修改样式、交互、演示或署名时，可直接复用已有 HTML 的书籍数据、图表、链接、PDF 和 PDF.js。先将可信的同版 HTML 放在根目录，文件名须为 `深入理解 AI Agent · 学习版.html`。此命令会替换该文件。

```sh
python3 src/build.py --reuse
```

## 离线测试

安装桌面版 Google Chrome。测试使用独立的临时浏览器上下文，禁用网络，截图写入 `tmp/pdfs/`。

```sh
python3 -m pip install playwright==1.58.0
python3 src/verify.py
python3 src/verify.py pdf
python3 src/verify_motion.py
```

- 阅读器测试检查各章、图表、搜索、笔记和备份、来源与许可，以及不同宽度下的显示。
- 原书测试遍历 326 页，检查目录跳转和返回，并将网页导出的 PDF 与仓库原件逐字节计算 SHA-256 后比对。
- 动画测试逐讲检查四个步骤、可调参数的边界、小测反馈、内嵌演示和减少动态效果模式。附加 `sheets` 参数会生成动画预览拼图。

## 文件分工

| 文件 | 作用 |
| --- | --- |
| `edition.py`、`extract.py` | 确认版本，提取正文、章节、练习、链接、图表与公式 |
| `shell.html`、`style.css`、`app.js`、`plot.js` | 页面结构、样式、阅读器、PDF 对照、笔记与首页图示 |
| `lessons.js` | 每讲的小节编号、控制参数、分步文案、SVG 绘图逻辑和小测 |
| `motion.js`、`motion.css` | 播放、时间轴、放大、目录、正文中的动画入口 |
| `build.py` | 合并上述资源与根目录的 LICENSE、NOTICE，生成离线 HTML |

本项目的 [NOTICE](../NOTICE) 说明了学习版的改动与归属。[返回项目说明](../README.md)。
