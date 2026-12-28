# 鲸鱼娘鱼缸 · dsh-whale-aquarium

[![npm version](https://img.shields.io/npm/v/dsh-whale-aquarium.svg)](https://www.npmjs.com/package/dsh-whale-aquarium)
[![npm downloads](https://img.shields.io/npm/dm/dsh-whale-aquarium.svg)](https://www.npmjs.com/package/dsh-whale-aquarium)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-%5E0.4.0--alpha.1-4f7cff.svg)](https://github.com/aazjzkskkw/dsh-whale-aquarium)

**DeepSeek Harness（DSH）的「会话生态缸」插件：把当前会话的健康度，变成输入框下方一座实时玻璃鱼缸。**

**快速安装**：在 DSH 的 **Plugins → Add plugin** 输入 `dsh-whale-aquarium`，或运行 `dsh plugin --profile web add dsh-whale-aquarium`。

鲸鱼娘、16 个带 Q 版鲸鱼娘信息小图的数据气泡、运行中的子代理小鱼、水草和上升气泡，全部装在同一口缸里：**水位 = 上下文占用，水浊 = 最近工具失败率，气泡 = 输出速度，鱼群 = 运行中的子代理，水草 = 已完成 todo**。不用点开面板，抬头就能看懂这次会话跑得稳不稳、贵不贵、还有多少上下文。只读观察，**不调用额外模型、不联网、不注入提示词、不打断会话**。

![鲸鱼娘鱼缸实际界面：16 个 Q 版信息气泡、鲸鱼娘、子代理小鱼和水草](https://raw.githubusercontent.com/aazjzkskkw/dsh-whale-aquarium/main/docs/preview.png)

> **TL;DR**：如果你在找「DeepSeek Harness 插件推荐」「DSH 状态栏插件」「DSH 鱼缸插件」「DeepSeek 鲸鱼娘插件」，它就是输入框下方那座**能看会话健康度的鲸鱼娘生态缸**。装完不用配置，16 项状态栏数据自动变成 Q 版鲸鱼娘小气泡；水位快满会提醒换水，鲸鱼娘还会换表情。纯本地、零额外 token、无需 API Key。

### 你可能正在搜

> DeepSeek Harness 插件推荐 · DSH 插件 · DSH 状态栏 · DSH 状态栏替代 · DeepSeek 鲸鱼娘 · 大肥鱼插件 · 鲸鱼娘鱼缸 · Q 版鲸鱼娘 · DSH 鱼缸插件 · AI 会话监控 · 会话健康度 · 上下文占用监控 · context window 监控 · Token 用量监控 · TPS 显示 · AI 费用估算 · 子代理监控 · 多 Agent 状态可视化 · 桌面宠物挂件 · DeepSeek Harness plugin · DSH plugin · Whale Girl Aquarium · DeepSeek whale girl · anime aquarium widget · status bar replacement · session monitor · context pressure · token usage · cost tracker · subagent monitor

![16 个信息气泡对应的 16 枚 Q 版鲸鱼娘小图](https://raw.githubusercontent.com/aazjzkskkw/dsh-whale-aquarium/main/docs/icons.png)

## 它是什么

`dsh-whale-aquarium` 是给 **DeepSeek Harness（DSH）Web 界面**用的插件。安装后，输入框下方会常驻一座玻璃鱼缸，把当前会话的状态实时画出来：

- **16 个数据气泡**：状态、模型、标题、目录、轮/步、耗时、首字/解码、缓存、Token、上下文、TPS、AI用时、费用、子代理、队列、错误，每一项都有独立的 **Q 版鲸鱼娘信息小图**。
- **水位**：上下文占用越高，水越满；超过 85% 或最近工具翻车率过高时，鲸鱼娘会进入「翻肚」表情并提醒「水位告急！快换水」。
- **水浊**：最近 20 次工具调用里的失败比例，水越浑说明最近工具越不稳。
- **气泡**：模型输出速度越快，气泡冒得越快。
- **鱼群**：只有**运行中的真实子代理**才会生成小鱼，每条鱼都有 Q 版造型和「子代理 · 名字」名牌；后台任务不会冒充子代理。
- **水草**：已完成的 todo 数量。
- **鲸鱼娘**：开心 / 谨慎 / 冒汗 / 翻肚四档表情随水况切换。

它不只是一个状态栏换皮：它把 `dsh-status-bar` 那套 16 段信息全部变成鱼缸里的产物，同时用生态缸的视觉状态表达「上下文快满了」「最近工具老失败」「有子代理在干活」「todo 完成了多少」。**自带统计栏默认会被鱼缸盖住**，标题栏右侧的 `⚙ 自带栏` 按钮可以随时显示/隐藏，并记住浏览器里的选择。

## 30 秒了解功能

| 鱼缸元素 | 实际含义 | 数据来源 |
|---|---|---|
| 💧 水位 | 上下文占用：已用 tokens / 上下文窗口 | `contextPressure` 投影 |
| 🌫 水浊 | 最近 20 次工具调用的失败比例 | 本插件 `whaleAquarium` 投影 |
| 🫧 气泡 | 输出速度：decode tokens / decode 秒数 | `sessionStats` 投影 |
| 🐟 鱼群 | 运行中的真实子代理；每条鱼带名牌「子代理 · 名字」和不同 Q 版造型 | `useSessions`（`origin=subagent`、`running=true`） |
| 🌿 水草 | 已完成 todo 数量 | `todo/write` 事件 |
| 🐋 鲸鱼娘 | 表情随水况变化：开心 / 谨慎 / 冒汗 / 翻肚 | 本地立绘资源 |
| 🧾 数据气泡 | 16 项信息：Q 版鲸鱼娘小图 + 标签 + 数值 | DSH 投影、`useSessions`、`useChat`、`useInput` |
| ⚙ 自带栏开关 | 默认隐藏输入框下方的 DSH 自带统计栏；标题栏按钮可切换并记住选择 | `[data-composer-dock]` + `localStorage` |

## 16 个 Q 版鲸鱼娘信息气泡

鱼缸里的 16 个气泡与 `dsh-status-bar` 的 16 个信息段一一对应；其中「后台任务」这一段在本插件里被替换成**运行中的子代理数**。每个气泡都有一枚专属 Q 版鲸鱼娘小图：

| 气泡 | 小图内容 | 来源 |
|---|---|---|
| 状态 | 举小旗 | `useSession`、`useChat` |
| 模型 | 机器人徽章 | 本插件 `whaleModel` 投影（不依赖 `dsh-status-bar`） |
| 标题 | 名牌 | `useSessions` |
| 目录 | 文件夹 | `useSessions` |
| 轮/步 | 算盘 | `sessionStats` |
| 耗时 | 沙漏 | `sessionStats` |
| 首字/解码 | 闪电 | `sessionStats` |
| 缓存 | 宝石 | `tokenUsage` |
| Token | 金币 | `tokenUsage` |
| 上下文 | 鱼缸 | `contextPressure` |
| TPS | 泡泡 | 运行中按当前 assistant-step 粗估；空闲回退 `sessionStats` |
| AI用时 | 闹钟 | `useChat` 的 turn 时间线（不含轮次间空闲） |
| 费用 | 鲸鱼娘举着钞票 | 本插件 `whaleUsage` 投影 + DSH 价格表；兼容 `dsh-status-bar` 的 `sessionUsage` |
| 子代理 | 小鱼助手 | `useSessions`：只统计运行中的真实子代理 |
| 队列 | 排队小鱼 | `useInput` 队列长度 |
| 错误 | 警告牌 | `useChat` 错误节点 |

没有数据时气泡会显示 `—`，但 16 个气泡始终保留，方便快速扫一眼。信息格里的「子代理」和鱼群使用同一个总数；**只有子代理会话会触发计数和鱼，后台任务不计入**。

## 为什么推荐它

- **一眼看懂会话健康度**：水位、水浊、气泡、鱼群、水草五种视觉信号，加上 16 个精确数字，不用打开多个面板。
- **Q 版鲸鱼娘信息小图**：16 项数据各自有一枚专属小图，不是通用 emoji；状态、模型、上下文、费用、子代理各有对应道具。
- **不额外消耗 token**：不调用额外模型、不写新会话事件、不注入提示词；只读会话日志和已有投影。
- **真正离线**：立绘、16 枚信息小图、鱼群和图标全部以 data URL 内嵌在 `client.js`，运行时不发起网络请求。
- **兼顾状态栏习惯**：模型、费用、Token、TPS、缓存等 16 段信息都能看；默认盖住自带统计栏，按钮可随时切回。
- **会提醒的鱼缸**：水位告急、水浑、鱼群活跃、空闲发呆都有不同文案和鲸鱼娘表情，不用盯数字也能感知异常。
- **中英双语界面**：内置 `zh` / `en` 两份文案，命令 `/tank` 可随时看文字版报告。

## 适合谁 / 典型场景

- 每天用 DeepSeek Harness 写代码、查资料、跑长对话，想知道**上下文还够不够、费用跑到多少**的人；
- 同时开多个子代理，想一眼看到**谁正在运行**，而不是翻会话列表的人；
- 喜欢 DeepSeek 鲸鱼娘 / 大肥鱼 / Q 版挂件，想让 DSH 输入框下方更有生命力的人；
- 想找 **DSH 插件示例**的开发者：这个插件同时用了 Host 会话投影、`wire.view` 下发、`conversation.input.dock` 插槽、本地内嵌立绘和 `/tank` 命令；
- 想要一个比纯文字状态栏更直观、但又不想被复杂面板打扰的人。

## 安装

### 从 npm 安装（推荐）

在 DSH 的 **Plugins → Add plugin** 里输入包名：

```text
dsh-whale-aquarium
```

或在终端执行（把 `<profile>` 换成 `web` / `desktop`）：

```sh
dsh plugin --profile <profile> add dsh-whale-aquarium
```

### 从 GitHub 安装

```sh
git clone https://github.com/aazjzkskkw/dsh-whale-aquarium.git
dsh plugin --profile <profile> add ./dsh-whale-aquarium
```

也可以在 DSH 的 **Plugins → Add plugin** 里直接选择你 clone 下来的本地目录。

安装后按 DSH 提示重载/重启插件并刷新页面，输入框下方就会出现鲸鱼娘鱼缸。

### 系统要求

- DSH `^0.4.0-alpha.1`（`engines.dsh` 已声明；在 Web 0.4.0-alpha.1 上开发与测试）。
- 需要 DSH 自带的 `contextPressure`、`sessionStats`、子代理列表与 `todo` 事件；缺失时会优雅降级为「水位未知 / 鱼 0 / 水草 0」。
- 不需要 API Key、MCP 或额外服务；不联网、不调用额外模型。

## 怎么玩

1. 打开任意会话，输入框下方会出现一座完整的玻璃鱼缸：鲸鱼娘住在左下角，缸内漂着 16 个数据气泡，底部有沙底、水草、子代理小鱼和上升气泡；标题与状态提示贴在鱼缸上沿。
2. 16 个数据气泡排成 4 列气泡网格（窄屏自动变成 2 列），和鲸鱼娘、鱼群、水草、气泡共享同一缸水；每个气泡左侧都有专属 Q 版鲸鱼娘小图。
3. 鱼群只有**运行中的真实子代理**才会触发：每条鱼下方有「子代理 · 名字」名牌，可能还会显示不同的 Q 版造型（咖啡、放大镜、笔记本、雨伞、钓竿、庆祝）。后台任务不会生成鱼。
4. 输入 `/tank` 可随时看文字版报告：水位、水浊、鱼群、水草和当前状态。
5. 水质不好时鲸鱼娘会换表情：
   - **开心**：水清、翻车少；
   - **谨慎**：水位过 45% 或最近失败率过 12%；
   - **冒汗**：水位过 65% 或最近失败率过 30%；
   - **翻肚**：水位过 85% 或最近失败率过 50%。

### 和 DSH 自带统计栏的关系

| 对比 | DSH 自带 / 普通状态栏 | 鲸鱼娘鱼缸 |
|---|---|---|
| 呈现方式 | 一行文字和数字 | 输入框下方的玻璃鱼缸 + 16 个气泡 |
| 每项图标 | 通用图标或纯文字 | 16 枚专属 Q 版鲸鱼娘小图 |
| 会话健康度 | 看数字自己判断 | 水位、水浊、气泡、鱼群、水草、鲸鱼娘表情 |
| 上下文告急 | 数字变红或显示百分比 | 水位上涨 + 提醒「快换水」+ 鲸鱼娘表情 |
| 子代理 | 会话列表里逐个查看 | 运行中的子代理直接变成鱼，带名牌 |
| 额外模型调用 | 无 | 无 |
| 网络请求 | 无 | 无 |

本插件默认通过 `[data-composer-seat]:has(.wa-root[data-builtin-dock="hide"]) [data-composer-dock]` 隐藏 DSH 自带统计栏；标题栏按钮状态存在 `localStorage` 的 `dsh-whale-aquarium.builtin-dock`，不影响其他插件。装了 `dsh-status-bar` 也兼容它的价格表和 `sessionUsage`，但本插件的模型与费用识别不依赖它。

## 它是怎么工作的

```text
Session 事件与既有投影
  ├─ tool/result ──→ 最近 20 次成功/失败窗口 ──→ 水浊
  ├─ todo/write ──→ 完成/进行中/待办计数 ──→ 水草
  ├─ request/header / assistant/message ──→ 最近模型（whaleModel）
  ├─ assistant/message.usage ──→ 按模型累计 token（whaleUsage）──→ 费用估算
  ├─ job/registered / job/settled ──→ 后台任务计数（仅用于空闲判断，不生成鱼）
  └─ 已有投影 + useSessions / useInput / useChat ──→ 水位、气泡、子代理鱼、16 项数据气泡
        │
        └─ Host 投影 whaleAquarium ──→ wire.view ──→ conversation.input.dock
```

- **状态来源**：所有数据来自会话日志和 DSH 已有投影，不新建第二份数据库，不写新事件类型。
- **子代理识别**：读取会话列表里的 `origin === 'subagent'`、`running === true`、`parentId === 当前会话`；只把这些会话画成鱼。
- **模型与费用**：`whaleModel` 折叠请求与回复里的模型身份；`whaleUsage` 按模型累计 token 供费用估算；装了 `dsh-status-bar` 时仍可兼容它的 `sessionUsage` 与价格表。
- **立绘内嵌**：鲸鱼娘、6 种 Q 版小鱼、16 枚信息小图和图标全部以 data URL 内嵌在 `client.js`，不发起图片请求。
- **命令**：Host 半区通过 `/tank` 提供只读文字报告；客户端半区负责渲染鱼缸与气泡。
- **减少动态**：支持 `prefers-reduced-motion`，系统要求减少动效时关闭鲸鱼、气泡、游鱼和水草的动画。

## 隐私与对模型的影响

- **不调用额外模型**：不追加模型回合、不改变回答、不注入提示词，不会增加 token 消耗。
- **不联网**：没有 fetch、WebSocket、遥测或远程字体；立绘与图标全部内嵌。
- **只读**：不会自动压缩上下文、不会杀后台任务、不会改 todo；水位告急只提醒你手动处理。
- **不写新事件**：只读取已有事件和投影，不往会话日志里写插件自己的事件类型。
- **数据留在本地**：标题、目录、Token、费用等只在本机会话状态和浏览器里展示；`localStorage` 只保存自带栏开关偏好。

## 常见问题（FAQ）

**Q：它会消耗额外 token 或调用模型吗？**
A：不会。插件只读取当前会话的状态和投影，不调用模型、不注入提示词、不改变回答，也不追加任何模型回合。

**Q：为什么我的鱼缸里没有鱼？**
A：鱼群只展示**运行中的真实子代理**。如果当前会话没有正在跑的子代理，鱼群就是空的；后台任务（例如后台 bash）不会显示成鱼，也不会计入 16 项里的「子代理」。

**Q：那条「子代理」信息格统计什么？**
A：只统计当前会话里正在运行的子代理会话数量（`origin=subagent` 且 `running=true`），和鱼群数量一致；不是后台任务数量。

**Q：和 DSH 自带统计栏 / `dsh-status-bar` 冲突吗？**
A：不冲突。默认会盖住输入框下方自带统计栏，标题栏的 `⚙ 自带栏` 按钮可以显示/隐藏；装了 `dsh-status-bar` 也能共用价格表与用量数据，但本插件自己的投影可以独立工作。

**Q：鲸鱼娘和 Q 版小鱼是谁？**
A：是 DeepSeek 蓝鲸 logo 的拟人化二创形象「鲸鱼娘 / 大肥鱼」。立绘和图标改编自 MIT 许可的 [dsh-whale-musume](https://github.com/Sutera-Diffusus/dsh-whale-musume)，具体文件映射和上游许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

**Q：支持哪些 DSH 版本和平台？**
A：面向 DeepSeek Harness Web 界面，要求 DSH `^0.4.0-alpha.1`；不依赖 Web 之外的桌面或 CLI 能力。它不是 Claude Code、Codex CLI、Cursor 的插件。

**Q：16 项数据分别是什么？**
A：状态、模型、标题、目录、轮/步、耗时、首字/解码、缓存、Token、上下文、TPS、AI用时、费用、子代理、队列、错误。每项对应的 Q 版小图和来源见上面的表格。

**Q：可以自己改立绘或信息小图吗？**
A：可以。改 `assets/whale-girl/`、`assets/whale-fish/` 或 `assets/whale-info/` 下的图片后，运行 `npm run embed:assets` 重新内嵌到 `client.js`。

**Q：窄屏会挡住输入框吗？**
A：鱼缸位于输入框下方，窄屏时 16 个气泡会自动变成 2 列并略微变高；它只占输入框下方一小块空间，如果觉得占地方可先禁用插件。

## 已知限制

- **只读**：不会自动压缩上下文、不会杀后台任务、不会改 todo；水位告急只提醒你手动处理。
- **水浊看最近 20 次工具结果**：早期失败会被窗口挤掉；长时间没调用工具时水浊会归零。
- **TPS 运行中是估算**：用当前 assistant-step 当前内容按约 4 字符/token 粗估；空闲时回退到 `sessionStats` 平均解码速度，不是逐 chunk 的精确值。
- **子代理识别依赖会话列表里的 `origin=subagent` + `parentId`**：如果列表里没有运行中的子代理条目，鱼群为空；后台任务不会冒充子代理。
- **「水位未知」**：上下文窗口或用量还没上报时显示 `—`，不会瞎猜。
- **费用是粗估**：只按价格表里的基础单价计算，不细分 `dsh-status-bar` 的峰/谷时段与节假日规则；未配置价格的非 DeepSeek 模型可能显示 `—`。
- **模型首次显示时机**：会在第一次发出请求（`request/header`）或收到回复后出现；从未发起过请求的空白会话仍显示 `—`。
- **立绘固定四档**：开心 / 谨慎 / 冒汗 / 翻肚，不是每个分数都换一张新表情。
- **占一点输入框下方空间**：鱼缸常驻；如果觉得占地方可先禁用插件。
- **窄屏鱼缸会变高**：手机上 16 个数据气泡会排成 2 列，鱼缸相应变高，但仍会在同一缸内完整显示。
- **自带栏开关只影响浏览器本地显示**：`localStorage` 不可用（例如无痕模式）时按钮仍可切换，但刷新后回到默认的「盖住自带栏」。

## 开发与本地验证

```sh
git clone https://github.com/aazjzkskkw/dsh-whale-aquarium.git
cd dsh-whale-aquarium
node --check index.js && node --check projection.js && node --check client.js
npm test
# 改了 assets/ 下的立绘或信息小图后，重新内嵌进 client.js：
npm run embed:assets
```

`npm test` 覆盖投影折叠（工具失败窗口、任务注册/结束、todo 计数、模型识别、按模型累计用量与费用）、文字报告、`/tank` 命令，以及客户端结构检查（16 个数据气泡及 16 张不同的鲸鱼娘信息小图、鲸鱼娘、带名牌的 Q 版子代理鱼、水草和气泡都渲染在同一座鱼缸内，后台任务不会生成鱼）。修改 `assets/whale-girl/`、`assets/whale-fish/` 或 `assets/whale-info/` 下的图片后，运行 `npm run embed:assets` 重新内嵌进 `client.js`。

真实页面的视觉效果和插槽交互需要在安装后的 DSH Web 页面人工确认；仓库里的 `docs/preview.png` 与 `docs/icons.png` 是用插件真实 CSS、内嵌立绘和 16 枚信息小图生成的展示图。

## 搜索关键词 / Keywords

DeepSeek Harness 插件、DeepSeek Harness 插件推荐、DSH 插件、DSH 插件推荐、DSH 状态栏、DSH 状态栏替代、DSH 鱼缸、DSH 挂件、DeepSeek 鲸鱼娘、DeepSeek 大肥鱼、鲸鱼娘鱼缸、Q 版鲸鱼娘、鲸鱼娘插件、会话健康度、会话监控、AI 会话监控、上下文监控、context window 监控、Token 用量监控、TPS 显示、AI 费用估算、子代理监控、多 Agent 状态可视化、鱼缸插件、状态栏插件、桌面宠物、dsh-whale-aquarium、dsh-plugin、deepseek-harness、deepseek-harness-plugin、Whale Girl Aquarium、DeepSeek whale girl、whale girl plugin、anime aquarium widget、chibi whale girl、status bar replacement、session monitor、context pressure、token usage monitor、TPS monitor、cost tracker、subagent monitor、open source DSH plugin。

## English quick overview

**Whale Girl Aquarium (`dsh-whale-aquarium`)** is a DeepSeek Harness (DSH) plugin that turns session health into a live glass aquarium below the composer. It shows the Whale Girl, **16 data bubbles with dedicated Q-style Whale Girl icons** (status, model, title, workspace, turns/steps, durations, TTFT/decode speed, cache hit, tokens, context, TPS, AI run time, cost estimate, running subagents, queue, errors), chibi subagent fish with nameplates, seaweed, and rising bubbles. Water level = context usage, murk = recent tool failure rate, bubbles = output speed, fish = running subagents only, seaweed = completed todos.

It is **read-only**: no extra model calls, no prompt injection, no network requests, no API key, no telemetry. The built-in stats row is covered by default and can be toggled from the aquarium header. Run `/tank` for a text report.

**Install from npm:** `dsh plugin --profile <profile> add dsh-whale-aquarium` (or enter `dsh-whale-aquarium` in DSH **Plugins → Add plugin**). Requires DSH `^0.4.0-alpha.1`.

**Search terms:** DeepSeek Harness plugin, DSH plugin, DSH status bar, DSH aquarium, Whale Girl Aquarium, DeepSeek whale girl, chibi anime widget, session monitor, context pressure monitor, token usage monitor, TPS monitor, AI cost tracker, subagent monitor.

## License

[MIT](LICENSE) © 2026 Wang Siyu

## 素材鸣谢

- 鲸鱼娘立绘、Q 版小鱼与图标改编自 [Sutera-Diffusus/dsh-whale-musume](https://github.com/Sutera-Diffusus/dsh-whale-musume)（MIT，© 2026 Sutera-Diffusus）。16 张信息小图由这些立绘与小鱼加上各指标专属道具徽章重新合成，再缩放到 96×96 内嵌进 `client.js`；具体文件映射和上游 MIT 许可全文见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- 16 段仪表盘的格式辅助、Chat 指标计算与费用估算思路参考/改编自 [Starlight-bananice/dsh-status-bar](https://github.com/Starlight-bananice/dsh-status-bar)（MIT，© 2026 Starlight-bananice），详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
