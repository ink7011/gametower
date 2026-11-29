/* ═══ UniPat Interactive Knowledge Atlas · App Logic ═══
   Vanilla JS。数据层：data/atlas.json；原文：research/*.md（保真副本）。
   Hash 路由：#/world · #/region/<id> · #/node/<id> · #/doc/<file> · #/sources · #/quests */

"use strict";

const ATLAS_URL = "data/atlas.json";
const state = { data: null, nodeIndex: {}, regionIndex: {}, filter: null, panelOpen: false };

/* ── 工具 ── */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const TYPE_COLORS = {
  concept: { fill: "#3A729B", text: "#3A729B", label: "概念" },
  tech: { fill: "#7663AA", text: "#7663AA", label: "技术" },
  company: { fill: "#7CB8D4", text: "#32648C", label: "公司" },
  product: { fill: "#32648C", text: "#32648C", label: "产品 / 基准" },
  business: { fill: "#E0B33C", text: "#C9962E", label: "商业模式" },
  chain: { fill: "#DE8A74", text: "#B85A45", label: "因果链 / 闭环" },
  question: { fill: "#8F6A1E", text: "#8F6A1E", label: "研究问题" },
  risk: { fill: "#B35050", text: "#B35050", label: "风险" },
  pr: { fill: "#6FC0A4", text: "#2E7D62", label: "品牌与传播" },
};

const REGION_ICONS = { galaxy: "✦", tech: "⌘", companies: "◍", business: "❖", competition: "⚖", unipat: "◎", pr: "☾" };

function toast(msg) {
  let t = $(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._tm); t._tm = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ── 数据载入 ── */
/* 支持两种模式：① 内嵌数据 window.ATLAS_DATA（单文件离线版）② fetch data/atlas.json（服务版） */
async function loadData() {
  if (window.ATLAS_DATA) {
    state.data = window.ATLAS_DATA;
  } else {
    const res = await fetch(ATLAS_URL);
    state.data = await res.json();
  }
  state.data.nodes.forEach((n) => (state.nodeIndex[n.id] = n));
  state.data.regions.forEach((r) => (state.regionIndex[r.id] = r));
  document.title = "UniPat Knowledge Atlas · SHUAMONE";
  syncNav();
  route();
}

/* ── 路由 ── */
function route() {
  if (!state.data) return;
  const h = location.hash || "#/world";
  const parts = h.slice(2).split("/");
  closePanel(); closeSearch(); hideDoc();
  state.filter = null; // 区域切换时重置筛选，避免跨区状态残留
  if (parts[0] === "world" || parts[0] === "") renderWorld();
  else if (parts[0] === "region" && state.regionIndex[parts[1]]) renderRegion(parts[1]);
  else if (parts[0] === "node" && state.nodeIndex[parts[1]]) { renderRegion(state.nodeIndex[parts[1]].region, parts[1]); openNode(parts[1]); }
  else if (parts[0] === "doc" && parts[1]) openDoc(decodeURIComponent(parts[1]), parts[2] ? decodeURIComponent(parts.slice(2).join("/")) : null);
  else if (parts[0] === "sources") renderSources();
  else if (parts[0] === "quests") renderQuestsPage();
  else renderWorld();
  window.scrollTo({ top: 0 });
}
window.addEventListener("hashchange", route);

/* 顶栏导航高亮 */
function syncNav() {
  const h = (location.hash || "#/world").slice(2).split("/")[0] || "world";
  $$(".tl-link").forEach((a) => a.classList.toggle("active", a.dataset.nav === h));
}
window.addEventListener("hashchange", syncNav);

/* ── 统计 ── */
function stats() {
  const d = state.data;
  const connCount = new Set();
  d.nodes.forEach((n) => (n.conn || []).forEach((c) => connCount.add([n.id, c.to].sort().join("|"))));
  return [
    { n: d.regions.length, l: "知识区域" },
    { n: d.nodes.length, l: "知识节点" },
    { n: connCount.size, l: "节点关联" },
    { n: d.quests.length, l: "探索路线" },
    { n: d.sources.items.length, l: "来源条目" },
    { n: d.meta.docIndex.length, l: "研究文档" },
  ];
}

/* ═══ WORLD 视图 ═══ */
function renderWorld() {
  const d = state.data;
  const st = stats();
  $("#app").innerHTML = `
    <section class="hero">
      <span class="sh-kicker">SHUAMONE · KNOWLEDGE ATLAS</span>
      <h1>UniPat 所在行业，<span class="grad">一个可探索的知识宇宙</span></h1>
      <p class="sub">${esc(d.meta.subtitle)} —— 数据 · 环境 · 评测 · 强化学习 · AI for Science 的产业闭环，从宏观格局到具体证据，逐层展开。</p>
      <div class="cutoff">${esc(d.meta.cutoff)} · 原始文档为唯一事实来源 · 【事实】/【分析】/【推论】分级标注</div>
      <div class="stats-row">${st.map((s) => `<div class="stat"><b>${s.n}</b><span>${s.l}</span></div>`).join("")}</div>
    </section>
    <section class="world-wrap">
      <svg id="worldmap" viewBox="0 0 900 660" role="img" aria-label="行业知识轨道地图"></svg>
      <p class="map-hint">点击任意区域 Orb 进入 · 中心即产业闭环</p>
    </section>
    <section>
      <div class="section-head"><h2>知识区域</h2><span class="sh-kicker">REGIONS</span></div>
      <div class="region-grid">
        ${d.regions.map((r) => {
          const cnt = d.nodes.filter((n) => n.region === r.id).length;
          return `<article class="region-card sh-card" data-goto="#/region/${r.id}">
            <div class="rc-orb" style="background:linear-gradient(160deg, ${r.color} 0%, ${r.color}CC 100%)">${REGION_ICONS[r.id] || "✦"}</div>
            <span class="rc-en">${esc(r.en)}</span>
            <h3>${esc(r.name)}</h3>
            <p>${esc(r.desc)}</p>
            <div class="rc-foot"><span>${cnt} 个节点</span><a class="doc-link" data-doc="${r.doc}" href="#/doc/${r.doc}">原文 ${r.doc.slice(0, 2)} ↗</a></div>
          </article>`;
        }).join("")}
      </div>
    </section>
    <section>
      <div class="section-head"><h2>探索路线</h2><span class="sh-kicker">QUESTS</span><a class="more" href="#/quests">全部路线 →</a></div>
      <div class="quest-strip">
        ${d.quests.slice(0, 6).map((q) => `
          <article class="quest-card sh-card" data-quest="${q.id}">
            <span class="q-len">${q.steps.length} 站</span>
            <div class="q-no">QUEST · ${q.id.toUpperCase()}</div>
            <h4>${esc(q.title)}</h4><p>${esc(q.desc)}</p>
          </article>`).join("")}
      </div>
    </section>
    <footer><div class="foot-inner">
      <div class="fl"><b>UniPat Interactive Knowledge Atlas</b> — A project by <a href="https://github.com/ink7011" target="_blank" rel="noopener">SHUAMONE</a></div>
      <div class="fl">${esc(d.meta.cutoff)} · 本站为本地研究界面，原始文档保真未改动</div>
    </div></footer>`;
  drawWorldMap();
  bindWorld();
}

/* 世界轨道图 */
function drawWorldMap() {
  const d = state.data;
  const svg = $("#worldmap");
  const CX = 450, CY = 310;
  // 每个区域的轨道与角度（手工布置，保证可读性与平衡）
  const layout = {
    galaxy: { orb: 150, ang: 155 }, tech: { orb: 150, ang: -15 },
    companies: { orb: 238, ang: 15 }, business: { orb: 238, ang: 135 }, competition: { orb: 238, ang: 255 },
    unipat: { orb: 258, ang: 62 }, pr: { orb: 258, ang: 205 },
  };
  const orbRadii = [150, 238, 258];
  let out = `<defs>
    <radialGradient id="coreGrad" cx="38%" cy="32%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#DCEBF4"/></radialGradient>
    <radialGradient id="halo"><stop offset="0%" stop-color="#7CB8D4" stop-opacity=".35"/><stop offset="100%" stop-color="#7CB8D4" stop-opacity="0"/></radialGradient>
  </defs>`;
  // 轨道
  orbRadii.forEach((r) => { out += `<ellipse class="wm-orbit" cx="${CX}" cy="${CY}" rx="${r * 1.45}" ry="${r}"/>`; });
  // 光晕 + 装饰星
  out += `<circle class="wm-core-glow" cx="${CX}" cy="${CY}" r="150" fill="url(#halo)"/>`;
  const stars = [[128, 92, 2, "#E0B33C"], [770, 120, 1.6, "#7663AA"], [830, 420, 2.2, "#6FC0A4"], [80, 430, 1.5, "#DE8A74"], [560, 55, 1.4, "#7CB8D4"], [240, 560, 1.8, "#E0B33C"]];
  stars.forEach(([x, y, r, c], i) => {
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".55"><animate attributeName="opacity" values=".25;.7;.25" dur="${3 + i * 0.7}s" repeatCount="indefinite"/></circle>`;
  });
  // 中心核：产业闭环
  out += `<g class="wm-region" data-goto="#/region/galaxy" role="button" tabindex="0" aria-label="产业闭环核心">
    <circle cx="${CX}" cy="${CY}" r="74" fill="url(#coreGrad)" stroke="#FFFFFF" stroke-width="2.5"/>
    <circle cx="${CX}" cy="${CY}" r="74" fill="none" stroke="#7CB8D4" stroke-width="1.2" stroke-dasharray="2 6" opacity=".8"/>
    <text class="wm-core-label" x="${CX}" y="${CY - 12}" text-anchor="middle">产业闭环</text>
    <text class="wm-region-en" x="${CX}" y="${CY + 10}" text-anchor="middle">DATA → ENV → EVAL</text>
    <text class="wm-region-en" x="${CX}" y="${CY + 26}" text-anchor="middle">→ RL → ITERATE</text>
  </g>`;
  // 区域 Orb
  d.regions.forEach((r) => {
    const L = layout[r.id]; if (!L) return;
    const rad = (L.ang * Math.PI) / 180;
    const x = CX + Math.cos(rad) * L.orb * 1.45;
    const y = CY + Math.sin(rad) * L.orb;
    const cnt = d.nodes.filter((n) => n.region === r.id).length;
    const R = 40;
    out += `<g class="wm-region" data-goto="#/region/${r.id}" role="button" tabindex="0" aria-label="${esc(r.name)}">
      <circle class="wm-ring" cx="${x}" cy="${y}" r="${R + 7}" fill="none" stroke="${r.color}" stroke-width="1.2" stroke-dasharray="2 5" opacity=".55"/>
      <circle class="wm-orb-fill" cx="${x}" cy="${y}" r="${R}" fill="${r.color}" opacity=".92"/>
      <circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>
      <text x="${x}" y="${y + 6}" text-anchor="middle" fill="#FFFFFF" font-size="17" font-weight="800">${REGION_ICONS[r.id] || "✦"}</text>
      <text class="wm-region-label" x="${x}" y="${y + R + 22}" text-anchor="middle">${esc(r.name)}</text>
      <text class="wm-count" x="${x}" y="${y + R + 38}" text-anchor="middle">${cnt} nodes</text>
    </g>`;
  });
  svg.innerHTML = out;
}

function bindWorld() {
  $$("#app [data-goto]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-doc]")) return;
      location.hash = el.dataset.goto;
    });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") location.hash = el.dataset.goto; });
  });
  $$("#app [data-doc]").forEach((a) => a.addEventListener("click", (e) => { e.stopPropagation(); }));
  $$("[data-quest]").forEach((el) => el.addEventListener("click", () => openQuest(el.dataset.quest)));
}

/* ═══ REGION 视图 ═══ */
function renderRegion(rid, selectedNode) {
  const d = state.data;
  const r = state.regionIndex[rid];
  const nodes = d.nodes.filter((n) => n.region === rid);
  const counts = {};
  nodes.forEach((n) => (counts[n.type] = (counts[n.type] || 0) + 1));
  const typeChips = Object.keys(counts).map((t) =>
    `<button class="chip${state.filter === t ? " on" : ""}" data-type="${t}">${TYPE_COLORS[t].label}<span class="n">${counts[t]}</span></button>`).join("");

  $("#app").innerHTML = `
    <nav class="crumb"><a href="#/world">🌍 World</a><span class="sep">›</span><span style="color:var(--ink);font-weight:600">${esc(r.name)}</span></nav>
    <header class="region-hero">
      <div class="rh-orb" style="background:linear-gradient(160deg, ${r.color} 0%, ${r.color}BB 100%)">${REGION_ICONS[rid] || "✦"}</div>
      <div style="flex:1;min-width:260px">
        <div class="rh-en">${esc(r.en)} · REGION</div>
        <h1 style="color:${r.color === "#C9962E" ? "#C9962E" : r.color}">${esc(r.name)}</h1>
        <p>${esc(r.desc)}</p>
      </div>
      <div class="rh-actions">
        <a class="sh-btn np-doc-btn" href="#/doc/${r.doc}">📖 打开原文档</a>
        <a class="sh-btn" href="#/world">← 返回 World</a>
      </div>
    </header>
    <div class="constellation-wrap"><svg id="constellation" viewBox="0 0 900 580" role="img" aria-label="${esc(r.name)}节点星座图"></svg></div>
    <div class="filter-bar">${typeChips}<button class="chip${!state.filter ? " on" : ""}" data-type="">全部</button><span class="filter-note">${state.filter ? `当前：${TYPE_COLORS[state.filter].label} · ` : ""}按类型筛选 · 点击节点看详情</span></div>
    <div class="node-grid" id="nodegrid">
      ${nodes.map((n) => `
        <article class="node-card sh-card${state.filter && state.filter !== n.type ? " dimmed" : ""}" data-node="${n.id}" data-ntype="${n.type}">
          <div class="nc-top"><span class="nc-dot" style="background:${TYPE_COLORS[n.type].fill}"></span><span class="nc-type">${TYPE_COLORS[n.type].label}</span></div>
          <h4>${esc(n.name)}</h4>
          <p>${esc(n.summary)}</p>
          <div class="nc-links">${(n.conn || []).length} 个关联 · ${(n.src || []).length} 个来源</div>
        </article>`).join("")}
    </div>
    <footer><div class="foot-inner">
      <div class="fl"><b>UniPat Interactive Knowledge Atlas</b> — A project by <a href="https://github.com/ink7011" target="_blank" rel="noopener">SHUAMONE</a></div>
      <div class="fl">${esc(d.meta.cutoff)}</div>
    </div></footer>`;

  drawConstellation(rid, nodes, selectedNode);
  bindRegion(rid, selectedNode);
}

/* 星座图：环形布局 + 区域内连线 */
function drawConstellation(rid, nodes, selectedNode) {
  const svg = $("#constellation");
  const CX = 450, CY = 285;
  const color = state.regionIndex[rid].color;
  // 确定性布局：按 id 排序，黄金角分布在 3 个环上
  const sorted = [...nodes].sort((a, b) => a.id.localeCompare(b.id));
  const rings = [128, 185, 235];
  const pos = {};
  sorted.forEach((n, i) => {
    const ring = rings[i % rings.length];
    const idx = Math.floor(i / rings.length);
    const per = Math.ceil(sorted.length / rings.length);
    const ang = ((idx + (i % rings.length) * 0.5) / per) * Math.PI * 2 + (i % rings.length) * 1.9;
    const rx = ring * 1.55, ry = ring;
    pos[n.id] = { x: CX + Math.cos(ang) * rx, y: CY + Math.sin(ang) * ry };
  });
  let out = `<defs><radialGradient id="cnGlow"><stop offset="0%" stop-color="${color}" stop-opacity=".16"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>`;
  out += `<circle cx="${CX}" cy="${CY}" r="240" fill="url(#cnGlow)"/>`;
  out += `<ellipse class="wm-orbit" cx="${CX}" cy="${CY}" rx="${128 * 1.55}" ry="128"/><ellipse class="wm-orbit" cx="${CX}" cy="${CY}" rx="${185 * 1.55}" ry="185"/><ellipse class="wm-orbit" cx="${CX}" cy="${CY}" rx="${235 * 1.55}" ry="235"/>`;
  // 连线（区域内）
  const linkSet = new Set();
  nodes.forEach((n) => (n.conn || []).forEach((c) => {
    if (pos[c.to] && pos[n.id]) {
      const key = [n.id, c.to].sort().join("|");
      if (!linkSet.has(key)) {
        linkSet.add(key);
        const hl = selectedNode && (n.id === selectedNode || c.to === selectedNode);
        out += `<line class="cn-link${hl ? " hl" : ""}${selectedNode && !hl ? " faded" : ""}" x1="${pos[n.id].x}" y1="${pos[n.id].y}" x2="${pos[c.to].x}" y2="${pos[c.to].y}" stroke="${hl ? TYPE_COLORS[n.type].fill : "#97B2CD"}"/>`;
      }
    }
  }));
  // 节点
  sorted.forEach((n) => {
    const p = pos[n.id]; const c = TYPE_COLORS[n.type].fill;
    const deg = (n.conn || []).length;
    const r = 13 + Math.min(deg, 5) * 2.2;
    const faded = (state.filter && state.filter !== n.type) || (selectedNode && n.id !== selectedNode && !(state.nodeIndex[selectedNode].conn || []).some((x) => x.to === n.id));
    const label = n.name.length > 19 ? n.name.slice(0, 18) + "…" : n.name;
    out += `<g class="cn-node${faded ? " faded" : ""}" data-node="${n.id}" tabindex="0" role="button" aria-label="${esc(n.name)}">
      ${n.id === selectedNode ? `<circle cx="${p.x}" cy="${p.y}" r="${r + 8}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="3 4"/>` : ""}
      <circle class="cn-dot" cx="${p.x}" cy="${p.y}" r="${r}" fill="${c}" stroke="#FFFFFF" stroke-width="2.5"/>
      <text x="${p.x}" y="${p.y - r - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="#5A6B8C">${esc(label)}</text>
      <text x="${p.x}" y="${p.y + r + 15}" text-anchor="middle" font-size="9" fill="#76869F" font-family="ui-monospace,monospace">${TYPE_COLORS[n.type].label}</text>
    </g>`;
  });
  svg.innerHTML = out;
  // 拖拽平移（viewBox）
  let dragging = false, sx = 0, sy = 0, vx = 0, vy = 0;
  const vb = { x: 0, y: 0, w: 900, h: 580 };
  svg.addEventListener("pointerdown", (e) => { dragging = true; sx = e.clientX; sy = e.clientY; svg.classList.add("dragging"); });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const rect = svg.getBoundingClientRect();
    const dx = ((e.clientX - sx) / rect.width) * vb.w, dy = ((e.clientY - sy) / rect.height) * vb.h;
    svg.setAttribute("viewBox", `${vx - dx} ${vy - dy} ${vb.w} ${vb.h}`);
  });
  window.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false; svg.classList.remove("dragging");
    const cur = svg.getAttribute("viewBox").split(" ").map(Number);
    vx = cur[0]; vy = cur[1];
    svg.setAttribute("viewBox", `${vx} ${vy} ${vb.w} ${vb.h}`);
  });
  svg.addEventListener("dblclick", () => { vx = 0; vy = 0; svg.setAttribute("viewBox", "0 0 900 580"); });
}

function bindRegion(rid, selectedNode) {
  $$("[data-node]").forEach((el) => el.addEventListener("click", () => openNode(el.dataset.node)));
  $$("[data-node]").forEach((el) => el.addEventListener("keydown", (e) => { if (e.key === "Enter") openNode(el.dataset.node); }));
  $$(".chip[data-type]").forEach((c) => c.addEventListener("click", () => {
    state.filter = c.dataset.type || null;
    renderRegion(rid, selectedNode);
  }));
}

/* ═══ 节点详情面板 ═══ */
function openNode(id, pushHash = true) {
  const n = state.nodeIndex[id]; if (!n) return;
  closeSearch(); document.activeElement?.blur?.();
  if (pushHash && location.hash !== `#/node/${id}`) history.replaceState(null, "", `#/node/${id}`);
  const r = state.regionIndex[n.region];
  const c = TYPE_COLORS[n.type];
  const connHtml = (n.conn || []).map((x) => {
    const t = state.nodeIndex[x.to]; if (!t) return "";
    return `<button class="conn-item" data-conn="${x.to}">
      <span class="ci-dot" style="background:${TYPE_COLORS[t.type].fill}"></span>
      <span>${esc(t.name)}</span><span class="ci-rel">${esc(x.label)}</span></button>`;
  }).join("");
  const srcHtml = (n.src || []).map((s) => `<a class="src-chip" href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.l)} ↗</a>`).join("");
  const pointsHtml = (n.points || []).map((p) => `<li>${marked.parse(p).replace(/^<p>|<\/p>$/g, "")}</li>`).join("");

  $("#nodepanel .np-body").innerHTML = `
    <div class="np-sec"><h5>概述 · Summary</h5><p class="np-summary">${esc(n.summary)}</p></div>
    ${n.points ? `<div class="np-sec"><h5>关键事实 · Key Points</h5><ul class="np-points">${pointsHtml}</ul></div>` : ""}
    ${connHtml ? `<div class="np-sec"><h5>知识关联 · Connections</h5><div class="np-conn">${connHtml}</div></div>` : ""}
    ${srcHtml ? `<div class="np-sec"><h5>来源 · Sources</h5><div class="np-src">${srcHtml}</div></div>` : ""}
    <div class="np-sec"><h5>深入 · Go Deeper</h5>
      <button class="sh-btn np-doc-btn" data-docopen="${esc(n.doc)}" data-anchor="${esc(n.docAnchor || "")}">📖 在原文档 ${esc(n.doc.slice(0, 2))} 章中查看完整研究</button>
    </div>`;

  const panel = $("#nodepanel");
  $(".np-head h2", panel).textContent = n.name;
  $(".np-tags", panel).innerHTML = `
    <span class="np-tag" style="background:${c.fill}1F;color:${c.text}">${c.label}</span>
    <button class="np-tag" data-goregion="${n.region}">${esc(r.name)} ↗</button>`;
  panel.classList.add("open");
  $(".node-panel-mask").classList.add("open");
  state.panelOpen = true;
  $(".np-close", panel).onclick = closePanel;
  $$(".conn-item", panel).forEach((b) => b.addEventListener("click", () => openNode(b.dataset.conn)));
  $("[data-goregion]", panel).addEventListener("click", () => { closePanel(); location.hash = `#/region/${n.region}`; });
  $("[data-docopen]", panel).addEventListener("click", (e) => {
    openDoc(e.currentTarget.dataset.docopen, e.currentTarget.dataset.anchor || null);
  });
  if (window.innerWidth < 700) document.body.style.overflow = "hidden";
}

function closePanel() {
  const p = $("#nodepanel"); if (!p) return;
  p.classList.remove("open");
  $(".node-panel-mask").classList.remove("open");
  state.panelOpen = false;
  document.body.style.overflow = "";
}

/* ═══ Quest ═══ */
function openQuest(qid) {
  const q = state.data.quests.find((x) => x.id === qid); if (!q) return;
  closeSearch(); document.activeElement?.blur?.();
  const mask = $("#nodepanel-mask"); mask.classList.add("open");
  const panel = $("#nodepanel");
  $(".np-head h2", panel).textContent = q.title;
  $(".np-tags", panel).innerHTML = `<span class="np-tag" style="background:#E0B33C22;color:#C9962E">QUEST · ${q.steps.length} 站</span>`;
  $(".np-body", panel).innerHTML = `
    <div class="np-sec"><h5>路线 · Route</h5><p class="np-summary">${esc(q.desc)}</p></div>
    <div class="np-sec"><div class="quest-orbit">
      ${q.steps.map((sid, i) => {
        const n = state.nodeIndex[sid]; if (!n) return "";
        return `<div class="q-step">
          <div class="qs-dot" style="background:${TYPE_COLORS[n.type].fill}">${i + 1}</div>
          <div class="qs-body">
            <button class="qs-name" data-conn="${sid}">${esc(n.name)}</button>
            <div class="qs-type">${TYPE_COLORS[n.type].label} · ${esc(state.regionIndex[n.region].name)}</div>
          </div></div>`;
      }).join("")}
    </div></div>`;
  panel.classList.add("open");
  $(".np-close", panel).onclick = closePanel;
  $$(".qs-name", panel).forEach((b) => b.addEventListener("click", () => openNode(b.dataset.conn)));
}

function renderQuestsPage() {
  const d = state.data;
  $("#app").innerHTML = `
    <nav class="crumb"><a href="#/world">🌍 World</a><span class="sep">›</span><span style="color:var(--ink);font-weight:600">探索路线</span></nav>
    <header class="region-hero">
      <div class="rh-orb" style="background:linear-gradient(160deg,#E0B33C,#C9962E)">◈</div>
      <div style="flex:1"><div class="rh-en">GUIDED ROUTES · QUESTS</div><h1 style="color:#C9962E">探索路线</h1>
      <p>沿研究中最优先的 8 个问题穿行知识宇宙——每一站都可点击进入节点详情。</p></div>
    </header>
    <div class="region-grid" style="margin-top:20px">
      ${d.quests.map((q) => `
        <article class="quest-card sh-card" data-quest="${q.id}" style="width:auto">
          <div class="q-no">QUEST · ${q.id.toUpperCase()}</div>
          <h4>${esc(q.title)}</h4><p>${esc(q.desc)}</p>
          <div class="rc-foot"><span>${q.steps.length} 站</span><span>${esc(state.nodeIndex[q.steps[0]].name)} → ${esc(state.nodeIndex[q.steps[q.steps.length - 1]].name)}</span></div>
        </article>`).join("")}
    </div>
    <footer><div class="foot-inner"><div class="fl"><b>UniPat Interactive Knowledge Atlas</b> — A project by <a href="https://github.com/ink7011" target="_blank" rel="noopener">SHUAMONE</a></div><div class="fl">${esc(d.meta.cutoff)}</div></div></footer>`;
  $$("[data-quest]").forEach((el) => el.addEventListener("click", () => openQuest(el.dataset.quest)));
}

/* ═══ 原文阅读器 ═══ */
async function openDoc(file, anchor) {
  const dv = $("#docviewer");
  const meta = state.data.meta.docIndex.find((x) => x.file === file);
  $(".dv-bar h3", dv).textContent = meta ? meta.label : file;
  dv.classList.add("open");
  document.body.style.overflow = "hidden";
  try {
    let md;
    if (window.RESEARCH_DOCS && window.RESEARCH_DOCS[file]) {
      md = window.RESEARCH_DOCS[file];
    } else {
      const res = await fetch(`research/${encodeURIComponent(file)}`);
      md = await res.text();
    }
    $(".dv-inner", dv).innerHTML = `<div class="doc-md">${marked.parse(md)}</div>`;
    if (anchor) {
      const target = $$(".doc-md h1, .doc-md h2, .doc-md h3", dv).find((h) => h.textContent.includes(anchor));
      if (target) {
        target.classList.add("doc-heading-target");
        setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      } else toast("未找到锚点章节，已打开全文");
    } else $(".dv-body", dv).scrollTop = 0;
  } catch (e) {
    $(".dv-inner", dv).innerHTML = `<p>原文加载失败：${esc(e.message)}</p>`;
  }
}

function hideDoc() {
  const dv = $("#docviewer");
  if (dv) dv.classList.remove("open");
  document.body.style.overflow = "";
}

function closeDoc() {
  hideDoc();
  if (location.hash.startsWith("#/doc/")) history.back();
}

/* ═══ Sources 视图 ═══ */
function renderSources() {
  const d = state.data;
  $("#app").innerHTML = `
    <nav class="crumb"><a href="#/world">🌍 World</a><span class="sep">›</span><span style="color:var(--ink);font-weight:600">来源库</span></nav>
    <header class="region-hero">
      <div class="rh-orb" style="background:linear-gradient(160deg,#5A6B8C,#32648C)">❋</div>
      <div style="flex:1"><div class="rh-en">SOURCE LIBRARY · 四级标注</div><h1 style="color:#5A6B8C">来源库</h1>
      <p>每个重要结论至少一个直接来源；重大技术结论交叉验证。社区讨论只用于发现问题，不作为事实依据。</p></div>
      <div class="rh-actions"><a class="sh-btn" href="#/doc/10_Source_Library.md">📖 完整来源库文档</a></div>
    </header>
    ${d.sources.tiers.map((t) => {
      const items = d.sources.items.filter((s) => s.tier === t.id);
      return `<section class="tier-block">
        <div class="tier-head"><span class="ti-dot" style="background:${t.color}"></span><h3>${esc(t.name)}</h3><span class="cnt">${items.length} 条</span></div>
        <div class="tier-desc">${esc(t.desc)}</div>
        <div class="src-grid">
          ${items.map((s) => `
            <article class="src-card sh-card">
              <h4><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ↗</a></h4>
              <p>${esc(s.note)}</p>
              <a class="sc-url" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a>
            </article>`).join("")}
        </div></section>`;
    }).join("")}
    <footer><div class="foot-inner"><div class="fl"><b>UniPat Interactive Knowledge Atlas</b> — A project by <a href="https://github.com/ink7011" target="_blank" rel="noopener">SHUAMONE</a></div><div class="fl">${esc(d.meta.cutoff)}</div></div></footer>`;
}

/* ═══ 搜索 ═══ */
function search(q) {
  if (!q || q.trim().length < 1) return [];
  const kw = q.trim().toLowerCase();
  const results = [];
  state.data.nodes.forEach((n) => {
    const hay = [n.name, n.summary, ...(n.points || [])].join(" ").toLowerCase();
    const nameHit = n.name.toLowerCase().includes(kw);
    const i = hay.indexOf(kw);
    if (i >= 0 || nameHit) {
      const start = Math.max(0, i - 30);
      results.push({
        kind: "node", id: n.id, title: n.name,
        typeLabel: TYPE_COLORS[n.type].label, color: TYPE_COLORS[n.type].fill,
        region: state.regionIndex[n.region].name,
        excerpt: i >= 0 ? "…" + hay.slice(start, start + 90) + "…" : n.summary,
        score: nameHit ? (n.name.toLowerCase().startsWith(kw) ? 0 : 1) : 3,
      });
    }
  });
  state.data.meta.docIndex.forEach((doc) => {
    if (doc.label.toLowerCase().includes(kw) || doc.desc.toLowerCase().includes(kw)) {
      results.push({ kind: "doc", id: doc.file, title: doc.label, typeLabel: "原文档", color: "#5A6B8C", region: doc.desc, excerpt: doc.desc, score: 4 });
    }
  });
  state.data.sources.items.forEach((s) => {
    if ((s.label + s.note).toLowerCase().includes(kw)) {
      results.push({ kind: "source", id: s.label, title: s.label, typeLabel: "来源", color: "#7663AA", region: "", excerpt: s.note, url: s.url, score: 5 });
    }
  });
  results.sort((a, b) => (a.score ?? 9) - (b.score ?? 9));
  return results.slice(0, 12);
}

function renderResults(q) {
  const box = $(".search-results");
  const rs = search(q);
  if (!q.trim() || !rs.length) { box.classList.remove("open"); box.innerHTML = ""; return; }
  const kw = q.trim();
  const hl = (s) => esc(s).replace(new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (m) => `<mark>${m}</mark>`);
  box.innerHTML = rs.map((r, i) => `
    <div class="sr-item" data-ri="${i}">
      <div class="sr-title"><span class="nc-dot" style="background:${r.color};width:8px;height:8px"></span>${hl(r.title)}<span class="nc-type">${r.typeLabel}</span></div>
      ${r.region ? `<div class="sr-meta">${esc(r.region)}</div>` : ""}
      <div class="sr-excerpt">${hl(r.excerpt)}</div>
    </div>`).join("");
  box.classList.add("open");
  box._results = rs;
  $$(".sr-item", box).forEach((el) => el.addEventListener("click", () => {
    const r = box._results[+el.dataset.ri];
    closeSearch();
    if (r.kind === "node") location.hash = `#/node/${r.id}`;
    else if (r.kind === "doc") location.hash = `#/doc/${encodeURIComponent(r.id)}`;
    else { window.open(r.url, "_blank", "noopener"); }
  }));
}

function closeSearch() { const b = $(".search-results"); if (b) b.classList.remove("open"); }

/* ═══ 启动 ═══ */
function initShell() {
  // 顶栏装饰星
  ["s1", "s2", "s3", "s4"].forEach((c) => {
    const s = document.createElement("i"); s.className = `sh-star ${c}`; s.textContent = "✦";
    document.body.appendChild(s);
  });
  // 面板骨架
  const mask = document.createElement("div"); mask.className = "node-panel-mask"; mask.id = "nodepanel-mask";
  mask.addEventListener("click", closePanel);
  document.body.appendChild(mask);
  const panel = document.createElement("aside");
  panel.className = "node-panel"; panel.id = "nodepanel"; panel.setAttribute("aria-label", "节点详情");
  panel.innerHTML = `
    <button class="np-close" aria-label="关闭">✕</button>
    <div class="np-head"><div class="np-tags"></div><h2></h2></div>
    <div class="np-body"></div>`;
  document.body.appendChild(panel);
  const dv = document.createElement("div");
  dv.className = "doc-viewer"; dv.id = "docviewer";
  dv.innerHTML = `
    <div class="dv-bar">
      <button class="sh-btn" id="dv-close">← 返回图谱</button>
      <h3></h3>
    </div>
    <div class="dv-body"><div class="dv-inner"></div></div>`;
  document.body.appendChild(dv);
  $("#dv-close").addEventListener("click", closeDoc);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if ($("#docviewer").classList.contains("open")) closeDoc(); else closePanel(); closeSearch(); }
  });
  // 搜索绑定
  const inp = $("#searchinput");
  inp.addEventListener("input", () => renderResults(inp.value));
  inp.addEventListener("focus", () => { if (state.panelOpen) closePanel(); renderResults(inp.value); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".searchbox")) closeSearch(); });
}

initShell();
loadData();
