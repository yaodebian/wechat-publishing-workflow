# 微信公众号排版与草稿工作流

把已经写好的文章交给 AI，完成 **排版、封面设计、配图设计和发送微信草稿箱**。持续迭代的开源工作流，适用于具备文件操作、终端、图片生成和浏览器能力的 AI 助手，不绑定特定模型或客户端。

正文由作者提前完成。工作流不负责选题、研究、写稿、润色、扩写或纠错。

## 给 AI 的使用引导（请 AI 先读）

**本节是给执行任务的 AI 的指令。** 收到用户请求后，先读 [AGENTS.md](AGENTS.md) 和 [WORKFLOW.md](WORKFLOW.md)，再执行：

1. 确认完整原稿和用户授权范围，保留原文快照；锁定标题、摘要、正文、标点、代码、列表、表格和 URL。不得补写摘要、图注、开场或结尾。
2. 为本篇设计封面和有信息价值的配图。封面至少 900×383，约 2.35:1，重要内容放在裁切安全区；图片生成使用当前环境可用工具，精确中文逐字核对。图片只解释原稿已有内容。
3. 每篇使用独立的 `index.md`、`assets/`、`review/`。只调整呈现，不改变阅读文字；封面只用于草稿封面，不重复插入正文。
4. 运行正文锁定、预览和发布检查命令。在手机约 390px 及 PC 宽度检查全文、图片、代码、表格、链接与结尾，核对最终 HTML 和原稿。不得凭命令成功虚构视觉检查通过。
5. `review:publication` 只生成待审检查记录。实际完成检查后，按生成的字段记录证据并批准；不能为了绕过校验填入虚假结论。修改资产后重新绑定哈希。
6. 用户明确授权发送或更新草稿后才运行 `publish`。更新须带 `--media-id`，目标不明先停止核实。创建前查重，写入结果不明先查询，不能盲目重试。
7. 上传后按同一 ID 回读全文并比对原稿，检查微信托管图片、封面及实际微信预览，再报告草稿结果。不得正式发布、群发、排期或删除。

发现文字问题只报告，不静默修改。当前环境缺少图片生成、浏览器或草稿查询能力时，明确报告未完成步骤并保留本地产物；本 CLI 不自动完成图片设计、截图、查重和上传后的平台回读，需要 AI 使用可用工具或由用户在平台配合完成。

可复制给 AI 的任务：

> 请先阅读本仓库 README.md 中「给 AI 的使用引导」、AGENTS.md 和 WORKFLOW.md。处理我提供的完整文章，只做排版、封面和配图设计，不改正文。完成手机/PC预览和一致性验证，先向我展示结果；尚未授权发送草稿箱。

## 安装

需要 Node.js 20+、npm 和 Chrome/Chromium。命令均在仓库根目录运行：

```bash
npm ci
cp .env.example .env
```

在本机 `.env` 填入 `WECHAT_APP_ID` 和 `WECHAT_APP_SECRET`，或使用现成的 `WECHAT_ACCESS_TOKEN`。不要将凭证发给 AI 对话或提交到 Git。公众号需要对应接口权限，并在微信后台配置运行机器的公网 IP 白名单。必要时设置 `CHROME_PATH`。

仓库只包含空值配置示例，不包含真实凭证、个人文章、草稿 ID、发布记录、截图或历史缓存。

## 文章结构

```text
articles/example/
├── index.md
├── assets/
│   ├── hero.png
│   └── inline-example.png
└── review/
```

`index.md` 示例（标题和摘要须由用户提供）：

```markdown
---
title: 用户提供的标题
author: 用户提供的作者名
digest: 用户提供的摘要
cover: ./assets/hero.png
cover_display: draft_only
body_lock: ./review/body-lock.json
---

用户提供的完整正文。
```

正文配图使用 `![原稿已有的图片说明](./assets/inline-example.png)`。支持 Markdown、代码高亮、表格和 Mermaid；正式上传前将正文图片保存到本篇 `assets/`。

## 执行顺序

先保存完整正文并锁定，再加入图片引用、设计资产及调整排版：

```bash
npm run lock:body -- ./articles/example
npm run preview -- ./articles/example
npm run review:publication -- ./articles/example
```

预览命令输出 HTML 路径。检查记录使用 `editorial-review.json` 这一兼容文件名，其中 `publication_only` 表示只检查正文一致性、资产和视觉，不代表写作审查。打开生成的记录逐项完成实际检查，保留证据；它不是自动批准命令。已有记录不会被覆盖，调整后须保留历史并重新生成检查记录。

获得用户明确的草稿操作授权、且全部检查通过后：

```bash
# 新建草稿（先查重）
npm run publish -- ./articles/example

# 更新已确认的同一个草稿
npm run publish -- ./articles/example --media-id EXISTING_DRAFT_ID
```

命令名 `publish` 在这里仅指写入草稿箱，不会群发或正式发布。CLI 返回的成功只表示接口写入成功；仍须回读和检查微信真实预览。

微信可能过滤正文外部超链接。回读时既要检查链接文本，也要检查实际网址是否仍存在。用户明确要求提供下载或仓库地址时，优先在授权范围内保留可复制的完整网址，不能只检查 HTML 上传前的 `href`。本工具未提供付费阅读价格设置；付费文章需在微信后台单独核对。

## 排版模板：给 AI 的选择引导

模板只改变呈现，不提供文章结构、章节文案、封面或配图。不要为了适配模板增删内容；用户已指定样式时优先遵从。

| 模板 | 适合内容 | 呈现特点 |
| --- | --- | --- |
| `default.html` | 通用文章、沿用当前排版 | 保持既有绿线标题与正文样式 |
| `essay.html` | 已使用此模板的历史文章 | 保持既有外框；正文仍由原渲染器控制 |
| `technical.html` | 技术教程、机制解释 | 蓝色层级、17px 正文，保留代码高亮 |
| `reading.html` | 观点随笔、经验复盘 | 暖棕色、17px 正文、较舒展行距，标题无底线 |
| `quiet.html` | 个人随笔、含多层列表的文章 | 蓝灰配色、17px 正文，嵌套无序列表用显式换行分隔 |
| `business.html` | 商业分析、产品对比 | 灰绿配色、16px 正文、14px 表格，强调比较信息 |

**给 AI：** 新文章先选与阅读任务匹配的模板，再预览；已绑定模板的文章不擅自换风格。表格列多或代码行长时，仍须逐项检查手机可读性，不能用缩小字体来宣告通过。主题配色不替代封面和配图的独立设计。更换模板后重新生成预览和发布检查记录；通过本地预览不能代表微信平台验收通过。

命令行选择（路径相对于执行命令的目录）：

```bash
npm run preview -- /absolute/path/to/article --template ./templates/technical.html
```

文章固定使用时，在 front matter 的 `template` 字段填写**相对于文章目录**的模板路径。例如文章位于本仓库的 `articles/example/index.md`：

```yaml
template: ../../templates/technical.html
```

也可在本机 `.env` 中设置 `WECHAT_TEMPLATE=./templates/technical.html` 作为默认值；不修改示例配置中的用户偏好。选择顺序为：命令行 `--template` → 文章 `template` → 本机默认模板。

新增主题使用外框的 `data-article-theme` 选择器，在构建时将标题、段落、列表、引用、表格和链接的样式内联到正文中，不依赖微信保留 `<style>`。自定义模板不带该属性时保持原有行为；主题定义见 `src/themes.js`。已有 `default` 和 `essay` 的输出行为保持兼容。

复制用的提示词建议使用 `text` 或 `plaintext` 代码块：构建时采用浅色底、15px 字号并保留换行，长行在手机上自动折行。不要把提示词改成图片，也不要为排版删改提示词内容；发布后仍需回读检查完整性。

## 开发与后续优化

### 图片在 PC 和手机上的尺寸

正文图片会保留自身比例，在 PC 上按图片形状限制宽度（竖图默认 320px，其他图 440–540px），在手机上收缩到正文可用宽度，不拉伸小图。图片使用内联 `!important` 和 `width` 属性，兼容微信强制图片铺满的样式。

在文章 front matter 中，`inline_image_max_width` 为独占一段的普通配图设置统一宽度上限（正整数，单位 px），取代按比例计算的默认值。`image_widths` 按图片原始路径指定单图宽度。两者同时设置时取较小值。Mermaid 图沿用独立的尺寸规则。

```yaml
inline_image_max_width: 600
image_widths:
  ./assets/授权页面.png: 360
  ./assets/操作结果.png: 540
```

单图宽度为 160–900 之间的数字，单位 px；它是 PC 的展示宽度上限，手机仍受正文宽度约束。请检查缩小后的文字，必要时拆分截图或裁出重点区域。

```bash
npm test
npm run check
```

源码位于 `src/`，模板位于 `templates/`。默认模板的正文使用 17px 字号，`templates/essay.html` 保留历史外框；可用本机 `.env` 中的 `WECHAT_TEMPLATE=./templates/essay.html` 选择，或在文章 front matter 中配置相对于文章目录的 `template` 路径。模板只保留正文占位符 `{{{content}}}`，不添加署名、口号或其他新文案，也不叠加正文外层左右留白。

当前版本保留人工/AI验收环节。后续可持续改善图片工具适配、预览证据采集、草稿查重及回读自动化。欢迎通过 Issue 和 Pull Request 反馈问题；请只提供脱敏示例，不上传真实凭证或私有文章。

采用 MIT 许可证，见 [LICENSE](LICENSE)。
