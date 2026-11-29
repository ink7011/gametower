# 06 · UniPat 公司专项研究

> 研究截止日：2026-11-28　|　标注：【事实】/【分析】/【推论】/【Unknown】
>
> **重要方法论**：本文把信息严格分为三层——① 官网 / 论文 / GitHub 可核事实；② 公司自述的分数与对比；③ 媒体转述的融资、营收与客户传闻。三层不混用。

---

## 一、公司定位与历史

### 1.1 基本信息

| 项目 | 内容 | 证据等级 |
|---|---|---|
| 名称 | UniPat AI，读音 /ˌjuːnɪˈpæt/，取自 **Universe of Patterns** | 【事实】[官网](https://unipat.ai) |
| 使命 | *"Valuable knowledge assembled into real-world intelligence"*；加速 AI 走向真实世界自动化 | 【事实】[官网](https://unipat.ai) |
| 定位 | 不造基础模型，为模型提供训练数据、评测标准与真实场景环境 | 【事实】[投中网](https://www.chinaventure.com.cn/news/80-20261106-393945.html) |
| 成立时间 | 2025 年末（媒体口径 2025 年 12 月）；GitHub 组织创建于 2025-11-08 | 【事实 / 转述】[xiaopingfeng](https://xiaopingfeng.com/graph/neolab/unipat-ai.html) |
| 总部 | 【冲突】投中网称上海注册；xiaopingfeng 依据 Fellows 海报称北京中关村；小红书账号属地"北京海淀"；工商名称"模式星河（北京）科技有限公司"为媒体转述 | 【Unknown】未见工商登记原文 |
| 创始团队 | 李宽（创始人）、陈亮（联合创始人兼 CTO）；尹汇锋为早期成员（是否联合创始人口径不一） | 【事实 / 部分转述】[投中网](https://www.chinaventure.com.cn/news/80-20261106-393945.html)、[alphaXiv](https://www.alphaxiv.org/@liang-chen) |
| 团队规模 | 官网无团队页；招聘页列 15 个岗位方向（含研究科学家、Agent 系统工程师、专家社区负责人、AI 数据产品经理） | 【事实】[招聘页](https://unipat.ai/joinus) |
| 融资 | 传闻 / 报道 3 亿美元，投前估值 25 亿美元，阿里领投，腾讯与红杉中国参与 | 【多层口径，见 3.3】 |

### 1.2 创始团队谱系

【事实】李宽（Kuan Li，1995 年生）：北航本科 → 中科院计算所硕士 → 2023 年起香港科技大学博士（LLM Agent 与可信机器学习）；创业前在阿里通义实验室 DeepResearch 项目组实习，主攻后训练分析、数据合成与强化学习；WebSailor 一作、WebSailor-V2 一作、BabyVision 通讯作者（[投中网](https://www.chinaventure.com.cn/news/80-20261106-393945.html)、[WebSailor arXiv:2507.02592](https://arxiv.org/abs/2507.02592)、[xiaopingfeng §01](https://xiaopingfeng.com/graph/neolab/unipat-ai.html)）。

【事实】陈亮（Liang Chen）：北京大学计算语言学研究所博士（导师常宝宝）；曾任职阿里 Qwen 组（2023-10 至 2025-01）、Moonshot AI 多模态组（2025-02 至 06）；BabyVision 第一作者；alphaXiv 档案列为联合创始人兼 CTO（2025-12 起）（[个人主页](https://chenllliang.github.io/)、[alphaXiv](https://www.alphaxiv.org/@liang-chen)）。

【事实】研究谱系：UniScientist 署名中的 Baixuan Li、Jialong Wu、Yida Zhao、Xuanzhong Chen、Huifeng Yin 等人也出现在通义 DeepResearch 系列论文中（[Tongyi DeepResearch Technical Report](https://arxiv.org/abs/2510.24701)）。【分析】这是"团队来自阿里"的署名证据，但**不等于存在合作协议**。

### 1.3 重要节点时间线

| 日期 | 事件 | 来源 |
|---|---|---|
| 2025-07-03 | WebSailor 上 arXiv（通义署名，李宽一作） | [arXiv](https://arxiv.org/abs/2507.02592) |
| 2025-11-08 | GitHub 组织 UniPat-AI 创建 | [GitHub API](https://api.github.com/orgs/UniPat-AI) |
| 2026-01-12 | BabyVision 与红杉中国 xbench 联合发布 | [新浪财经](https://finance.sina.com.cn/chanjing/gsnews/2026-01-12/doc-inhfzcnv8496112.shtml) |
| 2026-03-04 | UniScientist 发布（30B-A3B 科研模型） | [博客](https://unipat.ai/blog/UniScientist) |
| 2026-03-27 | Echo / EchoZ-1.0 发布 | [博客](https://unipat.ai/blog/Echo) |
| 2026-05-06 | ExpertEval 发布（医学 / 金融 / 法律） | [博客](https://unipat.ai/blog/ExpertEval) |
| 2026-07-13 / 25 | UniMath / Vibe-Coding Arena 发布 | [博客](https://unipat.ai/blog) |
| 2026-09-10 | Bloomberg 报道阿里拟领投 3 亿美元 | [IT之家转述](https://finance.sina.com.cn/tech/digi/2026-09-10/doc-iniritas5338947.shtml) |
| 2026-09-28 | SaaS-Bench v1.1 榜单 | [博客](https://unipat.ai/blog/SaaS-Bench) |
| 2026-10-08 | PaperBenchX 发布 | [博客](https://unipat.ai/blog/PaperBenchX) |
| 2026-10-14 | 官方 X 称三篇论文被 NeurIPS 2026 接收 | [X](https://x.com/UniPat_AI/status/2110319488302490019) |
| 2026-10-19 | UniPat Fellows 计划（一亿元口径） | [公众号](https://mp.weixin.qq.com/s/oqGsRAJY8j5BLHvHl-SFrg) |
| 2026-11-12 | SPU 发布 | [博客](https://unipat.ai/blog/SciencePredictionUniverse) |
| 2026-12-07~10 | 计划参展 NeurIPS 2026 悉尼，Exhibit Hall Booth 38 | 用户提供小红书截图；[NeurIPS 日程](https://robottoday.com/article/neurips-2026) |

---

## 二、UniPat 在产业链中的定位图（Mermaid）

```mermaid
flowchart LR
    subgraph UP["上游 · 供给"]
        EXPERT[(专家网络<br/>医学·金融·法律·科研)]
        BASE[(Qwen 基座权重<br/>+ 阿里资金传闻)]
        ENVTOOL[(Harbor / E2B / Browserbase<br/>环境工具)]
    end

    subgraph CORE["UniPat 核心闭环"]
        DATA["专家数据 / rubric<br/>ExpertEval · UniScientist 数据"]
        EVAL["评测基准<br/>SaaS-Bench · SPU · PaperBenchX<br/>BabyVision · ExpertEval"]
        ENV["可验证环境<br/>SaaS Docker · 终端 · 科研"]
        MODEL["小模型<br/>UniScientist-30B · UniMath-35B<br/>UniSwarm-35B"]
        PRED["预测智能<br/>EchoZ-1.0 · 动态 Elo"]
    end

    subgraph DOWN["下游 · 客户 / 对象"]
        LABS[模型实验室<br/>Qwen · DeepSeek · Kimi · OpenAI · Anthropic]
        ENTER[企业<br/>金融 · 医疗 · 法律 · 工程]
        SCI[科研机构<br/>Fellows 计划]
    end

    EXPERT --> DATA
    BASE --> MODEL
    ENVTOOL --> ENV
    DATA --> EVAL
    ENV --> EVAL
    EVAL -->|失败轨迹 + rubric| DATA
    DATA --> MODEL
    EVAL --> PRED
    MODEL --> LABS
    EVAL --> LABS
    EVAL --> ENTER
    SCI --> EVAL
    PRED --> ENTER

    BASE -.投资/基座/被评测<br/>三重身份.-> LABS
    LABS -.付款（传闻/未证实）.-> DATA

    style CORE fill:#fff8e1,stroke:#f9a825,stroke-width:2px
    style BASE fill:#e3f2fd,stroke:#1565c0
    style LABS fill:#e8f5e9,stroke:#2e7d32
```

【分析】图中最关键的是**核心闭环内的双向箭头**（评测 → 失败轨迹 → 数据）和**上游 BASE 到下游 LABS 的虚线**（阿里同时是资金方、基座方与被评测方）。前者是商业逻辑，后者是 PR 风险。

---

## 三、产品与技术逐项拆解

### 3.1 SaaS-Bench（电脑使用 / 真实办公）

| 维度 | 内容 |
|---|---|
| **解决什么问题** | Agent 能否在真实 SaaS 系统中完成跨应用长流程工作 |
| **技术创新** | 把 23 个开源 SaaS 装进 Docker，保留完整前后端逻辑、数据库状态与业务约束；双指标 Checkpoint Score / Resolved Score |
| **与已有方案区别** | 从仿真 / 简单 GUI 任务转向真实系统、数百步操作 |
| **如何验证** | 106 任务、6 大领域；最高 CS 78.3%（Pine Computer），最高 RS 31.1%（Opus 5 / Claude Code）；同模型换 harness RS 从 17.9% → 29.2% |
| **局限** | 开源 SaaS 不等于企业真实部署；曾出现时区敏感验证器误判（[#16](https://github.com/UniPat-AI/SaaS-Bench/issues/16)）；PR #11 加固农业任务验证器 |
| **可能客户** | 模型实验室、企业采购方、SaaS 厂商 |
| **来源** | [博客](https://unipat.ai/blog/SaaS-Bench) · [榜单](https://unipat.ai/benchmarks/SaaS-Bench) · [论文 arXiv:2605.15777](https://arxiv.org/abs/2605.15777) · [GitHub](https://github.com/UniPat-AI/SaaS-Bench) |

### 3.2 EvoCode-Bench（多轮编程）

- **解决**：单轮通过率是否高估了迭代开发能力。
- **创新**：26 个有状态任务、227 轮；同一 workspace 与会话中需求变化、累积、冲突；发布 Harbor 多轮基础设施。
- **区别**：从"一次规格一次判分"到"多轮状态连续性"。
- **验证**：13 个 Agent；SR（单轮）比 MT@4（多轮）高 22–40 分；最高 SR 78.9 的 Agent 持续执行仅排第三（44.0 MT@4）；第 5 轮整体通过率降到第 1 轮一半以下。
- **局限**：任务数 26，样本有限；需求变更由可观察行为陈述，与真实用户沟通仍有距离。
- **客户**：Coding Agent 厂商、企业工程团队。
- **来源**：[arXiv:2605.24110](https://arxiv.org/abs/2605.24110) · [官网榜单](https://unipat.ai/benchmarks/EvoCode-Bench)。

### 3.3 PaperBenchX（科研复现）

- **解决**：AI Agent 能否重建已发表实验并产出可验证证据。
- **创新**：93 任务、12 研究区、10 个领域原生环境、3,168 条 rubric；三阶段（Modeling / Execution / Validation）+ clean replay；81 题隐藏。
- **区别**：从"答题"到"跑通并验证"；明确指出命令成功 ≠ 科学正确。
- **验证**：最强 GPT-6-Astra (Codex) 完整复现 13/93（13.98%），Partial 59.08%；71 题从未被完整复现；验证阶段中位分仅 40.0%。
- **局限**：复现 ≠ 发现；主要覆盖可计算科学；9/12 公开任务依赖商业软件许可；判官 GPT-5.6-Sol 与榜首模型同厂商，页面未讨论偏差。
- **客户**：科研机构、AI4S 公司、模型实验室。
- **来源**：[博客](https://unipat.ai/blog/PaperBenchX) · [榜单](https://unipat.ai/benchmarks/PaperBenchX) · [GitHub](https://github.com/UniPat-AI/PaperBenchX)。

### 3.4 UniScientist（科研智能模型与数据）

- **解决**：如何把专家判断变成可训练的科研数据。
- **创新**：Evolving Polymathic Synthesis——LLM 当跨学科出题者、人类专家当验证者；约 4,700 研究级样本、50+ 学科、每题 20+ 可验证 rubric、每样本专家 1–2 小时；开放式报告拆成封闭式检查。
- **区别**：从"答案监督"到"rubric 监督"。
- **验证**：UniScientist-30B-A3B（基座 Qwen3-30B-A3B-Thinking-2507，约 1,200 H200 GPU 小时）在 FrontierScience-Research 得 28.3，页面所列 Claude Opus 4.5 为 17.5、GPT-5.2 completion 为 25.2。
- **局限**：测试集、rubric、判官均为自有，无第三方复现；论文页标 Coming Soon；HF 累计下载量仅 75 次（截至 2026-09-20，[jimmy research](https://www.jimmyresearch.com/entities/unipat-ai)）。
- **客户**：科研机构、模型实验室（数据授权）。
- **来源**：[博客](https://unipat.ai/blog/UniScientist) · [HF 模型](https://huggingface.co/UnipatAI/UniScientist-30B-A3B) · [GitHub](https://github.com/UniPat-AI/UniScientist)。

### 3.5 Echo / EchoZ-1.0（预测智能）

- **解决**：把"未来"变成可自动验证的训练数据。
- **创新**：Train-on-Future 端到端训练；动态 Elo 榜；AI-native 预测 API。
- **区别**：与一次性预测评测不同，事件结束后自动获得真值反馈。
- **验证**：2026-03-27 快照 EchoZ-1.0 Elo 1034.2，Gemini-3.1-Pro 1032.2；公司自述对人类市场胜率政治治理 63.2%、7 天以上 59.3%。
- **局限**：无论文、无权重；页面未写置信区间、对战样本数、训练样本量与基座；页面 API 示例使用已决事件，不能作为预测能力证据（[xiaopingfeng §08](https://xiaopingfeng.com/graph/neolab/unipat-ai.html)）。
- **客户**：金融、政治、体育预测场景（推测）。
- **来源**：[博客](https://unipat.ai/blog/Echo) · [榜单](https://echo.unipat.ai/)。

### 3.6 其他公开项目速览

| 项目 | 解决什么 | 关键数字 / 创新 | 局限 | 来源 |
|---|---|---|---|---|
| **BabyVision** | 纯视觉推理，剥离语言先验 | 388 题 / 22 子任务；Gemini3-Pro-Preview 49.7 vs 成人 94.1；与 xbench 联合 | 榜首 7 个月升至 91.3%；人类基线仅 16 名成人；训练样本未开放 | [博客](https://unipat.ai/blog/BabyVision) · [arXiv](https://arxiv.org/abs/2601.06521) |
| **SWE-Vision** | 视觉失败是"处理出错"而非"看见出错" | 给模型 Jupyter 内核；GPT-5.2 BabyVision 34.4→52.6，MathVision 86.1→94.0 | 依赖代码环境；Qwen 模型卡已独立复现该现象 | [博客](https://unipat.ai/blog/SWE-Vision) |
| **ExpertEval** | 高风险专业判断 | 医学 / 金融 / 法律 3,213 案例、207 场景、平均 21.83 rubric；SFT 后 54.76%→66.22% | 留出集与训练集同分布；无第三方复现 | [博客](https://unipat.ai/blog/ExpertEval) |
| **SPU** | Agent 能否预测真实湿实验结果 | 116 任务、4,207 湿实验、85 篇 Nature 系列论文；最高 task-adjusted 0.478；推理拉满无增益 | 私有集仅 16 题；公开集选题参考 GPT 试跑分数；每任务一次运行 | [博客](https://unipat.ai/blog/SciencePredictionUniverse) · [榜单](https://spu.unipat.ai/#/home) |
| **ScienceVision** | 科学 3D 理解与推理 | 250 专家题、5 学科；最佳 0.53 | 样本与开放程度 Unknown | [博客](https://unipat.ai/blog/ScienceVision) |
| **UniMath** | 数学证明自进化 | UniMath-35B-A3B（基座 Qwen3.6）；IMO 2025 35/42、USAMO 2026 36/42 | 评分由 3 个模型判官 + 人类复核，非竞赛官方；页面年份口径不一致 | [博客](https://unipat.ai/blog/UniMath) |
| **UniSwarm** | 研究 Agent 群体协同 | UniSwarm-35B-A3B，基于 UniScientist 数据训练 | HF 组织下未查到该权重；具体分数仅在图表中 | [博客](https://unipat.ai/blog/UniSwarm) |
| **Vibe-Coding Arena** | 人在环的多轮编程过程评测 | 4 个匿名模型、14 任务；订阅制服务 | 样本小、模型匿名 | [博客](https://unipat.ai/blog/Vibe-Coding-Arena) |
| **Terminal-X / RoadmapBench** | 终端 Agent 与版本升级 | RoadmapBench 115 任务、17 仓库、5 语言；最强 Claude-Opus-4.7 仅 39.1% | — | [博客](https://unipat.ai/blog/TerminalX) · [arXiv:2605.15846](https://arxiv.org/abs/2605.15846) |
| **Monthly-SWEBench** | 持续更新的真实 GitHub 任务 | 每月约 100 题 | 缺失模型行按 0 分的临时规则影响可比性 | [榜单](https://unipat.ai/benchmarks/MonthlySWEBench) |
| **ClawBench** | 真实网站浏览器 Agent | 隔离 Chrome、请求拦截、五层轨迹 | 论文 / 仓库 / 数据集属 TIGER-AI-Lab 等外部团队，UniPat 角色 Unknown | [榜单](https://unipat.ai/benchmarks/ClawBench) · [arXiv:2604.08523](https://arxiv.org/abs/2604.08523) |
| **UniPat Fellows** | 把科学家与工程师放进同一反馈环 | 海报称未来一年投入一亿元；每位 Fellow 50 万元 API 额度 | 资金来源、名额、截止日期、IP 条款均 Unknown | [公众号](https://mp.weixin.qq.com/s/oqGsRAJY8j5BLHvHl-SFrg) |

---

## 四、商业化现状

### 4.1 已证实 / 可核的商业信号

| 信号 | 证据 |
|---|---|
| 订阅制产品 | Vibe-Coding Arena 页面写明"按订阅服务提供，询价联系公司邮箱"（[博客](https://unipat.ai/blog/Vibe-Coding-Arena)） |
| 公开榜单可提交模型结果 | BabyVision 榜页写明可联系公司提交（[榜单](https://unipat.ai/benchmarks/BabyVision)），是否收费 Unknown |
| 招聘 BD / 专家社区负责人 / AI 数据产品经理 | [招聘页](https://unipat.ai/joinus) |
| 与 xbench 联合发布 BabyVision | [新浪财经](https://finance.sina.com.cn/chanjing/gsnews/2026-01-12/doc-inhfzcnv8496112.shtml) |
| NeurIPS 2026 参展计划（用户提供截图） | Booth 38，12 月 7–10 日；[会议日程](https://robottoday.com/article/neurips-2026) 确认展期 7–10 日 |

### 4.2 传闻与未证实信息（严格隔离）

| 说法 | 状态 | 提醒 |
|---|---|---|
| 3 亿美元融资、25 亿美元估值 | 多口径：Bloomberg 拟议 → 媒体"已获得" → 投中网"已完成" → 独立档案"未核到交割" | 不可写成确定事实 |
| "年初营收突破 1 亿美元" | 投资界称"圈内多次聊起、尚未官方证实" | 传闻 |
| "数据卖给腾讯、阿里、字节" | 同上 | 传闻 |
| "阿里提供每年数千万元算力" | 90 说科技引匿名从业者 | 未证实 |
| "红杉孵化项目" | 投资界称圈内流传；实际公开的是红杉为老股东 + xbench 联合发布 | 传闻 |
| "被美国实验室引用进模型报告" | 数智奔流稿未点名；独立档案只核到 Qwen 模型卡一处 | 部分证实 |

来源：[xiaopingfeng §06](https://xiaopingfeng.com/graph/neolab/unipat-ai.html)、[虎嗅](https://www.huxiu.com/article/4890186.html?f=rss)、[36氪](https://36kr.com/p/4002702084691847)。

### 4.3 与用户提供的公司背景对照

| 用户提供的信息 | 本研究核实结果 |
|---|---|
| 红杉投资 | 【部分证实】红杉中国为老股东并有 xbench 联合发布；具体轮次金额未核到公告 |
| 估值独角兽 | 【媒体口径】25 亿美元投前估值见于多家报道；未见公司确认 |
| 十余位头部大模型公司研究员联合创立 | 【部分证实】招聘平台介绍原文如此；核心成员可核到通义 / Qwen / Moonshot / 北大 / 清华背景；员工总数 Unknown |
| 类 Scale AI / Surge AI，数据与模型业务为主 | 【分析】路线更接近"Surge 的专家数据 + Humanlaya 的评测先行 + 自训小模型"复合体 |
| 金融、法律、医疗是重点 | 【事实】ExpertEval 明确覆盖三领域；[ ExpertEval 博客](https://unipat.ai/blog/ExpertEval) |
| SaaS-Bench / EvoCode-Bench / PaperBenchX / UniScientist / Echo | 【事实】均为官网公开项目，详见 4.2 节 |

---

## 五、竞争定位逐项比较（不比估值）

| 对手 | 比较维度 | UniPat 相对位置 | 依据 |
|---|---|---|---|
| **Scale AI** | 中立性 | 潜在优势（尚无 Meta 式控股），但阿里投资构成同类质疑 | [36氪](https://36kr.com/p/4002702084691847) |
| **Surge AI** | 专家数据质量 | 路线相似；Surge 有 5 万专家、百年难遇的人均产出；UniPat 专家规模 Unknown | [行业分析](http://mp.weixin.qq.com/s?__biz=MzcwOTQ0MTEyNg==&mid=2247484207&idx=1&sn=23fbdddb460733b89258a0d829f59228&chksm=f4d6b3fe13c25a3f430dbb57bd72071908f4f66240c259b5abe52d0b6392156a621a292e4fbe#rd) |
| **Mercor** | 商业模式 | 后者是平台中介、91% 收入来自模型公司；UniPat 是"评测先行 + 数据闭环" | [腾讯新闻](https://news.qq.com/rain/a/20261120A045BY00) |
| **Humanlaya** | 中国直接竞争 | 后者有 10 万+ 专家与 $OneMillion-Bench；UniPat 有更多基准与自训模型 | [jimmy research](https://jimmyresearch.com/entities/humanlaya) |
| **Harbor** | 评测标准 | Harbor 是开放框架、跨基准适配；UniPat 是自有基准 + Harbor 适配（EvoCode-Bench） | [Harbor](https://ai.miraheze.org/wiki/Harbor) |
| **Artificial Analysis / Arena** | 榜单公信力 | 后者中立性更强；UniPat 有更深的真实任务环境 | [投中网](https://www.chinaventure.com.cn/news/80-20261106-393945.html) |
| **Edison / Lila** | AI for Science | 后者做发现与湿实验；UniPat 做评测与预测，更轻但验证权弱 | [问迹 AI](https://wenjiai.cn/trackbook/ai-research-automation) |

【分析】UniPat 的差异化**不是"更多榜单"**，而是把"真实环境 + 专家 rubric"同时用于评测与训练，并且覆盖视觉、编程、SaaS、科研、预测五个方向。这是全球范围内少见的复合形态（[投中网](https://www.chinaventure.com.cn/news/80-20261106-393945.html)），但也意味着每个方向都要与专注玩家竞争。

---

## 六、Unknown 清单

1. 工商登记原文（法人、注册资本、股东、成立日、注册地）
2. 融资是否交割；阿里 / 腾讯 / 红杉的官方公告与金额
3. 员工总数、营收、付费客户名单、毛利率
4. 与阿里 / Qwen 是否存在数据采购或排他协议
5. BabyVision 榜单分数的运行与核验机制；人类测试原始数据是否公开
6. ClawBench 与 Pine Computer 的关系
7. UniSwarm-35B-A3B 权重位置
8. Fellows 计划资金来源、名额、IP 与论文发表权
9. NeurIPS 2026 三篇论文的接收轨道

> **下一步**：[07 公开舆情监测](07_Public_Opinion_Monitoring.md) 将逐条整理近 12 个月的公开讨论。建议将本公司档案上传项目资料库，并创建「调研结论评审」事项，邀请业务与法务负责人确认融资与客户口径。
