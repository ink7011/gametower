# 01 · 行业知识地图｜从概念到产业链

> 研究截止日：2026-11-28　|　标注：【事实】/【分析】/【推论】/【Unknown】
>
> 本文目标：不是词典，而是建立**概念之间的因果关系**。每个概念回答六个问题：解决什么问题、为什么 AI 公司需要、技术上怎么做、谁在提供、如何与其他环节连接、商业价值与限制。

---

## 一、概念图谱：15 个核心概念

### 1.1 AI Data Infrastructure（AI 数据基础设施）

- **解决什么问题**：把散落的原始数据变成模型可消费、可验证、可追溯的资产，解决"数据从哪来、质量怎么管、如何合规使用"。
- **为什么需要**：预训练语料见顶、版权与隐私收紧，模型能力提升越来越依赖后训练与反馈数据，数据供给侧成为瓶颈（[外滩大会专家观点，2025-09](https://www.donews.com/news/detail/1/6114346.html)）。
- **技术实现**：采集 → 清洗 / 去重 / 过滤 → 标注 / 专家判断 → 合成增强 → 质量评估 → 版本管理 → 分发 API。
- **谁提供**：Scale AI、Surge AI、Mercor、Turing、Invisible、Snorkel AI；国内海天瑞声、原壤智能 / Humanlaya、Copula Lab、UniPat。
- **如何连接**：向上游接行业工作流与专家网络，向下游接预训练 / 后训练 / 评测 / RL 环境。
- **商业价值与限制**：价值在于"可验收的质量标准"而非工时；限制是人力密集、毛利受专家分成挤压、客户高度集中。**理解程度：基础**

### 1.2 AI Training Data（训练数据）

- **解决什么问题**：为模型提供知识、能力、行为范式。
- **为什么需要**：预训练决定知识底座，后训练决定"能不能干活"。
- **技术实现**：网页文本 / 书籍 / 代码 / 多模态语料 → 质量分类器 → 去重 → 分词 → 训练；后训练阶段使用 SFT 样本、偏好对、rubric 评分与成功 / 失败轨迹。
- **谁提供**：基础模型实验室自建为主，外部采购集中在专家数据与合成数据。
- **如何连接**：训练数据 ← 评测失败轨迹 ← RL 环境 rollout ← 用户反馈回流。
- **商业价值与限制**：通用语料已商品化；稀缺的是"专家判断过程"与"可验证轨迹"。**理解程度：基础**

### 1.3 Human Data / Expert Data（人类数据 / 专家数据）

- **解决什么问题**：提供互联网上不存在的判断——律师怎么改条款、医生如何在信息不全时取舍、工程师如何恢复失败。
- **为什么需要**：模型能从书里学到"做完的样子"，但学不到"怎么做"（[数据军备竞赛，2026-11-20](https://news.qq.com/rain/a/20261120A045BY00)）。
- **技术实现**：按资质筛选专家 → 出题 / 写标准答案 → 设计 rubric → 质检与一致性校验 → 按专家小时或任务计价。
- **谁提供**：Surge AI（约 5 万合约专家）、Mercor（专家库数百万）、Handshake AI；国内 TalentsAI（10 万+ 专家）、UniPat ExpertEval。
- **如何连接**：专家数据 → SFT / 奖励模型 / rubric → 评测标准 → 再生产数据。
- **商业价值与限制**：需求从"几条几美分"迁移到"$50–250/h 专家出题判分"；限制是供给扩张依赖人才市场、议价与劳动伦理风险（[jimmy research 后训练人类数据](https://jimmyresearch.com/AIdata/llm/posttrain-human)）。**理解程度：基础**

### 1.4 Synthetic Data（合成数据）

- **解决什么问题**：突破真实数据数量与隐私限制，覆盖罕见场景。
- **为什么需要**：数据墙；自动驾驶图像标注真实数据约 6 美元 / 张，合成数据约 6 美分 / 张（[国盛证券转述，2025](https://www.sgpjbg.com.cn/labels/hechengshujuqianghuaxuexiqushi/1/6845650.html)）。
- **技术实现**：LLM 生成 / 改写 → 质量分类器集成 → 多样性筛选 → 下游消融验证。Nemotron-CC 用 6.3T tokens（含 1.9T 合成）；BeyondWeb 8B 模型 63.7% vs 原始 Web 56.6%（[数据工程分析，2026-03](https://tuntang.top/column/data-engineering-2026-03-28)）。
- **谁提供**：NVIDIA Nemotron、DatologyAI、模型实验室自建。
- **如何连接**：合成数据常与真实数据混合使用，避免模型崩溃；用于预训练增强、SFT、RL 环境候选生成。
- **商业价值与限制**：价值是成本与覆盖；限制是偏见放大、幻觉、多次迭代导致模型崩溃。**理解程度：中级**

### 1.5 Data Annotation（数据标注）

- **解决什么问题**：把原始样本变成带标签的训练 / 评测样本。
- **为什么需要**：监督学习的基础工序。
- **技术实现**：众包 → 质检 → 共识 / 仲裁；现在更多是"专家标注 + LLM 辅助 + 自动化质检"。
- **谁提供**：传统标注厂（海天瑞声、澳鹏 Appen）；自动化渗透率 2026 年首次过半（52.4%，财通证券口径，[行业分析转述](http://mp.weixin.qq.com/s?__biz=MzcwOTQ0MTEyNg==&mid=2247484207&idx=1&sn=23fbdddb460733b89258a0d829f59228&chksm=f4d6b3fe13c25a3f430dbb57bd72071908f4f66240c259b5abe52d0b6392156a621a292e4fbe#rd)）。
- **如何连接**：是数据基础设施的底层工序，正在被自动化替代，价值向专家判断迁移。
- **商业价值与限制**：低毛利、易商品化；纯人工份额从 2023 年 68% 降至 2026 年 29%（同上，单一来源待复核）。**理解程度：基础**

### 1.6 Model Evaluation（模型评测）

- **解决什么问题**：回答"模型到底行不行"。
- **为什么需要**：榜单分数与真实业务表现脱钩，企业采购需要验收依据。
- **技术实现**：静态题集 → 自动指标 / 人工 / LLM 判官 → 统计分析（置信区间、显著性）。
- **谁提供**：Artificial Analysis、Chatbot Arena、OpenCompass、UniPat、Humanlaya。
- **如何连接**：评测 → 失败分析 → 数据策划 → RL → 模型改进（Chain 3）。
- **商业价值与限制**：价值在"信任基础设施"；限制是判官偏差、污染、harness 差异。**理解程度：基础**

### 1.7 Benchmark（基准测试）

- **解决什么问题**：提供统一、可重复、可比较的测试集与评分规则。
- **为什么需要**：没有统一尺子就无法比较模型，也无法追踪进展。
- **技术实现**：任务集 + 运行环境 + 评分器 + 排行榜；现代基准强调隐藏集与防污染（PaperBenchX 93 题中仅 12 题公开、81 题留存，[官方博客](https://unipat.ai/blog/PaperBenchX)）。
- **谁提供**：学术机构、模型实验室、第三方评测公司。
- **如何连接**：Benchmark 是 Evaluation 的标准化封装，是"评测即产品"的形态。
- **商业价值与限制**：一旦成为行业标准可持续"收租"；但会被刷榜、污染，且结论有保质期（BabyVision 榜首 7 个月从 49.7% 到 91.3%）。**理解程度：基础**

> **辨析：Benchmark ≠ Evaluation。** Benchmark 是一套**冻结的题 + 规则 + 榜**；Evaluation 是为了解模型能力而做的**整个过程**，可以包含自建任务、人工评审、线上 A/B、失败分析。榜单是地图，评测是实地 reconnaissance。

### 1.8 Reinforcement Learning（RL，强化学习）

- **解决什么问题**：让模型通过"试错 + 奖励"学会完成多步任务，而非仅模仿答案。
- **为什么需要**：SFT 只能教"正确答案长什么样"，RL 能教"在什么状态下该做什么动作"。
- **技术实现**：策略模型在环境中采样轨迹 → 奖励模型 / 验证器给分 → PPO / GRPO 等更新策略。
- **谁提供**：模型实验室自研；Prime Intellect 等提供训练基础设施。
- **如何连接**：RL 是评测与训练的交汇点——评测用的验证器可直接变成奖励函数。
- **商业价值与限制**：价值是把"评测信号"变成"训练信号"；限制是奖励黑客（reward hacking）与环境构建成本。**理解程度：中级**

### 1.9 RL Environment（强化学习环境）

- **解决什么问题**：提供一个可反复练手、自动判分的世界（假 ERP、假客服后台、带 bug 的代码仓库）。
- **为什么需要**：Agent 需要练习"长链条任务"，静态问答无法提供状态变化与反馈。
- **技术实现**：任务定义 + 工具 / 软件沙箱 + 初始状态 + 验证器 + 轨迹记录；规模从标准环境几百至两千美元 / 任务，到复刻整家公司约 30 万美元（[行业调研转述，2026-11](https://news.qq.com/rain/a/20261120A045BY00)）。
- **谁提供**：Surge AI、Mercor（收购 Deeptune）、Mechanize、Prime Intellect（2500+ 社区环境）、HUD；实验室自建（OpenAI UI Gym、Anthropic 内部讨论年投入 10 亿美元+）。
- **如何连接**：环境连接评测与 RL——同一环境可先评测、再生成 rollout 训练。
- **商业价值与限制**：最稀缺、议价能力最强；限制是维护成本高、需求变化快、可能被实验室"招安"。**理解程度：中级**

### 1.10 Agent Evaluation（智能体评测）

- **解决什么问题**：评测"完成一件事"的能力，而不是"回答一道题"。
- **为什么需要**：Agent 任务包含规划、工具调用、状态维护、异常恢复；中间任一步出错，末端答案再漂亮也无用（[36氪，2026-09](https://36kr.com/p/4002702084691847)）。
- **技术实现**：记录完整轨迹 → 检查中间检查点 + 最终工件 → 过程分 / 结果分分开计算。SaaS-Bench 用 Checkpoint Score 与 Resolved Score 双指标（[官方博客](https://unipat.ai/blog/SaaS-Bench)）。
- **谁提供**：Harbor、Braintrust、LangSmith、UniPat。
- **如何连接**：Agent 评测产生失败轨迹 → 变成训练数据 → 再评测。
- **商业价值与限制**：企业采购的刚需；限制是环境真实度、判官可靠性和成本。**理解程度：中级**

### 1.11 Coding Agent（编程智能体）

- **解决什么问题**：在真实代码库中完成修 bug、加功能、版本升级。
- **为什么需要**：软件工程是 Agent 商业化最成熟的场景。
- **技术实现**：仓库 + 工具调用（读文件 / 编辑 / 跑测试 / 终端） + 迭代循环。
- **谁提供**：Cognition（Devin）、Cursor、Claude Code、Codex、OpenHands。
- **如何连接**：从 SWE-bench（单轮）→ EvoCode-Bench（多轮需求变更）→ RoadmapBench（版本升级）难度递进。
- **商业价值与限制**：价值明确（可替代工程时间）；限制是长链条回归失败、需求漂移。**理解程度：基础**

### 1.12 Computer Use（电脑使用 / 计算机操作）

- **解决什么问题**：让 Agent 像人一样操作 GUI、浏览器、桌面软件。
- **为什么需要**：大量企业工作没有 API，只能走界面。
- **技术实现**：截图 / DOM → 动作空间（点击、输入、滚动）→ 状态追踪；需要沙箱隔离防提示注入。
- **谁提供**：Anthropic Computer Use、Browserbase（+ Stagehand）、E2B、Pine Computer。
- **如何连接**：是 Agent 从"聊天"走向"执行"的关键一步，直接引出 SaaS-Bench 这类真实环境评测。
- **商业价值与限制**：覆盖面广；限制是脆弱、慢、难验证（SaaS-Bench 最高 Resolved Score 仅 31.1%）。**理解程度：中级**

### 1.13 AI for Science（AI 用于科学）

- **解决什么问题**：加速假设生成、实验设计、数据分析与发现。
- **为什么需要**：科研受限于人类认知带宽与学科碎片化。
- **技术实现**：文献 Agent + 计算 / 仿真 + 实验执行 + 反馈闭环；从"计算候选"到"自建湿实验室"分层。
- **谁提供**：FutureHouse（Robin，[Nature 2026-05](https://www.futurehouse.org/research/demonstrating-end-to-end-scientific-discovery-with-robin-a-multi-agent-system)）、Edison Scientific（Kosmos）、Lila Sciences、Sakana AI、Google Co-Scientist；国内晶泰、深势。
- **如何连接**：科学数据 → 研究 Agent → 假设 → 实验 → 验证 → 发现（Chain 4）。
- **商业价值与限制**：价值极高但周期长；限制是湿实验成本、可复现性、验证标准。**理解程度：中级**

### 1.14 Scientific Intelligence（科学智能）

- **解决什么问题**：衡量 AI 是否具备"像科学家一样思考"的能力——不止会算，还要会判断什么值得算。
- **为什么需要**：科研 Agent 的瓶颈不在工具使用，而在"选对物理量、推翻错误假设"。
- **技术实现**：用科研级开放问题 + rubric 监督训练（UniScientist：4,700+ 样本、50+ 学科、每题 20+ 可验证 rubric）；用真实实验测量做隐藏答案（SPU：116 任务、4,207 湿实验）。
- **谁提供**：UniPat、FutureHouse、Google DeepMind。
- **如何连接**：是 AI for Science 的"能力层"，介于通用 Agent 与具体科学发现之间。
- **商业价值与限制**：是科研 Agent 的差异化壁垒；限制是评测成本高、专家稀缺。**理解程度：高级**

### 1.15 Prediction Intelligence（预测智能）

- **解决什么问题**：让模型对未来事件给出可校准的概率判断，并在事件结束后自动获得反馈。
- **为什么需要**：预测是唯一天然自带"未来验证"信号的任务，可形成持续学习闭环。
- **技术实现**：Train-on-Future——用未来结果作为训练标签；动态 Elo 榜；AI-native 预测 API。EchoZ-1.0 在 2026-03-27 快照中 Elo 1034.2，略高于 Gemini-3.1-Pro 1032.2（[官方博客](https://unipat.ai/blog/Echo)）。
- **谁提供**：UniPat Echo、预测市场平台。
- **如何连接**：预测反馈 → 训练信号 → 更好预测，是 Chain 3 的一个特例。
- **商业价值与限制**：金融、政治、体育等场景有付费意愿；限制是事件定义、时点争议、样本偏差，且官方页面示例被指出使用了已决事件（[xiaopingfeng §08](https://xiaopingfeng.com/graph/neolab/unipat-ai.html)）。**理解程度：高级**

---

## 二、产业链地图（Mermaid）

```mermaid
flowchart LR
    A[基础模型研发<br/>OpenAI / Anthropic / Qwen / DeepSeek] --> B[训练数据获取与生产<br/>公开语料 · 专家数据 · 合成数据]
    B --> C[数据清洗与质量控制<br/>分类器 · 去重 · 专家质检 · rubric]
    C --> D[预训练 / 后训练<br/>SFT · 偏好对齐 · rubric-as-reward]
    D --> E[RL 与环境构建<br/>RLHF · RLAIF · 可验证奖励 · 沙箱]
    E --> F[Benchmark 与模型评测<br/>静态榜 · 动态榜 · Agent 轨迹 · 专家判官]
    F --> G[Agent 产品与真实任务部署<br/>Coding · Computer Use · 科研 Agent]
    G --> H[用户反馈与数据回流<br/>工单 · 审批流 · 失败轨迹 · 实验结果]
    H --> I[模型迭代<br/>数据策划 → 再训练 → 再评测]
    I --> A
    I --> D

    B -.专家供给.-> J[(专家网络<br/>Surge / Mercor / TalentsAI)]
    E -.环境供给.-> K[(环境 Hub<br/>Prime Intellect / HUD / Mechanize)]
    F -.标准与判官.-> L[(评测平台<br/>Harbor / Braintrust / UniPat)]
    J --> B
    K --> E
    L --> F

    style A fill:#e8f0fe,stroke:#3367d6
    style F fill:#fff4e5,stroke:#f9a825
    style E fill:#e8f5e9,stroke:#2e7d32
    style L fill:#fff4e5,stroke:#f9a825
```

### 2.1 核心环节解释、典型企业与壁垒

| 环节 | 核心问题 | 典型企业 | 价值来源 | 壁垒 | 商品化风险 |
|---|---|---|---|---|---|
| 基础模型研发 | 能力上限 | OpenAI、Anthropic、Google DeepMind、Meta、xAI、DeepSeek、Qwen、Z.ai、Moonshot | 模型能力与生态 | 算力 + 数据 + 人才 | 低（资本密集） |
| 训练数据获取与生产 | 数据从哪来 | Scale AI、Surge AI、Mercor、Turing、Humanlaya | 专家供给与稀缺语料 | 专家网络密度 | 中（通用语料高，专家低） |
| 清洗与质量控制 | 什么叫"好数据" | Snorkel AI、Scale、UniPat | 质量分类器与 rubric | 验证体系与领域知识 | 中 |
| 预训练 / 后训练 | 怎么用数据 | 模型实验室；UniPat（小模型） | 单位算力产出 | 方法与数据闭环 | 中 |
| RL 与环境构建 | 怎么练 | Prime Intellect、HUD、Mechanize、Mercor、UniPat | 可复用环境 | 环境复杂度与复用率 | 低–中 |
| Benchmark 与评测 | 怎么判 | Artificial Analysis、Arena、OpenCompass、UniPat | 标准话语权 | 公信力 + 中立性 | 低（一旦成标准） |
| Agent 产品部署 | 怎么用 | Cognition、Sierra、Cursor、Browserbase | 真实任务完成率 | 工作流嵌入 | 中 |
| 用户反馈回流 | 怎么持续变好 | 企业自建 + 数据公司 | 真实工作流数据 | 数据所有权与合规 | 低 |

【分析】**最关键的循环关系**是：评测环节产生的失败轨迹，经过 rubric 标注后直接变成 RL 训练信号；环境既是评测的考场，也是训练的 gym。这解释了为什么 UniPat、Humanlaya、Surge 这类公司都同时做"榜单"和"数据"——它们本质是同一个资产包的两种变现方式。

---

## 三、术语表（Glossary）

| 术语 | 一句话解释 | 通俗类比 |
|---|---|---|
| **Benchmark** | 冻结的题集 + 规则 + 排行榜 | 标准化考卷 |
| **Evaluation** | 为判断模型能力所做的完整过程 | 整个招生评估流程 |
| **Harness** | 承载模型与工具的运行框架 | 考场布置与考试规则 |
| **Rubric** | 细粒度的评分标准项 | 阅卷评分细则 |
| **Verifier** | 自动判断任务是否成功的程序 | 自动阅卷机 |
| **Reward Hacking** | 模型钻评分漏洞而非真正完成任务 | 背答案而不是学会 |
| **Data Contamination** | 测试数据进入训练语料 | 考前泄题 |
| **SFT** | 监督微调，学习示范答案 | 照着范文练笔 |
| **RLHF / RLAIF** | 用人类 / AI 反馈做强化学习 | 老师批改 / 助教批改 |
| **Outcome Reward** | 只看最终结果的奖励 | 只看总分 |
| **Process Reward** | 对中间步骤给奖励 | 步骤分 |
| **Trajectory** | Agent 完整行动记录 | 解题过程草稿 |
| **Long-horizon Task** | 需要多步、长时间的任务 | 做一个项目而非答一道题 |
| **Tool Calling** | 模型调用外部函数 / API | 查字典、用计算器 |
| **Computer Use** | 通过 GUI 操作电脑 | 像人一样点鼠标 |
| **Sandbox** | 隔离的执行环境 | 实验室安全防护 |
| **RL Environment** | 可自动判分的仿真世界 | 飞行模拟器 |
| **Expert Data** | 有资质专业人士产出的判断数据 | 名师出的题与标准答案 |
| **Synthetic Data** | AI 生成的数据 | 练习题自动生成 |
| **Model-as-a-Judge** | 用 LLM 给 LLM 打分 | 助教阅卷 |
| **Elo** | 两两比较得到的相对排名分 | 棋类等级分 |
| **Pass@k** | 多次尝试中至少一次成功的比例 | 考多次取最好 |
| **Checkpoint Score** | 过程中关键状态是否达成 | 分步得分 |
| **Resolved Score** | 任务最终是否完全解决 | 是否真正办成 |
| **Train-on-Future** | 用未来事件结果训练预测模型 | 用开奖结果练预测 |
| **Scientific Intelligence** | 判断什么值得算、如何验证的科学判断力 | 科研品味 |
| **Prediction Intelligence** | 对未来事件给出可校准预测的能力 | 预报员直觉 |

---

## 四、容易混淆的概念辨析

| 混淆对 | 关键区别 |
|---|---|
| Benchmark vs Evaluation | 前者是冻结的尺子，后者是完整测量过程 |
| Training Data vs Evaluation Data | 前者用于学习，后者用于考试；两者混用会导致污染 |
| Model vs Harness | 同一模型换 harness 分数会变：SaaS-Bench 中 GPT-5.6 sol 从 17.9% → 29.2%（[榜单页](https://unipat.ai/benchmarks/SaaS-Bench)） |
| Static vs Dynamic Benchmark | 静态题集会饱和；动态榜持续更新、隐藏答案（Echo、Monthly-SWEBench） |
| Expert Data vs Annotation | 前者卖判断，后者卖工时；价格相差一个量级 |
| AI for Science vs Scientific Agent | 前者是目标，后者是实现手段 |
| Discovery vs Reproduction | PaperBenchX 测复现，不测发现；"跑通"不等于"科学声明被证据支持" |
| 融资金额 vs 收入 | 见 04 章辨析 |
| 合作伙伴 vs 付费客户 | 公开合作不等于已确认收入 |

---

## 五、知识缺口清单（待补研）

1. Expert Data 的"质量"在多大程度上可量化？行业是否有统一 inter-rater agreement 标准？
2. Synthetic Data 在什么比例内能替代 Expert Data 而不损失前沿能力？
3. 评测公司如何处理"既当裁判又当教练"的公信力问题？行业是否有可借鉴的治理机制？
4. RL Environment 的复用率如何度量？一个环境卖给多个客户是否可行？
5. 科学基准的隐藏集如何防止在长期内被污染？

> **下一步建议**：按 [02 技术地图](02_Technology_Landscape.md) 补齐技术原理，再进入 [03 公司地图](03_Company_Landscape.md)。建议将本知识地图上传项目资料库，并创建「调研结论评审」事项，邀请产品与研究负责人复核概念定义。
