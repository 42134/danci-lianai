/* ============ 核心：工具函数 / 进度存档 / 声音 / 路由 ============ */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pad = (n, k = 3) => String(n).padStart(k, "0");
const app = () => $("#app");

/* ---- [[form|head]] 标记解析 ---- */
const MARK = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
const plain = s => String(s || "").replace(MARK, "$1");
const headOf = (form, h) => (h || form).trim().toLowerCase();
/* mode: all=全部高亮可点 | target=只高亮目标词 | blank=目标词挖空 */
function mark(s, mode = "all", target = "") {
  return esc(s).replace(MARK, (m, form, h) => {
    const hd = headOf(form, h);
    if (mode === "all") return `<span class="hl" data-w="${esc(hd)}">${form}</span>`;
    if (hd !== target) return form;
    if (mode === "target") return `<span class="hl" data-w="${esc(hd)}">${form}</span>`;
    return `<span class="blank">${form[0]}${"_".repeat(form.length - 1)}</span>`;
  });
}
/* 句子里目标词实际出现的样子（savings 而不是 saving） */
function formIn(s, w) { let f = w; String(s).replace(MARK, (m, form, h) => { if (headOf(form, h) === w && f === w) f = form; }); return f; }

/* ---- 存档（浏览器本地，换设备用“工具→导出进度”） ---- */
const KEY = "vgirl_v1";
const INT = [0, 1, 2, 4, 7, 15, 30]; // 艾宾浩斯间隔（天）
let P = JSON.parse(localStorage.getItem(KEY) || "null") || {};
P = Object.assign({ w: {}, aff: {}, xp: 0, streak: { d: "", n: 0 }, today: { d: "", n: 0 }, unit: 0,
  set: { tts: true, rate: 0.9, auto: true } }, P);
const save = () => localStorage.setItem(KEY, JSON.stringify(P));
const dayStr = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function bumpToday() {
  const t = dayStr();
  if (P.today.d !== t) { P.today = { d: t, n: 0 }; }
  if (P.streak.d !== t) { P.streak.n = P.streak.d === dayStr(Date.now() - 864e5) ? P.streak.n + 1 : 1; P.streak.d = t; }
  P.today.n++;
}
function grade(w, ok) {
  const r = P.w[w] || (P.w[w] = { b: 0, due: 0, r: 0, x: 0 });
  if (ok) { r.b = Math.min(r.b + 1, 6); r.r++; r.due = Date.now() + INT[r.b] * 864e5; }
  else { r.b = Math.min(r.b, 1); r.x++; r.due = Date.now() + 10 * 60e3; }
  P.xp += ok ? 10 : 2; bumpToday(); save();
}
function aff(gid, n) {
  const before = P.aff[gid] || 0; P.aff[gid] = before + n; save();
  const lv = CG_UNLOCK.findIndex(x => before < x && P.aff[gid] >= x);
  if (lv >= 0) { confetti("💗"); toast(`${GIRLS[gid].name} 好感度提升！解锁相册第 ${lv + 1} 张`); }
}
const dueWords = () => { const now = Date.now(); const out = [];
  UNITS.forEach(u => u.words.forEach(w => { const r = P.w[w.w]; if (r && r.due <= now) out.push({ u, w }); })); return out; };

/* ---- 声音：先找 Muse 配音文件，找不到就用浏览器朗读 ---- */
const badAudio = new Set();
let curAudio = null;
function stopAll() { try { curAudio && curAudio.pause(); } catch (e) {} if (window.speechSynthesis) speechSynthesis.cancel(); }
let enVoice = null;
function pickVoice() {
  if (enVoice || !window.speechSynthesis) return enVoice;
  const vs = speechSynthesis.getVoices().filter(v => /en[-_]US|en[-_]GB/i.test(v.lang));
  enVoice = vs.find(v => /female|samantha|zira|aria|jenny|google us/i.test(v.name)) || vs[0] || null;
  return enVoice;
}
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { enVoice = null; pickVoice(); };
function tts(text, rate) {
  return new Promise(res => {
    if (!text || !P.set.tts || !window.speechSynthesis) return res();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(plain(text));
    u.lang = "en-US"; u.rate = rate || P.set.rate; const v = pickVoice(); if (v) u.voice = v;
    u.onend = res; u.onerror = res; speechSynthesis.speak(u);
  });
}
function play(path, fallbackText, rate) {
  stopAll();
  return new Promise(res => {
    if (!path || badAudio.has(path) || rate) return tts(fallbackText, rate).then(res);
    let fell = false;
    const fb = () => { if (fell) return; fell = true; badAudio.add(path); tts(fallbackText).then(res); };
    const a = new Audio(path); curAudio = a; a.onended = res; a.onerror = fb;
    a.play().catch(fb);
  });
}
const AU = {
  word: w => `audio/words/${w}.mp3`,
  sent: (u, w) => `audio/sent/u${pad(u.id)}_${w}.mp3`,
  story: (u, i) => `audio/story/u${pad(u.id)}_${pad(i + 1, 2)}.mp3`,
  girl: (g, t, i) => `audio/girls/${g}_${t}_${i + 1}.mp3`
};

/* ---- 角色说话 ---- */
function say(gid, type) {
  const g = GIRLS[gid]; if (!g) return;
  const arr = g.lines[type] || []; if (!arr.length) return;
  const i = Math.floor(Math.random() * arr.length);
  const b = $("#bubble"); if (b) { b.textContent = arr[i]; b.style.animation = "none"; b.offsetHeight; b.style.animation = ""; }
  const p = AU.girl(gid, type, i);
  if (!badAudio.has(p)) { const a = new Audio(p); a.onerror = () => badAudio.add(p); a.play().catch(() => badAudio.add(p)); }
}
function avatar(gid, cls = "sm") {
  const g = GIRLS[gid] || { name: gid, color: "#999", img: "" };
  return `<div class="ava ${cls}" style="--c:${g.color}"><span>${esc(g.name[0])}</span><img src="${esc(g.img)}" alt="" onerror="this.remove()"></div>`;
}

/* ---- 小特效 ---- */
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 1800); }
function confetti(ch = "✨", n = 14) {
  for (let i = 0; i < n; i++) { const s = document.createElement("div"); s.className = "confetti"; s.textContent = rnd([ch, "✨", "💜", "⭐"]);
    s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * .5 + "s"; document.body.appendChild(s); setTimeout(() => s.remove(), 2300); }
}
function shake(el) { el.classList.remove("shake"); el.offsetWidth; el.classList.add("shake"); }

/* ---- 单词释义块 & 点词弹窗 ---- */
function findWord(w) { for (const u of UNITS) { const f = u.words.find(x => x.w.toLowerCase() === w); if (f) return { u, w: f }; } return null; }
function revealHTML({ u, w }) {
  return `<div class="reveal">
    <div><span class="w">${esc(w.w)}</span><span class="ph">${esc(w.ph)}</span>
      <button class="ico" style="width:32px;height:32px;font-size:14px;margin-left:6px" onclick="play('${AU.word(w.w)}','${esc(w.w)}')">🔊</button></div>
    <div style="margin-top:6px"><b>${esc(w.cn)}</b></div>
    <div class="muted" style="margin-top:6px">${esc(plain(w.ex.en))}<br>${esc(w.ex.cn)}</div>
    <div>${(w.col || []).map(c => `<span class="col">${esc(c)}</span>`).join("")}</div>
    ${w.memo ? `<div class="memo">💡 ${esc(w.memo)}</div>` : ""}</div>`;
}
function popWord(hd) {
  const it = findWord(hd); if (!it) return toast("词库里没找到 " + hd);
  const p = $("#pop"); p.innerHTML = `<div class="card">${revealHTML(it)}<button class="btn pri next" onclick="$('#pop').classList.add('hidden')">知道了</button></div>`;
  p.classList.remove("hidden"); play(AU.word(it.w.w), it.w.w);
}
document.addEventListener("click", e => {
  const h = e.target.closest(".hl[data-w]"); if (h && !h.closest(".noPop")) { e.stopPropagation(); popWord(h.dataset.w); }
  if (e.target.id === "pop") e.target.classList.add("hidden");
});

/* ---- 玩法页外壳 + 通用答题流程 ---- */
function shell(gid, title) {
  stopAll();
  const g = GIRLS[gid];
  app().innerHTML = `<div style="--c:${g.color}">
    <div class="topbar"><button class="btn sm" onclick="location.hash=''">← 返回</button>
      <div class="ttl">${esc(title)}</div><div class="score" id="score"></div></div>
    <div class="host">${avatar(gid)}<div class="bubble" id="bubble">…</div></div>
    <div id="bossArea"></div>
    <div class="prog"><i id="progbar"></i></div>
    <div id="stage"></div></div>`;
  say(gid, "hello");
}
const setProg = r => { const b = $("#progbar"); if (b) b.style.width = Math.round(r * 100) + "%"; };

/* items: [{u,w}]；ask(item, answered(ok), next) 负责画题 */
function runQueue({ gid, title, items, ask, onAnswer, onEnd }) {
  shell(gid, title);
  let i = 0, right = 0, combo = 0; const wrongs = [];
  const score = () => $("#score").textContent = `✔${right}  🔥${combo}`;
  score();
  const next = () => {
    if (i >= items.length) return finish();
    setProg(i / items.length);
    let answered = false;
    ask(items[i], ok => {
      if (answered) return; answered = true;
      if (ok) { right++; combo++; aff(gid, 2); if (combo % 5 === 0) confetti("🔥"); } else { combo = 0; wrongs.push(items[i]); }
      say(gid, ok ? "right" : "wrong"); score();
      onAnswer && onAnswer(ok, combo);
    }, () => { i++; next(); });
  };
  const finish = () => {
    setProg(1); say(gid, "done"); confetti();
    if (onEnd && onEnd(right, items.length) === false) return;
    $("#stage").innerHTML = `<div class="card center">
      <div class="big">${right} / ${items.length}</div><p class="muted">本轮正确数 · 好感度 +${right * 2}</p>
      ${wrongs.length ? `<p><b>需要再见面的词：</b>${wrongs.map(x => `<span class="hl" data-w="${esc(x.w.w.toLowerCase())}">${esc(x.w.w)}</span>`).join("、")}</p>` : "<p>全对！完美通关 ✨</p>"}
      <div class="row" style="justify-content:center">
        ${wrongs.length ? `<button class="btn pink" id="redo">只练错题</button>` : ""}
        <button class="btn pri" onclick="location.hash=''">回到首页</button></div></div>`;
    const r = $("#redo"); if (r) r.onclick = () => runQueue({ gid, title, items: shuffle(wrongs), ask, onAnswer, onEnd });
  };
  next();
}
/* 回车 = 下一题（电脑端方便） */
document.addEventListener("keydown", e => { if (e.key === "Enter" && !e.target.matches("input")) { const n = $(".next:not(.hidden)"); if (n) n.click(); } });
