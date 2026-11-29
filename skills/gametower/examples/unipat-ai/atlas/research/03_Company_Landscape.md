# 03 · 公司地图｜按业务环节分类，而非排行榜

> 研究截止日：2026-11-28　|　标注：【事实】/【分析】/【推论】/【Unknown】
>
> **分类原则**：用户列出的公司并非全部是直接竞争对手。本文按其在产业链中的环节分类，并逐家标注与 UniPat 的关系：**直接竞争 / 上下游 / 潜在合作 / 间接参照 / Unknown**。融资金额与估值只作为背景，不作为能力排序依据。

---

## A. 基础模型与模型实验室

| 公司 | 定位 | 核心产品 | 目标客户 | 商业模式 | 壁垒 | 代表研究 / 案例 | 品牌叙事 | 与 UniPat 关系 |
|---|---|---|---|---|---|---|---|---|
| **OpenAI** | 前沿模型与 Agent 平台 | GPT 系列、Codex、ChatGPT | 消费者 + 企业 + 开发者 | API + 订阅 + 企业合同 | 模型能力、生态、数据闭环 | RLHF 奠基、过搜索/UI Gym | "通用智能造福人类" | **上下游 + 潜在客户**；其技术报告是否引用 UniPat 基准 Unknown |
| **Anthropic** | 安全导向前沿模型 | Claude、Claude Code、Computer Use | 企业 + 开发者 | API + 企业合同 | 对齐研究、长上下文、工具使用 | Constitutional AI；内部讨论年投 10 亿美元+ 做 RL 环境（[转述](https://news.qq.com/rain/a/20261120A045BY00)） | "可信、可解释的 AI" | **上下游 + 潜在客户**；SaaS-Bench/SPU 均评测其模型 |
| **Google DeepMind** | 研究与模型双轮 | Gemini、Co-Scientist、Alpha 系列 | 全场景 | 云平台 + 产品 | 算力 + 科研体系 | Co-Scientist 发表于 Nature；收购 Mechanize 人才（[转述](https://wenjiai.cn/trackbook/ai-research-automation)） | "解决智能的根本问题" | **间接参照 + 潜在合作**；科研 Agent 对标 |
| **Meta** | 开源模型 + 社交生态 | Llama、超级智能实验室 | 开发者 + 广告生态 | 开源 + 广告变现 | 开源生态、算力 | 143 亿美元入股 Scale AI 49%（[转述](https://news.qq.com/rain/a/20261120A045BY00)） | "开放、普惠的智能" | **间接参照**；其 Scale 投资改变了产业中立性格局 |
| **xAI** | 实时信息与推理 | Grok | 消费者 + X 生态 | 订阅 + API | 实时数据 | Grok 系列 | "理解宇宙" | **间接参照**；模型出现在 Echo 等榜单 |
| **DeepSeek** | 高效开源模型 | DeepSeek-V 系列、R1 | 开发者 + 企业 | 开源 + API | 训练效率、可验证奖励 | R1 推动 RL 范式 | "极致效率" | **潜在客户 / 参照**；模型被 UniPat 基准收录 |
| **Alibaba Qwen** | 中国开源模型主力 | Qwen 系列 | 开发者 + 阿里云客户 | 开源 + 云 API | 开源生态、中文数据 | Qwen3.5 模型卡引用 BabyVision（[模型卡](https://huggingface.co/Qwen/Qwen3.5-397B-A17B)） | "开放、可用" | **最复杂关系：投资人 + 基座提供方 + 被评测对象**。创始人出身通义，多款 UniPat 模型基于 Qwen 权重；利益冲突需披露 |
| **Z.ai（智谱）** | 国产模型 + 评测生态 | GLM 系列、OpenCompass（背靠上海 AI Lab，非智谱） | 企业 + 政府 | API + 项目 | 学术网络 | ChatGLM | "中国自主智能" | **潜在客户 / 间接参照** |
| **Moonshot AI** | 长上下文与 Agent | Kimi 系列 | 消费者 + 开发者 | 订阅 + API | 长上下文 | Kimi K2.5 登上 BabyVision 榜（[官方 X](https://x.com/UniPat_AI/status/2017659540658131234)） | "长文本助手" | **潜在客户**；CTO 陈亮曾任职 Moonshot 多模态组 |

【分析】模型实验室既是 UniPat 的**客户**（买数据与评测），又是其**评测对象**（被打分），部分还是**股东或基座提供方**（阿里）。这是全行业评测公司共同的身份张力。

---

## B. 数据、标注与专家数据

| 公司 | 定位 | 核心产品 | 目标客户 | 商业模式 | 壁垒 | 代表案例 | 品牌叙事 | 与 UniPat 关系 |
|---|---|---|---|---|---|---|---|---|
| **Scale AI** | 老牌数据标注 → 政企 AI 总包 | 数据标注、RL Environments | 政府 + 大企业 + Meta | 项目制 + 合同 | 规模交付历史；中立性受损 | Meta 143 亿美元买 49%；2026 企业应用 ARR 约 2 亿美元（[转述](https://www.qlwb.com.cn/detail/28195290.html)） | "AI 数据基础设施" | **直接竞争 + 反面教材**；中立性丧失带来市场空白 |
| **Surge AI** | 高价精品专家数据 | 高难度 RLHF、安全评估、税务 / 软件工程评测 | 5 家顶级实验室 | 按任务 / 项目，不卖工时 | 质量苛求、零外部融资、110 人高人均 | 2024 收入超 10 亿美元（Reuters 转述） | "不打广告的名师工作室" | **直接竞争（美国对标）**；路线最接近"专家数据 + 自建评测" |
| **Mercor** | 专家网络平台 | 专家匹配、RL 环境（收购 Deeptune） | 前沿模型公司（约 91% 收入） | 毛收入抽成 | 专家网络密度 | 2026.11 D 轮 7.5 亿美元、估值 200 亿；毛收入年化约 30 亿（[转述](https://news.qq.com/rain/a/20261120A045BY00)） | "把专业经验变成 AI 燃料" | **直接竞争（商业模式对标）**；毛利结构可参考 |
| **Turing** | 工程师网络数据 | 编程数据、专家匹配 | 模型公司 | 平台抽成 | 工程师供给 | 2025.3 E 轮 1.11 亿美元；ARR 约 3 亿（[转述](https://news.qq.com/rain/a/20261120A045BY00)） | "远程专家网络" | **间接竞争** |
| **Labelbox** | 数据标注平台 | 标注工具 + 数据管理 | 企业 | SaaS | 工具链 | Unknown（本次研究未取得 2026 年一手数据） | "数据标注平台" | **间接参照 / 上下游** |
| **Invisible Technologies** | 运营型数据外包 | 企业流程数据 + 模型支持 | 企业 + 实验室 | 运营服务 | 流程嵌入 | 2025.9 估值 20 亿美元+（[转述](https://news.qq.com/rain/a/20261120A045BY00)） | "AI 运营伙伴" | **间接竞争** |
| **Sama** | 全球标注外包 | 数据标注 | 企业 | 项目制 | 全球人力 | Unknown（本次研究未取得 2026 年一手数据） | "规模化标注" | **间接参照** |
| **Humanlaya / 原壤智能** | 中国专家数据 + 评测实验室 | TalentsAI（10 万+ 专家）、One-Million Bench、BiomniBench | 国内主要模型公司 | 数据 + 评测项目 | 专家网络 + 定义任务能力 | 2026.09 数亿元 Pre-A，鼎晖领投、红杉等跟投（[报道](https://www.chinastarmarket.cn/detail/2478682)） | "给 AI 定价的人" | **最直接的中国竞争对手**；路线高度重合 |
| **Bencher AI（本彻人工智能）** | 全栈评测 + 高质量数据平台 | 垂直评测、红队测试、多模态数据集；专家招募 | 企业客户 + 专家 | B2B 项目制 + 专家报酬 | 专家供给 | 小红书招募 PCB 评审专家 500 元 / case、生活视频 100–300 元 / 份（用户提供截图，2026） | "The benchmark is human." | **相邻竞争者 / 间接参照**；与 UniPat 无已证实股权或业务关系 |
| **智能知识（一面千识）** | 垂直评测 + 后训练对齐数据 | 数理推理、代码、金融、医疗评测 | 模型公司 | 报名入库匹配制 | 专家筛选 | [平台对比报道，2026-10-30](https://ribao.xyxww.com.cn/html/2026-10/30/2080698.html) | "专业判断决定 AI" | **间接竞争** |

> **重要提醒**：用户提供的两张小红书截图显示 UniPat AI 与 Bencher AI 均在北京、均做评测 / 专家数据，但**没有公开证据表明两者存在股权、母子或合作关系**。本研究不将截图中的传播数据（阅读 2765、赞 64 等）视为公司级经营指标。

---

## C. Agent、Coding 与评测基础设施

| 公司 | 定位 | 核心产品 | 目标客户 | 商业模式 | 壁垒 | 代表案例 | 品牌叙事 | 与 UniPat 关系 |
|---|---|---|---|---|---|---|---|---|
| **Cognition** | Coding Agent | Devin、Windsurf | 企业工程团队 | 订阅 + 席位 | Agent 产品体验 | Devin 品牌 | "软件工程师 Agent" | **上下游 / 潜在合作**；是被评测的 Agent 提供方 |
| **Sierra** | 客服 Agent | 对话式客服 Agent | 企业 | 按结果收费 | 企业工作流嵌入 | Unknown（未取得 2026 一手数据） | "AI 客服同事" | **上下游 / 潜在客户** |
| **Browserbase** | 浏览器自动化基础设施 | Headless Browser + Stagehand | 开发者 | 用量计费 | 浏览器运行时 | 被 Prime Intellect 列为 BrowserEnv 后端（[Agentic Index](https://agenticindex.io/vendors/prime-intellect)） | "给 Agent 的浏览器" | **上下游**；提供 UniPat 类基准所需的浏览器环境 |
| **E2B** | 代码执行沙箱 | 微 VM 沙箱 | 开发者 | 用量计费 | 隔离与安全 | 行业默认沙箱之一（[指南](https://youmind.com/zh-CN/landing/x-viral-articles/ai-agents-2026-strategy-guide)） | "安全的代码执行" | **上下游** |
| **Prime Intellect** | 开放 RL 环境 Hub + GPU | Environments Hub（2500+）、Hosted Training、Prime Sandboxes | 研究者 + 实验室 | 用量计费 | 开放生态 + 算力 | "RL 环境的 HuggingFace"（[转述](https://www.qlwb.com.cn/detail/28195290.html)） | "去中心化智能" | **潜在合作 / 间接竞争**；Env Hub 是 UniPat 环境的分发渠道候选 |
| **LangSmith** | LLM 可观测与评测 | Tracing + 评测 | 开发者 / 企业 | SaaS | LangChain 生态 | 与 Braintrust、Langfuse 并称主流（[指南](https://youmind.com/zh-CN/landing/x-viral-articles/ai-agents-2026-strategy-guide)） | "LLM 应用的观测层" | **间接竞争（评测工具层）** |
| **Braintrust** | 严格对比评测 | 离线 eval + 在线监控 | 研究型团队 | SaaS | 对比方法严谨 | 被推荐用于"研究风格评估工作流"（同上） | "让 AI 产品质量可测" | **间接竞争** |
| **Harbor** | 开源 Agent 评测框架 | Terminal-Bench 官方 harness、adapter、Harbor-Index | 模型实验室 + 研究者 | 开源 Apache-2.0 | 标准化适配层 + 社区 | 2026-09 论文覆盖 8 模型 / 54 基准，125+ 作者；Harbor-Index 82 任务无模型超过 30% 通过率（[介绍](https://ai.miraheze.org/wiki/Harbor)） | "开放的 Agent 评测底座" | **潜在合作 / 标准竞争**；UniPat EvoCode-Bench 已使用 Harbor 多轮基础设施（[arXiv:2605.24110](https://arxiv.org/abs/2605.24110)） |
| **HUD** | RL 环境构建平台 | QA agents 审计轨迹、防奖励黑客 | 实验室 | 平台 | 轨迹审计 | 480 万+ 任务运行、1.37 万+ 环境（[Nori 指南，2026-10](https://noriagentic.com/newsletter/2026-08-11-agent-evaluation-benchmarking-environments)） | "可验证环境" | **潜在合作 / 间接竞争** |

【分析】这一层是 UniPat 最可能"平台化"的方向：把评测、环境和轨迹打包成订阅服务（Vibe-Coding Arena 页面已写明按订阅提供，[官方博客](https://unipat.ai/blog/Vibe-Coding-Arena)）。

---

## D. AI for Science

| 公司 | 定位 | 核心产品 | 目标客户 | 商业模式 | 壁垒 | 代表案例 | 品牌叙事 | 与 UniPat 关系 |
|---|---|---|---|---|---|---|---|---|
| **FutureHouse** | 非营利科研自动化机构 | Robin、PaperQA2、Aviary、ether0 | 学术界 | 开源 + 资助 | 多 Agent 编排 | Robin 发表于 Nature（[2026-05](https://www.futurehouse.org/research/demonstrating-end-to-end-scientific-discovery-with-robin-a-multi-agent-system)） | "自动化科学发现" | **间接参照 / 潜在合作**；Edison 的学术母体 |
| **Edison Scientific** | AI 科学家商业化 | Kosmos（12–48 小时博士级研究） | 药企 | 服务合同 | 7 项外部验证发现 | 7000 万美元种子轮、估值 2.5 亿美元；与 Incyte 合作（[新浪财经，2026-07](https://finance.sina.cn/2026-07-16/detail-inihyywa1400369.d.html)） | "把数月研究压缩到一天" | **间接竞争（科研 Agent 能力对标）** |
| **Lila Sciences** | 自建湿实验室的科学超级智能 | AI + 机器人实验室 | 材料 / 制药 | 平台合作 | 湿实验闭环 | 累计约 5.5 亿美元；三个月 2,942 个催化剂实验（[问迹 AI](https://wenjiai.cn/trackbook/ai-research-automation)） | "AI 科学工厂" | **间接参照**；UniPat 走"预测 + 评测"而非自建实验室 |
| **Sakana AI** | 自动化科研 Agent | AI Scientist v2、Marlin | 研究者 | 模型产品 | 端到端论文生成 | 累计融资约 4.12 亿美元（[问迹 AI](https://wenjiai.cn/trackbook/ai-research-automation)） | "AI 作为研究者" | **间接竞争**；PaperBenchX 测复现，Sakana 测生成 |
| ** Chai Discovery / CuspAI / 晶泰 / 深势** | 计算与实验平台 | Chai-3、材料 Foundry、机器人实验室 | 药企 / 材料企业 | 合作项目 | 领域模型 + 实验数据 | [新浪财经盘点](https://finance.sina.cn/2026-07-16/detail-inihyywa1400369.d.html) | "AI 加速物质世界" | **间接参照** |

---

## E. UniPat 及直接相关业务

【事实】UniPat 的公开产出已在 [00](00_Executive_Summary.md) 与 [06](06_UniPat_Company_Deep_Dive.md) 详列。此处只给关系定位：

| 关系类型 | 公司 / 主体 | 依据 |
|---|---|---|
| **直接竞争** | Humanlaya / 原壤智能、Surge AI（美国）、Mercor（商业模式）、Bencher AI（相邻） | 同为"专家数据 + 评测"复合路线 |
| **上下游（客户 / 被评测方）** | OpenAI、Anthropic、Qwen、DeepSeek、Moonshot、Cognition | 模型出现在 UniPat 榜单；是否付费 Unknown |
| **上下游（供给方）** | E2B、Browserbase、Prime Intellect、Harbor | 环境 / 沙箱 / 框架 |
| **潜在合作** | Harbor、HUD、Prime Intellect、FutureHouse | 标准兼容、环境分发、科研 Agent 联合评测 |
| **间接参照** | Scale AI、Artificial Analysis、Arena、Edison、Lila、Sakana | 中立性教训、榜单形态、科研 Agent 路径 |
| **特殊关系** | 阿里巴巴 / Qwen | 投资人 + 基座 + 被评测对象三重身份，需披露 |

---

## F. 品牌叙事观察（供 PR 章节使用）

【分析】各玩家的叙事可归纳为四类：

1. **卖水人叙事**（Scale AI、Mercor）："AI 时代的基础设施"。
2. **工匠叙事**（Surge AI、Bencher AI）："专家的判断无法被替代"——"The benchmark is human"。
3. **标准叙事**（Harbor、OpenCompass、UniPat）："谁定义好，谁定义下一代"。
4. **科学叙事**（FutureHouse、Lila、UniPat SPU）："加速科学发现本身"。

【推论】UniPat 目前的对外叙事在 2 与 3 之间摇摆：一边强调专家 rubric（工匠），一边强调判卷权（标准）。若不能把"中立性治理"讲清楚，叙事 3 会被投资人身份反噬。

---

> **下一步**：[04 商业模式地图](04_Business_Models.md) 将回答"这些公司究竟怎么赚钱、谁付钱、什么能形成长期壁垒"。建议将本公司地图上传项目资料库，并标注需要进一步核实的信息（Labelbox、Sama、Sierra 的 2026 年数据为 Unknown）。
