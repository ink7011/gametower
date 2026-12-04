# THE UNKNOWN WORLD · 交互与视觉层级审计

> 依据 Brief 第 1 节：**先审计、后修改**。本文件不含任何实现改动。
> 方法：逐行读取 `world.js`(644 行) / `world.css`(207 行) / `index.html`(58 行)；在无头 Chromium 中实测 1440×900 与 390×844；用坐标命中扫描、事件模拟、运行时状态读取验证，而非依据设计描述推断。
> 证据截图：`audit/world.png`、`audit/region.png`、`audit/node.png`、`audit/paths.png`、`audit/mobile.png`、`audit/label.png`。
> 状态：**仅本地，未发布、未上传、未推送。**

---

## 一、交互元素清单（实测）

| 元素 | 数量 / 位置 | 命中规则 | 视觉尺寸 | 主要问题 |
|---|---|---|---|---|
| 知识地标（节点字形） | 105，canvas | `nodeAt()` 半径 `max(19, rr·z+10)` ≈ 19–30px | `r = rr·(0.85+0.35z)` ≈ 9–15px | 命中区大于视觉 2 倍；无 hover 图形态、无按下态 |
| 区域（landmark） | 7，canvas | `regionAt()` 整片椭圆，`rx≈wr·S·1.28≈340px` | 柔光 + 虚线轮廓 + 13px 小字 | 隐形巨量命中区；空白雾点击也进区域 |
| 产业闭环核心 | 1，canvas | `coreAt()` 半径 `80·S+20≈100px` | 纯文字「产业闭环 / ENTER THE LOOP →」 | 无按钮外观；文案暗示闭环内容，实际跳 `region/galaxy` |
| 顶栏 | 3 链接 + 搜索框 + 10 条结果 | DOM `click` / `input` / 结果 `click` | 10px mono | region 视图无 active 态；无键盘上下选择/回车 |
| 入口按钮 | `#intro-enter` | DOM `click` → `#/region/galaxy` | 文字链 | — |
| 区域节点行 | 每区域 15–19 行 | `.strata-row` 整行 `click` | 34px 字形 + 名称 + 摘要 | hover 反馈 CSS 类名写错，实际不生效 |
| 路径 | 8 条 / 37 站点 | 仅 `.quest-steps button` 有 handler | 12px 文字 | `.quest-line` 看似可点却是死目标；无路径状态 |
| 来源 | 4 层 / 29 条 | 外链 `<a>` | 14px 衬线 | 与外部浏览器无状态关联 |
| 阅读纱幕 | 1 | 关闭按钮 / 遮罩 / 关联按钮 / 文档按钮 | 590px 面板 | 关闭不改 hash；环境不退场 |
| 原文阅读器 | 1 | `#dv-close` / ESC | 全屏 | 两套入口、两套返回语义 |

**z-index 实测**：canvas 0 → `.intro` 10 → `.overlay` 15 → `.top` 20 → `.veil-mask` 29 → `.veil` 30 → `.doc` 40。
雾绘制在 canvas 内部，**所有 DOM 文字都在雾之上**，因此氛围层无法覆盖 UI 层，二者互相争夺。

---

## 二、最重要的问题（按 Brief 五个关注点归类）

### A. 视觉元素过度重叠（关注点 1）

1. **四层全部画在同一 canvas，雾只在最后统一盖一层**：洞口内环境、地标、实体、中心词环同时出现且权重相近。巨型背景区域名（alpha .11）压在 intro 标题上（`技术前沿` 叠 `The`），英文地名 `Concept Galaxy` 叠中文区域名 `产业概念星系`。见 `audit/world.png`。
2. **世界中心三重叠加**：galaxy 的节点字形 + `CORE_WORDS` 五词环 + `产业闭环` + `ENTER THE LOOP →` 挤在同一 ~230px 区域，文字与字形互相穿透。
3. **390px 移动端最严重**：intro 大标题、meta 数字、背景巨型地名、字形、连线全部叠印；白雾柔光只能部分掩盖。见 `audit/mobile.png`。
4. **悬停标签穿透雾层**：`drawLabels()` 在 `drawFog()` 之后执行，未做视口钳制。实测右边缘节点 `qwen` 屏幕 x≈1388，标签向右偏移 18px 后 `Alibaba…` 被裁切，并与搜索区/其他标签碰撞。见 `audit/label.png`。
5. **连线密度守卫写反**：`drawConnections()` 中 `if (!hot && st.visited.size > 40) return;` → 探索初期 `visited=1` 时 **148 条连线全部绘制**，形成横跨全屏的线网；探索越多连线反而越少。见 `audit/label.png`。
6. **区域「脊线」与行脱节**：`.strata-row` 用 `nth-child` 做 1vw/5vw/9vw 错位，但左侧 thread 线固定在 `6vw+17px`，行越往下越偏离线，视觉上像随机缩进的清单而非沿脊线显影。

### B. 没有清晰的视觉层级（关注点 2）

7. **环境层强度并不低**：浅底上 alpha .11 的巨型衬线地名仍然抢眼；地标（区域小字 13px）与实体（9 类字形）用相近色值与 alpha，无主次。UI 文字（intro / hint / trail / depth）在 DOM 层浮于雾上，进一步打散层级。
8. **阅读态环境不退场**：`.veil-mask` 只有 `rgba(90,107,140,.16)`，打开节点纱幕后背景连线、巨型地名、CORE_WORDS 仍活跃（截图中可见 8+ 条彩色虚线辐射全屏）。见 `audit/node.png`。
9. **当前位置表达错误**：`syncTop()` 只认 `world/paths/sources`；region 视图无任何 active 高亮，node 视图却把 `WORLD` 高亮。

### C. 世界视图与区域视图构图雷同（关注点 3）

10. **region / paths / sources 共用同一个 `showOverlay()` 模板**：同一 `ov-en → ov-title → ov-desc → ov-meta`、同一 radial 渐变、同一 `16vh/7vw` 版心、同一 `--tone` 变量；差异只有标题文字与下方列表，实为同一张页面换文案。对比 `audit/region.png` 与 `audit/paths.png`。
11. **`.overlay` 背景 0.72→0.97 不透明 + blur(2px)** 几乎完全遮住 canvas → `fly(r.wx,r.wy,1.28)` 的镜头俯冲用户根本看不见；「区域」在空间上没有被表达，只剩一份纵向清单。
12. **两视图视觉重心相同**：世界 = 巨型标题 + 隐约图形；区域 = 巨型标题 + 清单。标题尺度 `clamp(…,92px)` vs `clamp(…,110px)` 接近，所以感觉像同一视图的两个滚动位置，而不是两种构图。

### D. 点击不够明确、有意、令人满意（关注点 4）

13. **命中区与视觉不对应**：节点命中 19–30px / 视觉 9–15px；区域命中整片 ~340×189px 隐形椭圆；核心 100px 隐形圆。hover 仅换 `cursor` + 一行文字，无 hover 图形、无按下态、无激活态、无命中确认。
14. **死点击目标**：`.quest-line` 写了 `cursor:pointer` 与 hover 位移，但 JS 只给内部站点按钮绑事件。实测点击标题 `hash` 保持 `#/paths` 不变。
15. **区域行悬停反馈完全失效**：CSS 选择器写成 `.sr-row:hover / .sr-row.dim / .sr-row.lit`，实际类名是 `.strata-row`。实测 `mouseenter` 后 4 行被加上 `.lit`，但 `.sr-name` 颜色前后均为 `rgb(90,107,140)`。
16. **节点→纱幕无过渡**：`route()` 先 `closeVeil()` 再 `openNode()`，同一帧移除又添加 `open`；点击关联地标时面板内容硬替换，没有「点中了」的确认感。
17. **滚轮缩放是半步跳变**：`wheel` 设置 `tz` 后只执行一次 `z = lerp(z,tz,0.5)`，`frame()` 在 `mode!=="fly"` 时不推进 z → 目标值永不收敛。实测两次滚轮 z: 1.002→1.057→1.116，而 tz: 1→1.113→1.174。`#depth` 只在 wheel 时更新，实测 fly 后 `cam.z=0.92` 而标签仍显示 `DEPTH 1.00×`。

### E. 各模块交互逻辑不连贯（关注点 5，最严重）

18. **关闭纱幕不改 hash**：点遮罩 `closeVeil()` 后 hash 仍是 `#/node/expert-data`，再点同一节点不触发 `hashchange` → 实测纱幕**无法重新打开**（`veilOpen` 持续 false）。
19. **来源上下文丢失**：`closeVeil()` 清空 `st.active` 但 URL 不同步；`route()` 每次重置 `st.region` → 从区域进入节点后 `region=null`，面包屑变成 `WORLD › Expert Data`；ESC 从节点直接回世界，没有「回到所属区域」。
20. **原文阅读两套入口、两套返回语义**：纱幕按钮直接 `openDoc()`（不改 hash，关闭后回到节点）；区域/来源的 `#/doc/<file>` 改 hash，`closeDoc()` 一律回 `#/world`（丢失原区域/来源视图）。
21. **Quest 没有「路径」状态**：8 条路径只是 37 个跳转按钮，无当前站、上一站/下一站、进度、从节点返回路径；「PATH」在产品逻辑上等于一组搜索结果。
22. **搜索与世界/区域脱节**：`search()` 的 kind 只有 `node/doc/src`，**7 个区域无法被搜到**；从搜索进入节点后没有「在世界中定位」或「显示所属区域」的动作。
23. **文案与实现冲突**：`「拖动雾可以随时离开路径 · ESC 返回世界」`——overlay 打开时 `pointer-events:auto` 铺满全屏，实测 `elementFromPoint(1200,700)` 返回 `.ov-inner`，画布完全收不到拖拽/点击。
24. **发现机制被动且不可逆**：`dist<145` 的 hover 即写入 `visited`，雾洞永久累积且不重置；探索久了世界自动全亮，「未知」概念自我瓦解；region / paths / sources 视图完全不使用 `visited`。
25. **核心文案与行为不符**：`ENTER THE LOOP →` 暗示一个产业闭环内容，实际与 galaxy 区域内任意空白点击一样跳 `region/galaxy`。

---

## 三、建议的改造骨架（不加特效，只改构图 / 架构 / 逻辑）

- **显式四层渲染通道**：环境固定低强度并按视图降权；地标在世界视图是唯一主导航，配固定标记与统一、可见的点击区；实体只在区域视图或光标透镜内出现；阅读器打开时环境整体降权、焦点唯一。
- **三套独立构图**：World = 地标主导、无大标题压地形；Region = 空间俯冲 + 单列脊线骨架（让镜头飞行可见）；Reader = 环境退场的纯阅读面。Paths / Sources 各自独立版式，不再共用 `showOverlay()` 模板。
- **单一状态机**：`location.hash` 为唯一事实源；维护 `origin` 来源栈，ESC / 关闭 = 回到来源而非固定世界；所有关闭动作写回 hash；Quest 引入 `quest + step` 状态与上一站/下一站。
- **命中即所见**：节点视觉与 ≥24px 命中区对齐；区域改为点击「地标标记」而非整片隐形椭圆；所有可点元素补齐 hover / pressed / active 三态；删除死目标、修正 `.sr-row` → `.strata-row` 类名；缩放与 depth 标签全链路同步。

---

## 四、状态更新（v2）

Brief 全文已补全。本审计所列 25 项问题已在 v2 中逐项重构并复测，详见 `REFINEMENT_REPORT.md` 与 `audit/final/` 截图。本文件保留为重构前的历史问题记录。

- `world.js` / `world.css` / `index.html` 已重写；`build.py` 重新打包单文件版。
- 仅本地构建与测试；未发布、未上传、未推送研究数据到任何公开仓库。
