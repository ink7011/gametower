/* ═══════════════════════════════════════════════════════════════
   GAMETOWER GUIDE · LEARNING NAVIGATOR (v3.1)
   回答四问：你想弄懂什么 / 你已经知道什么 / 接下来学什么 / 为什么
   组成：
   · 学习者画像（本地持久化，可编辑，引用现有节点不复制知识库）
   · 学习导航器（已验证前置 → 旅程站序 → 显式不确定性，绝不虚构路线）
   · 四种讲法（知识桥 / 通用解释 / 故事 / 跨域），八要素结构
   · 「我不明白」持久动作 + 六种困难处置
   · 规则推荐引擎（透明规则，不冒充语义理解）
   数据纪律：教学内容只从研究原文/图谱推导；缺失标注缺失。
   架构预留： teaching 层接口稳定，未来可替换为 LLM 驱动实现。
   ═══════════════════════════════════════════════════════════════ */
"use strict";

var Guide = (function () {
  const PKEY = "gt.profile.v1";
  const MODES = [
    { id: "bridge",    label: "知识桥",   en: "KNOWLEDGE BRIDGE" },
    { id: "universal", label: "通用解释", en: "UNIVERSAL EXPLANATION" },
    { id: "story",     label: "故事",     en: "STORY MODE" },
    { id: "cross",     label: "跨域连接", en: "CROSS-DOMAIN" },
  ];
  let LEARN = null;  // learning.json（含 guide 标注）
  let P = null;      // 学习者画像（持久化）
  let curId = null;  // 当前 Studio 节点
  let curMode = null;// 当前教学模式（会话内）
  const _docCache = {};
  const _secCache = {};

  /* ─────────────── 画像持久化 ─────────────── */
  function blankProfile() {
    return {
      known_topics: [],
      unknown_topics: [],
      learning_goals: [],       // [{text, node|null, ts}]
      preferred_explanation_modes: MODES.map((m) => m.id),
      learning_history: [],     // [{ts, kind, node, detail}]
      current_goal: null,       // {text, node|null, ts}
      route: null,              // {target, plan[], source, inserted[], ts}
      difficulties: {},         // {nodeId: {kind, ts, count, lastResolution}}
      adaptations: [],          // [{ts, inserted, reason}]
    };
  }
  function loadP() {
    try { P = JSON.parse(localStorage.getItem(PKEY)) || blankProfile(); } catch { P = blankProfile(); }
    const b = blankProfile();
    for (const k of Object.keys(b)) if (!(k in P)) P[k] = b[k];
  }
  function saveP() { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch { /* 隐私模式忽略 */ } }
  function hist(kind, node, detail) {
    P.learning_history.unshift({ ts: Date.now(), kind, node, detail });
    if (P.learning_history.length > 200) P.learning_history.length = 200;
    saveP();
  }
  loadP();

  /* ─────────────── 工具 ─────────────── */
  const esc2 = (s) => esc(s);
  const firstSentence = (s) => (s || "").split(/(?<=[。！？])/)[0] || (s || "");
  const nameOf = (id) => (st.nodeIndex[id] ? st.nodeIndex[id].name : id);
  const stateOf = (id) => (typeof Learn !== "undefined" ? Learn.stateOf(id) : "UNSEEN");
  const prereqsOf = (id) => (typeof Learn !== "undefined" ? Learn.prereqsOf(id) : []);
  const gapList = () => (typeof Learn !== "undefined" ? Learn.gapList() : []);

  function journeyOf(nodeId) {
    for (const q of st.data.quests) {
      const idx = q.steps.indexOf(nodeId);
      if (idx >= 0) return { q, idx };
    }
    return null;
  }
  function stationWhy(qid, i) {
    const en = (LEARN.journeys || []).find((j) => j.quest === qid);
    return en && en.stages[i] ? en.stages[i] : {};
  }
  function goalsWithNode() { return P.learning_goals.filter((g) => g.node && st.nodeIndex[g.node]); }

  /* ─────────────── 研究原文解析（教学素材，只用已写内容） ─────────────── */
  async function getDoc(file) {
    if (window.RESEARCH_DOCS && window.RESEARCH_DOCS[file]) return window.RESEARCH_DOCS[file];
    if (_docCache[file] !== undefined) return _docCache[file];
    _docCache[file] = fetch("../research/" + encodeURIComponent(file))
      .then((r) => (r.ok ? r.text() : null)).catch(() => null);
    return _docCache[file];
  }
  async function sectionOf(n) {
    if (_secCache[n.id] !== undefined) return _secCache[n.id];
    let sec = null;
    if (n.doc && n.docAnchor) {
      const md = await getDoc(n.doc);
      if (md) sec = parseSection(md, n.docAnchor);
    }
    _secCache[n.id] = sec;
    return sec;
  }
  function parseSection(md, anchor) {
    const lines = md.split("\n");
    const start = lines.findIndex((l) => /^#{1,6}\s/.test(l) && l.includes(anchor));
    if (start < 0) return null;
    const lvl = (lines[start].match(/^#+/) || ["#"])[0].length;
    let end = lines.length;
    for (let i = start + 1; i < lines.length; i++) {
      const m = lines[i].match(/^(#+)\s/);
      if (m && m[1].length <= lvl) { end = i; break; }
    }
    const body = lines.slice(start + 1, end);
    const bullets = [];
    body.forEach((l) => {
      const m = l.match(/^[-*]\s+\*\*(.+?)\*\*[：:]\s*(.+)$/);
      if (m) bullets.push({ k: m[1].trim(), v: m[2].trim() });
    });
    const terms = [];
    body.join("\n").replace(/\*\*(.+?)\*\*/g, (_, t) => { if (!terms.includes(t) && terms.length < 8) terms.push(t); return _; });
    return { bullets, terms };
  }
  const pickBullet = (sec, keys) => sec ? sec.bullets.find((b) => keys.some((k) => b.k.includes(k))) : null;

  /* ─────────────── 规则推荐引擎（透明规则，不冒充智能） ───────────────
     每条推荐必须携带：rule（用了哪条规则）/ depends / unlocks / whyNow */
  function depUnlock(id) {
    const pr = prereqsOf(id);
    const depends = pr.length ? pr.map((p) => nameOf(p.node)) : null;
    const out = (st.nodeIndex[id].conn || []).map((c) => st.nodeIndex[c.to])
      .filter((m) => m && stateOf(m.id) === "UNSEEN").slice(0, 2).map((m) => m.name);
    const unlocks = out.length ? out : null;
    return { depends, unlocks };
  }
  function recommendTop(n = 3) {
    const out = [];
    const seen = new Set();
    const push = (r) => { if (r && !seen.has(r.node)) { seen.add(r.node); out.push(r); } };

    /* R1 · 进行中的 Guide 路线的下一步 */
    if (P.route && P.route.target && st.nodeIndex[P.route.target]) {
      const next = P.route.plan.find((id) => stateOf(id) === "UNSEEN" && !P.known_topics.includes(id));
      if (next) {
        const d = depUnlock(next);
        push({ node: next, rule: "route", ruleText: "进行中的路线", why: `你正走在通往「${esc2(nameOf(P.route.target))}」的路线（已完成 ${P.route.plan.length - P.route.plan.filter((id) => stateOf(id) === "UNSEEN").length}/${P.route.plan.length} 步）`,
          whyNow: "路线进行中，完成它离目标最近", ...d });
      }
    }
    /* R2 · 未解决知识缺口的堵塞前置 */
    gapList().slice(0, 2).forEach((g) => {
      const d = depUnlock(g.prereq);
      push({ node: g.prereq, rule: "gap", ruleText: "缺口堵塞点", why: `你想弄懂的「${esc2(nameOf(g.node))}」依赖它（${esc2(g.label)}），这个前置还没看过`,
        whyNow: "它正堵着另一个你想学的概念", ...d });
    });
    /* R3 · 当前目标本身（前置未看时优先提示前置——由 R2/R4 覆盖，这里直接推目标） */
    if (P.current_goal && P.current_goal.node && st.nodeIndex[P.current_goal.node] && stateOf(P.current_goal.node) === "UNSEEN") {
      const d = depUnlock(P.current_goal.node);
      push({ node: P.current_goal.node, rule: "goal", ruleText: "你的学习目标", why: `你把「${esc2(P.current_goal.text)}」设为了目标`, whyNow: "目标尚未开始", ...d });
    }
    /* R4 · 前两条未完成旅程的下一站（来自研究整理的站序） */
    let jtaken = 0;
    for (const q of st.data.quests) {
      if (jtaken >= 2) break;
      const p = (typeof Learn !== "undefined" && Learn.jProgress) ? Learn.jProgress(q.id) : { done: [] };
      const idx = q.steps.findIndex((sid) => !p.done.includes(sid));
      if (idx >= 0) {
        const d = depUnlock(q.steps[idx]);
        push({ node: q.steps[idx], rule: "journey", ruleText: `旅程 ${q.title} 的下一站`, why: `旅程「${esc2(q.title)}」还剩 ${q.steps.length - q.steps.filter((s) => p.done.includes(s)).length} 站——这是其中下一站`,
          whyNow: "旅程按研究整理的顺序推进", ...d });
        jtaken++;
      }
    }
    /* R5 · 已知主题的未看邻居（图谱直接连接） */
    P.known_topics.forEach((kid) => {
      const k = st.nodeIndex[kid]; if (!k) return;
      const c = (k.conn || []).map((x) => st.nodeIndex[x.to]).find((m) => m && stateOf(m.id) === "UNSEEN");
      if (c) {
        const d = depUnlock(c.id);
        push({ node: c.id, rule: "adjacent", ruleText: "已知主题的邻居（推断）", why: `它与你标记为已知的「${esc2(k.name)}」直接相连`, whyNow: "从你已知道的地方向外走一步", ...d });
      }
    });
    /* R6 · 图谱枢纽（推断）：未读节点中连接数最多的，先懂它更容易看懂周边 */
    const hub = st.data.nodes.filter((m) => stateOf(m.id) === "UNSEEN" && !P.known_topics.includes(m.id))
      .sort((a, b) => ((b.conn || []).length + st.conns.filter((c) => c.b === b.id).length) - ((a.conn || []).length + st.conns.filter((c) => c.b === a.id).length))[0];
    if (hub) {
      const d = depUnlock(hub.id);
      const deg = (hub.conn || []).length + st.conns.filter((c) => c.b === hub.id).length;
      push({ node: hub.id, rule: "hub", ruleText: "图谱枢纽（推断）", why: `它在研究图谱里有 ${deg} 条连接（全图连接密度最高的未读概念）`, whyNow: "先理解它，周边概念会更容易串起来", ...d });
    }
    return out.slice(0, n);
  }

  /* ─────────────── 路线规划（区分已验证 / 推断 / 不确定性） ─────────────── */
  function planRoute(targetId) {
    const tgt = st.nodeIndex[targetId];
    const steps = [];
    const prereqs = prereqsOf(targetId);
    const unseenPrereqs = prereqs.filter((p) => stateOf(p.node) === "UNSEEN");
    const jinfo = journeyOf(targetId);
    let certainty = "none";

    /* ① 旅程站序：研究整理的学习顺序（已验证排序） */
    if (jinfo) {
      certainty = "verified";
      /* 从学习者已掌握的站点起算（不假设是新手，也不强制固定课程） */
      let startIdx = 0;
      for (let i = 0; i < jinfo.idx; i++) if (P.known_topics.includes(jinfo.q.steps[i])) startIdx = i;
      for (let i = startIdx; i <= jinfo.idx; i++) {
        const sid = jinfo.q.steps[i];
        if (i === jinfo.idx) { steps.push({ node: sid, why: stationWhy(jinfo.q.id, i).why ? `旅程标注的接续理由：「${stationWhy(jinfo.q.id, i).why}」` : null, src: "target" }); break; }
        const anchor = P.known_topics.includes(sid);
        if (stateOf(sid) === "UNSEEN" || anchor) steps.push({ node: sid, why: stationWhy(jinfo.q.id, i).why ? `旅程标注的接续理由：「${stationWhy(jinfo.q.id, i).why}」` : null, src: "journey", anchor });
      }
    }
    /* ② 已验证前置中未看的、且不在旅程里的，插到最前 */
    unseenPrereqs.forEach((p) => {
      if (!steps.some((s) => s.node === p.node)) {
        steps.unshift({ node: p.node, why: `已验证前置：研究关系标注「${p.label}」，你还未看过`, src: "prereq" });
        if (certainty === "none") certainty = "partial";
      }
    });
    /* ②b 前置全部已看、且无旅程：目标本身即可学 */
    if (!jinfo && prereqs.length && !unseenPrereqs.length) certainty = "verified";
    /* ③ 无旅程无前置时：图谱邻接推断路线（明确标注推断，不是课程） */
    if (!jinfo && !prereqs.length) {
      const nb = (tgt.conn || []).map((c) => ({ n: st.nodeIndex[c.to], label: c.label })).filter((x) => x.n && stateOf(x.n.id) === "UNSEEN");
      nb.forEach((x) => steps.push({ node: x.n.id, why: `图谱直接连接：「${x.label}」——顺序是 Guide 推断，研究未标注先后`, src: "inferred" }));
      if (nb.length) certainty = "inferred";
      /* 目标步骤 */
      steps.push({ node: targetId, why: null, src: "target" });
    }
    if (!steps.some((s) => s.node === targetId)) steps.push({ node: targetId, why: null, src: "target" });
    return { steps, certainty, jinfo, prereqs };
  }
  function routeDoneCount(plan) { return plan.filter((id) => stateOf(id) !== "UNSEEN").length; }

  /* ═══════════════ 路由 ═══════════════ */
  function handles(p0) { return p0 === "guide" || p0 === "home"; }
  function isSpace(v) { return v === "guide"; }
  function route(parts) {
    if (parts[0] === "home") { location.hash = "#/guide"; return; }
    st.view = "guide"; st.quest = null; st.region = null; st.active = null;
    if (parts[1] === "route" && st.nodeIndex[parts[2]]) renderRoute(parts[2]);
    else renderHome();
  }
  function onEscape() {
    if (st.view !== "guide") return false;
    location.hash = "#/world"; return true;
  }
  function trail() {
    if (st.view !== "guide") return null;
    return curRouteTarget ? { sub: "路线 · " + nameOf(curRouteTarget) } : null;
  }
  let curRouteTarget = null;

  /* ═══════════════ GUIDE HOME ═══════════════ */
  function renderHome() {
    curRouteTarget = null;
    const recs = recommendTop(3);
    const gaps = gapList();
    const cinfo = (typeof Learn !== "undefined" && Learn.continueInfo) ? Learn.continueInfo() : { last: null };
    const lastN = cinfo.last && st.nodeIndex[cinfo.last] ? st.nodeIndex[cinfo.last] : null;
    const diffs = Object.entries(P.difficulties).slice(0, 2);
    const gnode = P.current_goal && P.current_goal.node ? st.nodeIndex[P.current_goal.node] : null;

    showOverlay(`
      <div class="gv-inner">
        <div class="gv-en">GAME TOWER · GUIDE · YOUR LEARNING NAVIGATOR</div>
        <h1 class="gv-q">${gnode ? `继续弄懂「${esc2(gnode.name)}」` : "你想弄懂什么？"}</h1>
        <p class="gv-note">Guide 不替你决定学什么——它把研究里已有的关系、顺序和缺口摊开，指出下一步为什么值得走。</p>

        <div class="gv-rows">
          <div class="gv-row">
            <span class="gv-k">01 · 你想弄懂什么<em>WHAT ARE YOU TRYING TO UNDERSTAND</em></span>
            <div class="gv-main">
              ${P.learning_goals.length ? `<div class="gv-chips">${P.learning_goals.map((g, i) => `
                <span class="gv-chip goal ${P.current_goal && P.current_goal.text === g.text ? "on" : ""}"><button data-del="goal:${i}" title="删除目标">✕</button><a href="${g.node ? `#/guide/route/${g.node}` : "#/guide"}">${esc2(g.text)}</a>${P.current_goal && P.current_goal.text === g.text ? " · 当前" : `<button data-goal="${i}" title="设为当前目标">设为当前</button>`}</span>`).join("")}</div>`
              : `<p class="dim">还没有目标。写下你想弄懂的问题，或点一个概念。</p>`}
              <div class="gv-inline" style="margin-top:10px">
                <input class="gv-input" id="gv-goal" list="gv-node-names" placeholder="例如：为什么 Agent 评测比答题评测难？" style="max-width:28em">
                <button class="s-btn" id="gv-goal-add">记下这个目标</button>
                ${gnode ? `<a class="txt-link" href="#/guide/route/${gnode.node}">为它生成学习路线 ›</a>`
                        : `<span class="dim">目标若对应某个概念，可在下方「探索一个主题」里选中后再生成路线。</span>`}
              </div>
              <datalist id="gv-node-names">${st.data.nodes.map((m) => `<option value="${esc2(m.name)}">`).join("")}</datalist>
            </div>
          </div>

          <div class="gv-row">
            <span class="gv-k">02 · 你已经知道什么<em>WHAT YOU ALREADY KNOW</em></span>
            <div class="gv-main">
              <p class="dim">Guide 不假设你是新手。标记你已掌握的概念（来自知识地图，共 ${st.data.nodes.length} 个）——「知识桥」讲法会把新概念接到它们上面。</p>
              <div class="gv-chips">${P.known_topics.map((id, i) => `<span class="gv-chip known"><button data-del="known:${i}">✕</button><a href="#/node/${id}">${esc2(nameOf(id))}</a></span>`).join("") || `<span class="dim">还没有标记。</span>`}</div>
              <div class="gv-inline" style="margin-top:8px">
                <input class="gv-input" id="gv-known" list="gv-node-names" placeholder="输入一个你已掌握的概念名…" style="max-width:22em">
                <button class="s-btn" id="gv-known-add">+ 已掌握</button>
              </div>
            </div>
          </div>

          <div class="gv-row">
            <span class="gv-k">03 · 接下来学什么<em>WHAT TO LEARN NEXT — AND WHY</em></span>
            <div class="gv-main">
              ${recs.length ? recs.map((r) => `
                <div class="gv-item">
                  <span class="gv-rule">${esc2(r.ruleText)}</span>
                  <div class="gv-why"><a href="#/guide/route/${r.node}"><b>${esc2(nameOf(r.node))}</b></a> — ${r.why}</div>
                  <div class="gv-meta"><b>依赖：</b>${r.depends ? r.depends.map(esc2).join("、") : "无已验证前置（关系数据不完整）"}
                    &nbsp;·&nbsp;<b>解锁：</b>${r.unlocks ? r.unlocks.map(esc2).join("、") : "暂无明显下游连接"}
                    &nbsp;·&nbsp;<b>为什么是现在：</b>${esc2(r.whyNow)}</div>
                </div>`).join("")
              : `<p class="dim">暂无推荐——去 <a href="#/journey">Journey</a> 开始一条旅程。</p>`}
              <p class="gv-meta" style="margin-top:8px">推荐来自透明规则：进行中的路线 → 缺口堵塞点 → 你的目标 → 前两条旅程的下一站 → 已知主题的邻居 → 图谱枢纽（推断）。规则引擎不做语义理解，也不假装它懂你。</p>
            </div>
          </div>

          <div class="gv-row">
            <span class="gv-k">04 · 哪里卡住了<em>DIAGNOSE A LEARNING GAP</em></span>
            <div class="gv-main">
              ${gaps.length ? gaps.slice(0, 3).map((g) => `
                <div class="gv-item">
                  <span class="gv-rule">缺口诊断</span>
                  <div class="gv-why">「${esc2(nameOf(g.node))}」${esc2(g.label)}——缺前置 <a href="#/node/${g.prereq}"><b>${esc2(nameOf(g.prereq))}</b></a></div>
                  <div class="gv-meta">为什么阻塞：不理解这个前置，${esc2(nameOf(g.node))} 的机制部分只能记住结论、推不出过程。先学它再回来。</div>
                </div>`).join("")
              : `<p>暂无未解决缺口。任何学习页右上角都有「<b>我不明白</b>」——点它告诉 Guide 卡在哪，它会换一种讲法、退回前置，或重建路线。</p>`}
              ${diffs.length ? `<p class="gv-meta">最近记录的困难：${diffs.map(([id, d]) => `「${esc2(nameOf(id))}」· ${esc2(DIFF_LABEL[d.kind] || d.kind)}`).join("；")}</p>` : ""}
            </div>
          </div>
        </div>

        <div class="gv-foot">
          ${P.route && P.route.target ? `<span class="dim">当前路线：目标 <a href="#/guide/route/${P.route.target}">${esc2(nameOf(P.route.target))}</a> · ${routeDoneCount(P.route.plan)}/${P.route.plan.length} 步 <button class="txt-link" id="gv-drop-route">放弃路线</button></span>` : ""}
          ${lastN ? `<a class="txt-link" href="#/node/${lastN.id}">继续学习 · ${esc2(lastN.name)} ›</a>` : `<span class="dim">还没有学习记录</span>`}
          <a class="txt-link" href="#/journey">开始一段旅程 ›</a>
          <a class="txt-link" href="#/challenge">Challenge ›</a>
          <a class="txt-link" href="#/mine">My Knowledge ›</a>
          <span class="gv-io">
            <button class="txt-link" id="gv-export">导出学习档案 ↓</button>
            <button class="txt-link" id="gv-import-btn">导入 ↑</button>
            <input type="file" id="gv-import" accept=".json,application/json">
          </span>
        </div>
        <div class="gv-search" style="margin-top:22px">
          <p class="gv-k" style="margin-bottom:8px">探索一个主题<em style="display:inline;color:#8C93A6">EXPLORE A TOPIC → 生成个性化路线</em></p>
          <input class="gv-input" id="gv-search" placeholder="输入概念名，例如：Agent Evaluation、合成数据、利益冲突…">
          <div class="gv-results" id="gv-results"></div>
        </div>
      </div>`, "#3E7259", "rgba(62,114,89,.10)");

    bindHome();
  }

  function bindHome() {
    const ov = $("#overlay");
    /* 目标 */
    const addGoal = () => {
      const v = $("#gv-goal").value.trim(); if (!v) return;
      const nid = st.data.nodes.find((m) => m.name === v);
      P.learning_goals.push({ text: v, node: nid ? nid.id : null, ts: Date.now() });
      if (!P.current_goal) P.current_goal = P.learning_goals[P.learning_goals.length - 1];
      hist("goal", nid ? nid.id : null, v);
      renderHome();
    };
    $("#gv-goal-add").addEventListener("click", addGoal);
    $("#gv-goal").addEventListener("keydown", (e) => { if (e.key === "Enter") addGoal(); });
    /* 已知 */
    const addKnown = () => {
      const v = $("#gv-known").value.trim(); if (!v) return;
      const nid = st.data.nodes.find((m) => m.name === v);
      if (nid && !P.known_topics.includes(nid.id)) { P.known_topics.push(nid.id); hist("known", nid.id, v); }
      renderHome();
    };
    $("#gv-known-add").addEventListener("click", addKnown);
    $("#gv-known").addEventListener("keydown", (e) => { if (e.key === "Enter") addKnown(); });
    /* 删除 / 设为当前 */
    ov.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
      const [k, i] = b.dataset.del.split(":");
      if (k === "goal") { const g = P.learning_goals.splice(+i, 1)[0]; if (P.current_goal && P.current_goal.text === g.text) P.current_goal = null; }
      if (k === "known") P.known_topics.splice(+i, 1);
      saveP(); renderHome();
    }));
    ov.querySelectorAll("[data-goal]").forEach((b) => b.addEventListener("click", () => {
      P.current_goal = P.learning_goals[+b.dataset.goal]; saveP(); renderHome();
    }));
    /* 主题搜索 → 导航器 */
    const si = $("#gv-search");
    si.addEventListener("input", () => {
      const kw = si.value.trim().toLowerCase();
      const box = $("#gv-results");
      if (!kw) { box.innerHTML = ""; return; }
      const rs = st.data.nodes
        .filter((m) => (m.name + m.summary).toLowerCase().includes(kw))
        .sort((a, b) => (b.name.toLowerCase().includes(kw) ? 1 : 0) - (a.name.toLowerCase().includes(kw) ? 1 : 0))
        .slice(0, 6);
      box.innerHTML = rs.length ? rs.map((m) => `<div class="gv-res" data-id="${m.id}"><div class="t">${esc2(m.name)}</div><div class="m">${esc2(TYPE[m.type].label)} · ${esc2(st.regionIndex[m.region].name)} · 进入路线 ›</div></div>`).join("")
        : `<p class="dim">没有匹配的概念——试试搜索框顶栏的全局搜索。</p>`;
      box.querySelectorAll(".gv-res").forEach((el) => el.addEventListener("click", () => { location.hash = "#/guide/route/" + el.dataset.id; }));
    });
    /* 导出 / 导入 */
    $("#gv-export").addEventListener("click", exportAll);
    $("#gv-import-btn").addEventListener("click", () => $("#gv-import").click());
    $("#gv-import").addEventListener("change", (e) => { if (e.target.files[0]) importAll(e.target.files[0]); });
    const dr = $("#gv-drop-route");
    if (dr) dr.addEventListener("click", () => {
      P.adaptations.push({ ts: Date.now(), dropped: true, for: P.route ? P.route.target : null, reason: "学习者放弃路线" });
      P.route = null; hist("adapt", null, "放弃当前路线"); renderHome();
    });
  }

  /* ═══════════════ 学习导航器 ═══════════════ */
  function renderRoute(targetId) {
    curRouteTarget = targetId;
    const tgt = st.nodeIndex[targetId];
    const plan = planRoute(targetId);
    const { depends, unlocks } = depUnlock(targetId);
    const sec = _secCache[targetId];
    const whyB = pickBullet(sec, ["为什么需要", "为什么重要", "为什么"]);
    const inDeg = st.conns.filter((c) => c.b === targetId).length;
    const jinfo = plan.jinfo;
    const known = P.known_topics.map((id) => st.nodeIndex[id]).filter(Boolean);
    const doneN = routeDoneCount(plan.steps.map((s) => s.node));
    const isDoneStep = (id) => stateOf(id) !== "UNSEEN" || P.known_topics.includes(id);
    const firstUndone = plan.steps.find((s) => !isDoneStep(s.node));
    const bridge = known.map((k) => {
      const fwd = (tgt.conn || []).find((c) => c.to === k.id);
      const rev = (k.conn || []).find((c) => c.to === tgt.id);
      if (fwd) return `<div class="g-bridge-line">你已知的「<b><a href="#/node/${k.id}">${esc2(k.name)}</a></b>」——「${esc2(fwd.label)}」指向它：新概念是这个已知事物的进一步抽象。</div>`;
      if (rev) return `<div class="g-bridge-line">你已知的「<b><a href="#/node/${k.id}">${esc2(k.name)}</a></b>」由本概念${esc2(rev.label)}——先学这里再回去看它会更清楚。</div>`;
      const same = k.region === tgt.region;
      if (jinfo && jinfo.q.steps.includes(k.id) && jinfo.q.steps.indexOf(k.id) < jinfo.idx)
        return `<div class="g-bridge-line">你已知的「<b><a href="#/node/${k.id}">${esc2(k.name)}</a></b>」正是旅程「${esc2(jinfo.q.title)}」的第 ${jinfo.q.steps.indexOf(k.id) + 1} 站——本概念在第 ${jinfo.idx + 1} 站。路线从你已知的那一站起算（研究整理的站序，不是推断）。</div>`;
      return `<div class="g-bridge-line">「<b><a href="#/node/${k.id}">${esc2(k.name)}</a></b>」与本概念之间未发现直接研究关系。共同点：同属「${esc2(st.regionIndex[k.region].name)}」区域。${same ? "" : "（Guide 的推断，不是研究标注。）"}</div>`;
    }).join("");

    showOverlay(`
      <div class="gv-inner">
        <div class="gv-en">LEARNING NAVIGATOR · ROUTE TO «${esc2(tgt.name.toUpperCase())}»</div>
        <h1 class="gv-q">${esc2(tgt.name)}</h1>
        <div class="gv-pos">
          <a href="#/region/${tgt.region}">${esc2(st.regionIndex[tgt.region].name)}</a><i>·</i>
          <span>${esc2(TYPE[tgt.type].label)}</span><i>·</i>
          <span>${inDeg} 条入线 / ${(tgt.conn || []).length} 条出线</span>
          ${jinfo ? `<i>·</i><a href="#/journey/${jinfo.q.id}">旅程「${esc2(jinfo.q.title)}」第 ${jinfo.idx + 1}/${jinfo.q.steps.length} 站</a>` : `<i>·</i><span class="dim">不在任何旅程中</span>`}
          <i>·</i><a href="#/node/${tgt.id}">打开 Studio ›</a>
        </div>
        <p class="gv-note">${whyB ? esc2(whyB.v) : esc2(tgt.summary)}</p>

        <div class="gv-rows">
          <div class="gv-row">
            <span class="gv-k">已验证前置<em>VERIFIED PREREQUISITES</em></span>
            <div class="gv-main">
              ${plan.prereqs.length ? plan.prereqs.map((p) => `
                <p><a href="#/node/${p.node}"><b>${esc2(nameOf(p.node))}</b></a> <span class="dim">（关系标注：${esc2(p.label)} · 你的状态：${ { UNSEEN: "未看", EXPLORED: "看过", UNDERSTANDING: "能讲", VERIFIED: "已核证" }[stateOf(p.node)] }）</span></p>`).join("")
              : `<div class="gv-uncertain"><b>不确定性：</b>研究数据（176 条关系）中没有为「${esc2(tgt.name)}」标注依赖/前提类关系。Guide 不会虚构前置——下面的路线基于旅程站序或图谱邻接，均已注明依据。</div>`}
            </div>
          </div>

          <div class="gv-row">
            <span class="gv-k">推荐学习序列<em>RECOMMENDED SEQUENCE</em></span>
            <div class="gv-main">
              <span class="gv-rule ${plan.certainty === "verified" ? "" : plan.certainty}">${ { verified: "依据：研究整理的旅程站序 / 已验证前置", partial: "依据：旅程站序 + 已验证前置（部分）", inferred: "Guide 推断 · 非研究标注顺序", none: "无法生成有依据的路线" }[plan.certainty] }</span>
              ${plan.certainty === "none" ? `
                <div class="gv-uncertain"><b>显式不确定性：</b>这个概念既不在任何旅程中，也没有已验证前置或图谱邻居可以参考。Guide 拒绝在此虚构一条路线。你可以：直接进入 <a href="#/node/${tgt.id}">Studio 阅读</a>、换一个相关概念、或去 <a href="#/journey">Journey</a> 挑一条旅程。</div>`
              : `
              <div class="gv-steps">
                ${plan.steps.map((s, i) => {
                  const n = st.nodeIndex[s.node];
                  const done = isDoneStep(s.node);
                  const isTgt = s.src === "target";
                  return `
                  <div class="gv-step ${done ? "done" : ""} ${isTgt ? "target" : ""}">
                    <div class="gv-line"><span class="gv-dot">${done ? "✓" : String(i + 1)}</span></div>
                    <div class="gv-step-body">
                      <div class="gv-step-k">STEP ${String(i + 1).padStart(2, "0")} · ${isTgt ? "目标概念" : { journey: "旅程站序", prereq: "已验证前置", inferred: "Guide 推断" }[s.src] || ""} · ${done ? (s.anchor ? "你已掌握" : "已完成") : "未看"}</div>
                      <h3><a href="#/node/${s.node}">${esc2(n.name)}</a></h3>
                      <p class="gv-outcome">${esc2(firstSentence(n.summary))}</p>
                      ${s.why ? `<div class="gv-meta"><b>为什么这一步在前面：</b>${esc2(s.why)}</div>` : (i > 0 && !isTgt ? `<div class="gv-meta dim">研究数据未标注这一步的接续理由——Guide 不虚构。</div>` : "")}
                      ${!isTgt ? `<button class="txt-link gv-start-here" data-start="${i}" style="font-size:12px">从这里开始 ›</button>` : ""}
                    </div>
                  </div>`;
                }).join("")}
              </div>
              ${known.length ? `<p class="gv-meta"><b>从你已知的主题出发：</b></p>${bridge}` : `<p class="gv-meta">在 Guide 首页标记你已掌握的概念，这里会显示「知识桥」——把目标接到你已有的知识上。</p>`}`}
            </div>
          </div>

          <div class="gv-row">
            <span class="gv-k">这张牌的上下文<em>DEPENDS / UNLOCKS</em></span>
            <div class="gv-main">
              <p><b>依赖：</b>${depends ? depends.map((d) => esc2(d)).join("、") + "（已验证）" : "无已验证前置关系（数据不完整，非「无前置」）"}</p>
              <p><b>解锁：</b>${unlocks ? unlocks.map((u) => esc2(u)).join("、") : "图谱中暂无未看过的下游连接"}${jinfo && jinfo.idx < jinfo.q.steps.length - 1 ? ` · 旅程下一站「${esc2(nameOf(jinfo.q.steps[jinfo.idx + 1]))}」` : ""}</p>
              <p class="gv-meta">「依赖」只统计研究数据里带依赖/前提/基础类标注的关系（全图 ${st.data.nodes.length} 节点中仅 4 个有此类标注）——没有标注不等于没有前置，只等于还没被研究覆盖。</p>
            </div>
          </div>
        </div>

        <div class="gv-foot">
          ${firstUndone ? `<a class="txt-link" href="#/node/${firstUndone.node}">开始学习 · 从 ${esc2(nameOf(firstUndone.node))} 出发 ›</a>` : `<a class="txt-link" href="#/node/${tgt.id}">复习目标概念 ›</a>`}
          <a class="txt-link" href="#/journey">看看所属旅程 ›</a>
          ${P.current_goal && P.current_goal.node !== targetId ? `<button class="txt-link" id="gv-set-goal">设为目标</button>` : `<span class="dim">✓ 当前目标</span>`}
        </div>
      </div>`, "#3E7259", "rgba(62,114,89,.10)");

    /* 研究原文的「为什么需要」异步补齐（单文件版内嵌、源码版 fetch） */
    sectionOf(tgt).then((sec) => {
      if (curRouteTarget !== targetId || !sec) return;
      const b = pickBullet(sec, ["为什么需要", "为什么重要"]);
      const note = $("#overlay .gv-note");
      if (b && note) note.innerHTML = marked.parse(b.v).replace(/^<p>|<\/p>$/g, "");
    });
    const sg = $("#gv-set-goal");
    if (sg) sg.addEventListener("click", () => {
      P.current_goal = { text: tgt.name, node: tgt.id, ts: Date.now() };
      if (!P.learning_goals.some((g) => g.text === tgt.name)) P.learning_goals.push(P.current_goal);
      hist("goal", tgt.id, tgt.name);
      renderRoute(targetId);
    });
    /* 路线可改：从任意一步重新开始（原目标保留，不强制固定课程） */
    $("#overlay").querySelectorAll(".gv-start-here").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.start;
      const keepInserted = P.route && P.route.target === targetId ? P.route.inserted : [];
      P.route = { target: targetId, plan: plan.steps.slice(i).map((s) => s.node), source: plan.certainty, inserted: keepInserted.filter((x) => plan.steps.slice(i).some((s) => s.node === x)), ts: Date.now() };
      hist("adapt", targetId, `从第 ${i + 1} 步重新开始路线`);
      P.adaptations.push({ ts: Date.now(), restartedAt: plan.steps[i].node, for: targetId, reason: "学习者改变起点（不强制固定课程）" });
      saveP();
      location.hash = "#/node/" + plan.steps[i].node;
    }));
    /* 开始学习时固化路线（供 Studio 返回条与进度使用） */
    if (firstUndone) {
      const link = $(".gv-foot .txt-link", $("#overlay"));
      if (link) link.addEventListener("click", () => {
        if (!P.route || P.route.target !== targetId) {
          P.route = { target: targetId, plan: plan.steps.map((s) => s.node), source: plan.certainty, inserted: [], ts: Date.now() };
          hist("route", targetId, `生成路线（${plan.certainty}）`);
        }
      });
    }
  }

  /* ═══════════════ STUDIO 集成：教学面板 + 我不明白 ═══════════════ */
  const DIFF_LABEL = {
    concept: "概念本身没懂", background: "背景不懂", connections: "看不出概念之间怎么连",
    technical: "解释太技术", explain: "能懂但讲不出来", example: "需要一个具体例子",
  };
  function mountStudio(n) {
    curId = n.id;
    const panel = $("#studio");
    if (!panel || panel.hidden) return;
    /* ① 路线暂离返回条：有进行中的路线且当前不在目标概念，任何学习页都常驻 */
    const body = $(".s-body", panel);
    if (body && P.route && P.route.target && P.route.target !== n.id) {
      body.insertAdjacentHTML("afterbegin", `
        <div class="g-route-strip">暂离路线目标 · 你正在补「${esc2(nameOf(P.route.target))}」路线中的一步。
          完成后 <a href="#/node/${P.route.target}">回到 ${esc2(nameOf(P.route.target))} ›</a></div>`);
    }
    /* ② 顶栏「我不明白」常驻按钮 */
    const top = $(".s-top", panel);
    if (top && !$(".g-idk", top)) {
      const b = document.createElement("button");
      b.className = "g-idk"; b.textContent = "我不明白"; b.id = "g-idk-btn";
      b.addEventListener("click", () => toggleIdk(n));
      top.appendChild(b);
    }
    /* ③ 教学面板 */
    const host = $("#g-teach", panel);
    if (host) {
      host.innerHTML = teachHTML(n, curMode || preferredMode());
      bindTeach(n);
      sectionOf(n).then((sec) => { if (curId === n.id && sec && $("#g-mode-body", panel)) { _secCache[n.id] = sec; rerenderMode(n); } });
    }
  }

  function preferredMode() {
    /* 规则：没有已知主题时，知识桥没有素材 → 默认通用解释 */
    if (!P.known_topics.length) return "universal";
    const order = P.preferred_explanation_modes || MODES.map((m) => m.id);
    return order[0] || "universal";
  }

  function teachHTML(n, mode) {
    const tabs = MODES.slice().sort((a, b) => (P.preferred_explanation_modes || []).indexOf(a.id) - (P.preferred_explanation_modes || []).indexOf(b.id));
    return `
      <details class="g-teach" open id="g-teach-el">
        <summary><span class="s-k">GUIDE · 换一种讲法（四种入口）</span></summary>
        <div class="s-sec-body">
          <div class="g-tabs">
            ${tabs.map((m) => `<button class="g-tab ${m.id === mode ? "on" : ""}" data-mode="${m.id}">${m.label}</button>`).join("")}
          </div>
          <p class="g-mode-src">内容来源：研究原文与图谱关系；缺失处明确标注，Guide 不虚构。未来教学层可替换为 LLM 驱动——接口不变。</p>
          <div id="g-mode-body">${modeHTML(n, mode)}</div>
        </div>
      </details>`;
  }
  function bindTeach(n) {
    const panel = $("#studio");
    panel.querySelectorAll(".g-tab").forEach((b) => b.addEventListener("click", () => {
      const m = b.dataset.mode;
      curMode = m;
      /* 偏好：最近使用的模式排到最前 */
      P.preferred_explanation_modes = [m, ...(P.preferred_explanation_modes || []).filter((x) => x !== m)];
      saveP();
      panel.querySelectorAll(".g-tab").forEach((x) => x.classList.toggle("on", x === b));
      $("#g-mode-body", panel).innerHTML = modeHTML(n, m);
    }));
  }
  function rerenderMode(n) {
    const panel = $("#studio");
    const host = $("#g-mode-body", panel);
    if (host && curId === n.id) host.innerHTML = modeHTML(n, curMode || preferredMode());
  }

  /* —— 八要素块的通用渲染 —— */
  const elBlock = (title, inner) => inner ? `<div class="g-el"><h6>${title}</h6>${inner}</div>` : "";
  const miss = (what) => `<div class="g-el-miss">研究数据未覆盖${esc2(what)}——标注为缺失，不做虚构。</div>`;
  function prereqBlock(n) {
    const pr = prereqsOf(n.id);
    if (pr.length) return `<ul>${pr.map((p) => `<li><a href="#/node/${p.node}">${esc2(nameOf(p.node))}</a>（${esc2(p.label)}）</li>`).join("")}</ul>`;
    return `<div class="g-el-miss">研究数据未标注「${esc2(n.name)}」的已验证前置（全图 176 条关系中仅 5 条为依赖类）。缺标注 ≠ 没有前置——如某一步读不懂，用下方「我不明白」告诉 Guide。</div>`;
  }
  function knownUncertainBlock(n, sec) {
    const lim = pickBullet(sec, ["限制", "价值与限制", "边界"]);
    const riskPts = (n.points || []).filter((p) => p.includes("风险"));
    const parts = [];
    if (lim) parts.push(`<p><b>研究已知的边界：</b>${esc2(lim.v)}</p>`);
    if (riskPts.length) parts.push(`<ul>${riskPts.map((p) => `<li>${marked.parse(p).replace(/^<p>|<\/p>$/g, "")}</li>`).join("")}</ul>`);
    if (!(n.src || []).length) parts.push(`<p class="dim">⚠ 本节点未收录一手来源链接——以下解释全部来自研究写作，请回到原文档核对。</p>`);
    parts.push(`<p class="dim">不确定的部分：研究结果截至 2026-11-28；上文未提及的因果链都属于未知，Guide 不补全它们。</p>`);
    return parts.join("");
  }
  function reflectQ(n) {
    const down = (n.conn || []).map((c) => st.nodeIndex[c.to]).filter(Boolean);
    if (down.length) return `如果不先弄懂「${esc2(n.name)}」，你觉得「${esc2(down[0].name)}」会在哪一步出问题？用一句话说出来，写进下面的理解检验。`;
    return `合上页面，用一句话解释「${esc2(n.name)}」为什么存在。说不出来？回到上面哪一块再读一遍。`;
  }

  /* —— 四种模式共用「八要素」骨架；③⑧ 按模式切换，缺项一律显式标注 —— */
  function modeHTML(n, mode) {
    const sec = _secCache[n.id];
    const q = pickBullet(sec, ["解决什么问题", "解决"]);
    const why = pickBullet(sec, ["为什么需要", "为什么重要"]);
    const mech = pickBullet(sec, ["技术实现", "如何运作", "机制"]);
    const who = pickBullet(sec, ["谁提供", "代表公司", "代表实现", "案例"]);
    const conn = pickBullet(sec, ["如何连接", "连接"]);
    const appConns = (n.conn || []).map((c) => st.nodeIndex[c.to]).filter((m) => m && ["company", "product"].includes(m.type));
    const ann = LEARN && LEARN.guide && LEARN.guide.crossDomain ? LEARN.guide.crossDomain[n.id] : null;
    const jinfo = journeyOf(n.id);
    const known = P.known_topics.map((id) => st.nodeIndex[id]).filter(Boolean);

    let modeLead = "", plain = "", extraExample = "", reflect = "";

    if (mode === "universal") {
      modeLead = "不预设技术背景";
      plain = `<p>${esc2(n.summary)}${mech ? ` 具体做法是：${esc2(mech.v)}` : ""}</p>`;
      if (conn) extraExample = `<p class="dim">原文「${esc2(conn.k)}」：${esc2(conn.v)}</p>`;
      reflect = reflectQ(n);
    } else if (mode === "bridge") {
      modeLead = "接到你已有的知识上";
      if (known.length) {
        plain = known.map((k) => {
          const fwd = (n.conn || []).find((c) => c.to === k.id);
          const rev = (k.conn || []).find((c) => c.to === n.id);
          if (fwd) return `<div class="g-bridge-line">你已知的「<b><a href="#/node/${k.id}">${esc2(k.name)}</a></b>」——「${esc2(fwd.label)}」→ 本概念：把你已知的那个东西往上抽一层，就是这里在讲的事。</div>`;
          if (rev) return `<div class="g-bridge-line">本概念 —「${esc2(rev.label)}」→ 你已知的「<b><a href="#/node/${k.id}">${esc2(k.name)}</a></b>」：先吃透这里，回去看你已知的那个会突然变清楚。</div>`;
          if (jinfo && jinfo.q.steps.includes(k.id) && jinfo.q.steps.indexOf(k.id) < jinfo.idx)
            return `<div class="g-bridge-line">你已知的「<b><a href="#/node/${k.id}">${esc2(k.name)}</a></b>」是同一旅程「${esc2(jinfo.q.title)}」的第 ${jinfo.q.steps.indexOf(k.id) + 1} 站，本概念在第 ${jinfo.idx + 1} 站——站序是研究整理的，不是推断。</div>`;
          return `<div class="g-bridge-line">「<b><a href="#/node/${k.id}">${esc2(k.name)}</a></b>」与本概念没有直接研究关系。同属「${esc2(st.regionIndex[k.region].name)}」区域——这是 Guide 的弱推断，不是研究标注。</div>`;
        }).join("") + `<p class="dim">想让桥更准？去 <a href="#/guide">Guide 首页</a>补充你已掌握的概念。</p>`;
      } else {
        plain = `<div class="g-el-miss">你还没有标记任何已掌握的概念——知识桥的素材缺失。去 <a href="#/guide">Guide 首页</a>「你已经知道什么」里加几个，Guide 不假设你是新手。</div>`;
      }
      reflect = known.length ? `你已知的「${esc2(known[0].name)}」和「${esc2(n.name)}」之间，哪一步是你现在还讲不清的？` : `这个概念和你已经会的哪件事最像？把答案写进理解检验，再回来对照知识桥。`;
    } else if (mode === "story") {
      modeLead = "问题如何出现 → 旧方法为何不够 → 它如何接住";
      const jwhy = jinfo ? stationWhy(jinfo.q.id, jinfo.idx).why : null;
      const incoming = st.conns.filter((c) => c.b === n.id).slice(0, 2);
      plain = `
        <p><b>问题出现：</b>${esc2(q ? q.v : n.summary)}</p>
        <p><b>旧方法为何不够：</b>${why ? esc2(why.v) : `<span class="dim">研究原文未覆盖「为什么需要」——故事的前半段缺研究支撑，不虚构。</span>`}</p>
        <p><b>新概念如何接住：</b>${mech ? esc2(mech.v) : `<span class="dim">研究原文未收录机制描述。</span>`}</p>
        ${conn ? `<p><b>它往哪里去：</b>${esc2(conn.v)}</p>` : ""}
        <p><b>你在故事线的位置：</b>${jinfo
          ? `旅程「<a href="#/journey/${jinfo.q.id}">${esc2(jinfo.q.title)}</a>」第 ${jinfo.idx + 1}/${jinfo.q.steps.length} 站。${jwhy ? `接续说明：「${esc2(jwhy)}」。` : `<span class="dim">旅程未标注接续理由（缺失）。</span>`}${incoming.length ? ` 它由「${incoming.map((c) => `<a href="#/node/${c.a}">${esc2(nameOf(c.a))}</a>`).join("、")}」延伸而来。` : ""}`
          : `<span class="dim">该概念不在任何旅程中——故事线位置缺失。</span>`}</p>`;
      reflect = `在故事里，这个概念出现之前，人们最合理的做法是什么？它替换了那种做法的哪一半？`;
    } else { /* cross */
      modeLead = "跨行业类比（类比不是证据）";
      if (ann) {
        plain = `
          <p><b>${esc2(ann.domain)}：</b>${esc2(ann.analogy)}</p>
          <p><b>共享的原则：</b>${esc2(ann.shared)}</p>
          <p><b>重要的不同：</b>${esc2(ann.difference)}</p>
          <div class="g-analogy-note">以上是 Guide 的教学类比，用于记忆与直觉；不是产业事实，不能代替来源核证。产业内真实连接见 CONNECTIONS 一节。</div>`;
        reflect = `${esc2(ann.domain)}与本产业的做法在哪里会失效？想出一个反例。`;
      } else {
        plain = `<div class="g-el-miss">研究数据只覆盖 AI 产业内部——没有收录跨行业类比，Guide 不虚构跨域内容。<br>替代：看 CONNECTIONS 一节的<b>产业内</b>连接；或去 <a href="#/guide">Guide 首页</a>把你的行业写进学习目标，下一版 Guide 会为跨域层补研究。</div>`;
        reflect = `你自己所在的行业里，有没有和「${esc2(n.name)}」做同一件事的东西？如果有，它和这里的做法差在哪？`;
      }
    }

    /* ④ 具体例子：研究原文 / 真实承载节点（所有模式共同来源） */
    let example = who ? `<p>${esc2(who.v)}</p>`
      : appConns.length ? `<p>研究连接的真实载体：${appConns.map((m) => `<a href="#/node/${m.id}">${esc2(m.name)}</a>`).join("、")}。</p>`
      : miss("具体例子");
    example += extraExample;

    return `
      ${elBlock("① 回答什么问题", `<p>${esc2(q ? q.v : n.summary)}</p>`)}
      ${elBlock("② 为什么重要", why ? `<p>${esc2(why.v)}</p>` : miss("「为什么重要」的原文论述"))}
      ${elBlock(`③ 通俗解释 · ${modeLead}`, plain)}
      ${elBlock("④ 具体例子", example)}
      ${elBlock("⑤ 关键术语", sec && sec.terms.length ? `<div class="g-terms">${sec.terms.map((t) => `<span>${esc2(t)}</span>`).join("")}</div>` : miss("术语表"))}
      ${elBlock("⑥ 前置", prereqBlock(n))}
      ${elBlock("⑦ 已知与不确定", knownUncertainBlock(n, sec))}
      ${elBlock("⑧ 反思", `<div class="g-reflect">${reflect}</div>`)}`;
  }

  /* ═══════════════ 我不明白 ═══════════════ */
  function toggleIdk(n) {
    const panel = $("#studio");
    const exist = $(".g-idk-panel", panel);
    if (exist) { exist.remove(); $("#g-idk-btn").classList.remove("on"); return; }
    $("#g-idk-btn").classList.add("on");
    const body = $(".s-body", panel);
    body.insertAdjacentHTML("afterbegin", `
      <div class="g-idk-panel" id="g-idk-panel">
        <h6>我不明白 · 卡在哪一步？</h6>
        <div class="opts">
          <button class="opt" data-diff="concept">概念本身没懂</button>
          <button class="opt" data-diff="background">背景 / 来龙去脉不懂</button>
          <button class="opt" data-diff="connections">看不出概念之间怎么连</button>
          <button class="opt" data-diff="technical">解释太技术了</button>
          <button class="opt" data-diff="explain">能懂，但讲不出来</button>
          <button class="opt" data-diff="example">需要一个具体例子</button>
        </div>
        <div class="g-idk-res" id="g-idk-res" hidden></div>
      </div>`);
    body.scrollTop = 0;
    panel.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => resolveDiff(n, b.dataset.diff)));
    const sc = $(".s-scroll", panel); if (sc) sc.scrollTop = 0;
  }
  function resolveDiff(n, kind) {
    const panel = $("#studio");
    const res = $("#g-idk-res", panel);
    const teachEl = $("#g-teach-el", panel);
    const setMode = (m, msg) => {
      curMode = m;
      P.preferred_explanation_modes = [m, ...(P.preferred_explanation_modes || []).filter((x) => x !== m)];
      saveP();
      if (teachEl) {
        teachEl.open = true;
        panel.querySelectorAll(".g-tab").forEach((x) => x.classList.toggle("on", x.dataset.mode === m));
        $("#g-mode-body", panel).innerHTML = modeHTML(n, m);
        teachEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return msg;
    };
    /* 已验证前置中未看的 → 可提供退回（点击 = 插入路线 + 记住返回点） */
    const unseenPr = prereqsOf(n.id).filter((p) => stateOf(p.node) === "UNSEEN");
    const prLink = (p, lead) => `<a href="#/node/${p.node}" data-ins="${p.node}" data-ins-why="${esc2(DIFF_LABEL[kind])}">${lead}「${esc2(nameOf(p.node))}」</a>`;
    let msg = "";
    if (kind === "concept" || kind === "technical") {
      msg = setMode("universal", "已切换为<b>通用解释</b>（不预设技术背景）。");
      if (unseenPr.length) msg += ` 另外，这个概念有已验证前置你还没看过：${prLink(unseenPr[0], "先学")}（点击会把它插入路线并记住返回点）。`;
      else msg += ` 若还是难：研究数据未标注已验证前置，Guide 不会虚构退路——试试「故事」或「跨域」讲法。`;
    } else if (kind === "background") {
      msg = setMode("story", "已切换为<b>故事模式</b>：问题如何出现、旧方法为何不够、它如何接住。");
    } else if (kind === "connections") {
      msg = setMode("bridge", "已切换为<b>知识桥</b>。也可以在 Studio 的 FOUNDATION / CONNECTIONS 两节直接看关系标注。");
    } else if (kind === "explain") {
      const ta = $("#s-note", panel);
      if (ta) { const d = ta.closest("details"); if (d) d.open = true; ta.focus(); ta.scrollIntoView({ behavior: "smooth", block: "center" }); }
      msg = "试着用你自己的话写在理解检验里——40 字以上即计为「能讲」。写不出来的那半句，往往就是你其实没懂的那半句。";
    } else if (kind === "example") {
      const appSec = $(".s-sec.d", panel);
      if (appSec) { appSec.open = true; appSec.scrollIntoView({ behavior: "smooth", block: "start" }); }
      msg = "已展开「APPLICATION · 真实公司与场景」——研究连接的真实载体就是例子。";
      if (unseenPr.length) msg += ` 若例子仍然抽象，可能缺前置：${prLink(unseenPr[0], "先学")}。`;
    }
    /* 困难 ×2 或概念没懂且前置未看 → 建议重建路线 */
    const rec = P.difficulties[n.id] || { count: 0 };
    rec.count += 1; rec.kind = kind; rec.ts = Date.now();
    rec.lastResolution = { action: kind, msg: "见当日学习页", mode: kind === "background" ? "story" : kind === "connections" ? "bridge" : ["concept", "technical"].includes(kind) ? "universal" : "inline" };
    P.difficulties[n.id] = rec;
    hist("difficulty", n.id, DIFF_LABEL[kind]);
    if (rec.count >= 2 && unseenPr.length) {
      msg += ` <b>同一概念已卡了 ${rec.count} 次</b>——建议重建路线：${prLink(unseenPr[0], "先补前置")}，学完自动回到这里（原目标保留）。`;
    }
    res.innerHTML = msg; res.hidden = false;
    /* 路线适应：点击前置链接 = 插入当前路线（目标保留）+ 记住返回点 */
    res.querySelectorAll("[data-ins]").forEach((a) => a.addEventListener("click", () => {
      insertIntoRoute(a.dataset.ins, a.dataset.insWhy || "学习困难退回");
    }));
  }

  /* 路线插入（route adaptation）：前置插进当前路线，目标保留 */
  function insertIntoRoute(prereqId, reason) {
    if (!P.route) return;
    const t = P.route.target;
    const at = P.route.plan.indexOf(t);
    if (!P.route.plan.includes(prereqId)) {
      P.route.plan.splice(at >= 0 ? at : P.route.plan.length, 0, prereqId);
      P.route.inserted.push(prereqId);
      P.adaptations.push({ ts: Date.now(), inserted: prereqId, for: t, reason });
      hist("adapt", t, `插入前置 ${nameOf(prereqId)}`);
    }
    if (typeof Learn !== "undefined") { /* 复用缺口返回机制：先回到发现困难的原概念，路线条再带回原目标 */
      Learn.noteGapFrom(prereqId, curId || t, `${reason}（路线目标保留：${nameOf(t)}）`);
    }
    saveP();
  }

  /* ═══════════════ 导出 / 导入 ═══════════════ */
  function exportAll() {
    const data = { schema: "gametower.profile.v1", exported_at: new Date().toISOString(), profile: P, progress: (typeof Learn !== "undefined" && Learn.dump) ? Learn.dump() : null };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "gametower-profile.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function importAll(file) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const obj = JSON.parse(rd.result);
        if (!obj || (!obj.profile && !obj.progress)) throw new Error("不是 GameTower 学习档案");
        if (!confirm("导入将覆盖本机当前的学习画像与进度，继续？")) return;
        if (obj.profile) P = Object.assign(blankProfile(), obj.profile);
        if (obj.progress && typeof Learn !== "undefined" && Learn.restore) Learn.restore(obj.progress);
        saveP();
        renderHome();
      } catch (e) { alert("导入失败：" + e.message); }
    };
    rd.readAsText(file);
  }

  /* ═══════════════ init ═══════════════ */
  function init(ldata) { LEARN = ldata; }

  return { init, handles, isSpace, route, onEscape, trail, mountStudio, renderHome, recommendTop, planRoute, insertIntoRoute, exportAll, importAll };
})();
