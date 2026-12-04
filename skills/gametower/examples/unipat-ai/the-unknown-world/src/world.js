/* ═══════════════════════════════════════════════════════════════
   THE UNKNOWN WORLD · v2
   分层构图 + 交互状态机版
   Layer 1 环境（低强度，不与交互对象竞争）
   Layer 2 地标（世界视图唯一主导航：7 个区域剪影 + 标记）
   Layer 3 发现（实体只出现在区域视图，确定性防碰撞布局）
   Layer 4 焦点（悬停/阅读目标最高优先级，无关元素降权）
   状态机：world → region ⇄ reader（ESC/关闭回区域）· quest · search
   路由是唯一事实源：#/world #/region/<id> #/node/<id>
            #/paths #/quest/<i>/<step> #/sources #/doc/<file>[/<anchor>]
   ═══════════════════════════════════════════════════════════════ */
"use strict";

const DATA_URL = "../data/atlas.json";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const FSERIF = 'Georgia, "Songti SC", "STSong", serif';
const FSANS = '"PingFang SC", "Microsoft YaHei", sans-serif';
const FMONO = 'ui-monospace, Menlo, Consolas, monospace';
const hostOf = (u) => { try { return new URL(u).hostname; } catch { return ""; } };
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const TYPE = {
  concept:  { label: "概念",       color: "#3A729B", glyph: "ring" },
  tech:     { label: "技术",       color: "#7663AA", glyph: "filament" },
  company:  { label: "公司",       color: "#7CB8D4", glyph: "crystal" },
  product:  { label: "产品 / 基准", color: "#32648C", glyph: "hex" },
  business: { label: "商业模式",   color: "#C9962E", glyph: "strata" },
  chain:    { label: "因果链",     color: "#DE8A74", glyph: "thread" },
  question: { label: "研究问题",   color: "#8F6A1E", glyph: "arc" },
  risk:     { label: "风险",       color: "#B35050", glyph: "shard" },
  pr:       { label: "品牌与传播", color: "#6FC0A4", glyph: "rays" },
};

/* 每个区域一枚专属地标字形 + 剪影参数（形状各不相同、互不重叠） */
const REGION_GLYPH = { galaxy: "rays", tech: "filament", companies: "crystal", business: "strata", competition: "thread", unipat: "hex", pr: "arc" };
const LAYOUT = {
  galaxy:      { x: -40,  y: -40,  r: 268, color: "#3A729B", label: "产业概念星系" },
  tech:        { x: -260, y: -560, r: 236, color: "#7663AA", label: "技术前沿" },
  companies:   { x: 520,  y: -460, r: 258, color: "#7CB8D4", label: "公司格局" },
  business:    { x: 790,  y: 205,  r: 206, color: "#C9962E", label: "商业模式" },
  competition: { x: -860, y: 255,  r: 220, color: "#DE8A74", label: "竞争与演进", below: true },
  unipat:      { x: 205,  y: 445,  r: 250, color: "#32648C", label: "UniPat 专项" },
  pr:          { x: -330, y: 540,  r: 198, color: "#6FC0A4", label: "舆情与声誉" },
};
/* 窄屏专用地标排布：双列四行，单列居中，标记统一置于剪影下方，不裁切、不压首页文字 */
const MOBILE_LAYOUT = {
  tech:        { x: -420, y: 76 },
  galaxy:      { x: 420,  y: 76 },
  companies:   { x: -420, y: 536 },
  business:    { x: 420,  y: 536 },
  competition: { x: -420, y: 996 },
  unipat:      { x: 420,  y: 996 },
  pr:          { x: -420, y: 1456 },
};

const st = {
  data: null, nodeIndex: {}, regionIndex: {}, nodes: [], conns: [],
  W: 0, H: 0, dpr: 1, t: 0,
  cam: { x: 0, y: 0, z: 0.8, tx: 0, ty: 0, tz: 0.8, vx: 0, vy: 0, mode: "free" },
  mouse: { sx: -999, sy: -999, inside: false },
  drag: null, hover: null, hoverRegion: null, active: null,
  view: "world", region: null, regionZ: 1.6,
  quest: null, questDone: {}, questOrigin: null,
  read: new Set(), ripples: [],
  enterT: 0, lastHash: "#/guide", prevHash: null, docReturn: null, booted: false,
};

/* ─────────────── 数据与确定性布局 ─────────────── */
async function load() {
  st.W = innerWidth; st.H = innerHeight;   // 布局在 initCanvas 之前就要知道视口
  let d = window.ATLAS_DATA;
  if (!d) { const r = await fetch(DATA_URL); d = await r.json(); }
  st.data = d;
  d.nodes.forEach((n) => (st.nodeIndex[n.id] = n));
  d.regions.forEach((r) => (st.regionIndex[r.id] = r));
  /* 学习层元数据（learning.json；单文件版由 window.LEARNING_DATA 内嵌） */
  try {
    let ldata = window.LEARNING_DATA;
    if (!ldata) ldata = await (await fetch("learning.json")).json();
    if (typeof Learn !== "undefined") Learn.init(ldata);
    if (typeof Guide !== "undefined") Guide.init(ldata);
  } catch (e) { console.warn("learning.json 加载失败，学习层降级运行", e); }
  buildRegionLayouts();
  buildParticles();
  initCanvas();
  initEvents();
  initShell();
  route();
  st.booted = true;
  requestAnimationFrame(frame);
}

/* 区域剪影：大小 / 纵横比 / 噪声幅度全部确定性且互不相同 */
function buildRegionLayouts() {
  const d = st.data;
  d.regions.forEach((r) => {
    const L = LAYOUT[r.id] || { x: 0, y: 0, r: 200, color: "#3A729B" };
    const M = MOBILE_LAYOUT[r.id];
    const mob = st.W > 0 && st.W < 760;
    r.wx = (mob && M) ? M.x : L.x; r.wy = (mob && M) ? M.y : L.y; r.wr = L.r; r.wcolor = L.color;
    if (!r.color) r.color = L.color;
    r.seed = hash(r.id);
    r.ax = 1.06 + (hash(r.id + "ax") % 100) / 100 * 0.16;   // 横向拉伸 1.06–1.22
    r.ay = 0.80 + (hash(r.id + "ay") % 100) / 100 * 0.10;   // 纵向 0.80–0.90
    r.wob = 0.10 + (hash(r.id + "w") % 100) / 100 * 0.07;   // 剪影噪声幅度各异
    r.below = !!L.below;                                     // 固定标记侧，避免与首页文字碰撞
    r.glyph = REGION_GLYPH[r.id] || "ring";
  });
  d.nodes.forEach((n) => { if (!TYPE[n.type]) n.type = "concept"; n.glyph = TYPE[n.type].glyph; n.color = TYPE[n.type].color; });

  /* 实体布局：重要性分环 + 邻接亲和选位 + 碰撞松弛。全部确定性。 */
  d.regions.forEach((r) => {
    const list = d.nodes.filter((n) => n.region === r.id)
      .sort((a, b) => ((b.conn || []).length) - ((a.conn || []).length) || a.id.localeCompare(b.id));
    const rand = mulberry32(hash(r.id) ^ 0x51ed);
    const N = list.length;
    const c1 = Math.max(0, Math.min(5, Math.ceil((N - 1) * 0.30)));
    const c2 = Math.max(0, Math.min(7, Math.ceil((N - 1) * 0.44)));
    const c3 = Math.max(0, N - 1 - c1 - c2);
    const base = rand() * Math.PI * 2;
    const rings = [
      { rad: 0, slots: [{ a: 0 }] },
      { rad: 0.42, slots: Array.from({ length: c1 }, (_, j) => ({ a: base + (j / Math.max(c1, 1)) * Math.PI * 2 })) },
      { rad: 0.66, slots: Array.from({ length: c2 }, (_, j) => ({ a: base + 1.1 + (j / Math.max(c2, 1)) * Math.PI * 2 })) },
      { rad: 0.90, slots: Array.from({ length: c3 }, (_, j) => ({ a: base + 2.3 + (j / Math.max(c3, 1)) * Math.PI * 2 })) },
    ];
    const flat = [];
    rings.forEach((rg, k) => rg.slots.forEach((s) => flat.push({ a: s.a, rad: rg.rad, ring: k })));

    const angOf = {};
    const used = new Set();
    list.forEach((n, i) => {
      const ring = flat[i].ring;
      let best = null, bs = 1e9;
      if (i === 0) best = flat[0];
      else {
        flat.forEach((s, k) => {
          if (s.ring !== ring || used.has(k)) return;
          let sc2 = 0;
          (n.conn || []).forEach((c) => { if (angOf[c.to] != null) sc2 += angDist(s.a, angOf[c.to]); });
          if (sc2 < bs - 1e-9) { bs = sc2; best = s; best._k = k; }
        });
        if (!best) best = flat[i];
      }
      const k = best._k != null ? best._k : flat.indexOf(best);
      used.add(k);
      const ang = best.a + (rand() - 0.5) * 0.22;
      angOf[n.id] = ang;
      const rad = best.rad * r.wr;
      n.ring = best.ring; n.rank = i;
      n.lx = Math.cos(ang) * rad * r.ax + (rand() - 0.5) * 12;
      n.ly = Math.sin(ang) * rad * r.ay + (rand() - 0.5) * 12;
      n.labAbove = Math.sin(ang) < 0;
    });
    /* 碰撞松弛：实体间距 ≥ 62 世界单位，且不出剪影 */
    for (let it = 0; it < 48; it++) {
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        let dx = b.lx - a.lx, dy = b.ly - a.ly;
        let dd = Math.hypot(dx, dy) || 0.01;
        const min = 62;
        if (dd < min) {
          const push = (min - dd) / 2;
          dx /= dd; dy /= dd;
          a.lx -= dx * push; a.ly -= dy * push;
          b.lx += dx * push; b.ly += dy * push;
        }
      }
      list.forEach((n) => {
        const ex = n.lx / r.ax, ey = n.ly / r.ay;
        const m = Math.hypot(ex, ey);
        const lim = r.wr * 0.92;
        if (m > lim) { n.lx = ex / m * lim * r.ax; n.ly = ey / m * lim * r.ay; }
      });
    }
    list.forEach((n) => {
      n.wx = r.wx + n.lx; n.wy = r.wy + n.ly;
      n.rr = 8 + Math.min((n.conn || []).length, 6) * 1.5;
    });
  });

  st.nodes = d.nodes;
  const ids = new Set(d.nodes.map((n) => n.id));
  st.conns = [];
  d.nodes.forEach((n) => (n.conn || []).forEach((c) => { if (ids.has(c.to)) st.conns.push({ a: n.id, b: c.to, label: c.label }); }));
}
function angDist(a, b) { let d = Math.abs(a - b) % (Math.PI * 2); return d > Math.PI ? Math.PI * 2 - d : d; }

function buildParticles() {
  const rand = mulberry32(20261129);
  st.particles = Array.from({ length: 80 }, () => ({
    x: (rand() - 0.5) * 3000, y: (rand() - 0.5) * 2200,
    r: 0.6 + rand() * 1.5, z: 0.3 + rand() * 1.1,
    p: rand() * Math.PI * 2, sp: 0.12 + rand() * 0.35,
    c: ["#E0B33C", "#7CB8D4", "#7663AA", "#6FC0A4", "#DE8A74"][Math.floor(rand() * 5)],
  }));
}

/* ─────────────── Canvas 基础 ─────────────── */
let ctx, fctx, fogCv;
function initCanvas() {
  const cv = $("#world"); ctx = cv.getContext("2d");
  fogCv = document.createElement("canvas"); fctx = fogCv.getContext("2d");
  resize();
  let lastMob = st.W < 760;
  window.addEventListener("resize", () => {
    resize();
    const mob = st.W < 760;
    if (mob !== lastMob) { lastMob = mob; buildRegionLayouts(); route(); }
  });
}
function resize() {
  st.W = innerWidth; st.H = innerHeight; st.dpr = Math.min(devicePixelRatio || 1, 2);
  const cv = $("#world");
  cv.width = st.W * st.dpr; cv.height = st.H * st.dpr;
  cv.style.width = st.W + "px"; cv.style.height = st.H + "px";
  fogCv.width = st.W * st.dpr; fogCv.height = st.H * st.dpr;
  ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
  fctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
}
const scale = () => (Math.min(st.W, st.H) / 1150) * st.cam.z;
function sc(wx, wy) { const S = scale(); return { x: st.W / 2 + (wx - st.cam.x) * S, y: st.H / 2 + (wy - st.cam.y) * S }; }
const silR = (r) => r.wr * 0.62;
function zFor(r) { const S0 = Math.min(st.W, st.H) / 1150; return clamp(0.42 * Math.min(st.W, st.H) / (silR(r) * S0), 1.35, 2.05); }
const nodeR = (n) => n.rr * scale() * 0.8;

function hexA(hex, a) {
  const h = hex.replace("#", ""); const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(v, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function organicPath(c, cx, cy, rx, ry, wobble, seed, points) {
  const rand = mulberry32(seed);
  const offs = Array.from({ length: points }, () => (rand() - 0.5) * 2);
  c.beginPath();
  for (let i = 0; i <= points; i++) {
    const k = i % points;
    const a = (i / points) * Math.PI * 2;
    const n = 1 + wobble * (offs[k] * 0.7 + Math.sin(a * 3 + seed % 7) * 0.3);
    const x = cx + Math.cos(a) * rx * n;
    const y = cy + Math.sin(a) * ry * n;
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.closePath();
}

/* ─────────────── Layer 1 · 环境 ─────────────── */
function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, st.W, st.H);
  g.addColorStop(0, "#F7F6F2"); g.addColorStop(0.55, "#F9F7F1"); g.addColorStop(1, "#F1F4F0");
  ctx.fillStyle = g; ctx.fillRect(0, 0, st.W, st.H);
  st.particles.forEach((q) => {
    const p = sc(q.x + Math.sin(st.t * 0.00016 * q.sp + q.p) * 18, q.y + Math.cos(st.t * 0.00012 * q.sp + q.p) * 12);
    if (p.x < -20 || p.x > st.W + 20 || p.y < -20 || p.y > st.H + 20) return;
    ctx.globalAlpha = 0.10 + 0.10 * (0.5 + 0.5 * Math.sin(st.t * 0.001 * q.sp + q.p));
    ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(p.x, p.y, q.r * q.z * scale(), 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;
}

/* 地形（剪影本体）— 供世界与区域两个视图复用 */
function drawTerrain(r, mul) {
  const p = sc(r.wx, r.wy);
  const rad = silR(r) * scale();
  const glow = ctx.createRadialGradient(p.x, p.y, rad * 0.1, p.x, p.y, rad * 1.7);
  glow.addColorStop(0, hexA(r.wcolor, 0.14 * mul));
  glow.addColorStop(1, hexA(r.wcolor, 0));
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(p.x, p.y, rad * 1.7, 0, Math.PI * 2); ctx.fill();
  organicPath(ctx, p.x, p.y, rad * r.ax, rad * r.ay, r.wob, r.seed, 44);
  ctx.fillStyle = hexA(r.wcolor, 0.07 * mul); ctx.fill();
  ctx.strokeStyle = hexA(r.wcolor, 0.34 * mul); ctx.lineWidth = 1.2; ctx.stroke();
  ctx.setLineDash([2, 7]);
  ctx.strokeStyle = hexA(r.wcolor, 0.16 * mul);
  organicPath(ctx, p.x, p.y, rad * r.ax * 0.68, rad * r.ay * 0.68, r.wob * 1.2, r.seed + 97, 40);
  ctx.stroke();
  ctx.setLineDash([]);
  return { x: p.x, y: p.y, r: rad };
}

/* ─────────────── Layer 2 · 地标（世界视图） ─────────────── */
function drawWorld() {
  const sils = st.data.regions.map((r) => drawTerrain(r, st.hoverRegion === r.id ? 1.4 : 1));
  drawFogWorld(sils);
  drawMarkers(sils);
}

function drawFogWorld(sils) {
  fctx.clearRect(0, 0, st.W, st.H);
  fctx.fillStyle = "rgba(247,246,242,0.50)"; fctx.fillRect(0, 0, st.W, st.H);
  fctx.globalCompositeOperation = "destination-out";
  sils.forEach((s) => {
    const g = fctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 1.35);
    g.addColorStop(0, "rgba(0,0,0,0.92)"); g.addColorStop(0.6, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
    fctx.fillStyle = g; fctx.beginPath(); fctx.arc(s.x, s.y, s.r * 1.35, 0, Math.PI * 2); fctx.fill();
  });
  fctx.globalCompositeOperation = "source-over";
  ctx.drawImage(fogCv, 0, 0, st.W, st.H);
}

function drawMarkers(sils) {
  st.data.regions.forEach((r, i) => {
    const s = sils[i];
    const above = st.W >= 760 && !r.below && (s.y - s.r - 52 > 66);
    const ly = above ? s.y - s.r - 16 : s.y + s.r + 12;
    const hov = st.hoverRegion === r.id;
    const name = r.name;
    const cnt = st.nodes.filter((n) => n.region === r.id).length;
    const meta = st.W < 760 ? cnt + " MARKS" : (r.en || "").toUpperCase() + " · " + cnt + " MARKS";
    ctx.font = `500 16px ${FSERIF}`;
    const w1 = ctx.measureText(name).width;
    ctx.font = `400 9.5px ${FMONO}`;
    const w2 = Math.min(ctx.measureText(meta).width, 220);
    const tw = Math.max(w1, w2);
    const gw = 24, gap = 10;
    const total = gw + gap + tw;
    /* 标记整体钳制在视口内，杜绝右/左边缘裁切 */
    const x0 = clamp(s.x - total / 2, 8, Math.max(8, st.W - total - 8));
    /* 可读性底衬：无边框的柔光垫，不是卡片 */
    ctx.fillStyle = "rgba(251,249,243,0.72)";
    ctx.fillRect(x0 - 10, ly - 24, total + 20, 58);
    glyph(ctx, r.glyph, x0 + gw / 2, ly - 4, hov ? 9 : 7.5, 0.9, r.wcolor);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.font = `500 16px ${FSERIF}`;
    ctx.fillStyle = hov ? r.wcolor : hexA("#2E4468", 0.9);
    ctx.fillText(name, x0 + gw + gap, ly - 4);
    ctx.font = `400 9.5px ${FMONO}`;
    ctx.fillStyle = hexA("#5A6B8C", 0.62);
    let m = meta; if (w2 > 218) { while (ctx.measureText(m + "…").width > 218 && m.length) m = m.slice(0, -1); m += "…"; }
    ctx.fillText(m, x0 + gw + gap, ly + 12);
    if (hov) {
      ctx.font = `400 11px ${FSANS}`;
      ctx.fillStyle = hexA("#5A6B8C", 0.85);
      let dsc = r.desc || ""; if (ctx.measureText(dsc).width > 250) { while (ctx.measureText(dsc + "…").width > 250 && dsc.length) dsc = dsc.slice(0, -1); dsc += "…"; }
      ctx.fillText(dsc, x0 + gw + gap, ly + 28);
    }
    r._mrect = { x: x0 - 12, y: ly - 26, w: total + 24, h: hov ? 62 : 46 };
    ctx.textAlign = "left";
  });
}

/* ─────────────── Layer 3/4 · 区域场景（发现与焦点） ─────────────── */
function drawRegionScene() {
  const r = st.regionIndex[st.region]; if (!r) return;
  const reading = st.view === "reader";
  /* 其它区域退为远山（窄屏几乎完全隐去，避免远端剪影挤进阅读空间） */
  const ghost = st.W < 760 ? 0.12 : (reading ? 0.25 : 0.4);
  st.data.regions.forEach((o) => { if (o.id !== r.id) drawTerrain(o, ghost); });
  const sil = drawTerrain(r, 1);

  /* 区域题注：窄屏由 DOM 页头承担，画布不再叠字 */
  if (st.W >= 760) {
    ctx.font = `400 9px ${FMONO}`; ctx.textAlign = "center";
    ctx.fillStyle = hexA("#5A6B8C", 0.6);
    ctx.fillText((r.en || "").toUpperCase() + " · " + st.nodes.filter((n) => n.region === r.id).length + " MARKS", sil.x, sil.y - sil.r - 14);
    ctx.textAlign = "left";
  }

  /* 连线：区域内弱连线 + 焦点连线（先画线，标签后画，避免压字） */
  const focus = st.hover || st.active;
  const inRegion = st.conns.filter((c) => st.nodeIndex[c.a].region === r.id && st.nodeIndex[c.b].region === r.id);
  inRegion.forEach((c) => {
    if (reading && !(c.a === st.active || c.b === st.active)) return;
    const a = st.nodeIndex[c.a], b = st.nodeIndex[c.b];
    const p = sc(a.wx, a.wy), q = sc(b.wx, b.wy);
    ctx.strokeStyle = hexA("#5A6B8C", reading ? 0.06 : 0.10);
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo((p.x + q.x) / 2, (p.y + q.y) / 2 - 14, q.x, q.y); ctx.stroke();
  });
  if (focus) {
    /* 只高亮当前区域内的关联：跨区域关联由阅读器呈现，避免长线横穿页头与标签 */
    st.conns.forEach((c) => {
      if (c.a !== focus && c.b !== focus) return;
      const other = st.nodeIndex[c.a === focus ? c.b : c.a];
      if (other.region !== r.id) return;
      const a = st.nodeIndex[focus], p = sc(a.wx, a.wy), q = sc(other.wx, other.wy);
      ctx.save();
      ctx.strokeStyle = hexA(TYPE[other.type].color, 0.62);
      ctx.lineWidth = 1.3; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo((p.x + q.x) / 2, (p.y + q.y) / 2 - 14, q.x, q.y); ctx.stroke();
      ctx.restore();
    });
  }

  /* 实体：按重要性错峰浮现；阅读态无关实体大幅降权 */
  const nodes = st.nodes.filter((n) => n.region === r.id).sort((a, b) => a.rank - b.rank);
  const labels = [];
  nodes.forEach((n) => {
    const p = sc(n.wx, n.wy);
    if (p.x < -60 || p.x > st.W + 60 || p.y < -60 || p.y > st.H + 60) return;
    const R = nodeR(n);
    let a = 0.5 + (n.read ? 0.3 : 0.12);
    if (reading) a = n.id === st.active ? 1 : 0.16;
    else {
      if (st.hover === n.id || st.active === n.id) a = 1;
      else if (focus && st.view !== "quest") a = 0.3;
    }
    const k = clamp((performance.now() - st.enterT - n.rank * 42) / 380, 0, 1);
    if (!reading && k < 1) a *= 0.25 + 0.75 * k;
    const grow = st.hover === n.id || st.active === n.id ? 1.25 : 1;
    if (n.id === st.active) {
      ctx.save();
      ctx.strokeStyle = hexA(n.color, 0.55); ctx.lineWidth = 1; ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.arc(p.x, p.y, R + 13, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    const isTgt = st.view === "quest" && isQuestTarget(n.id);
    if (isTgt) {
      ctx.save();
      ctx.strokeStyle = hexA("#E0B33C", 0.85); ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 5]); ctx.lineDashOffset = -(st.t * 0.004) % 9;
      ctx.beginPath(); ctx.arc(p.x, p.y, R + 15, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      labels.push({ n, x: p.x, y: p.y + R + 18, text: n.name + " · 目标", color: "#8F6A1E", rank: -1, force: true });
    }
    glyph(ctx, n.glyph, p.x, p.y, R * grow, a, TYPE[n.type].color);
    /* 目标实体只保留一枚标签，避免同名重复 */
    if (!isTgt) {
      const isHov = st.hover === n.id;
      labels.push({ n, x: p.x, y: n.labAbove ? p.y - R - 14 : p.y + R + 18, text: isHov ? n.name + " · " + TYPE[n.type].label : n.name, color: TYPE[n.type].color, rank: n.rank, force: isHov || st.active === n.id || n.read });
    }
  });

  /* 标签防碰撞：按重要性接受，重叠者退让（悬停时强制显示） */
  drawChips(labels);
}

/* 带柔光底衬的标签芯片：文字永不与线/地形互相穿透 */
function drawChips(reqs) {
  const placed = [];
  const rects = [];
  /* 焦点标签优先：必要时挤掉邻近普通标签，避免焦点附近元素互相覆盖 */
  reqs.sort((a, b) => (Number(b.force) - Number(a.force)) || (a.rank - b.rank));
  ctx.font = `500 12.5px ${FSANS}`; ctx.textAlign = "center";
  reqs.forEach((q) => {
    const w = ctx.measureText(q.text).width + 14;
    const rect = { x: q.x - w / 2, y: q.y - 9, w, h: 19 };
    rect.x = clamp(rect.x, 8, st.W - rect.w - 8);
    rect.y = clamp(rect.y, 58, st.H - 40);
    const hitIdx = rects.map((o, i) => (rect.x < o.x + o.w && rect.x + rect.w > o.x && rect.y < o.y + o.h && rect.y + rect.h > o.y) ? i : -1).filter((i) => i >= 0);
    if (hitIdx.length && !q.force) return;
    if (hitIdx.length && q.force) {
      hitIdx.slice().reverse().forEach((i) => { rects.splice(i, 1); placed.splice(i, 1); });
    }
    rects.push(rect);
    placed.push({ q, rect });
  });
  placed.forEach(({ q, rect }) => {
    ctx.fillStyle = "rgba(251,249,243,0.88)";
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.fillStyle = q.force ? q.color : hexA("#2E4468", 0.92);
    ctx.fillText(q.text, rect.x + rect.w / 2, rect.y + 13.5);
  });
  ctx.textAlign = "left";
}

function drawFogRegion() { /* 区域内已「进入」，不再盖雾；只留边缘轻纱 */
  const g = ctx.createRadialGradient(st.W / 2, st.H / 2, Math.min(st.W, st.H) * 0.42, st.W / 2, st.H / 2, Math.max(st.W, st.H) * 0.75);
  g.addColorStop(0, "rgba(247,246,242,0)");
  g.addColorStop(1, "rgba(247,246,242,0.42)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, st.W, st.H);
}

function drawRipples() {
  st.ripples = st.ripples.filter((rp) => st.t - rp.t0 < 520);
  st.ripples.forEach((rp) => {
    const k = (st.t - rp.t0) / 520;
    ctx.save();
    ctx.strokeStyle = hexA(rp.color, 0.5 * (1 - k));
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(rp.x, rp.y, 16 + 34 * k, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  });
}

/* ─────────────── 字形（实体 9 类 + 地标复用） ─────────────── */
function glyph(c, type, x, y, r, alpha, color) {
  c.save(); c.translate(x, y); c.globalAlpha = alpha; c.strokeStyle = color; c.fillStyle = color;
  c.lineWidth = 1.5; c.lineCap = "round"; c.lineJoin = "round";
  switch (type) {
    case "ring":
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = alpha * 0.5; c.beginPath(); c.arc(0, 0, r * 0.34, 0, Math.PI * 2); c.fill(); break;
    case "filament":
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(0, r); c.quadraticCurveTo(i * r * 0.9, 0, i * r * 1.15, -r); c.stroke(); }
      c.beginPath(); c.arc(0, r, 1.6, 0, Math.PI * 2); c.fill(); break;
    case "crystal":
      c.beginPath(); c.moveTo(0, -r * 1.15); c.lineTo(r * 0.82, 0); c.lineTo(0, r * 1.15); c.lineTo(-r * 0.82, 0); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(0, -r * 1.15); c.lineTo(0, r * 1.15); c.moveTo(-r * 0.82, 0); c.lineTo(r * 0.82, 0); c.globalAlpha = alpha * 0.42; c.stroke(); break;
    case "hex":
      c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.stroke();
      c.globalAlpha = alpha * 0.45; c.beginPath(); c.arc(0, 0, r * 0.3, 0, Math.PI * 2); c.fill(); break;
    case "strata":
      [-0.62, 0, 0.62].forEach((o, i) => { c.globalAlpha = alpha * (0.45 + i * 0.25); c.fillRect(-r * (1 - i * 0.18), o * r - 1.4, r * 2 * (1 - i * 0.18), 2.8); }); break;
    case "thread":
      c.beginPath(); c.moveTo(-r * 1.1, r * 0.5); c.bezierCurveTo(-r * 0.2, -r * 1.2, r * 0.2, r * 1.2, r * 1.1, -r * 0.5); c.stroke();
      c.beginPath(); c.arc(-r * 1.1, r * 0.5, 1.8, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(r * 1.1, -r * 0.5, 1.8, 0, Math.PI * 2); c.fill(); break;
    case "arc":
      c.beginPath(); c.arc(0, 0, r, -Math.PI * 0.72, Math.PI * 0.72); c.stroke();
      c.beginPath(); c.arc(r * 0.95, r * 0.55, 1.9, 0, Math.PI * 2); c.fill(); break;
    case "shard":
      c.beginPath(); c.moveTo(-r * 0.9, r * 0.7); c.lineTo(-r * 0.2, -r * 1.15); c.lineTo(r * 0.35, -r * 0.25); c.lineTo(r * 1.05, -r * 0.8); c.lineTo(r * 0.7, r * 0.95); c.closePath(); c.stroke(); break;
    case "rays":
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; c.globalAlpha = alpha * 0.7; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4); c.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15); c.stroke(); }
      c.globalAlpha = alpha; c.beginPath(); c.arc(0, 0, r * 0.28, 0, Math.PI * 2); c.fill(); break;
    default: c.beginPath(); c.arc(0, 0, r * 0.7, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
}

/* ─────────────── 主循环 ─────────────── */
function frame(t) {
  st.t = t;
  const cam = st.cam;
  if (cam.mode === "fly") {
    cam.x = lerp(cam.x, cam.tx, 0.085); cam.y = lerp(cam.y, cam.ty, 0.085);
    if (Math.abs(cam.x - cam.tx) < 0.5 && Math.abs(cam.y - cam.ty) < 0.5) cam.mode = "free";
  } else if (!st.drag) {
    cam.x += cam.vx; cam.y += cam.vy; cam.vx *= 0.86; cam.vy *= 0.86;
  }
  cam.z = lerp(cam.z, cam.tz, 0.14);
  drawBackground();
  if (st.view === "world") drawWorld();
  else if (st.view === "region" || st.view === "reader" || st.view === "quest") { drawRegionScene(); drawFogRegion(); }
  else { /* paths / sources：世界作低强度背景 */
    const sils = st.data.regions.map((r) => drawTerrain(r, 0.4));
    st.data.regions.forEach((r, i) => {
      const s = sils[i];
      ctx.font = `400 9px ${FMONO}`; ctx.textAlign = "center";
      ctx.fillStyle = hexA("#5A6B8C", 0.35);
      ctx.fillText(r.name, s.x, s.y - s.r - 10);
      ctx.textAlign = "left";
    });
  }
  drawRipples();
  const d = `DEPTH ${st.cam.z.toFixed(2)}×`;
  if ($("#depth").textContent !== d) $("#depth").textContent = d;
  requestAnimationFrame(frame);
}

/* ─────────────── 命中测试（命中区 = 所见） ─────────────── */
function markerAt(sx, sy) {
  for (const r of st.data.regions) {
    const m = r._mrect;
    if (m && sx >= m.x && sx <= m.x + m.w && sy >= m.y && sy <= m.y + m.h) return r.id;
  }
  let best = null, bd = 1e9;
  st.data.regions.forEach((r) => {
    const p = sc(r.wx, r.wy);
    const d = Math.hypot(p.x - sx, p.y - sy);
    if (d < silR(r) * scale() * 0.95 && d < bd) { bd = d; best = r.id; }
  });
  return best;
}
function nodeAt(sx, sy) {
  let best = null, bd = 1e9;
  st.nodes.forEach((n) => {
    if (st.region && n.region !== st.region) return;
    const p = sc(n.wx, n.wy);
    const d = Math.hypot(p.x - sx, p.y - sy);
    if (d < Math.max(24, nodeR(n) + 12) && d < bd) { bd = d; best = n.id; }
  });
  return best;
}

/* ─────────────── 事件 ─────────────── */
function initEvents() {
  const cv = $("#world");
  cv.addEventListener("pointermove", (e) => {
    st.mouse.sx = e.clientX; st.mouse.sy = e.clientY; st.mouse.inside = true;
    if (st.drag) {
      const dx = e.clientX - st.drag.lx, dy = e.clientY - st.drag.ly;
      const S = scale();
      st.cam.mode = "free"; st.cam.x -= dx / S; st.cam.y -= dy / S;
      if (st.region && (st.view === "region" || st.view === "quest")) {
        const r = st.regionIndex[st.region];
        st.cam.x = clamp(st.cam.x, r.wx - r.wr * 0.5, r.wx + r.wr * 0.5);
        st.cam.y = clamp(st.cam.y, r.wy - r.wr * 0.5, r.wy + r.wr * 0.5);
      }
      st.cam.vx = -dx / S * 0.06; st.cam.vy = -dy / S * 0.06;
      st.drag.lx = e.clientX; st.drag.ly = e.clientY; st.drag.moved += Math.abs(dx) + Math.abs(dy);
    } else if (st.view === "world") {
      st.hoverRegion = markerAt(e.clientX, e.clientY);
      st.hover = null;
      cv.style.cursor = st.hoverRegion ? "pointer" : "grab";
    } else if (st.view === "region" || st.view === "quest") {
      st.hover = nodeAt(e.clientX, e.clientY);
      st.hoverRegion = null;
      cv.style.cursor = st.hover ? "pointer" : "grab";
    } else { st.hover = null; st.hoverRegion = null; }
  });
  cv.addEventListener("pointerdown", (e) => {
    if (st.view !== "world" && st.view !== "region" && st.view !== "quest") return;
    st.drag = { lx: e.clientX, ly: e.clientY, moved: 0 };
    cv.classList.add("dragging"); cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointerup", (e) => {
    cv.classList.remove("dragging");
    const moved = st.drag ? st.drag.moved : 0; st.drag = null;
    if (moved > 7) return;
    if (st.view === "world") {
      const rid = markerAt(e.clientX, e.clientY);
      if (rid) {
        st.ripples.push({ x: e.clientX, y: e.clientY, t0: st.t, color: st.regionIndex[rid].wcolor });
        location.hash = `#/region/${rid}`;
      }
    } else if (st.view === "region" || st.view === "quest") {
      const nid = nodeAt(e.clientX, e.clientY);
      if (nid) {
        const n = st.nodeIndex[nid];
        st.ripples.push({ x: e.clientX, y: e.clientY, t0: st.t, color: n.color });
        location.hash = `#/node/${nid}`;
      }
      /* 空白处点击：仅清除悬停焦点，不做任何跳转 */
      else { st.hover = null; }
    }
  });
  cv.addEventListener("pointerleave", () => { st.mouse.inside = false; st.hover = null; st.hoverRegion = null; });
  cv.addEventListener("wheel", (e) => {
    e.preventDefault();
    st.cam.mode = "free";
    if (st.view === "world") st.cam.tz = clamp(st.cam.tz * (e.deltaY > 0 ? 0.92 : 1.08), 0.55, 1.3);
    else if (st.view === "region" || st.view === "quest") st.cam.tz = clamp(st.cam.tz * (e.deltaY > 0 ? 0.94 : 1.06), st.regionZ * 0.8, st.regionZ * 1.4);
  }, { passive: false });
  window.addEventListener("hashchange", (e) => {
    try { st.prevHash = new URL(e.oldURL).hash || "#/world"; } catch { st.prevHash = "#/world"; }
    route();
  });
  document.addEventListener("keydown", onKey);
}

function onKey(e) {
  if (e.key === "Escape") {
    if ($("#results").classList.contains("open")) { $("#results").classList.remove("open"); return; }
    if ($("#doc").classList.contains("open")) { closeDoc(); return; }
    if (typeof Guide !== "undefined" && Guide.onEscape()) return;
    if (typeof Learn !== "undefined" && Learn.onEscape()) return;
    if ($("#veil").classList.contains("open")) { closeReader(); return; }
    if (st.view === "quest") { exitQuest(); return; }
    if (st.view === "region") { location.hash = "#/world"; return; }
    if (st.view === "paths" || st.view === "sources") { location.hash = "#/world"; return; }
    location.hash = "#/world";
  }
  if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter") {
    const box = $("#results");
    if (!box.classList.contains("open") || !box._rs || !box._rs.length) return;
    e.preventDefault();
    const n = box._rs.length;
    if (e.key === "Enter") { const r = box._rs[st.selIdx || 0]; goResult(r); return; }
    st.selIdx = ((st.selIdx || 0) + (e.key === "ArrowDown" ? 1 : n - 1)) % n;
    $$(".res", box).forEach((el, i) => el.classList.toggle("sel", i === st.selIdx));
  }
}

function fly(x, y, z) { st.cam.mode = "fly"; st.cam.tx = x; st.cam.ty = y; st.cam.tz = z; }

/* ─────────────── DOM 骨架 ─────────────── */
function initShell() {
  const d = st.data;
  const connCount = new Set(st.conns.map((c) => [c.a, c.b].sort().join("|"))).size;
  $(".intro .meta").innerHTML = `<b>${d.regions.length}</b> REGIONS &nbsp;·&nbsp; <b>${d.nodes.length}</b> MARKS &nbsp;·&nbsp; <b>${connCount}</b> THREADS &nbsp;·&nbsp; <b>${d.quests.length}</b> PATHS &nbsp;·&nbsp; <b>${d.meta.docIndex.length}</b> DOCUMENTS`;
  $(".intro h1").innerHTML = `The<br><em>Unknown</em><br>World`;
  $(".intro .sub").textContent = d.meta.subtitle + "。世界由七片知识地界构成——点击地标进入，知识在区域内显形。";
  $("#hint").textContent = "拖动以环视 · 点击地标进入区域 · 滚轮改变纵深";
  const inp = $("#searchinput");
  inp.addEventListener("input", () => renderResults(inp.value));
  inp.addEventListener("focus", () => { if (inp.value) renderResults(inp.value); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".search")) $("#results").classList.remove("open"); });
  $("#veilmask").addEventListener("click", closeReader);
  $("#dv-close").addEventListener("click", closeDoc);
  /* 纱幕内动态内容：事件委托，绝不重复绑定 */
  $("#veil").addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) { closeReader(); return; }
    const conn = e.target.closest("[data-conn]");
    if (conn) { location.hash = `#/node/${conn.dataset.conn}`; return; }
    const doc = e.target.closest("[data-doc]");
    if (doc) {
      const a = doc.dataset.anchor ? "/" + encodeURIComponent(doc.dataset.anchor) : "";
      location.hash = `#/doc/${encodeURIComponent(doc.dataset.doc)}${a}`;
    }
  });
  /* 路径 / 来源页动态内容：委托 */
  $("#overlay").addEventListener("click", (e) => {
    const q = e.target.closest("[data-qstep]");
    if (q) { location.hash = `#/quest/${q.dataset.quest}/${q.dataset.qstep}`; return; }
    const p = e.target.closest("[data-quest]");
    if (p) location.hash = `#/quest/${p.dataset.quest}/0`;
  });
  $("#overlay").addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("path-row")) {
      e.preventDefault(); location.hash = `#/quest/${e.target.dataset.quest}/0`;
    }
  });
  $("#intro-enter").addEventListener("click", () => { location.hash = "#/region/galaxy"; });
  $("#qb-prev").addEventListener("click", () => questStep(-1));
  $("#qb-next").addEventListener("click", () => questStep(1));
  $("#qb-exit").addEventListener("click", exitQuest);
}

function syncTop() {
  const nav = { world: "world", region: "world", reader: "world", studio: "world", quest: "paths", paths: "paths", journey: "paths", sources: "sources", guide: "guide", challenge: "challenge", mine: "mine", doc: "" }[st.view] || "";
  $$(".top-links a").forEach((a) => a.classList.toggle("on", a.dataset.nav === nav));
}

function syncChrome() {
  const isWorld = st.view === "world";
  const hasLearn = typeof Learn !== "undefined";
  document.body.classList.toggle("reading", st.view === "reader");
  document.body.classList.toggle("space", (hasLearn && Learn.isSpace(st.view)) || (typeof Guide !== "undefined" && Guide.isSpace(st.view)));
  document.body.classList.toggle("in-studio", st.view === "studio");
  $(".intro").style.opacity = isWorld ? "1" : "0";
  $("#intro-enter").style.pointerEvents = isWorld ? "auto" : "none";
  $("#hint").style.display = isWorld ? "" : "none";
  $("#view-head").hidden = !(st.view === "region" || st.view === "reader" || st.view === "quest");
  $("#questbar").hidden = !((st.view === "quest" || st.view === "reader" || st.view === "studio") && st.quest);
}

/* ─────────────── 路由（唯一事实源） ─────────────── */
function route() {
  if (!st.data) return;
  const h = location.hash || "#/guide";
  const parts = h.slice(2).split("/");
  /* 关闭所有瞬态面板 —— 任意时刻只有一个激活上下文 */
  $("#doc").classList.remove("open");
  $("#overlay").classList.remove("open");
  $("#veil").classList.remove("open"); $("#veilmask").classList.remove("open");
  $("#studio").hidden = true;
  st.active = null; st.hover = null; st.hoverRegion = null;
  st.view = "world";

  if (parts[0] === "region" && st.regionIndex[parts[1]]) {
    enterRegion(parts[1]);
  } else if (parts[0] === "node" && st.nodeIndex[parts[1]] && typeof Learn !== "undefined") {
    Learn.enterStudio(parts[1], st.prevHash);
  } else if (parts[0] === "paths" && typeof Learn !== "undefined") {
    Learn.route(["journey"]);
  } else if (parts[0] === "quest" && st.data.quests[+parts[1]] && typeof Learn !== "undefined") {
    const q = st.data.quests[+parts[1]];
    Learn.route(["journey", q.id, parts[2] || "0"]);
  } else if (typeof Guide !== "undefined" && Guide.handles(parts[0])) {
    /* Guide 是主入口：#/guide 与旧 #/home 都指向 Guide */
    Guide.route(parts, h);
  } else if (typeof Learn !== "undefined" && Learn.handles(parts[0])) {
    Learn.route(parts, h);
  } else if (parts[0] === "sources") {
    st.view = "sources"; renderSources(); fly(0, 40, 0.8);
  } else if (parts[0] === "doc" && parts[1]) {
    st.docReturn = (st.lastHash && !st.lastHash.startsWith("#/doc")) ? st.lastHash : "#/world";
    st.view = "doc";
    openDoc(decodeURIComponent(parts[1]), parts[2] ? decodeURIComponent(parts.slice(2).join("/")) : null);
  } else {
    enterWorld();
  }
  st.lastHash = h;
  syncTop(); updateTrail(); syncChrome();
}

function enterWorld() {
  st.view = "world"; st.region = null; st.quest = null;
  const mob = st.W < 760;
  const tx = 0, ty = 0, tz = mob ? 0.66 : 0.8;
  if (st.booted) fly(tx, ty, tz);
  else { st.cam.x = tx; st.cam.y = ty; st.cam.z = tz; st.cam.tx = tx; st.cam.ty = ty; st.cam.tz = tz; }
}

function enterRegion(rid) {
  const r = st.regionIndex[rid];
  st.view = "region"; st.region = rid;
  st.regionZ = zFor(r);
  st.enterT = performance.now();
  renderRegionHead(rid);
  if (st.booted) fly(r.wx, r.wy, st.regionZ);
  else { st.cam.x = r.wx; st.cam.y = r.wy; st.cam.z = st.regionZ; st.cam.tz = st.regionZ; }
}

function enterReader(id) {
  const n = st.nodeIndex[id];
  st.view = "reader";
  st.region = n.region;
  st.regionZ = zFor(st.regionIndex[n.region]);
  st.enterT = st.enterT || performance.now();
  renderRegionHead(n.region);
  openNode(id);
  const r = st.regionIndex[n.region];
  fly(r.wx, r.wy, st.regionZ);
  if (st.quest) {
    const q = st.data.quests[st.quest.i];
    if (q && q.steps[st.quest.step] === id) {
      (st.questDone[st.quest.i] = st.questDone[st.quest.i] || new Set()).add(id);
      renderQuestBar();
    }
  }
}

function enterQuest(i, step) {
  const q = st.data.quests[i];
  const continuing = st.quest && st.quest.i === i;
  /* 只在「新启动任务」时记录来源；换站 / 阅读后回来不改写返回点 */
  if (!continuing) {
    st.questOrigin = (st.lastHash && !st.lastHash.startsWith("#/quest")) ? st.lastHash : "#/paths";
    st.questDone[i] = st.questDone[i] || new Set();
  }
  st.quest = { i, step: Math.min(step, q.steps.length - 1) };
  st.questDone[i] = st.questDone[i] || new Set();
  const sid = q.steps[st.quest.step];
  const n = st.nodeIndex[sid];
  st.view = "quest";
  st.region = n.region;
  st.regionZ = zFor(st.regionIndex[n.region]);
  st.enterT = performance.now();
  renderRegionHead(n.region);
  renderQuestBar();
  fly(st.regionIndex[n.region].wx, st.regionIndex[n.region].wy, st.regionZ);
}
function isQuestTarget(id) {
  if (!st.quest) return false;
  const q = st.data.quests[st.quest.i];
  return q && q.steps[st.quest.step] === id;
}
function questStep(d) {
  if (!st.quest) return;
  const q = st.data.quests[st.quest.i];
  const ns = st.quest.step + d;
  if (ns < 0) return;
  if (ns >= q.steps.length) { exitQuest(); return; }
  /* 直接进入下一站的 Studio，旅程上下文保留 */
  location.hash = `#/node/${q.steps[ns]}`;
}
function exitQuest() {
  st.quest = null;
  location.hash = "#/journey";
}

function closeReader() {
  /* 关闭 = 回到有效的上一个探索状态，并写回 hash 消除脏 URL
     普通阅读回所属区域；任务中的阅读回到任务当前站。 */
  let target;
  if (st.quest) target = `#/quest/${st.quest.i}/${st.quest.step}`;
  else target = st.region ? `#/region/${st.region}` : "#/world";
  if (location.hash === target) route(); else location.hash = target;
}

function closeDoc() {
  const back = st.docReturn || "#/world";
  if (location.hash === back) route(); else location.hash = back;
}

function updateTrail() {
  let s = `<a href="#/guide">GUIDE</a>`;
  if (st.view === "world" || st.view === "region" || st.view === "reader") s = `<a href="#/world">WORLD</a>`;
  if (st.region && ["region", "reader", "studio", "quest"].includes(st.view)) s += `<span>›</span><a href="#/region/${st.region}">${esc(st.regionIndex[st.region].name)}</a>`;
  if ((st.view === "reader" || st.view === "studio") && st.active) s += `<span>›</span><span style="opacity:.8">${esc(st.nodeIndex[st.active].name)}</span>`;
  else if (st.view === "paths" || st.view === "journey") s += `<span>›</span><span style="opacity:.8">JOURNEY</span>`;
  else if (st.view === "sources") s += `<span>›</span><span style="opacity:.8">SOURCES</span>`;
  else if (st.view === "challenge") s += `<span>›</span><span style="opacity:.8">CHALLENGE</span>`;
  else if (st.view === "mine") s += `<span>›</span><span style="opacity:.8">MY KNOWLEDGE</span>`;
  else if (st.view === "guide") {
    const ti = (typeof Guide !== "undefined" && Guide.trail) ? Guide.trail() : null;
    if (ti && ti.sub) s += `<span>›</span><span style="opacity:.8">${esc(ti.sub)}</span>`;
  }
  else if (st.view === "quest" && st.quest) {
    const q = st.data.quests[st.quest.i];
    s += `<span>›</span><span style="opacity:.8">JOURNEY ${st.quest.i + 1} · 站 ${st.quest.step + 1}/${q.steps.length}</span>`;
  }
  $("#trail").innerHTML = s;
}

/* ─────────────── 区域页头（DOM，编辑排版；与画布分工） ─────────────── */
function renderRegionHead(rid) {
  const r = st.regionIndex[rid];
  const nodes = st.nodes.filter((n) => n.region === rid);
  const vh = $("#view-head");
  vh.innerHTML = `
    <div class="vh-kicker" style="color:${r.wcolor}">REGION ${String(st.data.regions.indexOf(r) + 1).padStart(2, "0")} · ${esc(r.en || "")}</div>
    <h2 class="vh-title">${esc(r.name)}</h2>
    <p class="vh-desc">${esc(r.desc || "")}</p>
    <div class="vh-actions">
      <a class="txt-link" href="#/world">‹ 返回世界</a>
      ${r.doc ? `<a class="txt-link" href="#/doc/${encodeURIComponent(r.doc)}">↗ 打开原文档</a>` : ""}
    </div>`;
  $$(".vh-actions .txt-link", vh).forEach((a) => a.addEventListener("click", (e) => e.stopPropagation()));
}

/* ─────────────── 阅读纱幕（Layer 4 · 编辑式阅读面） ─────────────── */
function glyphSVG(type, color) {
  const s = `<svg viewBox="-17 -17 34 34" width="34" height="34" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">`;
  const body = {
    ring: `<circle r="10"/><circle r="3.4" fill="${color}" stroke="none" opacity=".5"/>`,
    filament: `<path d="M0 11 Q-9 0 -11 -11"/><path d="M0 11 Q0 0 0 -11"/><path d="M0 11 Q9 0 11 -11"/>`,
    crystal: `<path d="M0 -12 L9 0 L0 12 L-9 0 Z"/><path d="M0 -12 V12 M-9 0 H9" opacity=".45"/>`,
    hex: `<path d="M0 -11 L9.5 -5.5 L9.5 5.5 L0 11 L-9.5 5.5 L-9.5 -5.5 Z"/><circle r="3" fill="${color}" stroke="none" opacity=".45"/>`,
    strata: `<path d="M-10 -6 H10 M-8 0 H8 M-6 6 H6" stroke-width="2.6" opacity=".8"/>`,
    thread: `<path d="M-11 5 C-3 -12 3 12 11 -5"/><circle cx="-11" cy="5" r="1.6" fill="${color}" stroke="none"/><circle cx="11" cy="-5" r="1.6" fill="${color}" stroke="none"/>`,
    arc: `<path d="M8 -7 A10 10 0 1 0 8 7"/><circle cx="8" cy="7" r="1.8" fill="${color}" stroke="none"/>`,
    shard: `<path d="M-9 7 L-2 -12 L3 -3 L11 -8 L7 10 Z"/>`,
    rays: `<path d="M0 -4 V-12 M0 4 V12 M-4 0 H-12 M4 0 H12 M-3 -3 L-9 -9 M3 3 L9 9 M-3 3 L-9 9 M3 -3 L9 -9"/><circle r="2.6" fill="${color}" stroke="none"/>`,
  }[type] || `<circle r="8"/>`;
  return s + body + "</svg>";
}

function openNode(id) {
  const n = st.nodeIndex[id]; if (!n) return;
  st.active = id; st.read.add(id);
  const conns = (n.conn || []).filter((c) => st.nodeIndex[c.to]);
  const src = (n.src || []);
  const v = $("#veil");
  v.innerHTML = `
    <div class="veil-edge"></div><button class="veil-close" aria-label="关闭" data-close>✕</button>
    <div class="v-type" style="color:${TYPE[n.type].color}"><span class="v-glyph">${glyphSVG(n.glyph, TYPE[n.type].color)}</span>${TYPE[n.type].label} · KNOWLEDGE MARK</div>
    <h2 class="v-name">${esc(n.name)}</h2>
    <div class="v-region"><a href="#/region/${n.region}">${esc(st.regionIndex[n.region].name)}</a> &nbsp;·&nbsp; ${esc(n.doc)}</div>
    <p class="v-sum">${esc(n.summary)}</p>
    ${n.points ? `<div class="v-sec"><h5>关键要点 · GRADED NOTES</h5><ul class="v-points">${n.points.map((p) => `<li data-k="${p.includes("事实") ? "fact" : p.includes("风险") ? "risk" : "analysis"}">${marked.parse(p).replace(/^<p>|<\/p>$/g, "")}</li>`).join("")}</ul></div>` : ""}
    ${conns.length ? `<div class="v-sec"><h5>关联地标 · THREADS</h5><div class="v-conn">${conns.map((c) => `<button data-conn="${c.to}" title="${esc(c.label)}">${esc(st.nodeIndex[c.to].name)}<i>${esc(st.regionIndex[st.nodeIndex[c.to].region].name)}</i></button>`).join("")}</div></div>` : ""}
    ${src.length ? `<div class="v-sec"><h5>来源 · EVIDENCE</h5><div class="v-src">${src.map((s) => `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.l)} ↗</a>`).join("")}</div></div>` : ""}
    <button class="v-doc" data-doc="${esc(n.doc)}" data-anchor="${esc(n.docAnchor || "")}">↗ 在原文档中阅读完整研究</button>`;
  v.classList.add("open"); $("#veilmask").classList.add("open");
  v.scrollTop = 0;
  updateTrail();
}

/* ─────────────── 路径（Quest） ─────────────── */
function renderPaths() {
  showOverlay(`
    <div class="ov-en">GUIDED ROUTES · QUESTS</div>
    <h1 class="ov-title">八条路径</h1>
    <p class="ov-desc">研究里最值得追问的问题，按站串联。点击任意一条开始——每一站都会在世界里标出目标，读完即计入进度。</p>
    <div class="paths-list">${st.data.quests.map((q, i) => {
      const done = st.questDone[i] || new Set();
      return `
      <div class="path-row" data-quest="${i}" role="button" tabindex="0">
        <span class="path-num">${String(i + 1).padStart(2, "0")}</span>
        <span class="path-main">
          <span class="path-k">PATH ${String(i + 1).padStart(2, "0")} · ${q.steps.length} STATIONS${done.size ? ` · 已探索 ${done.size}/${q.steps.length}` : ""}</span>
          <h3>${esc(q.title)}</h3>
          <p>${esc(q.desc)}</p>
          <span class="quest-steps">${q.steps.map((sid, k) => `${k ? "<i>→</i>" : ""}<button data-qstep="${k}" data-quest="${i}">${esc(st.nodeIndex[sid] ? st.nodeIndex[sid].name : sid)}</button>`).join("")}</span>
        </span>
        <span class="path-go">开始 ›</span>
      </div>`;
    }).join("")}</div>`, "#E0B33C", "rgba(224,179,60,.14)");
}

function renderQuestBar() {
  if (!st.quest) return;
  const q = st.data.quests[st.quest.i];
  const done = st.questDone[st.quest.i] || new Set();
  const sid = q.steps[st.quest.step];
  const n = st.nodeIndex[sid];
  const complete = done.size >= q.steps.length;
  $("#qb-path").textContent = `PATH ${String(st.quest.i + 1).padStart(2, "0")} · ${q.title}`;
  $("#qb-progress").textContent = complete ? `✓ 路径完成 · ${done.size}/${q.steps.length} 站已探索` : `第 ${st.quest.step + 1}/${q.steps.length} 站 · 已探索 ${done.size}/${q.steps.length}`;
  $("#qb-target").innerHTML = complete ? `全部站点已学完，可退出旅程。` : `当前目标：<b>${esc(n ? n.name : sid)}</b> — <a href="#/node/${esc(sid)}">在 Studio 中学习 ›</a>`;
  $("#qb-prev").disabled = st.quest.step === 0;
  $("#qb-next").textContent = st.quest.step >= q.steps.length - 1 ? "结束路径" : "下一站 ›";
  $("#qb-next").disabled = false;
}

/* ─────────────── 来源（书目式排印） ─────────────── */
function renderSources() {
  const tiers = st.data.sources.tiers;
  let idx = 0;
  showOverlay(`
    <div class="ov-en">EVIDENCE LEDGER · SOURCE LIBRARY</div>
    <h1 class="ov-title">来源之径</h1>
    <p class="ov-desc">每个重要结论至少一个直接来源；社区讨论只用于发现问题，不作为事实依据。</p>
    <div class="ov-meta"><a class="txt-link" href="#/doc/10_Source_Library.md">↗ 完整来源库文档</a></div>
    <div class="biblio">${tiers.map((t) => `
      <div class="tier">
        <h3 style="color:${t.color}">${esc(t.name)} · ${st.data.sources.items.filter((s) => s.tier === t.id).length}</h3>
        <p class="td">${esc(t.desc)}</p>
        ${st.data.sources.items.filter((s) => s.tier === t.id).map((s) => `
          <div class="bib-line"><span class="bib-idx">${String(++idx).padStart(2, "0")}</span>
            <div class="bib-body"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ↗</a>
              <span class="bib-note">${esc(s.note)}</span><em>${esc(hostOf(s.url))}</em></div>
          </div>`).join("")}
      </div>`).join("")}</div>`, "#5A6B8C", "rgba(90,107,140,.12)");
}

function showOverlay(html, tone, wash) {
  const ov = $("#overlay");
  ov.style.setProperty("--tone", tone); ov.style.setProperty("--wash", wash);
  ov.innerHTML = `<div class="ov-inner">${html}</div>`;
  requestAnimationFrame(() => ov.classList.add("open"));
  ov.scrollTop = 0;
}

/* ─────────────── 原文 ─────────────── */
async function openDoc(file, anchor) {
  const meta = st.data.meta.docIndex.find((x) => x.file === file);
  $(".doc-bar h3").textContent = meta ? meta.label : file;
  $("#doc").classList.add("open");
  try {
    let md;
    if (window.RESEARCH_DOCS && window.RESEARCH_DOCS[file]) md = window.RESEARCH_DOCS[file];
    else { const r = await fetch(`../research/${encodeURIComponent(file)}`); md = await r.text(); }
    $(".doc-body").innerHTML = `<div class="doc-md">${marked.parse(md)}</div>`;
    if (anchor) {
      const target = $$(".doc-md h1,.doc-md h2,.doc-md h3", $("#doc")).find((x) => x.textContent.includes(anchor));
      if (target) { target.classList.add("doc-heading-target"); setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 120); }
    } else $(".doc-body").scrollTop = 0;
  } catch (e) { $(".doc-body").innerHTML = `<p>原文加载失败：${esc(e.message)}</p>`; }
}

/* ─────────────── 搜索（低语） ─────────────── */
function search(q) {
  if (!q.trim()) return [];
  const kw = q.trim().toLowerCase(), out = [];
  st.data.regions.forEach((r) => {
    if ((r.name + (r.en || "") + (r.desc || "")).toLowerCase().includes(kw))
      out.push({ kind: "region", id: r.id, title: r.name, tag: "区域", region: (r.en || "").toUpperCase(), excerpt: r.desc || "", score: 0 });
  });
  st.nodes.forEach((n) => {
    const hay = [n.name, n.summary, ...(n.points || [])].join(" ").toLowerCase();
    const i = hay.indexOf(kw);
    if (i >= 0) out.push({ kind: "node", id: n.id, title: n.name, tag: TYPE[n.type].label, region: st.regionIndex[n.region].name, excerpt: "…" + hay.slice(Math.max(0, i - 24), i + 76) + "…", score: n.name.toLowerCase().includes(kw) ? 1 : 2 });
  });
  st.data.meta.docIndex.forEach((d) => {
    if ((d.label + d.desc).toLowerCase().includes(kw)) out.push({ kind: "doc", id: d.file, title: d.label, tag: "原文档", region: d.desc, excerpt: d.desc, score: 3 });
  });
  st.data.sources.items.forEach((s) => {
    if ((s.label + s.note).toLowerCase().includes(kw)) out.push({ kind: "src", id: s.label, title: s.label, tag: "来源", region: s.note, excerpt: s.note, url: s.url, score: 4 });
  });
  return out.sort((a, b) => a.score - b.score).slice(0, 10);
}
function goResult(r) {
  $("#results").classList.remove("open");
  $("#searchinput").value = ""; st.selIdx = 0;
  if (r.kind === "node") location.hash = `#/node/${r.id}`;
  else if (r.kind === "region") location.hash = `#/region/${r.id}`;
  else if (r.kind === "doc") location.hash = `#/doc/${encodeURIComponent(r.id)}`;
  else window.open(r.url, "_blank", "noopener");
}
function renderResults(q) {
  const box = $("#results"), rs = search(q);
  st.selIdx = 0;
  if (!q.trim() || !rs.length) { box.classList.remove("open"); box.innerHTML = ""; return; }
  const hl = (s) => esc(s).replace(new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (m) => `<em>${m}</em>`);
  box.innerHTML = rs.map((r, i) => `<div class="res${i === 0 ? " sel" : ""}" data-ri="${i}" data-kind="${r.kind}"><div class="res-t">${hl(r.title)}</div><div class="res-m">${r.tag} · ${esc(r.region)}</div><div class="res-x">${esc(r.excerpt)}</div></div>`).join("");
  box.classList.add("open"); box._rs = rs;
  $$(".res", box).forEach((el) => el.addEventListener("click", () => goResult(box._rs[+el.dataset.ri])));
}

load();
