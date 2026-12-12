# TED 精读计划

可安装的英语精读 App（PWA）：每周一场 TED 演讲，导入全文后分部分精读；点词查义（离线词典约 6 万词）、整句语法解析、记忆库复习、每周两次考试、现场原声逐句跟听、跟读对比、连续学习奖励，以及 PDF / Excel 导出。

**打开：** https://einarilaoma.github.io/TED-learning/

- iPhone / iPad：用 Safari 打开 → 分享 →「添加到主屏幕」
- Windows / Mac：用 Chrome 或 Edge 打开 → 地址栏右侧「安装」

**v1.12.1：修复 AI 深度搜索连接超时**

- 根因：AI 深度搜索、AI 导读这类长任务原来用普通（非流式）请求，服务商要搜完、想完才回第一个字节，常常超过 1 分钟；手机网络层长时间收不到数据会断开，表现为“连接超时 / 网络不通”。
- 现在联网搜索、读网页、深度思考一律走流式：思考摘要、搜索进度和保活数据持续到达，连接不再空闲；页面实时显示「已搜索 N 次 · 已打开 N 个网页」。
- 出错时显示系统原话和等待时长；App 切到后台被系统断网会直接说明；服务商 90 秒没有任何数据、或总时长超过 6 分钟，App 会自己停止并说明。
- 联网结果不足、补充检索又失败时，保留已经找到的文章。

**v1.12：一键配置与 AI 深度搜索**

- 设置 → AI 模型 →「一键配置」：只填 DeepSeek 和 / 或 Google Gemini 的 API 密钥，模型已按任务轻重分好（查词查句用轻量模型 deepseek-flash / gemini-3.5-flash-lite；AI 深度搜索、AI 导读用强力模型 gemini-4-argon / deepseek-v4-pro，gemini-4-argon 不可用时自动换 gemini-3.8-flash）。模型名可在「高级」里逐个修改。
- 发现文章：搜索前自己选「直接搜索」（不用 AI）或「AI 深度搜索」（联网），可选搜索模型、限定来源类型和指定网站。
- Gemini 用自带的 Google 搜索和 URL context（读取网页）两个工具：搜到的链接逐一打开核验，编造或打不开的链接自动去掉；网络文章可由 AI 读取全文直接导入（优先 DeepSeek 官方 Fetch 接口，其次 Gemini URL context）。
- DeepSeek 联网改用官方的 deepseek_web_search / deepseek_read_url 工具。旧模型名 deepseek-chat / deepseek-reasoner 已于 2026-07-24 停用，会自动迁移到 deepseek-flash。

**发现文章（v1.11）：** 选兴趣板块后先「直接检索」（不调用 AI）：The Guardian 深度报道、Wikipedia 特色 / 优良条目、Wikisource 经典原著，全文一键导入精读。结果不够或选了「雅思托福阅读」「X 精选长文」时，可用 AI 扩大搜索：能联网的模型（Gemini、Claude）不限来源搜索，其他模型会规划更精准的检索词和经典作品再检索。The Guardian 文章通过其 Open Platform API 获取，仅供个人学习；Wikipedia 内容采用 CC BY-SA 4.0；Wikisource 为公有领域作品。

**多模型与主题（v1.11）：** 可以添加多个 AI 模型（DeepSeek、Google Gemini、Claude、Kimi 或任意 OpenAI 兼容接口），按用途分配：查词与句子解析、AI 学伴与复习、发现文章、联网搜索。点左上角头像可切换 9 种主题配色（白天、傍晚、夜晚）。精读库按来源（TED、深度报道、刊物、经典、百科、考试阅读、X 长文）和主题分类。

**内容说明：** 本仓库不包含任何 TED 演讲讲稿或音频。App 内每篇只附一段约 250 词的原创导读；完整讲稿由使用者自己从 TED 官网复制后导入，音频由使用者自行选择文件导入。导入的内容和学习记录只保存在使用者自己的设备上。

词典数据来自 [ECDICT](https://github.com/skywind3000/ECDICT)（MIT），句法分析使用 [compromise](https://github.com/spencermountain/compromise)（MIT）。
