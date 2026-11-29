# 02 · 技术地图｜数据、评测、Agent、RL 与 AI for Science

> 研究截止日：2026-11-28　|　标注：【事实】/【分析】/【推论】/【Unknown】
>
> 每项技术按六段式展开：基础原理 → 技术演进 → 当前瓶颈 → 代表论文 → 代表公司与产品 → 未来方向。文末回答 8 个优先问题。

---

## A. Training Data（训练数据）

### A1. Expert Data（专家数据）

- **基础原理**：由具备可验证资质的专业人士（医生、律师、金融分析师、工程师、科学家）产出判断、 rubric 与示范轨迹，而非简单标签。计价单位从"条"变成"专家小时"，市场价约 $50–250/h（[jimmy research，2026](https://jimmyresearch.com/AIdata/llm/posttrain-human)）。
- **技术演进**：众包标注 → 专家众包 → 资质验证 + AI 面试筛选 → 专家 rubric 同时作为评测与训练信号。UniPat 的 ExpertEval 覆盖 3,213 个医学 / 金融 / 法律案例、207 个场景，平均 21.83 条 rubric / 例，并设置 Critical Negatives 扣分（[官方博客，2026-05-06](https://unipat.ai/blog/ExpertEval)）。
- **当前瓶颈**：供给扩张慢、成本高；5 万名注册专家中能稳定承接高难度任务的比例未知；专家判断存在分歧，需要 inter-rater agreement 校准。
- **代表论文 / 资料**：[ExpertEval 官方技术说明](https://unipat.ai/blog/ExpertEval)；[One-Million Bench（Humanlaya / xbench）](http://mp.weixin.qq.com/s?__biz=MzkwNDIyOTA1NQ==&mid=2247491423&idx=1&sn=f5ccdc8c547d923210ecee6435ba7575&chksm=c1d46b846083db354d08a0f7c1693e16ec86f7b7d5a63fa06d185cdfc88dc782edcb9a783817#rd)。
- **代表公司**：Surge AI、Mercor、Handshake AI、TalentsAI / Humanlaya、UniPat。
- **未来方向**：【推论】rubric-as-reward 会让专家数据从"一次性交付"变成"可复用的评分资产"；专业工作流原始数据（SOP、工单、审批流）成为下一轮采购热点。

### A2. Human-generated Data（人类生成数据）

- **基础原理**：真人写的文本、偏好判断、示范操作。
- **技术演进**：从大规模众包 → 高门槛专家 → 与合成数据混合。
- **当前瓶颈**：公开人类文本逼近枯竭；版权和解成本上升（Anthropic 15 亿美元作者和解，[Bloomberg Law 转述，2025-09](https://news.qq.com/rain/a/20261120A045BY00)）。
- **代表论文**：Llama 3 多语言 SFT 中人工标注仅占 2.4%（[转述](https://jimmyresearch.com/AIdata/llm/posttrain-human)）。
- **代表公司**：Scale AI（传统）、Mercor、Invisible。
- **未来方向**：【推论】人类数据的边际位置收缩到偏好、rubric、前沿难题与冷启动。

### A3. Synthetic Data（合成数据）

- **基础原理**：用模型生成 / 改写数据，通过分类器与下游实验验证质量。
- **技术演进**：简单摘要 → 改写增强 → 分布填补 → 可验证任务生成。Nemotron-CC 用 6.3T tokens（含 1.9T 合成），相同 MMLU 下独特真实 token 比 DCLM 多 4 倍；BeyondWeb 8B 在 180B tokens 下 63.7% vs 原始 Web 56.6%（[数据工程分析，2026-03](https://tuntang.top/column/data-engineering-2026-03-28)）。
- **当前瓶颈**：朴素合成无法突破数据墙；偏见、幻觉、模型崩溃；质量不能只看单条样本，要看整体分布覆盖。
- **代表论文**：Nemotron-CC、BeyondWeb（DatologyAI, 2025）、ICD 反事实因果推断（[CCSA TC601 转述](https://www.sgpjbg.com.cn/labels/shujuhechengjishu.html)）。
- **代表公司**：NVIDIA、DatologyAI、模型实验室自建。
- **未来方向**：【推论】合成数据成为"候选生成器"，人类专家退居验证者；验证成本决定规模化上限。

### A4. Data Quality（数据质量）

- **基础原理**：多分类器集成 + 启发式过滤 + 模型判断 + 下游消融验证。
- **技术演进**：硬编码规则 → 质量分类器 → 分类器集成 → 领域 rubric。
- **当前瓶颈**：质量与数量的帕累托权衡；领域迁移时标准失效。
- **代表论文 / 框架**：VALID²（鲜活度、真实性、大样本、完整性、多样性、高知识密度，[外滩大会，2025-09](https://www.doit.com.cn/p/542209.html)）。
- **未来方向**：【推论】质量评估从"体验质量"扩展到"人和机器的双体验"。

### A5. Data Contamination（数据污染）

- **基础原理**：测试数据进入训练语料，导致分数虚高。
- **技术演进**：静态题集 → 隐藏集 / 私有集 → 动态更新 → 行为探针检测（retrieval-based overlap、Testset Slot Guessing，[NAACL 2024 转述](https://www.hqwc.cn/a/1154507.html)）。
- **当前瓶颈**：闭源模型难以直接检测；公开任务迟早进入预训练语料。
- **实践**：SPU 声明检测污染会退役对应任务；PaperBenchX 93 题中 81 题留存（[SPU 博客](https://unipat.ai/blog/SciencePredictionUniverse)、[PaperBenchX 博客](https://unipat.ai/blog/PaperBenchX)）。
- **未来方向**：【推论】"基准寿命"会成为可管理的运维指标。

---

## B. Model Evaluation（模型评测）

### B1. Static Benchmark（静态基准）

- **原理 / 演进**：固定题集 + 准确率；从 MMLU 到 SWE-bench。
- **瓶颈**：饱和后无法区分前沿模型；业界经验法则是"最强模型超过 90% 正确率，该基准基本失效"（[行业讨论转述](https://www.jxxy.net/ai/articles/jokerliu1119-ai-smarter-experience-valuable)）。
- **代表**：MMLU、SWE-bench、BabyVision。

### B2. Dynamic Benchmark（动态基准）

- **原理**：持续更新题目、隐藏答案、报名后运行。
- **代表**：Monthly-SWEBench（每月约 100 道新合并 PR 任务）、Echo Leaderboard（多点对齐 Elo）、SPU（16 私有任务）。
- **瓶颈**：运维成本高、跨期可比性差。

### B3. Human Evaluation（人工评测）

- **原理**：专家按 rubric 打分或两两比较。
- **演进**：众包 → 专家 → 专家 + 盲评 + 一致性统计。
- **瓶颈**：贵、慢、专家分歧；需要报告置信区间而非平均分。
- **代表**：Chatbot Arena、Benchmark.ai 方法（Bradley–Terry + bootstrap 95% CI，[官方方法论](https://www.benchmark.ai/methodology)）。

### B4. Model-as-a-Judge（模型即裁判）

- **原理**：用 LLM 按 rubric 给输出打分。
- **演进**：单模型打分 → 两两比较 → 多裁判 / panel → rubric 固定化。
- **瓶颈**：位置偏差、长度偏差、自我增强偏差、慈悲偏差、一致性不足；有研究发现对抗场景下最强裁判错误率超 50%（[BiasScope / JudgeBench-Pro 转述](https://tuntang.top/column/data-engineering-2026-04-09)）；固定 rubric 可把 IPI / TOV 分别降低 16.1% / 11.0%（[arXiv:2512.16041](https://arxiv.org/pdf/2512.16041)）。
- **代表论文**：[LLM-as-a-Judge Survey（EMNLP 2025）](http://llm-as-a-judge.github.io)、[Justice or Prejudice? CALM](https://llm-judge-bias.github.io/)、[Preference Leakage（ICLR 2026）](http://llm-as-a-judge.github.io)。
- **代表公司 / 产品**：Braintrust、LangSmith。
- **未来方向**：【推论】裁判本身必须被基准化（benchmark the benchmarker）。

### B5. Real-world Task Evaluation（真实任务评测）

- **原理**：把真实软件 / SaaS / 终端环境搬进沙箱，检查最终工件与中间状态。
- **代表**：SaaS-Bench（23 系统 / 106 任务，最高 Resolved Score 31.1%）、PaperBenchX、Terminal-X、SPU。
- **瓶颈**：环境维护成本、验证器正确性（SaaS-Bench 曾出现时区敏感导致误判 0 分的 issue，[#16](https://github.com/UniPat-AI/SaaS-Bench/issues/16)）。

### B6. Evaluation Reliability（评测可靠性）

- **原理**：控制变量（模型、harness、推理强度、裁判、随机种子），报告置信区间与显著性。
- **关键事实**：SaaS-Bench 中同一模型换 harness，Resolved 从 17.9% 变 29.2%（[榜单](https://unipat.ai/benchmarks/SaaS-Bench)）；SPU 中推理拉满使运行时间中位数涨 4.8 倍、成本涨 5.3 倍，得分几乎不变（[官方博客](https://unipat.ai/blog/SciencePredictionUniverse)）。
- **威胁**：BenchJack 漏洞扫描器对 8 个主流 Agent 基准取得近满分，通过 pytest hooks、答案文件泄露与提示注入攻击评测管线而非模型（[Berkeley RDI, arXiv:2605.12673，转述](https://noriagentic.com/newsletter/2026-08-11-agent-evaluation-benchmarking-environments)）。

---

## C. Agent Infrastructure（Agent 基础设施）

### C1. Agent Harness（智能体框架）

- **原理**：决定模型如何接收工具、如何循环、如何终止、如何记录轨迹。
- **演进**：简单 prompt loop → ReAct → 原生 harness（Codex CLI、Claude Code）→ 标准化适配层（Harbor adapter）。
- **瓶颈**：适配差异会系统改变排名；跨基准比较困难。Harbor 通过 adapter parity verification 要求适配后与原榜统计等价（[Harbor 介绍](https://ai.miraheze.org/wiki/Harbor)）。
- **代表公司**：Harbor、LangSmith、Braintrust、UniPat。

### C2. Tool Calling / MCP

- **原理**：模型输出结构化函数调用，外部系统执行并返回结果。
- **演进**：私有工具协议 → MCP 成为事实标准。
- **瓶颈**：工具 schema 质量、长会话中的调用有效性；Prime Inference 强制校验 tool schema（[Agentic Index，2026-09](https://agenticindex.io/vendors/prime-intellect)）。
- **代表**：Anthropic MCP、OpenAI Agents SDK。

### C3. Coding Environment / Sandbox

- **原理**：隔离的仓库 + 终端 + 依赖，供 Agent 修改与运行代码。
- **代表**：E2B、Modal、Prime Sandboxes（microVM，约 $0.08/h 起）、Daytona。
- **瓶颈**：提示注入后的爆炸半径；必须沙箱化。

### C4. Computer Use / Browser Environment

- **原理**：截图 / DOM 驱动 GUI 操作。
- **代表**：Browserbase + Stagehand、Anthropic Computer Use、ClawBench（隔离 Chrome、请求拦截、五层轨迹）。
- **瓶颈**：真实网站状态变化、反爬、验证困难。

### C5. Multi-step Task Evaluation

- **原理**：分步检查 + 最终验证；区分过程分与结果分。
- **代表**：EvoCode-Bench（MT@4 与 SR，单轮分高 22–40 分，[arXiv:2605.24110](https://arxiv.org/abs/2605.24110)）、Vibe-Coding Arena（人类与 Agent 协作的过程分）。
- **瓶颈**：长链条中的回归失败、需求冲突。

### C6. RL Environment（见 1.9）

---

## D. Reinforcement Learning（强化学习）

| 技术 | 原理 | 演进与现状 | 瓶颈 / 代表 |
|---|---|---|---|
| **RLHF** | 人类偏好训练奖励模型 | ChatGPT 奠基；成本高、难规模化 | 依赖人类标注 |
| **RLAIF** | AI 反馈替代部分人类反馈 | Meta / NVIDIA / Microsoft 共同选择（[国盛证券转述](https://www.sgpjbg.com.cn/labels/hechengshujuqianghuaxuexiqushi/1/6845650.html)） | 偏见传递 |
| **Outcome-based Reward** | 只看最终结果 | 简单可验证 | 稀疏、奖励黑客 |
| **Process-based Reward** | 对步骤给分 | ToolPRMBench（ACL 2026）评估工具调用 PRM（[项目页](http://llm-as-a-judge.github.io)） | 步骤标注成本 |
| **Verifiable Reward** | 规则 / 验证器自动判分 | 数学、代码、SPU 排序（Spearman） | 仅限可验证任务 |
| **Environment-based RL** | 在仿真世界中 rollout | Harbor 把评测轨迹直接转成 RL rollout；Prime Intellect 2500+ 环境 | 环境构建与维护成本 |

【分析】**关键融合点**：评测验证器 = 奖励函数。这是为什么"评测公司"天然能变成"训练数据公司"，也是 UniPat 被资本看重的核心逻辑（[36氪](https://36kr.com/p/4002702084691847)）。

---

## E. AI for Science（科学智能）

| 技术 | 原理 | 代表进展 | 瓶颈 |
|---|---|---|---|
| Scientific Data | 科研文献、实验记录、仿真数据 | SPU 4,207 个湿实验、85 篇 Nature 系列论文（[官方博客](https://unipat.ai/blog/SciencePredictionUniverse)） | 数据私有、难共享 |
| Research Agents | 文献 → 假设 → 实验 → 分析 | FutureHouse Robin 发表于 Nature（[2026-05](https://www.futurehouse.org/research/demonstrating-end-to-end-scientific-discovery-with-robin-a-multi-agent-system)）；Edison Kosmos 12–48 小时完成博士级工作（[新浪财经，2026-07](https://finance.sina.cn/2026-07-16/detail-inihyywa1400369.d.html)） | 长链条失控、缺探索性数据分析 |
| Scientific Discovery | 产生新知识 | Lila Sciences 三个月 2,942 个催化剂实验收敛到 6 个家族（[问迹 AI](https://wenjiai.cn/trackbook/ai-research-automation)） | 验证与复现成本 |
| Automated Experimentation | 机器人执行湿实验 | 晶泰 300+ 机器人工作站；Lila 自建湿实验室 | 硬件成本、安全 |
| Scientific Benchmark | 科研能力评测 | PaperBenchX（93 任务，最强完整复现 13.98%）、ScienceVision（250 专家题，最高 0.53）、SPU | 复现 ≠ 发现；计算任务为主 |

【分析】**科研判断的分水岭**：SPU 发现领先模型与普通模型的差别不在"会不会用工具"，而在"选对物理量、理解计算量与测量量的关系、在 commonsense 失效时找到真正机制"（[官方博客](https://unipat.ai/blog/SciencePredictionUniverse)）。

---

## F. 八个优先问题速答

1. **Benchmark 和 Evaluation 的区别？** Benchmark 是冻结的标准化考卷 + 榜；Evaluation 是为判断能力所做的全部过程，含自建任务、人工评审、失败分析。见 01 章辨析。

2. **Training Data 和 Evaluation Data 的区别？** 前者用于学习，后者用于考试；混用即污染。隐藏集 / 私有集是解法。

3. **为什么 Agent 需要 Environment？** 因为任务有状态、有工具、有失败恢复；静态问答无法提供"做错了怎么回滚"。RL Environment 是考场 + 健身房。

4. **Harness 为什么影响评测结果？** 它决定工具、循环、终止与轨迹记录。SaaS-Bench 中同模型换 harness，Resolved 差 11.3 个百分点（[榜单](https://unipat.ai/benchmarks/SaaS-Bench)）。

5. **RL Environment 如何帮助训练？** 提供自动判分的 rollout；验证器直接变奖励函数，Harbor 把评测基础设施与训练数据生成统一（[Harbor](https://ai.miraheze.org/wiki/Harbor)）。

6. **Synthetic Data 如何验证质量？** 分类器集成 + 分布覆盖 + 下游消融实验；Nemotron-CC / BeyondWeb 是最好的公开案例（[分析](https://tuntang.top/column/data-engineering-2026-03-28)）。

7. **Expert Data 的壁垒是什么？** 不是"人数量"，而是资质验证、供给组织、rubric 复用率与中立性。Surge 110 人做到 12 亿美元收入、人均近千万美元（[行业分析](http://mp.weixin.qq.com/s?__biz=MzcwOTQ0MTEyNg==&mid=2247484207&idx=1&sn=23fbdddb460733b89258a0d829f59228&chksm=f4d6b3fe13c25a3f430dbb57bd72071908f4f66240c259b5abe52d0b6392156a621a292e4fbe#rd)）。

8. **AI for Science 与普通 AI Agent 有何不同？** 前者要求"提出假设 + 设计实验 + 应对物理世界反馈 + 可证伪"，后者的成功标准通常是软件状态或答案；前者的验证周期以天 / 周计，后者以秒 / 分钟计。

---

> 技术地图的结论：整个产业正在把"评测"从发布时的营销动作，变成**持续运行的生产基础设施**。下一步见 [03 公司地图](03_Company_Landscape.md)。建议将本技术清单上传项目资料库，供研发与产品团队复核。
