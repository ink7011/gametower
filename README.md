# UniPat Interactive Knowledge Atlas

> **A project by SHUAMONE.** · Knowledge Atlas × Interactive Research × Playful Exploration
>
> 把 11 份 UniPat 行业研究文档变成一个可探索的知识宇宙——不是文档阅读器，而是 World → Region → Node → Connection → Source 的交互式知识产品。

**当前阶段：仅本地运行，未发布、未推送任何公开仓库。** 原始研究文档保真保存在 `research/`，本站只是界面与可视化层。

---

## 1. 运行

```bash
cd /workspace/unipat-atlas
python3 -m http.server 8410 --bind 127.0.0.1
```

浏览器打开 **http://127.0.0.1:8410/**

不需要构建、不需要数据库、不需要 API Key、运行时不调用 AI。静态托管（含未来 GitHub Pages）完全兼容，但本阶段不部署。

### 单文件离线版（免服务）

`UniPat_Atlas_Offline.html` 把主题样式、应用逻辑、知识数据与全部 11 份研究文档内联进一个自包含 HTML，**双击即可打开（file:// 协议）**，无需任何本地服务——适合快速查阅或随邮件/网盘携带。改动内容后重新生成：

```bash
python3 tools/build_standalone.py
```

---

## 2. 项目结构

```
unipat-atlas/
├── index.html                  # 单一入口（顶栏 / 搜索 / 挂载点）
├── README.md
├── assets/
│   ├── shuamone-theme.css      # SHUAMONE 品牌令牌 · 从 ai-pm-exam-games/shared/theme.css 逐字复制
│   ├── app.css                 # 本产品布局与组件（颜色一律 var(--*)）
│   └── marked.min.js           # 本地 Markdown 渲染（v12.0.2, MIT），无 CDN 依赖
├── js/
│   └── app.js                  # 路由 / 地图 / 面板 / 搜索 / 筛选 / 阅读器
├── data/
│   └── atlas.json              # 结构化知识层：7 regions · 105 nodes · 8 quests · 29 sources
└── research/
    └── 00–10_*.md              # 11 份原始研究文档（保真副本，未改动）
```

**分层原则**：UI（`index.html` / `app.css` / `app.js`）与内容（`data/atlas.json` / `research/`）分离。改研究内容不用碰 UI 代码。

---

## 3. 交互地图

| 层级 | 入口 | 做什么 |
|---|---|---|
| **World** | `#/world` | 轨道式知识地图：中心=产业闭环，7 个 Region Orb；统计、区域卡、探索路线 |
| **Region** | `#/region/<id>` | 区域星座图（节点 + 关联线，可拖拽平移、双击复位）、类型筛选、节点卡片 |
| **Node** | `#/node/<id>` | 右侧滑出详情：概述 / 关键事实 / 知识关联（可跳转）/ 来源 / 原文定位 |
| **Connection** | 面板内按钮 | 在相连节点间连续穿行，不用返回首页 |
| **Source** | `#/sources` | 四级来源库（Primary / Secondary / Community / Unverified） |
| **Doc** | `#/doc/<file>` | 原文档阅读器，从节点可带章节锚点跳转 |
| **Quest** | `#/quests` | 8 条引导式研究路线（如「Benchmark 和 Evaluation 有什么区别？」） |
| **Search** | 顶栏 | 本地全文检索：节点名称/摘要/要点、文档索引、来源条目；结果可点击直达 |

---

## 4. 如何更新研究内容

### 改一个节点的说明
编辑 `data/atlas.json` 中对应 `nodes[]` 的 `summary` / `points`，刷新页面即可。不要修改 `js/app.js`。

### 增加一个节点
在 `nodes[]` 追加对象：

```json
{
  "id": "new-node",             // 全局唯一，小写连字符
  "name": "显示名称",
  "type": "concept",            // concept|tech|company|product|business|chain|question|risk|pr
  "region": "galaxy",           // galaxy|tech|companies|business|competition|unipat|pr
  "doc": "01_Industry_Knowledge_Map.md",
  "docAnchor": "1.1 AI Data Infrastructure",   // 可选，原文中的章节标题关键字
  "summary": "一句话解释",
  "points": ["要点1（可用 Markdown 链接）"],
  "conn": [{ "to": "expert-data", "label": "依赖关系说明" }],
  "src":  [{ "l": "来源名", "u": "https://…" }]
}
```

`conn[].to` 必须指向已存在的 `id`；否则连线会静默跳过。改完建议跑一次校验：

```bash
node -e "const d=require('./data/atlas.json');const s=new Set(d.nodes.map(n=>n.id));
const bad=[];d.nodes.forEach(n=>(n.conn||[]).forEach(c=>!s.has(c.to)&&bad.push(n.id+'→'+c.to)));
d.quests.forEach(q=>q.steps.forEach(x=>!s.has(x)&&bad.push('quest '+q.id+'→'+x)));
console.log(bad.length?bad:'OK: 引用完整')"
```

### 更新原始文档
直接替换 `research/` 下的同名 `.md` 文件即可，阅读器每次打开都会重新 fetch。若新增文档，同步在 `atlas.json` 的 `meta.docIndex` 里加一条索引（搜索会覆盖）。

### 加一个 Region 或 Quest
`regions[]` 加一项后，需要在 `js/app.js` 的 `layout`（世界地图轨道位置）与 `REGION_ICONS` 各补一项；`quests[]` 可直接追加，`#/quests` 会自动列出。

---

## 5. SHUAMONE 设计系统复用说明

`assets/shuamone-theme.css` 与 [ai-pm-exam-games/shared/theme.css](https://raw.githubusercontent.com/ink7011/ai-pm-exam-games/main/shared/theme.css) **逐字一致**，未修改原项目、未改共享主题。本项目只做**适配引用**，不重新发明视觉身份。

| 维度 | 复用方式 |
|---|---|
| 色彩 | 全部 `var(--*)`：`--bg #F7F6F2` 奶油白底、`--bg-soft/--bg-deep` 渐变、`--cyan #3A729B` 主色、`--blue #7CB8D4`、`--violet #7663AA`、`--gold #E0B33C`、`--coral #DE8A74`、`--mint #6FC0A4`、`--ink #5A6B8C` 蓝灰文字 |
| 字体 | 系统中文栈 + `var(--mono)` 用于 kicker / 编号 / 计数（沿用主题令牌） |
| 形状 | `--r-xl 22px` 大卡、`--r-lg 16px`、`--r-md 12px`、`--r-pill 999px` 胶囊按钮；零直角原则 |
| 组件 | `sh-arch`（拱门，用于品牌圆章变体）、`sh-orb`（Orb 圆形画框，用于所有知识节点）、`sh-orbit`（虚线轨道，用于世界地图与 Quest 步骤）、`sh-card`（软玻璃卡片）、`sh-btn`、`sh-kicker`、`sh-star`（星光点缀） |
| 背景 | 暖白底 + 两处低透明度径向柔光 + 轻微纹理，无深色模式、无霓虹、无激进渐变 |
| 阴影 | `--shadow` / `--shadow-hover`，柔和克制 |
| 动效 | 星光闪烁、Orb 呼吸、hover 微位移、面板滑入；`prefers-reduced-motion` 全关 |

**本产品独立的交互语言**：轨道式世界地图、区域星座图、节点侧板、Quest 路线——刻意不复制 AI PM Exam Games 的布局，只复用品牌 DNA。

---

## 6. 已知限制

- 星座图节点在节点数多的区域（如 22 个公司的 `companies`）标签会有轻微拥挤；可拖拽平移、双击复位，长名称做了截断。
- 原文档中的 Mermaid 代码块在阅读器里以代码形式呈现（知识地图本身承担可视化职责），未引入 Mermaid 运行时。
- 搜索是本地子串匹配，不支持语义检索 / 模糊纠错；按名称优先排序。
- `data/atlas.json` 是人工提炼的结构化摘要，**不是**研究全文；完整论证与出处以 `research/` 原始文档为准。
- 来源库当前收录 29 条代表性条目；完整索引见 `research/10_Source_Library.md`。
- 未做用户系统、后端、埋点与自动化测试套件（个人本地使用阶段不需要）。

## 7. 下一步值得做

1. 给星座图加节点聚焦模式（点击后自动平移居中、淡出非关联节点）。
2. 把 05 章竞争格局 Mermaid / 06 章 UniPat 定位图做成可交互的第二张图。
3. 增加第二个研究主题的结构化数据，验证「界面层与内容层分离」是否真的通用。
4. 补一份 `scripts/build-atlas.py`，从 Markdown 标题自动抽取节点骨架，减少手工维护。

---

研究截止日 2026-11-28 · 事实 / 分析 / 推论 / Unknown 分级沿用原始文档 · 未公开部署
