# GameTower v3.1 — Guide System Foundation · 交付报告

日期：2026-11-29 ｜ 范围：`/workspace/unipat-atlas/unknown/` ｜ 交付形态：可运行实现（非视觉原型）

---

## 1. 现有架构检视（先检视，后实现）

| 项目 | 检视结果 |
|---|---|
| 知识节点 schema | `atlas.json` 105 节点。字段：`id / name / type(9 类) / region / doc / docAnchor / summary / points[] / conn[{to,label}] / src[{l,u}]`。`buildRegionLayouts()` 再派生 `lx/ly/wx/wy/ring/rank/rr` 等布局量（不改数据） |
| 关系 | 176 条 `conn`，**每条都带关系标签**（如「需要环境」「承载形式」「方法创新」「代表实现」）。`st.conns` 为全局边表 |
| **已验证前置** | 入边标签匹配「依赖/前提/基础/需要/根植」的只有 **5 条，覆盖 4/105 节点**：`industry-loop→expert-data`（依赖专家供给）、`human-eval→expert-data`（依赖专家）、`reinforcement-learning→rl-environment`（需要环境）、`tool-calling→coding-agent`（基础能力）、`evocode-bench→harbor`（基础设施） |
| 推断关系/标注 | `learning.json` 另有 2 条旅程级前置标注（q3 第 5 站 `expert-data`、q6 第 2 站 `risk-conflict`），以及 11/29 站间「为什么接续」。这些是**学习层标注**，不是图谱验证关系，报告中分开表述 |
| 学习旅程 | 8 条 quest（`title + desc + steps[]`），q2「为什么 Agent 需要 Environment？」含样本目标 `agent-evaluation`（第 4/5 站） |
| 学习状态持久化 | `localStorage["gt.learn.v1"]`：`nodes / notes / verif / journeys / gaps / ch / gapFrom / activeJourney / last / lastTs`；四态 `UNSEEN→EXPLORED→UNDERSTANDING→VERIFIED` |
| 导航与视觉 | hash 为唯一事实源，`route()` 每次关闭全部瞬态面板；暖象牙 `#F7F6F2`、知识地层剪影、Georgia/宋体编辑式排印、mono kicker；六空间（Home/World/Journey/Studio/Challenge/My）均用 `#overlay` 编辑式构图 |
| 样本目标事实核对 | `Agent Evaluation`：概念类、产业概念星系、1 条入线（`saas-bench→agent-evaluation`「方法创新」）、2 条出线（`saas-bench`「代表实现」、`multi-step-eval`「技术细节」）、**0 条已验证前置、0 条一手来源链接**；原文 01 文档 §1.10 提供「解决什么问题 / 为什么需要 / 技术实现 / 谁提供 / 如何连接 / 商业价值与限制」 |

> 关键结论：**不能虚构前置**。全图 176 条关系里只有 5 条是依赖类，95% 以上概念的「前置」在研究数据里没有标注。Guide 的默认姿态必须是显式不确定性状态，而不是补一条像样的路线。

---

## 2. Guide 架构（增量添加，未重写项目）

```
只读研究数据   atlas.json + 11 份原文（不改动）
      ↑                     ↑
学习事实 S      gt.learn.v1        ← Learn（v3 原有，最小接口扩展）
画像与路线 P    gt.profile.v1      ← Guide（v3.1 新增，独立 KEY）
      ↑                     ↑
st（视图/画布，内存）  ←  world.js 路由/ESC/顶栏委托
```

- **主入口**：`#/guide`（默认 hash）、旧 `#/home` 重定向到 Guide；顶栏首位新增 Guide 链接。
- **路由委托**：`world.js route()` 在 Learn 分支之前把 `guide/home` 交给 `Guide.route()`；ESC、面包屑、body.space 同步适配。
- **Studio 集成**：`learn.js renderStudio()` 只加一个 `#g-teach` 挂载点与一句 `Guide.mountStudio(n)`；教学面板、「我不明白」按钮、路线返回条均由 Guide 注入。原有 10 个分节、理解检验、证据核证、缺口卡完全保留。
- **状态分层**：`st`（内存视图）｜`S`（学习事实）｜`P`（画像/路线/困难）｜只读研究数据。导出时把 `P + S` 一起打包。
- **未来 LLM 层接口**：教学内容经 `modeHTML(n, mode)` / `sectionOf(n)` / `prereqBlock(n)` 等纯函数产出，界面只消费 HTML 片段；替换为模型驱动时只需保持这四个模式的输出契约（八要素），不需要改路由或持久化。

---

## 3. 新增与修改文件

| 文件 | 状态 | 内容 |
|---|---|---|
| `unknown/guide.js` | **新增**（834 行） | 画像持久化、规则推荐引擎 R1–R6、路线规划（已验证/推断/不确定性）、四模式八要素教学、「我不明白」六种处置、路线插入/改起点/放弃、JSON 导出导入 |
| `unknown/guide.css` | **新增** | Guide 首页四问行、导航器里程碑、八要素块、困难面板、Studio 教学 tabs、移动端规则 |
| `unknown/learning.json` | 修改 | 新增 `guide.crossDomain` 四个概念的跨域教学标注（恒标注「类比不是证据」），原有 journeys/challenges 不动 |
| `unknown/index.html` | 修改 | 加 guide.css / guide.js、顶栏 Guide 首链、脚本顺序 `marked→learn.js→guide.js→world.js` |
| `unknown/world.js` | 修改（6 处） | load 注册 Guide.init、route 委托与默认 hash `#/guide`、syncTop、syncChrome、updateTrail、onKey ESC 优先级 |
| `unknown/learn.js` | 修改（4 处） | `#g-teach` 挂载点 + mountStudio 调用、`noteGapFrom()`、导出/恢复接口、`dump()/restore()` 与一批只读 API 暴露 |
| `unknown/build.py` | 修改 | 内联 guide.css / guide.js；`THE_UNKNOWN_WORLD.html` 单文件版最终 **458 KB** |
| `unknown/README.md` | 重写 | v3.1 使用说明、画像字段、规则边界、限制 |
| `unknown/GUIDE_REPORT.md` | **新增** | 本报告 |
| `unknown/audit/final/guide/*.png` | **新增** | 11 张验收截图（桌面/移动/源码/单文件） |

---

## 4. 推荐与路线如何工作

### 4.1 首页推荐（透明规则，按序取前 3）

| 规则 | 依据 | 显示 |
|---|---|---|
| R1 进行中的路线 | `P.route.plan` 中第一个未完成步 | 为什么 / 依赖 / 解锁 / 为什么是现在 + 规则名 |
| R2 缺口堵塞点 | `Learn.gapList()` 未解决缺口的 prereq | 同上 |
| R3 当前目标 | `P.current_goal.node` 且 UNSEEN | 同上 |
| R4 旅程下一站 | 前两条未完成旅程的 q.steps 站序 | 同上 |
| R5 已知主题邻居 | `known_topics` 节点的未看出边（标注「推断」） | 同上 |
| R6 图谱枢纽 | 未读节点里入+出连接数最大者（标注「推断」） | 同上 |

「依赖」只列图谱中已验证前置；没有就写「无已验证前置（关系数据不完整）」——不把「没标注」写成「没有前置」。「解锁」列未看过的下游连接与旅程下一站。

### 4.2 学习导航器（`#/guide/route/<id>`）

1. 定位：区域链接、类型、入/出线数、所属旅程第几站、打开 Studio。
2. 为什么重要：取原文该节「为什么需要」条目（单文件版读内嵌，源码版 fetch），marked 渲染。
3. 已验证前置：列出带标签的入边 + 学习状态；无标注时显示虚线不确定性框，说明「下面路线基于什么依据」。
4. 推荐序列（按优先级，全程标注依据）：
   - **① 旅程站序**（研究整理，视为已验证顺序）：从学习者已掌握的最后一座站点起算，跳过已知步；每步显示旅程 why 标签与「学完应能理解」；
   - **② 已验证前置**：未看过的前置插到最前，理由写明关系标签；
   - **③ 图谱邻接推断**：无旅程无前置时，用直接连接生成参考顺序，标「Guide 推断 · 非研究标注顺序」；
   - **④ 无依据**：连邻居都没有时，显示显式不确定性，给 Studio / Journey 出口，**拒绝生成路线**。
5. 规则徽标：`依据：研究整理的旅程站序 / 已验证前置`、`Guide 推断`、`无法生成有依据的路线`。
6. 路线可改：每一步「从这里开始 ›」（保留原目标、重排 plan）、首页「放弃路线」、困难触发的前置插入。

### 4.3 样本实测（干净状态标记 `computer-use` 为已知）

路线从已知站点起算：`Computer Use（你已掌握）→ SaaS-Bench（真实环境评测）→ Agent Evaluation（方法创新）`，首页「开始学习」落到第一未读步 `SaaS-Bench`。目标 `agent-evaluation` 保留，刷新后仍在。

---

## 5. 「我不明白」如何处理

Studio 顶栏常驻按钮 → 六种困难（与 Brief 一一对应）→ 固定规则映射：

| 困难 | 处置 |
|---|---|
| 概念本身没懂 | 切到通用解释（八要素）；若存在未看的已验证前置，给「先学 X」链接（点击插入路线 + 记住返回点） |
| 背景不懂 | 切到故事模式（问题出现 → 旧方法不够 → 新概念接住 → 旅程位置） |
| 看不出怎么连 | 切到知识桥；提示 FOUNDATION / CONNECTIONS 两节 |
| 解释太技术 | 切到通用解释（不预设技术背景）；无已验证前置时明说「不会虚构退路」 |
| 能懂但讲不出 | 展开并聚焦理解检验文本框 |
| 需要具体例子 | 展开 APPLICATION 真实公司/场景节 |

- 每次记录 `P.difficulties[node] = {kind, count, ts, lastResolution}` 与 `learning_history`；同一概念卡两次且有未看前置时，额外建议重建路线。
- **路线适应**：插入前置写进 `P.route.plan`（目标前）、`P.route.inserted`、`P.adaptations`；同时复用 v3 的 `S.gapFrom`，学完前置后先回到发现困难的原概念，路线返回条再回原目标。
- 无已验证前置的概念（如 Agent Evaluation）走诚实分支：换讲法、说明研究数据未标注前置，不生成虚构退路。

---

## 6. 什么是规则式、什么不是

**规则式（可解释、可复现）**：推荐排序、路线优先级、已知主题起算、困难→处置映射、状态推进（打开/40 字/逐条核证）、跨域类比是否可用、缺口检测。全部由 `if/else + 图谱标签 + 学习状态` 决定，界面直接显示规则名。

**不是 AI**：无外部 API、无语义理解、无生成式改写、无自动评分、无「智能」文案；不声称个性化智能。教学文字来自原文条目拼接与人工标注的 4 条类比（明确标为教学脚手架，类比不是证据）。

**不是研究结论**：跨域类比、反思提问、知识桥的弱推断（同区域/同类型）都标注来源与性质；「依赖/解锁」只承认带标签的图谱关系。

**缺失即缺失**：无 `docAnchor` / 无原文条目 → 显示「研究数据未覆盖，本节标注为缺失」；无一手来源 → 在「已知与不确定」里提示回原文核对；无前置标注 → 不确定性框而非空白或假设。

---

## 7. 验收测试（样本：Agent Evaluation）

| # | 验收项 | 结果 | 实测证据 |
|---|---|---|---|
| 1 | 定位在地图中的位置 | ✅ | 位置条：产业概念星系 · 概念 · 1 入/2 出 · 旅程「为什么 Agent 需要 Environment？」第 4/5 站 |
| 2 | 理解为什么重要 | ✅ | 导航器取原文「为什么需要」：规划/工具调用/状态维护/异常恢复，任何中间步出错末端答案无用（36氪 2026-09） |
| 3 | 看到需要的前置 | ✅ | 显式不确定性：研究数据未为该概念标注依赖类关系；给出全图仅 5 条的口径说明 |
| 4 | 从已有已知主题出发 | ✅ | 标记 `Computer Use` 已知后，路线从第 2 站起算并标「你已掌握」，第一新步为 `SaaS-Bench`；知识桥用旅程站序说明连接 |
| 5 | 通用 / 技术解释切换 | ✅ | 四种讲法 tabs 全部含 8 要素；通用解释取原文「技术实现」，技术细读仍是 Studio 原 MECHANISM/APPLICATION/CONNECTIONS；模式偏好持久化 |
| 6 | 识别学习困难 | ✅ | 六种困难面板；`解释太技术` → 困难与处置写入 profile + history |
| 7 | 获得替代解释或前置路线 | ✅ | 切到通用解释 + 无前置时诚实说明；在有已验证前置的 `RL Environment` 上触发，前置 `Reinforcement Learning` 被插入路线 |
| 8 | 返回原概念 / 原目标 | ✅ | 前置页双返回条 → `RL Environment`（`S.gapFrom` 清除）→ 路线返回条 → `Agent Evaluation`（`P.route.target` 不变） |
| 9 | 解释路线为何合理 | ✅ | 每步显示旅程 why：承载形式 / 真实环境评测 / 方法创新；规则徽标「依据：研究整理的旅程站序」；无标注步显示「不虚构」 |
| 10 | 刷新恢复 | ✅ | 刷新 `#/node/agent-evaluation`：UNDERSTANDING、95 字自己的解释、通用解释模式、目标、已知主题、路线、困难记录全部恢复 |

**附加实测**

- 双端双版：桌面 1440×900 与移动 390×844；源码版（HTTP 8765，走 fetch）与单文件版（file://，走内嵌数据）均正常；移动端顶栏 6 链接完整、无水平溢出。
- 深链：`#/guide`、`#/guide/route/agent-evaluation`、`#/node/*`、`#/home`（重定向到 Guide）全部渲染。
- 导出：捕获 Blob 验证 `{schema:'gametower.profile.v1', profile, progress}`，含目标/已知/路线/困难/95 字解释。
- 导入：模拟 File 导入后目标与已知主题被覆盖、首页重绘，随后恢复原档案。
- 路线可改：「从这里开始」重排 plan、「放弃路线」清空 route，adaptations 落盘。
- 控制台：全流程 **0 个 JS 错误**；11 张截图归档在 `unknown/audit/final/guide/`。

---

## 8. 剩余限制（如实列出）

1. **前置覆盖极低**：176 条关系仅 5 条依赖类，覆盖 4/105 节点。多数路线靠旅程站序或推断邻接——都已标注依据，但要真正「诊断缺口」需要研究写作补齐关系标注。
2. **教学素材缺口**：18/29 站间理由、Intuition、Limitations 在现有研究里缺失；无 `docAnchor` 的概念八要素里多项显示「缺失」。这是内容问题，不是前端问题。
3. **跨域层薄**：只有 4 个概念有教学类比；其他明确标缺失。类比不是产业证据，不能用于结论。
4. **理解检验仍是字数门槛**：40 字只代表写了，不代表讲对了；没有语义校验（刻意留白，等未来教学层）。
5. **困难处置是固定映射**：6 类困难 → 6 种动作，不做难度推理；不会自动生成新解释。
6. **路线修订粒度**：支持插入前置、改起点、放弃；暂无拖拽重排或跳过单步的 UI（每一步本身都可自由直接打开，不强制顺序）。
7. **滚动位置**仅会话内恢复（v3 行为未改）；未做真机触屏验证。
8. **无 Agent Evaluation 模拟**：按 Brief 要求本阶段不加入。
9. **未发布、未上传、未推送任何研究数据**；全部数据保存在本机 localStorage。

---

## 9. 复现命令

```bash
cd /workspace/unipat-atlas
python3 unknown/build.py                    # 重建 458 KB 单文件版
python3 -m http.server 8411                  # 源码版：http://127.0.0.1:8411/unknown/
# 清空测试状态：浏览器控制台 localStorage.removeItem('gt.learn.v1');
#              localStorage.removeItem('gt.profile.v1'); location.reload();
```
