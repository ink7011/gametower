/* ═══════════════════════════════════════════════════════════════
   GAMETOWER LEARNING LAYER
   六空间学习系统：Home / World(复用) / Journey / Studio / Challenge / My
   状态模型：UNSEEN → EXPLORED → UNDERSTANDING → VERIFIED（本地持久化）
   学习元数据由 atlas.json 推导 + learning.json 人工标注（不虚构，缺则标注）
   ═══════════════════════════════════════════════════════════════ */
"use strict";

var Learn = (function () {
  const KEY = "gt.learn.v1";
  let LEARN = null;      // learning.json 内容
  let S = null;          // 学习者状态（持久化）
  const scrollMemo = {}; // 当前会话内 Studio 阅读位置（打开原文后恢复）

  /* ─────────────── 持久化 ─────────────── */
  function loadStore() {
    try { S = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch { S = blank(); }
    for (const k of Object.keys(blank())) if (!(k in S)) S[k] = blank()[k];
  }
  function blank() { return { nodes: {}, notes: {}, verif: {}, journeys: {}, gaps: {}, ch: {}, gapFrom: null, activeJourney: null, last: null, lastTs: 0 }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 隐私模式忽略 */ } }
  loadStore();

  /* ─────────────── 工具 ─────────────── */
  const firstSentence = (s) => (s || "").split(/(?<=[。！？])/)[0] || (s || "");
  const qOf = (qid) => (st.data.quests.find((x) => x.id === qid) || null);
  const journeyEn = (qid) => ((LEARN.journeys || []).find((j) => j.quest === qid) || null);

  /* 前置推导：入边中带「依赖/前提/基础」标签的关系（真实数据，不虚构） */
  function prereqsOf(id) {
    const out = [];
    st.data.nodes.forEach((m) => {
      if (m.id === id) return;
      (m.conn || []).forEach((c) => {
        if (c.to === id && /依赖|前提|基础|需要|根植/.test(c.label)) out.push({ node: m.id, label: c.label });
      });
    });
    return out;
  }
  function stateOf(id) {
    const rec = S.nodes[id]; if (!rec || !rec.e) return "UNSEEN";
    if (allVerified(id)) return "VERIFIED";
    if ((S.notes[id] || "").trim().length >= 40) return "UNDERSTANDING";
    return "EXPLORED";
  }
  function allVerified(id) {
    const n = st.nodeIndex[id]; if (!n || !(n.src || []).length) return false;
    const v = S.verif[id] || [];
    return (n.src || []).every((_, i) => v[i]);
  }
  function markExplored(id) {
    if (!S.nodes[id]) S.nodes[id] = {};
    S.nodes[id].e = Date.now();
    st.read.add(id);
    S.last = id; S.lastTs = Date.now();
  }
  function recordGap(nodeId, prereqId, label) {
    const k = nodeId + "/" + prereqId;
    if (!S.gaps[k]) S.gaps[k] = { node: nodeId, prereq: prereqId, label, ts: Date.now(), resolved: false };
    if (stateOf(prereqId) !== "UNSEEN") S.gaps[k].resolved = true;
  }
  /* Guide 路线插入前置时复用：记住返回点（刷新后仍可回到原概念） */
  function noteGapFrom(prereqId, fromId, label) {
    S.gapFrom = { prereq: prereqId, from: fromId, journey: st.quest ? st.data.quests[st.quest.i].id : null, label: label || "" };
    save();
  }
  function gapList() {
    return Object.values(S.gaps).filter((g) => !g.resolved && stateOf(g.prereq) === "UNSEEN");
  }

  /* 旅程阶段（推导 + learning.json 补充；缺失字段不虚构） */
  function stagesOf(q) {
    const en = journeyEn(q.id) || { stages: [] };
    return q.steps.map((sid, i) => {
      const n = st.nodeIndex[sid];
      const s = { node: sid, n, en: en.stages[i] || {} };
      return s;
    });
  }
  function jProgress(qid) {
    return S.journeys[qid] || { done: [], last: 0 };
  }
  function journeyDone(q) {
    const p = jProgress(q.id);
    return q.steps.every((sid) => p.done.includes(sid));
  }
  /* 推荐下一步：第一条未完成旅程的下一个未读站点 */
  function recommend() {
    for (const q of st.data.quests) {
      const p = jProgress(q.id);
      const idx = q.steps.findIndex((sid) => !p.done.includes(sid));
      if (idx >= 0) {
        const stg = stagesOf(q)[idx];
        return { q, idx, stg, reason: firstSentence(q.desc) };
      }
    }
    return null;
  }

  /* ─────────────── 空间注册 ─────────────── */
  function handles(p0) { return ["home", "journey", "challenge", "mine"].includes(p0); }
  function isSpace(v) { return ["home", "journey", "challenge", "mine"].includes(v); }

  function route(parts) {
    const p0 = parts[0];
    st.view = p0; st.active = null;
    if (p0 === "home") { st.quest = null; S.activeJourney = null; save(); renderHome(); }
    else if (p0 === "journey") renderJourney(parts[1], +parts[2] || 0);
    else if (p0 === "challenge") { st.quest = null; renderChallenge(parts[1]); }
    else if (p0 === "mine") { st.quest = null; renderMine(); }
    syncProgressUI();
  }

  /* ═══════════════ A. HOME ═══════════════ */
  function renderHome() {
    const cq = LEARN.coreQuestion || { q: st.data.meta.subtitle, note: "" };
    const rec = recommend();
    const gaps = gapList();
    const explored = Object.values(S.nodes).filter((x) => x.e).length;
    const understood = st.data.nodes.filter((n) => stateOf(n.id) === "UNDERSTANDING").length;
    const verified = st.data.nodes.filter((n) => stateOf(n.id) === "VERIFIED").length;
    const jdone = st.data.quests.filter(journeyDone).length;
    const lastN = S.last && st.nodeIndex[S.last] ? st.nodeIndex[S.last] : null;

    showOverlay(`
      <div class="ov-home">
        <div class="ov-en">GAME TOWER · LEARNING ENTRANCE · SHUAMONE</div>
        <h1 class="home-q">${esc(cq.q)}</h1>
        <p class="home-note">${esc(cq.note)}</p>

        <div class="home-rows">
          <div class="home-row">
            <span class="hr-k">01 · 推荐下一步</span>
            ${rec ? `
            <div class="hr-main">
              <h3><a href="#/node/${rec.stg.node}">${esc(rec.stg.n.name)}</a></h3>
              <p>${esc(rec.reason)}——先弄懂 <b>${esc(rec.stg.n.name)}</b>（第 ${rec.idx + 1}/${rec.q.steps.length} 站），它是这条旅程尚未走通的一环。</p>
              <p class="hr-path">旅程：<a href="#/journey/${rec.q.id}">${esc(rec.q.title)}</a></p>
            </div>` : `
            <div class="hr-main"><p>八条旅程已全部走完——去 <a href="#/challenge">Challenge</a> 检验独立判断，或在 <a href="#/mine">My Knowledge</a> 复习。</p></div>`}
          </div>

          <div class="home-row">
            <span class="hr-k">02 · 未解决的知识缺口</span>
            <div class="hr-main">
              ${gaps.length ? gaps.slice(0, 3).map((g) => `
                <p class="gap-line">缺前置 <b><a href="#/node/${g.prereq}">${esc(st.nodeIndex[g.prereq].name)}</a></b> — ${esc(g.label)}（<a href="#/journey/${(qByNode(g.node) || {}).id || ""}">返回旅程</a>）</p>`).join("")
              : `<p class="dim">暂无。缺口的产生方式：在 Studio 中打开一个概念，若它依赖尚未看过的前置概念，会记在这里。</p>`}
            </div>
          </div>

          <div class="home-row">
            <span class="hr-k">03 · 继续上次</span>
            <div class="hr-main">
              ${lastN ? `<p><a href="#/node/${lastN.id}">${esc(lastN.name)}</a> — ${esc(firstSentence(lastN.summary))}</p>`
                      : `<p class="dim">还没有学习记录。从上面「推荐下一步」开始。</p>`}
            </div>
          </div>

          <div class="home-row">
            <span class="hr-k">04 · 学习进度</span>
            <div class="hr-main">
              <p class="prog-line">看过 <b>${explored}</b>/${st.data.nodes.length} · 能讲 <b>${understood}</b> · 已核证 <b>${verified}</b> · 旅程完成 <b>${jdone}</b>/${st.data.quests.length}</p>
              <p class="dim">「看过」不等于「理解」：理解需要你写出自己的解释，核证需要逐条核对一手来源。</p>
            </div>
          </div>
        </div>

        <div class="home-foot">
          <a class="txt-link" href="#/world">进入世界地图 ›</a>
          <a class="txt-link" href="#/journey">浏览全部旅程 ›</a>
          <a class="txt-link" href="#/challenge">Challenge ›</a>
          <a class="txt-link" href="#/mine">My Knowledge ›</a>
        </div>
      </div>`, "#32648C", "rgba(50,100,140,.10)");
  }
  function qByNode(nodeId) {
    for (const q of st.data.quests) if (q.steps.includes(nodeId)) return q;
    return null;
  }

  /* ═══════════════ C. JOURNEY ═══════════════ */
  function renderJourney(qid, step) {
    if (!qid) return journeyIndex();
    const q = qOf(qid); if (!q) return journeyIndex();
    const p = jProgress(qid);
    S.activeJourney = qid; save();
    st.quest = { i: st.data.quests.indexOf(q), step: Math.min(step || p.last || 0, q.steps.length - 1) };
    const stgs = stagesOf(q);
    const doneN = q.steps.filter((sid) => p.done.includes(sid)).length;
    const complete = doneN >= q.steps.length;

    showOverlay(`
      <div class="ov-journey">
        <div class="ov-en">JOURNEY ${String(st.data.quests.indexOf(q) + 1).padStart(2, "0")} · ADAPTIVE LEARNING PATH</div>
        <h1 class="ov-title">${esc(q.title)}</h1>
        <p class="ov-desc"><b>学习目标：</b>${esc(firstSentence(q.desc))}${firstSentence(q.desc) !== q.desc ? esc(q.desc.replace(firstSentence(q.desc), "")) : ""}</p>
        <div class="ov-meta">
          <span>${doneN}/${q.steps.length} 站完成</span>
          <a class="txt-link" href="#/journey">‹ 全部旅程</a>
          <a class="txt-link" href="#/home">‹ 首页</a>
        </div>

        <div class="milestones">
          ${stgs.map((s, i) => {
            const stt = stateOf(s.node);
            const isPrereq = (s.en.prereq || []);
            return `
            <div class="ms ${stt !== "UNSEEN" ? "seen" : ""} ${st.quest.step === i ? "cur" : ""}">
              <div class="ms-line"><span class="ms-dot s-${stt.toLowerCase()}">${{ unseen: "○", explored: "◐", understanding: "◉", verified: "●" }[stt.toLowerCase()]}</span></div>
              <div class="ms-body">
                <div class="ms-k">STATION ${String(i + 1).padStart(2, "0")} · ${esc(TYPE[s.n.type].label)} · ${{ unseen: "未看", explored: "看过", understanding: "能讲", verified: "已核证" }[stt.toLowerCase()]}</div>
                <h3><a href="#/node/${s.node}">${esc(s.n.name)}</a></h3>
                <p class="ms-goal">${esc(firstSentence(s.n.summary))}</p>
                ${i > 0 ? `<p class="ms-why">${s.en.why ? `为什么这一站接在上一站后：${esc(s.en.why)}` : `<span class="dim">为什么接续：研究数据中两站之间没有标注直接关系。</span>`}</p>` : ""}
                ${isPrereq.length ? `<p class="ms-pre">前置：${isPrereq.map((x) => `<a href="#/node/${x}">${esc(st.nodeIndex[x].name)}</a>`).join(" · ")}</p>` : ""}
                <div class="ms-act"><a class="txt-link" href="#/node/${s.node}">进入 Studio 学习 ›</a></div>
              </div>
            </div>`;
          }).join("")}
        </div>

        ${complete ? `
        <div class="journey-done">
          <p><b>✓ 旅程完成。</b>理解 ≠ 读完——现在用你自己的话接受检验：</p>
          <a class="txt-link" href="#/challenge">进入 Challenge · Boss Mode ›</a>
        </div>` : `
        <div class="journey-done dim"><p>走完全部站点后，这里会出现 Challenge 检验入口。</p></div>`}
      </div>`, "#C9962E", "rgba(201,150,46,.12)");
    save();
  }

  function journeyIndex() {
    st.quest = null; st.view = "journey";
    showOverlay(`
      <div class="ov-journey">
        <div class="ov-en">JOURNEYS · EIGHT LEARNING OBJECTIVES</div>
        <h1 class="ov-title">八条学习旅程</h1>
        <p class="ov-desc">每条旅程是一个学习目标，不是一个景点清单。按站推进，每一站都会问「为什么这一站接在上一站后」。</p>
        <div class="paths-list">
        ${st.data.quests.map((q, i) => {
          const p = jProgress(q.id);
          const doneN = q.steps.filter((sid) => p.done.includes(sid)).length;
          const stts = q.steps.map(stateOf);
          return `
          <div class="path-row">
            <span class="path-num">${String(i + 1).padStart(2, "0")}</span>
            <span class="path-main">
              <span class="path-k">JOURNEY ${String(i + 1).padStart(2, "0")} · ${doneN}/${q.steps.length} STATIONS ${doneN >= q.steps.length ? "· ✓ 完成" : ""}</span>
              <h3><a href="#/journey/${q.id}">${esc(q.title)}</a></h3>
              <p>${esc(q.desc)}</p>
              <span class="journey-states">${stts.map((s) => `<i class="s-${s.toLowerCase()}" title="${s}">${{ unseen: "○", explored: "◐", understanding: "◉", verified: "●" }[s.toLowerCase()]}</i>`).join("")}</span>
            </span>
            <span class="path-go"><a href="#/journey/${q.id}">${doneN ? "继续 ›" : "开始 ›"}</a></span>
          </div>`;
        }).join("")}
        </div>
      </div>`, "#C9962E", "rgba(201,150,46,.12)");
  }

  /* ═══════════════ D. KNOWLEDGE STUDIO ═══════════════ */
  function enterStudio(id, prevHash) {
    const n = st.nodeIndex[id]; if (!n) { location.hash = "#/world"; return; }
    /* 从世界/区域地图点进来 = 一次独立探索，不承接旧旅程上下文 */
    const fromMap = /^#\/(world|region|sources)\b/.test(prevHash || "");
    if (fromMap) st.quest = null;
    st.view = "studio";
    st.region = n.region;
    st.active = id;
    st.regionZ = zFor(st.regionIndex[n.region]);
    /* 刷新后恢复旅程上下文（旅程进度在 localStorage 里）；地图来的独立探索不恢复 */
    if (!st.quest && !fromMap && S.activeJourney && qOf(S.activeJourney)) {
      const q = qOf(S.activeJourney);
      st.quest = { i: st.data.quests.indexOf(q), step: jProgress(q.id).last || 0 };
    }
    /* 回到缺口来源节点时，结束「暂离」上下文（旅程本身不清除） */
    if (S.gapFrom && S.gapFrom.from === id) { S.gapFrom = null; save(); }
    markExplored(id);
    /* 旅程上下文：若正在旅程中且本站属于该旅程，标记完成 */
    let journeyCtx = null;
    if (st.quest) {
      const q = st.data.quests[st.quest.i];
      const si = q.steps.indexOf(id);
      if (si >= 0) {
        const p = jProgress(q.id);
        if (!p.done.includes(id)) p.done.push(id);
        p.last = Math.min(si + 1, q.steps.length - 1);
        S.journeys[q.id] = p;
        (st.questDone[st.quest.i] = st.questDone[st.quest.i] || new Set()).add(id);
        st.quest.step = p.last;
        journeyCtx = { q, si };
      }
    }
    save();
    const r = st.regionIndex[n.region];
    fly(r.wx, r.wy, st.regionZ);
    renderStudio(n, journeyCtx, prevHash);
    renderQuestBar();
  }

  function renderStudio(n, journeyCtx, prevHash) {
    const panel = $("#studio");
    const notes = (LEARN.studioNotes || {})[n.id] || {};
    const prereqs = prereqsOf(n.id);
    const conns = (n.conn || []).filter((c) => st.nodeIndex[c.to]);
    const appConns = conns.filter((c) => ["company", "product"].includes(st.nodeIndex[c.to].type));
    const riskPts = (n.points || []).filter((p) => p.includes("风险"));
    const factPts = (n.points || []).filter((p) => !p.includes("风险"));
    const src = n.src || [];
    const vstate = stateOf(n.id);
    const verif = S.verif[n.id] || [];

    /* 缺口检测：未看过的前置概念 */
    const gapItems = prereqs.filter((p) => stateOf(p.node) === "UNSEEN");
    gapItems.forEach((g) => recordGap(n.id, g.node, g.label));
    if (gapItems.length) save();

    /* 旅程上下文条 */
    let ctxHtml = `<a href="#/region/${n.region}">${esc(st.regionIndex[n.region].name)}</a>`;
    if (journeyCtx) {
      const q = journeyCtx.q;
      ctxHtml += ` <span class="ctx-sep">·</span> <a href="#/journey/${q.id}">JOURNEY ${String(st.data.quests.indexOf(q) + 1).padStart(2, "0")}</a> <span class="ctx-sep">·</span> 第 ${journeyCtx.si + 1}/${q.steps.length} 站
        <span class="ctx-nav">
          ${journeyCtx.si > 0 ? `<a href="#/node/${q.steps[journeyCtx.si - 1]}">‹ 上一站</a>` : ""}
          ${journeyCtx.si < q.steps.length - 1 ? `<a href="#/node/${q.steps[journeyCtx.si + 1]}">下一站 ›</a>` : `<a href="#/journey/${q.id}">旅程完成 ↗</a>`}
        </span>`;
    } else if (st.quest) {
      const q = st.data.quests[st.quest.i];
      ctxHtml += ` <span class="ctx-sep">·</span> 暂离 <a href="#/journey/${q.id}">JOURNEY ${String(st.quest.i + 1).padStart(2, "0")}</a> 主线
        <span class="ctx-nav"><a href="#/journey/${q.id}">返回原旅程 ›</a></span>`;
    }

    const sec = (k, title, inner) => inner ? `
      <details class="s-sec ${k}" ${k === "a" || k === "b" ? "open" : ""}>
        <summary><span class="s-k">${title}</span></summary>
        <div class="s-sec-body">${inner}</div>
      </details>` : "";

    const missing = (what) => `<div class="s-missing">研究数据未覆盖${esc(what)}——本节标注为缺失，不做虚构。</div>`;

    /* 理解检验 */
    const note = S.notes[n.id] || "";
    const checkHtml = `
      <details class="s-sec g" open>
        <summary><span class="s-k">UNDERSTANDING CHECK · 用你的话解释</span></summary>
        <div class="s-sec-body">
          <p class="s-check-q">不合上页面，你能向别人解释「${esc(n.name)}」解决什么问题、它依赖什么、边界在哪吗？写下你的版本（40 字以上计为「能讲」）：</p>
          <textarea id="s-note" placeholder="用自己的话解释，不要复制原文……">${esc(note)}</textarea>
          <div class="s-check-bar">
            <button class="s-btn" id="s-save">保存解释</button>
            <span id="s-note-state">${note.trim().length >= 40 ? "◉ 已能讲（UNDERSTANDING）" : note.trim() ? "已保存草稿（40 字以上计为能讲）" : ""}</span>
          </div>
        </div>
      </details>`;

    /* 证据核证 */
    const evHtml = src.length ? `
      <div class="s-verify">
        ${src.map((s, i) => `
        <label class="s-ev"><input type="checkbox" data-vi="${i}" ${verif[i] ? "checked" : ""}>
          <span><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.l)} ↗</a> <em>${esc(hostOf(s.u))}</em></span></label>`).join("")}
        <p class="dim">${allVerified(n.id) ? "● 全部一手来源已核对（VERIFIED）" : "逐条打开并核对后勾选——全部核对才会计为「已核证」。读完不等于核证。"}</p>
      </div>` : missing("本节的一手来源");

    panel.innerHTML = `
      <div class="s-top">
        <button class="txt-link" id="s-back">‹ 返回</button>
        <div class="s-ctx">${ctxHtml}</div>
        <span class="s-state s-${vstate.toLowerCase()}">${{ unseen: "○ UNSEEN", explored: "◐ EXPLORED", understanding: "◉ UNDERSTANDING", verified: "● VERIFIED" }[vstate.toLowerCase()]}</span>
      </div>
      <div class="s-scroll"><article class="s-body">
        <div class="s-kicker" style="color:${TYPE[n.type].color}"><span class="v-glyph">${glyphSVG(n.glyph, TYPE[n.type].color)}</span>${esc(TYPE[n.type].label)} · ${esc(n.doc)}</div>
        <h1 class="s-name">${esc(n.name)}</h1>

        ${S.gapFrom && S.gapFrom.prereq === n.id ? `
        <div class="s-return">
          因知识缺口暂离主线 · <a href="#/node/${S.gapFrom.from}">回到 ${esc(st.nodeIndex[S.gapFrom.from].name)} ›</a>
          ${S.gapFrom.journey ? `<span class="ctx-sep">·</span><a href="#/journey/${S.gapFrom.journey}">返回原旅程 ›</a>` : ""}
        </div>` : ""}

        ${gapItems.length ? `
        <div class="s-gap">
          <h6>知识缺口 · 为什么先补前置</h6>
          ${gapItems.map((g) => `
          <p>本概念<b>${esc(g.label)}</b>——你可能缺少前置概念 <b><a href="#/node/${g.node}">${esc(st.nodeIndex[g.node].name)}</a></b>。
          <a class="txt-link s-gap-go" href="#/node/${g.node}" data-gap-prereq="${g.node}" data-gap-from="${n.id}">先学它 ›</a>
          <span class="dim">（学完会记住返回点，旅程不会被带偏）</span></p>`).join("")}
        </div>` : ""}

        ${sec("a", "ORIENTATION · 这个概念回答什么问题", `<p class="s-sum">${esc(n.summary)}</p>`)}
        ${sec("b", "INTUITION · 直觉解释", notes.intuition ? `<p>${marked.parse(notes.intuition)}</p>` : missing("直觉化解释"))}
        ${sec("b2", "FOUNDATION · 前置概念", prereqs.length ? `<div class="s-pre">${prereqs.map((p) => `<a href="#/node/${p.node}">${esc(st.nodeIndex[p.node].name)}</a><i>${esc(p.label)}</i>`).join("")}</div>` : missing("明确的前置关系"))}
        ${typeof Guide !== "undefined" ? '<div id="g-teach"></div>' : ""}
        ${sec("c", "MECHANISM · 它实际如何运作", factPts.length ? `<ul class="v-points">${factPts.map((p) => `<li data-k="${p.includes("事实") ? "fact" : "analysis"}">${marked.parse(p).replace(/^<p>|<\/p>$/g, "")}</li>`).join("")}</ul>` : "")}
        ${sec("d", "APPLICATION · 真实公司与场景", appConns.length ? `<div class="s-pre">${appConns.map((c) => `<a href="#/node/${c.to}">${esc(st.nodeIndex[c.to].name)}</a><i>${esc(c.label)}</i>`).join("")}</div>` : "")}
        ${sec("e", "CONNECTIONS · 关联与关系", conns.length ? `<div class="s-pre">${conns.map((c) => `<a href="#/node/${c.to}">${esc(st.nodeIndex[c.to].name)}</a><i>${esc(c.label)}</i>`).join("")}</div>` : "")}
        ${sec("f", "EVIDENCE · 证据核证", evHtml)}
        ${sec("g2", "LIMITATIONS · 边界与争议", riskPts.length ? `<ul class="v-points">${riskPts.map((p) => `<li data-k="risk">${marked.parse(p).replace(/^<p>|<\/p>$/g, "")}</li>`).join("")}</ul>` : missing("明确的边界/争议记录"))}
        ${checkHtml}
        ${nextDiscovery(n, journeyCtx)}
        <div class="s-foot"><button class="txt-link" data-doc="${esc(n.doc)}" data-anchor="${esc(n.docAnchor || "")}" id="s-doc">↗ 在原文档中阅读完整研究（保留当前阅读位置）</button></div>
      </article></div>`;
    panel.hidden = false;
    const scrollEl = panel.querySelector(".s-scroll");
    /* 从原文返回时恢复阅读位置；其它来源从顶部开始 */
    scrollEl.scrollTop = (prevHash && prevHash.startsWith("#/doc/")) ? (scrollMemo[n.id] || 0) : 0;
    scrollEl.addEventListener("scroll", () => { scrollMemo[n.id] = scrollEl.scrollTop; });

    /* 事件 */
    $("#s-back").addEventListener("click", closeStudio);
    $("#s-save").addEventListener("click", () => {
      const t = $("#s-note").value;
      S.notes[n.id] = t;
      if (t.trim().length >= 40) { if (!S.nodes[n.id]) S.nodes[n.id] = {}; S.nodes[n.id].u = Date.now(); }
      save();
      $("#s-note-state").textContent = t.trim().length >= 40 ? "◉ 已能讲（UNDERSTANDING）" : "已保存草稿（40 字以上计为能讲）";
      syncProgressUI();
    });
    $$(".s-ev input", panel).forEach((cb) => cb.addEventListener("change", () => {
      const v = S.verif[n.id] = S.verif[n.id] || [];
      v[+cb.dataset.vi] = cb.checked;
      save(); syncProgressUI();
    }));
    const docBtn = $("#s-doc");
    if (docBtn) docBtn.addEventListener("click", (e) => {
      e.preventDefault();
      location.hash = `#/doc/${encodeURIComponent(n.doc)}${n.docAnchor ? "/" + encodeURIComponent(n.docAnchor) : ""}`;
    });
    /* 缺口前置跳转：记住来源节点与旅程，刷新后也能返回 */
    $$(".s-gap-go", panel).forEach((a) => a.addEventListener("click", () => {
      S.gapFrom = { prereq: a.dataset.gapPrereq, from: a.dataset.gapFrom, journey: st.quest ? st.data.quests[st.quest.i].id : null };
      save();
    }));
    /* Guide 教学面板 + 「我不明白」 + 路线返回条 */
    if (typeof Guide !== "undefined" && Guide.mountStudio) Guide.mountStudio(n);
    bindDocLinks(panel);
    updateTrail();
  }

  function nextDiscovery(n, journeyCtx) {
    let target = null, why = "";
    if (journeyCtx) {
      const q = journeyCtx.q;
      const nxt = q.steps[journeyCtx.si + 1];
      if (nxt) { target = nxt; why = "旅程的下一站" + ((stagesOf(q)[journeyCtx.si + 1].en || {}).why ? `：${stagesOf(q)[journeyCtx.si + 1].en.why}` : ""); }
    }
    if (!target) {
      const cand = (n.conn || []).map((c) => st.nodeIndex[c.to]).find((m) => m && stateOf(m.id) === "UNSEEN");
      if (cand) { target = cand.id; why = (n.conn.find((c) => c.to === cand.id) || {}).label || "关联概念尚未探索"; }
    }
    if (!target) return `<div class="s-sec nx"><div class="s-sec-body"><p class="dim">相连概念均已探索。可去 <a href="#/challenge">Challenge</a> 检验独立判断。</p></div></div>`;
    return `
      <details class="s-sec nx" open>
        <summary><span class="s-k">NEXT DISCOVERY · 下一步学什么</span></summary>
        <div class="s-sec-body">
          <p><a href="#/node/${target}"><b>${esc(st.nodeIndex[target].name)}</b></a> — ${esc(why)}</p>
        </div>
      </details>`;
  }

  function closeStudio() {
    let target;
    if (st.quest) target = `#/journey/${st.data.quests[st.quest.i].id}`;
    else target = st.region ? `#/region/${st.region}` : "#/home";
    if (location.hash === target) route(); else location.hash = target;
  }

  /* 原文返回：doc 关闭回到 studio 的 hash（由 route 的 docReturn 机制处理） */
  function bindDocLinks(root) {
    $$("[data-doc]", root).forEach((b) => {
      if (b.id === "s-doc") return;
      b.addEventListener("click", (e) => {
        e.preventDefault();
        location.hash = `#/doc/${encodeURIComponent(b.dataset.doc)}${b.dataset.anchor ? "/" + encodeURIComponent(b.dataset.anchor) : ""}`;
      });
    });
  }

  /* ═══════════════ E. CHALLENGE ═══════════════ */
  function renderChallenge(cid) {
    if (!cid) {
      showOverlay(`
        <div class="ov-ch">
          <div class="ov-en">CHALLENGE · BOSS MODE · INDEPENDENT REASONING</div>
          <h1 class="ov-title">检验场</h1>
          <p class="ov-desc">读完不等于会判断。这里不给选择题：每个挑战都是研究数据里有真实争议的问题，你要在证据边界内形成自己的结论。竞争性假设、正反证据与不确定性都会摆在明面上。</p>
          <div class="paths-list">
          ${LEARN.challenges.map((c, i) => {
            const a = S.ch[c.id];
            return `
            <div class="path-row">
              <span class="path-num">${String(i + 1).padStart(2, "0")}</span>
              <span class="path-main">
                <span class="path-k">CHALLENGE ${String(i + 1).padStart(2, "0")} · ${a ? (a.a ? "✓ 已写下结论" : "有草稿") : "未开始"} · 证据 ${c.evidence.length} 个节点</span>
                <h3><a href="#/challenge/${c.id}">${esc(c.prompt)}</a></h3>
              </span>
              <span class="path-go"><a href="#/challenge/${c.id}">${a ? "继续 ›" : "开始 ›"}</a></span>
            </div>`;
          }).join("")}
          </div>
        </div>`, "#B35050", "rgba(179,80,80,.10)");
      return;
    }
    const c = LEARN.challenges.find((x) => x.id === cid); if (!c) return renderChallenge();
    const a = S.ch[cid] || {};
    showOverlay(`
      <div class="ov-ch">
        <div class="ov-en">CHALLENGE · ${esc(cid.toUpperCase())}</div>
        <h1 class="ov-title ch-prompt">${esc(c.prompt)}</h1>
        <div class="ov-meta"><a class="txt-link" href="#/challenge">‹ 全部挑战</a></div>
        <p class="ov-desc"><b>聚焦：</b>${esc(c.focus)}</p>

        <div class="ch-hyp">
          <div class="hyp"><h6>竞争性假设 A</h6><p>${esc(c.hypotheses[0])}</p></div>
          <div class="hyp"><h6>竞争性假设 B</h6><p>${esc(c.hypotheses[1])}</p></div>
        </div>

        <div class="ch-ev">
          <h6>证据节点 · 点击进入 Studio 查看与核证</h6>
          ${c.evidence.map((nid) => {
            const n = st.nodeIndex[nid];
            if (!n) return "";
            const s = stateOf(nid);
            return `<a class="ch-ev-node" href="#/node/${nid}"><span class="s-${s.toLowerCase()}">${{ unseen: "◇", explored: "◐", understanding: "◉", verified: "●" }[s.toLowerCase()]}</span> ${esc(n.name)} <i>${esc(TYPE[n.type].label)} · ${esc(firstSentence(n.summary))}</i></a>`;
          }).join("")}
        </div>

        <div class="ch-answer">
          <h6>你的初步结论（含不确定性声明）</h6>
          <textarea id="ch-note" placeholder="我倾向于假设 …，因为 …；但我仍然不确定 …，需要 …证据才能确认。">${esc(a.a || "")}</textarea>
          <div class="s-check-bar">
            <button class="s-btn" id="ch-save">保存结论</button>
            <span id="ch-note-state">${a.ts ? "✓ 已保存 · 可在 My Knowledge 查看" : ""}</span>
          </div>
          <p class="dim">结论只保存在本机。好的结论 = 立场 + 依据 + 不确定性，三者缺一不可。</p>
        </div>
      </div>`, "#B35050", "rgba(179,80,80,.10)");
    $("#ch-save").addEventListener("click", () => {
      S.ch[cid] = { a: $("#ch-note").value, ts: Date.now() };
      save();
      $("#ch-note-state").textContent = "✓ 已保存 · 可在 My Knowledge 查看";
      syncProgressUI();
    });
  }

  /* ═══════════════ F. MY KNOWLEDGE ═══════════════ */
  function renderMine() {
    st.quest = null;
    const by = (s) => st.data.nodes.filter((n) => stateOf(n.id) === s);
    const seen = by("EXPLORED"), und = by("UNDERSTANDING"), ver = by("VERIFIED");
    const gaps = gapList();
    const chs = Object.entries(S.ch);
    const notes = Object.entries(S.notes).filter(([, t]) => t.trim());

    showOverlay(`
      <div class="ov-mine">
        <div class="ov-en">MY KNOWLEDGE · PERSISTENT LEARNING RECORD</div>
        <h1 class="ov-title">我的研究档案</h1>
        <p class="ov-desc">全部数据保存在本机浏览器（localStorage），刷新可恢复，不上传任何服务器。</p>

        <div class="mine-sec"><h6>足迹 · ${seen.length + und.length + ver.length} 个节点被探索过</h6>
          <div class="s-pre">${st.data.nodes.filter((n) => stateOf(n.id) !== "UNSEEN").map((n) => `<a href="#/node/${n.id}" class="m-${stateOf(n.id).toLowerCase()}">${esc(n.name)}</a>`).join("") || '<span class="dim">暂无</span>'}</div>
          <p class="dim">图例：看过 ◐ · 能讲 ◉ · 已核证 ●</p>
        </div>

        <div class="mine-sec"><h6>我的解释 · ${notes.length} 条</h6>
          ${notes.length ? notes.map(([id, t]) => `
            <div class="mine-note"><b><a href="#/node/${id}">${esc(st.nodeIndex[id].name)}</a></b><p>${esc(t)}</p></div>`).join("")
          : `<p class="dim">还没有。在 Studio 的「理解检验」里写下你的解释。</p>`}
        </div>

        <div class="mine-sec"><h6>知识缺口 · ${gaps.length} 个未解决</h6>
          ${gaps.length ? gaps.map((g) => `<p>· <a href="#/node/${g.node}">${esc(st.nodeIndex[g.node].name)}</a> 依赖 <a href="#/node/${g.prereq}">${esc(st.nodeIndex[g.prereq].name)}</a>（${esc(g.label)}）</p>`).join("") : `<p class="dim">暂无。</p>`}
        </div>

        <div class="mine-sec"><h6>已核证声明 · ${ver.length} 个节点</h6>
          ${ver.length ? `<div class="s-pre">${ver.map((n) => `<a href="#/node/${n.id}">${esc(n.name)}</a>`).join("")}</div>` : `<p class="dim">暂无。在 Studio 的 EVIDENCE 节逐条核对一手来源。</p>`}
        </div>

        <div class="mine-sec"><h6>旅程记录</h6>
          ${st.data.quests.map((q) => {
            const p = jProgress(q.id);
            const d = q.steps.filter((s) => p.done.includes(s)).length;
            return `<p>· <a href="#/journey/${q.id}">${esc(q.title)}</a> — ${d}/${q.steps.length} 站</p>`;
          }).join("")}
        </div>

        <div class="mine-sec"><h6>挑战结论 · ${chs.length} 条</h6>
          ${chs.length ? chs.map(([cid, a]) => {
            const c = LEARN.challenges.find((x) => x.id === cid);
            return `<div class="mine-note"><b><a href="#/challenge/${cid}">${esc(c ? c.prompt : cid)}</a></b><p>${esc((a.a || "").slice(0, 200))}${(a.a || "").length > 200 ? "…" : ""}</p></div>`;
          }).join("") : `<p class="dim">暂无。去 <a href="#/challenge">Challenge</a> 写下你的第一个结论。</p>`}
        </div>

        <div class="mine-sec"><h6>复习候选 · 能讲但未核证</h6>
          ${und.length ? `<div class="s-pre">${und.map((n) => `<a href="#/node/${n.id}">${esc(n.name)}</a>`).join("")}</div>` : `<p class="dim">暂无。</p>`}
        </div>

        <div class="mine-foot"><button class="txt-link" id="mine-reset">清除全部本地学习记录</button></div>
      </div>`, "#5A6B8C", "rgba(90,107,140,.12)");
    $("#mine-reset").addEventListener("click", () => {
      if (!confirm("清除全部学习记录（足迹/解释/核证/旅程/挑战结论）？此操作不可撤销。")) return;
      localStorage.removeItem(KEY); S = blank(); save();
      st.read = new Set(); st.questDone = {};
      renderMine(); syncProgressUI();
    });
  }

  /* ─────────────── ESC / 关闭语义 ─────────────── */
  function onEscape() {
    if (st.view === "studio") { closeStudio(); return true; }
    if (st.view === "home") { location.hash = "#/world"; return true; }
    if (st.view === "journey") { location.hash = st.quest ? `#/journey/${st.data.quests[st.quest.i].id}` : "#/home"; return true; }
    if (st.view === "challenge" || st.view === "mine") { location.hash = "#/home"; return true; }
    return false;
  }

  /* ─────────────── 顶栏进度徽标 ─────────────── */
  function syncProgressUI() {
    const seen = Object.values(S.nodes).filter((x) => x.e).length;
    const el = $("#nav-progress");
    if (el) el.textContent = `${seen}/${st.data.nodes.length}`;
  }

  function init(data) {
    LEARN = data;
    syncProgressUI();
  }

  /* 供 Guide 导出 / 导入完整学习进度 */
  function dump() { return S; }
  function restore(o) {
    if (!o || typeof o !== "object") return;
    S = Object.assign(blank(), o);
    save();
    st.read = new Set(Object.keys(S.nodes).filter((id) => S.nodes[id] && S.nodes[id].e));
    st.questDone = {};
    (st.data.quests || []).forEach((q, i) => { const p = S.journeys[q.id]; if (p && p.done) st.questDone[i] = new Set(p.done); });
    syncProgressUI();
  }

  return { handles, isSpace, route, enterStudio, closeStudio, onEscape, stateOf, markExplored, init,
    /* Guide 集成接口 */
    prereqsOf, gapList, jProgress, noteGapFrom,
    continueInfo: () => ({ last: S.last, lastTs: S.lastTs, activeJourney: S.activeJourney }),
    dump, restore };
})();
