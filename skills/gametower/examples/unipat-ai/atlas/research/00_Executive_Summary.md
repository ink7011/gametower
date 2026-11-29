# 00 · Executive Summary｜UniPat 所在行业知识地图

> **研究截止日：2026-11-28**　|　**研究原则：先行业、再公司、最后 PR；先结构、再细节**
>
> **标注体系**：【事实】= 有一手或直接来源可核；【分析】= 基于事实的归纳判断；【推论】= 尚待验证的推演；【Unknown】= 公开资料不足，不做编造。文中所有关键结论均附可点击原始链接。

---

## 一、三分钟讲清楚这个产业

【事实】大模型产业正在从"造模型"转向"让模型真正干活"。支撑这一转变的不是更大的参数，而是一层过去被低估的基础设施：**训练数据 → 可验证环境 → 评测标准 → 强化学习反馈 → 模型迭代**。这五件事构成一个闭环，业界称之为"后训练 / 反馈层"。

【分析】这个闭环的核心经济学变化是：数据采购的计价单位从"标注条数 / 人工工时"变成了"专家小时 + 可验证轨迹"。美国市场已经跑出 Scale AI、Surge AI、Mercor、Handshake 四家头部，合计拿走行业绝大部分收入；28 家创业公司合计年收入约 85 亿美元、总估值近 1000 亿美元（Menlo Ventures 全景图，经[艺恩白皮书转述](https://www.sgpjbg.com/searchtag/26346826.html)）。

【分析】产业的三条主线正在同时发生：

1. **数据稀缺**：公开高质量文本接近枯竭，版权与隐私成本上升，Expert Data 和 Synthetic Data 成为必选项。
2. **评测失效**：静态榜单分数饱和、数据污染、harness 差异，使"榜单能力"与"真实任务能力"脱钩。
3. **环境成为新战场**：Agent 需要能在真实软件 / SaaS / 终端 / 湿实验环境中反复试错，RL Environment 从配套变成独立品类。

【事实】一个标志性事件：2025 年 6 月 Meta 以 143 亿美元买入 Scale AI 49% 股权后，OpenAI、Google 等客户陆续撤单，**中立性成为数据 / 评测公司最值钱的资产**（[腾讯新闻行业分析，2026-11-20](https://news.qq.com/rain/a/20261120A045BY00)）。

---

## 二、五分钟讲清楚 UniPat

【事实】UniPat AI（官网域名 [unipat.ai](https://unipat.ai)，名称取自 **Universe of Patterns**）成立于 2025 年末，定位是"为模型出题、判卷，并把判卷结果变成下一轮训练数据"。官网使命原文为 *"Valuable knowledge assembled into real-world intelligence"*，强调"在真实场景中训练 AI，推动其走向真实世界自动化"。

【事实】创始人李宽（Kuan Li，1995 年生）创业前在阿里通义实验室实习，主攻后训练分析、数据合成与强化学习，是 WebSailor 论文一作、BabyVision 通讯作者；联合创始人兼 CTO 陈亮为北大计算语言学博士，曾任职阿里 Qwen 组与 Moonshot AI 多模态组（[投中网，2026-11-06](https://www.chinaventure.com.cn/news/80-20261106-393945.html)；[xiaopingfeng 深度档案，2026-10-22](https://xiaopingfeng.com/graph/neolab/unipat-ai.html)）。

【事实】公司在 2026 年 1—11 月密集发布 **18 项技术产出**，形成"评测基准 + 专家数据 + 小模型"三条产品线：

| 方向 | 代表项目 | 关键数字（公司口径） |
|---|---|---|
| 视觉 | BabyVision / SWE-Vision | 388 题、22 子任务；GPT-5.2 经代码环境从 34.4 → 52.6 |
| 编程 | Monthly-SWEBench / EvoCode-Bench / RoadmapBench / Vibe-Coding Arena | EvoCode 26 任务 227 轮；单轮分高 22–40 分 |
| 电脑使用 | SaaS-Bench v1.1 / ClawBench | 23 个 SaaS、106 任务；最高 Resolved Score 仅 31.1% |
| 专业判断 | ExpertEval | 医学 / 金融 / 法律 3,213 案例，平均 21.83 条 rubric / 例 |
| 科研 | UniScientist / PaperBenchX / SPU / ScienceVision | 4,700+ 研究样本；PaperBenchX 93 任务仅 13 个完整复现 |
| 预测 | Echo / EchoZ-1.0 | Train-on-Future 范式，动态 Elo 榜 |

来源：[UniPat 官网 Benchmarks](https://unipat.ai/benchmarks) · [UniPat Blog](https://unipat.ai/blog) · [SaaS-Bench 论文 arXiv:2605.15777](https://arxiv.org/abs/2605.15777) · [EvoCode-Bench arXiv:2605.24110](https://arxiv.org/abs/2605.24110)

【分析】UniPat 的**核心方法论**可以统一概括为一句话：**"可验证环境 + 专家 rubric"**。同一套资产既能做公开榜单（建立标准话语权），又能做后训练数据（产生收入）——这正是资本看重它的地方，也正是独立性会被追问的地方（[36氪，2026-09](https://36kr.com/p/4002702084691847)）。

【事实 / 口径提示】融资信息存在三种口径：
- **拟议口径**（Bloomberg，经[IT之家转述，2026-09-10](https://finance.sina.com.cn/tech/digi/2026-09-10/doc-iniritas5338947.shtml)）：阿里拟领投 3 亿美元、投前估值 25 亿美元，腾讯与红杉中国参与，仍在磋商、条款可能变化。
- **已完成口径**（[投中网，2026-11-06](https://www.chinaventure.com.cn/news/80-20261106-393945.html)）：独家获悉"已完成新一轮 3 亿美元融资"。
- **审慎口径**（[xiaopingfeng，2026-10-22](https://xiaopingfeng.com/graph/neolab/unipat-ai.html)）：公司官方未披露，工商层面未变更股权，融资尚未核到交割。

【分析】因此本研究采用的表述是：**"据多家媒体报道，交易处于传闻 / 拟议 / 被报道为完成的不同口径中，未见公司公告与工商变更原文。"** 不得简化为"已获得 3 亿美元"。

---

## 三、对 UniPat 判断最重要的 8 个结论

| # | 结论 | 类型 | 关键依据 |
|---|---|---|---|
| 1 | 产业价值重心正从模型层转向"数据 / 评测 / 标准"三个节点 | 分析 | [投中网](https://www.chinaventure.com.cn/news/80-20261106-393945.html)、[36氪](https://36kr.com/p/4002702084691847) |
| 2 | UniPat 不是纯评测公司，而是"评测 + 专家数据 + 小模型"的复合体 | 事实 | [官网](https://unipat.ai)、[ExpertEval](https://unipat.ai/blog/ExpertEval) |
| 3 | 金融 / 法律 / 医疗是 ExpertEval 的核心场景，与用户提供的业务重点一致 | 事实 | [ExpertEval 官方博客](https://unipat.ai/blog/ExpertEval) |
| 4 | 同业对标是 Scale AI / Surge AI / Mercor，但 UniPat 横跨三类边界 | 分析 | [投中网对比框架](https://www.chinaventure.com.cn/news/80-20261106-393945.html) |
| 5 | 中立性 / 利益冲突是最大结构性风险：股东、客户、评测对象高度重叠 | 分析 | [数智奔流 / 钛媒体](https://www.tmtpost.com/8135607.html)、[jimmy research](https://www.jimmyresearch.com/entities/unipat-ai) |
| 6 | 基准结论有"保质期"：BabyVision 榜首 7 个月从 49.7% 升至 91.3% | 事实 | [BabyVision 榜单页](https://unipat.ai/benchmarks/BabyVision)、[分析档案](https://xiaopingfeng.com/graph/neolab/unipat-ai.html) |
| 7 | 多数技术结果为公司自述，测试集 / rubric / 判官均为自有，缺第三方复现 | 事实 + 分析 | [xiaopingfeng 档案 §08](https://xiaopingfeng.com/graph/neolab/unipat-ai.html) |
| 8 | PR 机会在于把"发榜单"升级为"可信标准 + 真实能力 + 科研 impact"的叙事 | 推论 | 基于 06–08 章证据链 |

---

## 四、当前明确标记的信息缺口（Unknown）

- 融资是否交割、各方金额与估值口径、工商登记原文
- 员工总数、营收、付费客户名单、毛利率
- 与阿里 / Qwen 是否存在数据采购或排他协议
- "红杉孵化"说法（仅见传闻）
- BabyVision 榜单分数由谁运行、如何核验；人类测试原始数据是否公开
- ClawBench、Pine Computer 与 UniPat 的关系
- UniPat Fellows 计划资金来源、名额、知识产权与论文发表权条款
- NeurIPS 2026 三篇论文的接收轨道

---

## 五、文档导航与建议阅读顺序

| 文件 | 用途 | 建议读者 |
|---|---|---|
| [01 行业知识地图](01_Industry_Knowledge_Map.md) | 概念关系 + 产业链图 + 术语表 | 所有人，先读 |
| [02 技术地图](02_Technology_Landscape.md) | 技术原理、瓶颈、论文、公司 | 产品 / 技术 / 研究 |
| [03 公司地图](03_Company_Landscape.md) | 按环节分类的公司画像 | 战略 / 竞品 |
| [04 商业模式地图](04_Business_Models.md) | 谁付钱、怎么收费、壁垒 | 商业 / 财务 |
| [05 竞争与演进](05_Industry_Competition.md) | 五条因果链 + 竞争格局图 | 战略 / 管理层 |
| [06 UniPat 专项](06_UniPat_Company_Deep_Dive.md) | 公司、产品、商业化、定位 | 面试 / 尽调 |
| [07 公开舆情](07_Public_Opinion_Monitoring.md) | 近 12 个月讨论与事实核查 | PR / 品牌 |
| [08 声誉风险地图](08_Reputation_Risk_Map.md) | 9 类风险与应对 | PR / 法务 / 管理层 |
| [09 PR 战略与内容](09_PR_Strategy_and_Content_Ideas.md) | 议题、选题、栏目、流程 | 市场 / 品牌 |
| [10 来源库](10_Source_Library.md) | 一手 / 二手 / 社区来源索引 | 所有人，核查用 |

---

> **使用提醒**：本研究刻意区分"已证实事件 / 有来源的外部质疑 / 行业结构性风险 / 研究者推测"。请勿将后三类写成 UniPat 已发生的负面事件。建议将本知识地图上传至项目资料库，并创建「调研结论评审」事项，添加产品、市场、业务负责人为关注人。
