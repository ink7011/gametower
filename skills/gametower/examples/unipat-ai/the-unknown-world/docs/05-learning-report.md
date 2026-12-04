# GameTower Learning Experience Redesign — 实施与实测报告

> 对应 Brief「THE UNKNOWN WORLD 从可浏览地图 → 可学习系统」。全部本地实现与测试；**未发布、未上传、未推送研究数据**。

## 1. 原有问题（v2 审计 / 代码实测）

| 类别 | 问题 |
|---|---|
| 产品逻辑 | 点击=阅读=唯一行为；无学习目标、前置概念、理解检验、证据核证；Quest 只是「访问 N 个节点」 |
| 阅读 | 右侧纱幕是一张资料卡（summary+points+conn+src），不是学习面；不区分事实/分析/证据层级；无渐进披露 |
| 状态 | `st.read` 纯内存，刷新即失；「看过」被当作进度；无「能讲 / 已核证」概念 |
| 入口 | 首屏是世界标题+「进入产业核心」，不回答「我该从哪开始学」 |
| 路径 | `#/paths` 是编号列表，8 条路径没有目标/前置/预期理解；换站曾把退出返回点写坏 |
| 数据 | quests 仅 title+desc+steps；nodes 有 summary/points/conn(176 全带关系标签)/src，但未被学习层利用 |
| 上下文 | 从区域进节点后没有学习上下文；原文两套返回语义 |

## 2. 前置设计交付物（Brief 第 8 节，已在实现前完成）

`LEARNING_DESIGN.md`：v2 架构审计 → 六空间功能映射 → 最小 schema 变更 → 新手用户旅程 → Home/Journey/Studio 低保真线框 → 保留 vs 重建清单。

## 3. 改了什么（按三期）

**Phase 1 — Home + Journey + Knowledge Studio**
- 新建 `learn.js` / `learn.css` / `learning.json`；`index.html` 增加导航、Studio 全页面容器；`build.py` 纳入新文件。
- **Home**（`#/home`，默认入口）：编辑式构图，核心问题、推荐下一步（含 WHY）、未解决缺口、继续上次、真实进度（看过/能讲/核证/旅程完成）。
- **Journey**：`#/journey` 目标目录 + `#/journey/<qid>` 垂直里程碑；每站显示目标（节点 summary 首句）、接续理由（conn 标签推导）、前置、四态标记；完成出现 Challenge 入口。
- **Studio**：`#/node/<id>` 全页单栏学习面取代 v2 纱幕；分节 Orientation / Intuition / Foundation / Mechanism / Application / Connections / Evidence / Limitations / Understanding Check / Next Discovery；`<details>` 渐进披露；理解检验文本框；证据逐条核证；原文按钮。

**Phase 2 — 缺口检测 + 状态持久化**
- 四态模型 + `localStorage["gt.learn.v1"]`（节点状态、解释、核证、旅程、缺口、挑战结论、当前旅程）。
- 缺口检测：入边关系标签含「依赖/前提/基础」且前置未看 → 缺口卡解释阻塞原因 → 「先学它」记住来源与旅程（刷新仍记得）→ 学完出现「回到原概念 / 返回原旅程」。
- 旅程上下文刷新恢复；从地图点进来的独立探索不承接旧旅程（按来源 hash 判定）。

**Phase 3 — Challenge + My Knowledge + 验收**
- 3 个论证式挑战（利益冲突公信力、静态 vs 动态评测、合成数据能否替代专家数据）：竞争性假设 + 只引用现有争议节点的证据 + 含不确定性的结论文本框，不做选择题、不自动评分。
- My Knowledge：7 段编辑式档案（足迹/解释/缺口/已核证/旅程/挑战结论/复习候选）+ 一键清除。
- 按来源恢复旅程、原文返回恢复 Studio 滚动位置、窄屏全局导航与空间页头不再叠印。

## 4. 交互状态架构

`location.hash` 仍是唯一事实源；`route()` 每次关闭全部瞬态面板（doc / overlay / veil / studio）后重建。

```
Home ──推荐──▶ Studio ◀──点击实体── World/Region
  │                │
  │                ├─ 关联实体 → Studio（自动切区域，单一阅读面）
  │                ├─ 缺口 → 前置 Studio → 「回到原概念 / 返回原旅程」
  │                └─ 原文 → Doc → 关闭回 Studio（恢复滚动位置）
  └──▶ Journey（设置 st.quest + S.activeJourney）⇄ Studio（保留旅程上下文）
Challenge / Mine / Sources：独立空间，ESC 回 Home/World
```

状态分层：`st`（视图/相机/画布，内存）｜`S`（学习事实，localStorage）｜`atlas.json`（只读研究数据）｜`learning.json`（最小人工标注）。**点击 ≠ 理解 ≠ 核证**，三者分别由打开、写解释、勾选来源触发。

## 5. 视觉重叠问题解决

- Studio 顶栏下移 62px（窄屏 92px）避开全局 top；窄屏空间视图隐藏品牌行、内容起点下移 108px；任务进度条在 Studio 隐藏（旅程导航由 Studio 自带顶栏承担）；窄屏隐藏 trail 避免压正文。
- Home / Journey / Challenge / Mine 用不透明编辑式纸面 + 画布降到 0.30 透明度；Studio 画布 0.16 + 模糊，探索与阅读彻底分离。
- 各空间独立构图：Home 编辑行、World 空间剪影、Journey 垂直里程碑、Studio 单栏分节、Challenge 双假设+证据行、Mine 档案段落；无卡片网格、无统一侧栏。

## 6. 实测过的交互（1440×900 与 390×844，源码版 + file:// 单文件版）

| 测试 | 结果 |
|---|---|
| 默认进入 `#/home`，推荐下一步指向 `#/node/benchmark` | ✅ |
| 首页缺口生成与「返回旅程」链接 | ✅ |
| Journey 目录 8 条、里程碑 5 站、缺失理由标注 3 处 | ✅ |
| Studio 打开 → state EXPLORED；10 个分节 | ✅ |
| 理解检验写 40+ 字 → UNDERSTANDING | ✅ |
| 逐条勾选 2 个来源 → VERIFIED（不因读完自动触发） | ✅ |
| 缺口卡 → 前置 Studio → 返回条 → 回到原概念 | ✅ |
| 刷新后状态、缺口上下文、旅程上下文全部恢复 | ✅ |
| 从地图进 Studio → ESC 回 `#/region/galaxy`；从旅程进 → ESC 回 `#/journey/q3` | ✅ |
| 原文打开 → ESC 回 Studio 且 scrollTop 520→520 | ✅ |
| Search「Surge」→ 9 结果 → 点击进 Studio、面板不叠加 | ✅ |
| Challenge 结论保存 → My Knowledge 可见 | ✅ |
| 完整走完 q1 五站 → 旅程完成 → Challenge 入口出现 | ✅ |
| World 视图 intro/地标回归、区域点击 → Studio（旧纱幕不再打开） | ✅ |
| 窄屏 Home / Studio 零溢出、无顶部叠印 | ✅ |
| 控制台 JS 错误、file:// 4 个深链 | 0 错误，全部渲染 |

## 7. 剩余限制（诚实清单）

- **数据缺口**：Intuition / Limitations 在现有研究里多无独立内容，按 Brief 要求标注「未覆盖，不做虚构」；站间接续理由覆盖 11/29。要补齐需真实研究写作，不是前端能解决的。
- Challenge 无对错判定（刻意）；理解检验只按字数门槛，不评估解释质量（不引入运行时 AI API 的必然取舍）。
- 滚动位置仅会话内记忆；跨刷新只恢复状态与上下文。
- 旅程「适应性」当前体现为：从第一个未完成站继续 + 缺口插队 + 任意站可跳，**不是**算法化难度调整（避免虚构学习路径）。
- My Knowledge 无筛选/排序；来源库无筛选。
- 未做真机触屏验证；窄屏为无头 Chromium 390×844 实测。

## 8. 建议下一轮

1. 由研究员为高价值节点补写 Intuition / Limitations 与站间「为什么接续」，把 missing 率降下来（这一步是内容工作）。
2. 加入按子主题分批揭示（Brief 第 8 节允许）、复习间隔（基于 UNDERSTANDING 时间戳）。
3. 按项目流程：把本报告、`LEARNING_DESIGN.md`、最终截图上传项目资料库，创建「调研结论评审」事项请产品/业务方确认学习体验是否达标。
