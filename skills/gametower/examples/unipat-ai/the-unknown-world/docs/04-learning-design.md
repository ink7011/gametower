# GameTower — Learning Experience Redesign · 前置设计交付物

> 按 Brief 第 8 节要求，在实现之前完成：v2 架构审计 → 功能映射 → schema 变更 → 用户旅程 → 低保真原型 → 保留/重建清单。
> 本文档区分【事实】（代码/数据实测）与【设计】（建议方案）。

## 1. v2 产品架构审计【事实】

| 层 | 现状 | 实测位置 |
|---|---|---|
| 路由 | `location.hash` 唯一事实源，`route()` 每次关闭全部瞬态面板；视图：world / region / reader(veil) / quest / paths / sources / doc | world.js:713-743 |
| 画布 | Canvas 2D，世界=7 剪影地标，区域=确定性星座（分环+邻接亲和+48 轮碰撞松弛），四层绘制（环境/地形/实体/标签） | world.js |
| 阅读器 | `#/node/<id>` → 右侧纱幕 veil：名称+summary+points+conn+src+原文档按钮 | world.js:880-899 |
| 路径 | 8 条 Quest = title+desc+steps 数组；进度=会话内存 Set（刷新即失） | world.js:902-936, 数据 atlas.json |
| 搜索 | 关键词 contains，含区域/节点/文档/来源 | world.js:985-1021 |
| 状态 | `st.visited/read` 纯内存；无持久化 | world.js |
| 数据 | `data/atlas.json`：meta/regions(7)/nodes(105)/quests(8)/sources(tiers+items)；nodes 全部含 summary 与 conn(176 条，100% 带关系标签)、93+ 含 points（带【事实】【分析】【风险】前缀）、全部含 src{ l, u } | 实测统计 |

**关键缺口**【分析】：点击=阅读=唯一学习行为；无学习目标、无前置概念、无理解检验、无持久化；Quest 只是节点游览；阅读器是资料卡不是学习面。

## 2. 现有功能 → 六空间映射【设计】

| 新空间 | 现有资产 | 处置 |
|---|---|---|
| A. Home | intro 区块 | **新建** `#/home`（默认入口），编辑式构图：核心问题/世界简介/进度/推荐下一步/未解决缺口/进入世界 |
| B. World | 世界+区域视图 | **保留**，区域页头增加：核心问题、先理解什么、经过的旅程；地标显示探索进度 |
| C. Journey | renderPaths/quest | **改造**：Quest 标题已是学习问题→即学习目标；每站补 goal/why/prereq/expected（从数据推导）；改为里程碑路线构图 |
| D. Knowledge Studio | openNode veil | **重建为全页学习面** `#/node/<id>`：Orientation/Intuition/Foundation/Mechanism/Application/Connections/Evidence/Limitations 分节 + 理解检验 + 下一步 |
| E. Challenge | 无 | **新建** `#/challenge`：论证式挑战（竞争性假设+正反证据+不确定性），答案本地保存 |
| F. My Knowledge | 无 | **新建** `#/mine`：探索档案/笔记/缺口/已验证声明/旅程记录 |

## 3. Schema 变更【设计，最小化】

**不改 atlas.json**（研究数据只读兼容）。新增派生层 `unknown/learn.js` 运行时推导 + `unknown/learning.json`（少量人工标注）：

```
learning.json = {
  coreQuestion,                    // 全局学习问题（从 meta.subtitle 派生也可）
  journeys: [{ quest, stages: [{ node, why, prereq[] }] }],   // 仅补充节点间"为什么这站接那站"（取自 conn 标签，不虚构）
  challenges: [{ id, prompt, hypotheses[], evidence[], open }],// 论证题，evidence 只引用现有 node id
  studioNotes: { nodeId: { intuition?, limitations? } }        // 现有字段不足处的补充；缺则标 missing
}
```

**推导规则**（零虚构）：stage.why ← 上一步节点 conn 中指向本步的 label；prereq ← conn 标签含「依赖/前提/来源」的入边；expected ← node.summary；Limitations ← points 中【风险】条；Application ← conn 中 company/product 类型邻居。

## 4. 学习状态模型【设计】

- UNSEEN → EXPLORED（打开 Studio 且停留阅读）→ UNDERSTANDING（提交自己的解释，≥40 字）→ VERIFIED（逐条勾选核对该节点一手来源）
- 状态显式区分「看过 / 能讲 / 已核证」；**读完不自动 VERIFIED**
- 持久化 `localStorage["gt.learn.v1"]`：nodeStates / notes / gaps / journeyProgress / challengeAnswers / verifiedClaims；可恢复

## 5. 用户旅程（新手验收路径）【设计】

`#/home`（看到核心问题+推荐起点）→ 点推荐 → `#/journey/q3`（看到目标/为何值得学/5 站路线）→ 第 1 站 → `#/node/expert-data` Studio（Orientation→理解检验→发现缺前置「产业闭环」）→ 缺口卡解释为什么阻塞 → 点前置 → 学完 → 「返回第 3 站」按钮回到原旅程 → 走完全程 → Challenge 出现 → 写结论存入 My Knowledge。

## 6. 低保真交互原型（文字线框）【设计】

**Home**：左上大标题「我该从哪里开始学？」+ 核心问题一句；三行导引（推荐下一步=大字编辑条目、未解决缺口、继续上次旅程）；右下安静的进入世界的入口；无卡片网格。

**Journey**：垂直里程碑线（非进度条）：每站=编号+概念名+「为什么这一站」一句+状态标（○未看/◐能讲/●已核证）；顶部=学习目标+前置声明；底部=完成后的 Challenge 入口。

**Studio**：全页阅读面，单一栏宽（36em），顶部上下文条（来自哪条旅程/哪个区域）；正文按节展开，节标题用小型 mono kicker；理解检验=一个可写的「用你的话解释」区；右侧不出侧栏。

## 7. 保留 vs 重建【设计】

**保留**：艺术方向/色板/Canvas 架构/世界与区域构图/确定性布局/搜索/深链/数据与研究文档。
**重建**：阅读器（veil→Studio 全页）、Paths（→Journey 里程碑）、intro（→Home）。
**新增**：learn.js/learn.css/learning.json + 3 个新 hash 空间 + localStorage 层。

## 8. 实施分期与状态

- Phase 1：Home + Journey + Studio ✅ 已完成并实测
- Phase 2：缺口检测 + 状态持久化 ✅ 已完成并实测（含刷新恢复）
- Phase 3：Challenge + My Knowledge + 端到端验收 ✅ 已完成（详见 `LEARNING_REPORT.md`）
- 最终验收路径已跑通：Home 推荐 → Journey q1 五站 → Studio 理解检验 → 缺口插队并返回 → 旅程完成 → Challenge 入口。
