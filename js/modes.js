/* ============ 玩法：题型渲染器 + 千反田/白雪姬/铃兰 ============ */
const nextBtn = (txt = "下一题 ▶") => `<button class="btn pri next hidden" id="nx">${txt}</button>`;
function showNext(next) { const n = $("#nx"); n.classList.remove("hidden"); n.onclick = next; n.focus({ preventScroll: true }); }

/* ① 灰原哀 · 语境侦探：看句子猜词义 */
function qDetective(it, done, next) {
  const { u, w } = it;
  const opts = shuffle([w.core, ...(w.wrong || []).slice(0, 3)]);
  $("#stage").innerHTML = `<div class="card"><span class="tag">🔍 根据上下文推理划线词的意思</span>
    <p class="sent noPop">${mark(w.ex.en, "target", w.w.toLowerCase())}</p>
    <button class="ico" id="sp">🔊</button>
    <div class="opts">${opts.map(o => `<button class="opt">${esc(o)}</button>`).join("")}</div>
    <div id="rv"></div>${nextBtn()}</div>`;
  $("#sp").onclick = () => play(AU.sent(u, w.w), w.ex.en);
  $$(".opt").forEach(b => b.onclick = () => {
    const ok = b.textContent === w.core;
    $$(".opt").forEach(x => { x.disabled = true; if (x.textContent === w.core) x.classList.add("ok"); });
    if (!ok) { b.classList.add("bad"); shake(b); }
    grade(w.w, ok); done(ok); $("#rv").innerHTML = revealHTML(it); showNext(next);
  });
}

/* ② 远坂凛 · 咒语拼写：听+看中文，拼出词 */
function qSpell(it, done, next) {
  const { u, w } = it; const ans = formIn(w.ex.en, w.w.toLowerCase());
  let tries = 0, shown = 1;
  $("#stage").innerHTML = `<div class="card"><span class="tag">🔮 咏唱咒语：拼出空格里的词</span>
    <p class="muted">${esc(w.ex.cn)}</p>
    <p class="sent">${mark(w.ex.en, "blank", w.w.toLowerCase())}</p>
    <div class="row"><button class="ico" id="sp">🔊</button><button class="btn sm" id="hint">💡 提示一个字母</button>
      <span class="muted">释义：${esc(w.core)}</span></div>
    <input class="spell" id="in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="在这里拼写，回车提交">
    <div id="rv"></div>${nextBtn()}</div>`;
  const inp = $("#in"); inp.focus();
  $("#sp").onclick = () => play(AU.sent(u, w.w), w.ex.en);
  $("#hint").onclick = () => { shown = Math.min(shown + 1, ans.length); tries += .5;
    $(".blank").textContent = ans.slice(0, shown) + "_".repeat(ans.length - shown); };
  const finish = ok => { inp.disabled = true; grade(w.w, ok); done(ok); $("#rv").innerHTML = revealHTML(it); showNext(next); };
  inp.onkeydown = e => {
    if (e.key !== "Enter" || inp.disabled) return; e.preventDefault();
    if (inp.value.trim().toLowerCase() === ans.toLowerCase()) { inp.style.background = "#c9f2dc"; play(AU.word(w.w), w.w); finish(tries < 2); }
    else { tries++; shake(inp); say("rin", "wrong"); inp.select();
      if (tries >= 3) { inp.value = ans; inp.style.background = "#ffd3d8"; finish(false); } }
  };
}

/* ③ 楪祈 · 听力歌会：听句子，选出听到的词 */
function qListen(it, done, next, pool) {
  const { u, w } = it;
  const others = shuffle((pool || u.words).filter(x => x.w !== w.w)).slice(0, 3);
  const opts = shuffle([w, ...others]);
  $("#stage").innerHTML = `<div class="card center"><span class="tag">🎵 听句子，选出你听到的单词</span>
    <div class="row" style="justify-content:center;margin:10px 0">
      <button class="btn pink" id="p1">▶ 播放</button><button class="btn" id="p2">🐢 慢速</button></div>
    <div class="opts">${opts.map(o => `<button class="opt" data-w="${esc(o.w)}" style="text-align:center;font-size:20px;font-weight:800">${esc(o.w)}</button>`).join("")}</div>
    <div id="rv" style="text-align:left"></div>${nextBtn()}</div>`;
  const go = () => play(AU.sent(u, w.w), w.ex.en);
  $("#p1").onclick = go; $("#p2").onclick = () => tts(w.ex.en, .6); setTimeout(go, 300);
  $$(".opt").forEach(b => b.onclick = () => {
    const ok = b.dataset.w === w.w;
    $$(".opt").forEach(x => { x.disabled = true; if (x.dataset.w === w.w) x.classList.add("ok"); });
    if (!ok) { b.classList.add("bad"); shake(b); }
    grade(w.w, ok); done(ok);
    $("#rv").innerHTML = `<p class="sent">${mark(w.ex.en, "target", w.w.toLowerCase())}</p>` + revealHTML(it); showNext(next);
  });
}

/* ④ 涩谷凛 · 句子舞台：把打乱的句子排回去 */
function qScramble(it, done, next) {
  const { w } = it; const toks = plain(w.ex.en).split(/\s+/);
  const size = Math.ceil(toks.length / 7); const chunks = [];
  for (let i = 0; i < toks.length; i += size) chunks.push(toks.slice(i, i + size).join(" "));
  let pool = chunks.map((t, i) => ({ t, i })); if (chunks.length > 1) while (pool.every((c, k) => c.i === k)) pool = shuffle(pool);
  else pool = shuffle(pool);
  let picked = [], failed = false;
  $("#stage").innerHTML = `<div class="card"><span class="tag">🎤 按正确顺序点击，排出完整句子</span>
    <p class="muted">${esc(w.ex.cn)}</p><div class="slots" id="sl"></div><p></p><div class="pool" id="pl"></div>
    <div class="row"><button class="btn sm" id="giveup">看答案</button></div><div id="rv"></div>${nextBtn()}</div>`;
  const draw = () => {
    $("#sl").innerHTML = picked.map((c, k) => `<button class="chip" data-k="${k}">${esc(c.t)}</button>`).join("");
    $("#pl").innerHTML = pool.map(c => `<button class="chip ${picked.includes(c) ? "used" : ""}" data-i="${c.i}">${esc(c.t)}</button>`).join("");
    $$("#sl .chip").forEach(b => b.onclick = () => { picked.splice(+b.dataset.k, 1); draw(); });
    $$("#pl .chip").forEach(b => b.onclick = () => { picked.push(pool.find(c => c.i === +b.dataset.i)); draw(); check(); });
  };
  const end = ok => { grade(w.w, ok); done(ok); $("#giveup").remove(); $$(".chip").forEach(c => c.disabled = true);
    $("#rv").innerHTML = revealHTML(it); showNext(next); };
  const check = () => {
    if (picked.length < chunks.length) return;
    if (picked.map(c => c.t).join(" ") === chunks.join(" ")) { play(AU.sent(it.u, w.w), w.ex.en); end(!failed); }
    else { failed = true; shake($("#sl")); say("shibuya", "wrong"); }
  };
  $("#giveup").onclick = () => { picked = chunks.map((t, i) => pool.find(c => c.i === i)); draw(); end(false); };
  draw();
}

/* ⑤ 千反田 · 好奇心单词卡：先看语境猜，再揭晓，自评 */
function modeLearn(unit) {
  const items = unit.words.map(w => ({ u: unit, w })); const requeued = new Set();
  runQueue({ gid: "chitanda", title: `好奇心单词卡 · ${unit.title}`, items, ask: (it, done, next) => {
    const { u, w } = it;
    $("#stage").innerHTML = `<div class="card center"><span class="tag">❓ 我很好奇！先读句子猜猜它的意思</span>
      <div class="big">${esc(w.w)}</div><div class="muted">${esc(w.ph)} · ${esc(w.pos)}</div>
      <div class="row" style="justify-content:center;margin:8px 0"><button class="ico" id="s1">🔊</button><button class="ico" id="s2">💬</button></div>
      <p class="sent noPop">${mark(w.ex.en, "target", w.w.toLowerCase())}</p>
      <button class="btn pri next" id="rvb">揭晓答案</button>
      <div id="back" class="hidden" style="text-align:left">
        <div class="center" style="margin-top:10px"><span class="core">${esc(w.core)}</span></div>${revealHTML(it)}
        <div class="grade3"><button class="btn" data-g="0">😵 不认识</button><button class="btn" data-g="1">🤔 模糊</button><button class="btn pri" data-g="2">😎 认识</button></div>
      </div></div>`;
    $("#s1").onclick = () => play(AU.word(w.w), w.w); $("#s2").onclick = () => play(AU.sent(u, w.w), w.ex.en);
    play(AU.word(w.w), w.w);
    $("#rvb").onclick = () => { $("#rvb").remove(); $("#back").classList.remove("hidden"); };
    $$("[data-g]").forEach(b => b.onclick = () => {
      const g = +b.dataset.g; grade(w.w, g === 2); done(g === 2);
      if (g < 2 && !requeued.has(w.w)) { requeued.add(w.w); items.push(it); }
      next();
    });
  } });
}

/* ⑥ 白雪姬 · 苹果配对：单词 ↔ 释义 连线 */
function modeMatch(unit) {
  shell("snow", `苹果配对 · ${unit.title}`);
  const rounds = []; const ws = shuffle(unit.words); for (let i = 0; i < ws.length; i += 5) rounds.push(ws.slice(i, i + 5));
  let r = 0, apples = 0, miss = 0; const t0 = Date.now();
  const tick = setInterval(() => { const s = $("#score"); if (!s) return clearInterval(tick); s.textContent = `🍎${apples} ⏱${Math.round((Date.now() - t0) / 1000)}s`; }, 500);
  const round = () => {
    if (r >= rounds.length) { clearInterval(tick); setProg(1); say("snow", "done"); confetti("🍎");
      $("#stage").innerHTML = `<div class="card center"><div class="big">🍎 × ${apples}</div><p class="muted">用时 ${Math.round((Date.now() - t0) / 1000)} 秒 · 失误 ${miss} 次</p>
        <div class="row" style="justify-content:center"><button class="btn pink" onclick="modeMatch(UNITS[${UNITS.indexOf(unit)}])">再玩一次</button><button class="btn pri" onclick="location.hash=''">回到首页</button></div></div>`; return; }
    setProg(r / rounds.length);
    const set = rounds[r]; const errs = {}; let left = null, matched = 0;
    $("#stage").innerHTML = `<div class="card"><span class="tag">🍎 第 ${r + 1}/${rounds.length} 篮：点左边单词，再点右边意思</span>
      <div class="match"><div style="display:grid;gap:10px">${shuffle(set).map(w => `<button class="opt" data-l="${esc(w.w)}">${esc(w.w)}</button>`).join("")}</div>
      <div style="display:grid;gap:10px">${shuffle(set).map(w => `<button class="opt" data-r="${esc(w.w)}" style="font-size:14px">${esc(w.core)}</button>`).join("")}</div></div></div>`;
    $$("[data-l]").forEach(b => b.onclick = () => { $$("[data-l]").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); left = b; play(AU.word(b.dataset.l), b.dataset.l); });
    $$("[data-r]").forEach(b => b.onclick = () => {
      if (!left) return toast("先点左边的单词哦");
      const w = left.dataset.l;
      if (b.dataset.r === w) { left.classList.add("gone"); b.classList.add("gone"); apples++; matched++; aff("snow", 2);
        grade(w, !errs[w]); left = null; if (matched === set.length) { say("snow", "right"); r++; setTimeout(round, 500); } }
      else { errs[w] = 1; miss++; shake(b); say("snow", "wrong"); }
    });
  };
  round();
}

/* ⑦ 铃兰 · 复习 Boss 战：混合题型打“遗忘魔王” */
function modeBoss(unit) {
  let items = dueWords();
  if (items.length < 8) { const have = new Set(items.map(x => x.w.w));
    const extra = UNITS.flatMap(u => u.words.map(w => ({ u, w }))).filter(x => !have.has(x.w.w))
      .sort((a, b) => (P.w[a.w.w]?.b ?? 9) - (P.w[b.w.w]?.b ?? 9));
    const learned = extra.filter(x => P.w[x.w.w]); items = items.concat((learned.length ? learned : unit.words.map(w => ({ u: unit, w }))).slice(0, 12 - items.length)); }
  items = shuffle(items).slice(0, 15);
  const maxHP = items.length * 10; let hp = maxHP, hearts = 5;
  const types = [qDetective, qSpell, qListen];
  const drawBoss = () => { $("#bossArea").innerHTML = `<div class="boss"><div class="mon">👾</div><div style="flex:1"><b>遗忘魔王</b> <span class="muted">HP ${Math.max(0, Math.round(hp))}/${maxHP}</span>
    <div class="hpbar"><i style="width:${Math.max(0, hp / maxHP * 100)}%"></i></div></div><div style="font-size:20px">${"❤".repeat(hearts)}${"🤍".repeat(5 - hearts)}</div></div>`; };
  runQueue({ gid: "suzuran", title: "复习 Boss 战", items,
    ask: (it, done, next) => { rnd(types)(it, done, () => { if (hearts <= 0 || hp <= 0) return lose(); next(); }); },
    onAnswer: (ok, combo) => {
      if (ok) { const d = 10 * (1 + combo * .2); hp -= d; const el = document.createElement("div"); el.className = "dmg"; el.textContent = "-" + Math.round(d); document.body.appendChild(el); setTimeout(() => el.remove(), 900); }
      else hearts--; drawBoss();
    },
    onEnd: () => { hp = Math.min(hp, hearts > 0 ? 0 : hp); lose(); return false; }
  });
  drawBoss();
  const lose = () => {
    const win = hp <= 0;
    if (win) confetti("🏆"); say("suzuran", win ? "done" : "wrong");
    $("#stage").innerHTML = `<div class="card center"><div class="big">${win ? "🏆 魔王被击败！" : "💔 被魔王反击了"}</div>
      <p class="muted">${win ? "今天的复习任务完成！" : "错的词已经记下，10 分钟后会再出现"}</p>
      <div class="row" style="justify-content:center"><button class="btn pink" onclick="modeBoss(UNITS[${UNITS.indexOf(unit)}])">再战</button><button class="btn pri" onclick="location.hash=''">回到首页</button></div></div>`;
  };
}

/* 简单题型的独立模式入口 */
const simpleMode = (gid, title, ask) => unit => runQueue({ gid, title: `${title} · ${unit.title}`, items: shuffle(unit.words).map(w => ({ u: unit, w })),
  ask: (it, d, n) => ask(it, d, n, unit.words) });
const modeDetective = simpleMode("haibara", "语境侦探", qDetective);
const modeSpell = simpleMode("rin", "咒语拼写", qSpell);
const modeListen = simpleMode("inori", "听力歌会", qListen);
const modeScramble = simpleMode("shibuya", "句子舞台", qScramble);
