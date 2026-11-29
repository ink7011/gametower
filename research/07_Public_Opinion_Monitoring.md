# 07 · 公开舆情监测｜近 12 个月（2025-12 至 2026-11）

> 研究截止日：2026-11-28　|　**严格分级原则**：
>
> - **A 已证实事件**：有一手来源（官网 / GitHub / 论文 / 官方账号 / 工商原文）可核。
> - **B 有来源的外部质疑**：有具名来源与具体证据，但属于质疑而非事实认定。
> - **C 行业结构性风险**：整个评测 / 数据行业共有的问题，不是 UniPat 已发生事件。
> - **D 研究者推测**：本研究的分析判断，需进一步验证。
>
> **禁止将 B / C / D 写成 A。本研究不为凑数制造负面舆情。**

---

## 一、总体结论

【事实】近 12 个月 UniPat 的公开声量主要由**技术发布**驱动（14 篇博客、多个基准上线），而不是争议事件。可核实的负面信号集中在 GitHub 上的**复现 / 数据开放追问**，属于正常的开源社区摩擦。

【分析】声量结构呈"三高一低"：技术媒体转载高、行业投资叙事高、社区技术讨论高；消费者 / 大众品牌认知低。官方 X 关注者约 816 人（截至 2026-10-22，[xiaopingfeng §04](https://xiaopingfeng.com/graph/neolab/unipat-ai.html)），小红书账号"UniPat AI"置顶帖阅读 2765、点赞 64（用户提供截图，2026-11）——传播规模有限。

---

## 二、正面与中性讨论（A 类为主）

| 时间 | 来源 | 摘要 | 传播范围 | 焦点 | 官方回应 | 状态 | 核查 |
|---|---|---|---|---|---|---|---|
| 2026-01-12 | [新浪财经](https://finance.sina.com.cn/chanjing/gsnews/2026-01-12/doc-inhfzcnv8496112.shtml) | xbench 与 UniPat 联合发布 BabyVision，称多数多模态模型视觉能力低于 3 岁儿童 | 多家门户转载 | 视觉评测新范式 | 联合发布 | A · 已证实 | 官网 / arXiv 2601.06521 交叉验证 |
| 2026-05-25 | [机器之心 / 腾讯新闻](https://news.qq.com/rain/a/20260525A037AD00) | "SaaS-Bench 撕碎 Computer-Use 全自动办公幻想"，Claude 通过率不到 4%（早期口径） | 广泛转载 | Agent 真实任务能力 | 发布博客 + 论文 | A · 已证实发布；分数以官网 v1.1 为准 | [arXiv:2605.15777](https://arxiv.org/abs/2605.15777) |
| 2026-09-28 | [UniPat 官方博客](https://unipat.ai/blog/SaaS-Bench) | v1.1：23 SaaS / 106 任务；CS 78.3%、RS 31.1%；harness 改变分数 | 榜单页 | 评测方法透明 | 官方发布 | A | 可复现 |
| 2026-10-08 | [量子位](https://www.qbitai.com/2026/10/501995.html) | PaperBenchX 论文复现率最低 13.98% | 科技媒体转载 | 科研 Agent 卡点 | 官方 X 称只开源 12 题 | A | [官方博客](https://unipat.ai/blog/PaperBenchX) |
| 2026-10-14 | [官方 X](https://x.com/UniPat_AI/status/2110319488302490019) | 称 RoadmapBench、SaaS-Bench、EvoCode-Bench 被 NeurIPS 2026 接收；定位 "Building the Experience Layer between AI and the real world." | X 816 关注者 | 学术认可 + 品牌定位 | 官方发言 | A（发帖事实）；接收轨道 Unknown | 轨道未核 |
| 2026-10-19 | [机器之心发布稿](https://www.sohu.com/a/1089785887_122014422) | Fellows 计划，投入一亿元 | 多平台转载 | 科研人才计划 | 公众号海报 | A（发布事实）；资金来源 Unknown | 属企业发布稿 |
| 2026-11-12 | [UniPat 官方博客](https://unipat.ai/blog/SciencePredictionUniverse) · [ME News](https://www.metaera.hk/news/328772) | SPU：116 任务、4,207 湿实验；推理拉满也不更准 | 科技媒体转载 | 科研判断力 | 官方发布 | A | 论文 arXiv 2611.15049 |
| 2026 年内 | [Qwen3.5-397B-A17B 模型卡](https://huggingface.co/Qwen/Qwen3.5-397B-A17B) | 官方模型卡把 BabyVision 列入视觉表，脚注区分带 / 不带代码解释器 52.3 / 43.3 | 开源社区 | 第三方采用 | 无 | A（唯一核到的第三方采用） | 数字与 UniPat 榜单一致 |
| 2026-11 | 用户提供的红书截图 | "UniPat AI 将亮相 NeurIPS 2026"，展台 Booth 38，12 月 7–10 日悉尼 | 阅读 2765 / 赞 64 / 2 朋友看过 | 参会与品牌曝光 | 官方账号发帖 | A（发帖事实） | 展会日期与[公开日程](https://robottoday.com/article/neurips-2026)一致 |

---

## 三、质疑与争议（B 类为主，逐条事实核查）

### 3.1 GitHub 技术追问（全部为 A 类事实：issue 存在；质疑内容属 B 类）

| 时间 | 来源 | 内容摘要 | 讨论焦点 | 官方回应 | 当前状态 | 事实核查 |
|---|---|---|---|---|---|---|
| 2026-01-14 | [BabyVision #1](https://github.com/UniPat-AI/BabyVision/issues/1) | 用户索要论文中用于 RLVR 的 1,400 条训练样本 | 训练数据是否开放 | 账号 chenllliang 回复"训练数据另有许可，联系公司邮箱" | 训练集未随基准开放 | A：issue 与回复可核；B：质疑"开放程度" |
| 2026-01-23 | [BabyVision #3](https://github.com/UniPat-AI/BabyVision/issues/3) | 用户称实测 Qwen3-235B-Thinking 空间推理不如 Claude Opus 4.5，质疑得分偏高 | 判分是否客观 | 陈亮回复判分模型只做一致性判断，并询问测试结果 | 后续结论 Unknown | A：对话可核；B：用户质疑未证实 |
| 2026-02-16 | [BabyVision #5](https://github.com/UniPat-AI/BabyVision/issues/5) | 用户索要人类测试原始数据 | 人类基线可复现性 | 2026-02-20 回复称"未来几周发布" | 截至 2026-10-22 仍 open；是否发布 Unknown | A：issue 状态可核 |
| 2026-03-11 | [UniScientist #1](https://github.com/UniPat-AI/UniScientist/issues/1) | 用户按 README 复现 FrontierScience-Research 失败 | 环境配置 / 工具稳定性 | 维护者怀疑 Jina / 摘要 API 配置，公开三种设置轨迹 | 已关闭；无最终复现数字 | A：可核；非 UniPat 负面事件 |
| 2026-08-08 | [SaaS-Bench PR #11](https://github.com/UniPat-AI/SaaS-Bench/pull/11) | 加固 12 个农业多应用任务验证器完整性 | 验证器正确性 | 08-10 关闭合并 | 已修补 | A：主动修补属正面信号 |
| 2026-08-17 | [BabyVision #8](https://github.com/UniPat-AI/BabyVision/issues/8) | 用户问带工具 / 不带工具分数如何控制、如何复现 | 榜单可比性 | 截至 2026-10-22 无回复 | 未回复 | A：可核；B：质疑未回应 |
| 2026-10-19 | [SaaS-Bench #16](https://github.com/UniPat-AI/SaaS-Bench/issues/16) | FarmOS 三任务验证脚本时区敏感，有效运行被判 0 分 | 验证器误判 | 当天关闭；v1.1 分数是否重跑未写 | 已关闭 | A：issue 可核；影响范围 Unknown |

### 3.2 外部独立分析与质疑

| 时间 | 来源 | 质疑要点 | 类型 | 证据强度 | 核查结论 |
|---|---|---|---|---|---|
| 2026-09-20 | [jimmy research 实体卡](https://www.jimmyresearch.com/entities/unipat-ai) | 9 个公开仓库中仅 4 个带明确许可证；未见头部模型技术报告引用其基准；UniScientist HF 下载仅 75 次；基座 / 资金 / 团队与阿里相关而榜单为 Qwen 及竞品打分；UniMath 两列评分口径不同 | B | 中（有具体日期与链接，但未说明统计方法） | 部分可核（许可证 / 下载量）；**"偏差不需作弊即可产生"是分析判断，非事实认定** |
| 2026-10-22 | [xiaopingfeng 深度档案](https://xiaopingfeng.com/graph/neolab/unipat-ai.html) | 自家榜单、自家 rubric、自述居多；融资是转述；一亿元 Fellows 只有数字没有来源；BabyVision 结论 7 个月过期；Echo 示例使用已决事件 | B | 高（逐条给链接，明确写"本刊没有核到"） | 属严谨的外部核查，不是负面事件 |
| 2026-09 | [数智奔流 / 钛媒体](https://www.tmtpost.com/8135607.html) | 评测公司同时参与模型训练又负责评价，客户会质疑独立性；测试集被研究透后可能被反向优化 | B + C | 中 | 是行业普遍问题（C），非 UniPat 已发生的不当行为 |
| 2026-09 | [36氪](https://36kr.com/p/4002702084691847) | 三道坎：中立性、收入、工程维护；"想当中立裁判的公司，大股东偏偏是模型厂商" | B + D | 中 | 分析性判断，需持续跟踪 |
| 2026-11-16 | X 用户 @SUPARLUXI（[nitter](https://nitter.perennialte.ch/SUPARLUXI/status/2122140094702530884)） | 解读 SPU：模型方向性偏差改不过来；国产模型在第二档；首轮判断决定 79 个完成运行的走向 | B（个人解读） | 低（社区讨论，非事实依据） | 数据来自官方博客，解读属个人观点 |
| 2026-11 | [掘金技术解析](https://juejin.cn/post/7708010764015255579) | 指出 SPU 局限：公开集选题参考 GPT 试跑分数；13 配置完全复现排名概率仅 0.1%；"史上最严"是媒体说法而非论文表述 | B（技术批评） | 中高（引用论文与榜单） | 与论文局限章节一致，属合理技术讨论 |

---

## 四、负面反馈与尚未解决的问题

【事实】**没有检索到可核实的、针对 UniPat 的消费者权益纠纷、法律诉讼或监管处罚。** 本节只列未解决的技术 / 治理问题，不构成负面事件认定。

| 未解决问题 | 类型 | 状态 | 建议跟踪方式 |
|---|---|---|---|
| BabyVision 人类测试原始数据是否公开 | A（issue 状态） | 截至 2026-10-22 仍 open | GitHub issue #5 |
| BabyVision 带工具 / 不带工具分数复现方法 | B | 无官方回复 | GitHub issue #8 |
| 融资是否交割与工商变更 | A/B 混合 | 未见公告与工商原文 | 定期查工商与官方渠道 |
| 榜单分数由谁运行、如何核验 | B | 榜单页未写 | 关注是否发布运行规范 |
| 利益冲突披露语句 | B/C | 榜单页未见 | 关注是否新增披露 |
| NeurIPS 2026 接收轨道 | A/B | 官方 X 称接收，轨道未核 | 查 NeurIPS 官方 proceedings |

---

## 五、舆情分类总表

| 类别 | 数量（本次检索） | 典型案例 | 处理原则 |
|---|---|---|---|
| **A 已证实事件** | 12+ | 技术发布、GitHub issue、展会计划、Qwen 模型卡引用 | 可直接引用 |
| **B 有来源的外部质疑** | 8 | jimmy research、xiaopingfeng、数智奔流、36氪 | 必须标注为"质疑"，不写成事实 |
| **C 行业结构性风险** | 4 | 中立性、刷榜、数据污染、专家劳动伦理 | 说明是行业问题，不归因于 UniPat |
| **D 研究者推测** | 3 | 估值关键在"判卷权"、PR 机会等 | 明确标注为推论 |

---

## 六、传播渠道观察（附可靠数据）

| 渠道 | 数据 | 日期 | 来源 |
|---|---|---|---|
| 官方 X | 816 关注者、关注 0 人 | 2026-10-22 | [xiaopingfeng §04](https://xiaopingfeng.com/graph/neolab/unipat-ai.html) |
| 小红书 UniPat AI | 置顶帖阅读 2765、赞 64、2 朋友看过；6 篇原创内容、5 朋友关注 | 用户提供截图 | 用户提供，未独立核 |
| GitHub BabyVision | 265 stars | 2026-10-22 | [GitHub API](https://api.github.com/orgs/UniPat-AI/repos?per_page=100&sort=created) |
| GitHub SWE-Vision / UniScientist / SaaS-Bench / PaperBenchX | 177 / 174 / 104 / 40 stars | 2026-10-22 | 同上 |
| HF 数据集累计下载 | BabyVision 8,410；RoadmapBench 240,144；EvoCodeBench 4,069 | 2026-10-22 | [HF API](https://huggingface.co/api/datasets?author=UnipatAI&limit=50&expand%5B%5D=downloads&expand%5B%5D=downloadsAllTime) |
| 媒体覆盖 | 投中网、36氪、虎嗅、量子位、机器之心、钛媒体、新浪财经 | 2026 全年 | 见 10 来源库 |

【分析】传播结构健康度：开发者侧有真实互动（issues / stars / downloads），大众侧认知很弱。**对 PR 的含义是：优先做技术与标准圈的信任建设，而不是泛大众曝光。**

> **下一步**：[08 声誉风险地图](08_Reputation_Risk_Map.md) 将把这 8 类质疑转化为可管理的风险项。建议将本舆情表上传项目资料库，并设置月度更新机制。
