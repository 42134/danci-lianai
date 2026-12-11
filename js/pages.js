/* ============ 伊蕾娜剧情 / 樱子阅读 / 首页 / 相册 / 工具 / 路由 ============ */

/* ⑧ 伊蕾娜 · 旅行日记（视觉小说） */
function modeStory(unit) {
  const S = unit.story; if (!S) return toast("这个单元还没有剧情");
  const host = S.host || "elaina"; shell(host, S.title);
  let i = 0, right = 0, qs = 0;
  const bgFallback = "linear-gradient(160deg,#4b3c8f,#a58ad8 60%,#ffd1e6)";
  const draw = () => {
    if (i >= S.lines.length) return end();
    setProg(i / S.lines.length);
    const L = S.lines[i]; const g = GIRLS[L.who];
    const name = L.who === "narrator" ? "旁白" : (g ? g.name : L.who);
    $("#stage").innerHTML = `<div class="vn" style="background-image:url('${esc(S.bg || "")}'),${bgFallback};--c:${g ? g.color : "#7d72a8"}">
      ${g ? `<div class="por"><img src="${esc(g.img)}" onerror="this.parentNode.remove()"></div>` : ""}
      <div class="box" id="box">${L.who !== "narrator" ? `<div class="name">${esc(name)}</div>` : ""}
        <div class="en" ${L.who === "narrator" ? 'style="font-style:italic"' : ""}>${mark(L.en)}</div>
        <div class="cn hidden" id="cn">${esc(L.cn)}</div>
        <div id="q"></div>
        <div class="tools"><button class="btn sm" id="tcn">中</button><button class="btn sm" id="tsp">🔊</button>
          <button class="btn sm pri" id="tnx">${L.q ? "回答后继续" : "▶ 下一句"}</button></div></div></div>
      <p class="muted center">点黄色单词看卡片 · 先自己读懂，再点“中”核对</p>`;
    const speak = () => play(AU.story(unit, i), L.en); if (P.set.auto) speak();
    $("#tsp").onclick = e => { e.stopPropagation(); speak(); };
    $("#tcn").onclick = e => { e.stopPropagation(); $("#cn").classList.toggle("hidden"); };
    let locked = !!L.q;
    const go = () => { if (locked) return; i++; draw(); };
    $("#tnx").onclick = e => { e.stopPropagation(); go(); };
    $("#box").onclick = e => { if (!e.target.closest("button,.hl")) go(); };
    if (L.q) { qs++;
      $("#q").innerHTML = `<p style="margin:10px 0 4px"><b>❓ ${esc(L.q.ask)}</b></p><div class="opts">${L.q.opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join("")}</div>`;
      $$("#q .opt").forEach(b => b.onclick = e => { e.stopPropagation(); if (!locked) return;
        const ok = +b.dataset.k === L.q.ans; locked = false;
        $$("#q .opt").forEach(x => { x.disabled = true; if (+x.dataset.k === L.q.ans) x.classList.add("ok"); });
        if (!ok) b.classList.add("bad"); else { right++; aff(host, 3); }
        say(host, ok ? "right" : "wrong"); if (L.q.why) $("#q").insertAdjacentHTML("beforeend", `<div class="memo" style="margin-top:8px;padding:6px 10px;background:#fff6d8;border-radius:8px">💡 ${esc(L.q.why)}</div>`);
        $("#tnx").textContent = "▶ 下一句"; });
    }
  };
  const end = () => { setProg(1); say(host, "done"); confetti("✨");
    $("#stage").innerHTML = `<div class="card center"><div class="big">📖 本站旅程结束</div><p class="muted">剧情问答 ${right}/${qs} · 好感度 +${right * 3}</p>
      <p>本单元 20 个词都在故事里出现过了。点下面任意一个复习：</p>
      <p>${unit.words.map(w => `<span class="hl" data-w="${esc(w.w.toLowerCase())}">${esc(w.w)}</span>`).join(" · ")}</p>
      <div class="row" style="justify-content:center"><button class="btn pink" onclick="modeStory(UNITS[${UNITS.indexOf(unit)}])">重温</button><button class="btn pri" onclick="location.hash=''">回到首页</button></div></div>`; };
  draw();
}

/* ⑨ 奈良樱子 · 阅读角（考研风短文填空） */
function modeReading(unit) {
  const Pg = unit.passage; if (!Pg) return toast("这个单元还没有短文");
  shell("sakurako", `阅读角 · ${Pg.title}`);
  const ans = []; let k = 0;
  const html = esc(Pg.en).replace(MARK, (m, form, h) => { ans.push({ form, hd: headOf(form, h) }); return `<button class="gap" data-g="${k++}">&nbsp;${k}&nbsp;</button>`; });
  const fill = Array(ans.length).fill(null); let cur = 0, checked = false;
  const bank = shuffle(ans.map((a, i) => ({ t: a.form, i })));
  $("#stage").innerHTML = `<div class="card"><span class="tag">📚 选中空格，再点下方单词填进去</span>
    <h3 style="margin:6px 0">${esc(Pg.title)}</h3><div class="passage noPop" id="ps">${html}</div>
    <div class="row" style="margin-top:12px"><button class="btn sm" id="tcn">显示译文</button><button class="btn sm" id="rd">🔊 朗读全文</button></div>
    <p class="muted hidden" id="cn">${esc(Pg.cn)}</p>
    <div class="bank" id="bk"></div></div>`;
  const draw = () => {
    $$(".gap").forEach(g => { const i = +g.dataset.g; g.classList.toggle("cur", i === cur && !checked);
      g.innerHTML = fill[i] ? esc(fill[i].t) : `&nbsp;${i + 1}&nbsp;`;
      g.onclick = () => { if (checked) return; if (fill[i]) fill[i] = null; cur = i; draw(); }; });
    $("#bk").innerHTML = checked ? `<button class="btn pri next" onclick="location.hash=''">完成 · 回到首页</button>` :
      bank.map(b => `<button class="chip ${fill.includes(b) ? "used" : ""}" data-b="${b.i}">${esc(b.t)}</button>`).join("") +
      `<button class="btn pink sm" id="sub" style="margin-left:auto">提交</button>`;
    $$("#bk .chip").forEach(c => c.onclick = () => { fill[cur] = bank.find(b => b.i === +c.dataset.b);
      const n = fill.findIndex(f => !f); cur = n < 0 ? cur : n; draw(); });
    const s = $("#sub"); if (s) s.onclick = submit;
  };
  const submit = () => {
    if (fill.some(f => !f)) { toast("还有空没填哦"); return; }
    checked = true; let right = 0;
    ans.forEach((a, i) => { const ok = fill[i].t.toLowerCase() === a.form.toLowerCase(); if (ok) right++; grade(a.hd, ok); });
    aff("sakurako", right * 2); say("sakurako", right === ans.length ? "right" : "wrong");
    draw();
    $$(".gap").forEach(g => { const i = +g.dataset.g; const ok = fill[i].t.toLowerCase() === ans[i].form.toLowerCase();
      g.classList.add(ok ? "ok" : "bad"); if (!ok) g.innerHTML = `${esc(fill[i].t)} → ${esc(ans[i].form)}`;
      g.onclick = () => popWord(ans[i].hd); });
    toast(`答对 ${right}/${ans.length}`); if (right === ans.length) confetti("🌸");
  };
  $("#tcn").onclick = () => $("#cn").classList.toggle("hidden");
  $("#rd").onclick = () => tts(Pg.en);
  draw();
}

/* ---------- 玩法注册表（首页九宫格就是按这个画的） ---------- */
const MODES = [
  { id: "story", girl: "elaina", name: "旅行日记", desc: "剧情里遇见单词", fn: modeStory },
  { id: "learn", girl: "chitanda", name: "好奇心单词卡", desc: "先猜后看，语境初见", fn: modeLearn },
  { id: "detective", girl: "haibara", name: "语境侦探", desc: "从句子推理词义", fn: modeDetective },
  { id: "spell", girl: "rin", name: "咒语拼写", desc: "听写拼出单词", fn: modeSpell },
  { id: "scramble", girl: "shibuya", name: "句子舞台", desc: "打乱句子重排", fn: modeScramble },
  { id: "listen", girl: "inori", name: "听力歌会", desc: "听句子抓单词", fn: modeListen },
  { id: "match", girl: "snow", name: "苹果配对", desc: "限时词义连线", fn: modeMatch },
  { id: "reading", girl: "sakurako", name: "考研阅读角", desc: "短文选词填空", fn: modeReading },
  { id: "boss", girl: "suzuran", name: "复习 Boss 战", desc: "到期词混合大乱斗", fn: modeBoss }
];
const lvOf = n => CG_UNLOCK.filter(x => n >= x).length;

function renderHome() {
  stopAll();
  if (!UNITS.length) { app().innerHTML = `<div class="card">data/units.js 里还没有单元数据。</div>`; return; }
  P.unit = Math.min(P.unit, UNITS.length - 1);
  const u = UNITS[P.unit]; const due = dueWords().length; const learned = Object.keys(P.w).length;
  app().innerHTML = `
  <div class="hero"><div class="logo">单词恋爱物语<small>2027 考研英语红宝书 · 6591 词 · 已载入 ${UNITS.length} 单元</small></div>
    <div class="row"><button class="btn sm" onclick="location.hash='#/gallery'">💗 相册</button><button class="btn sm" onclick="location.hash='#/tools'">🛠 工具</button></div></div>
  <div class="stats" style="margin-top:14px">
    <div class="stat"><b>🔥 ${P.streak.d === dayStr() || P.streak.d === dayStr(Date.now() - 864e5) ? P.streak.n : 0}</b><span>连续天数</span></div>
    <div class="stat"><b>${P.today.d === dayStr() ? P.today.n : 0}</b><span>今日答题</span></div>
    <div class="stat"><b>${learned}</b><span>见过的词</span></div>
    <div class="stat"><b style="color:${due ? "var(--bad)" : "inherit"}">${due}</b><span>待复习</span></div></div>
  <div class="card row" style="justify-content:space-between">
    <div><b>当前单元：</b><select id="us">${UNITS.map((x, i) => `<option value="${i}" ${i === P.unit ? "selected" : ""}>Unit ${pad(x.id)} · ${esc(x.title)}</option>`).join("")}</select></div>
    <div class="muted">推荐顺序：旅行日记 → 单词卡 → 侦探 → 拼写 → 其余随意 → 第二天 Boss 战</div></div>
  <div class="grid">${MODES.map((m, k) => { const g = GIRLS[m.girl]; const a = P.aff[m.girl] || 0; const nx = CG_UNLOCK.find(x => a < x) || CG_UNLOCK.at(-1);
    return `<button class="tile" style="--c:${g.color}" data-m="${m.id}">
      <div class="pic"><img src="${esc(g.img)}" alt="" onerror="this.remove()"><span class="badge">${k + 1}. ${esc(m.name)}</span></div>
      <div class="info"><b>${esc(g.name)}</b><p>${esc(m.desc)}${m.id === "boss" && due ? ` · <b style="color:var(--bad)">${due} 词待复习</b>` : ""}</p>
      <div class="heart"><i style="width:${Math.min(100, a / nx * 100)}%"></i></div><p style="margin:4px 0 0">💗 ${a} · Lv.${lvOf(a)}</p></div></button>`; }).join("")}</div>`;
  $("#us").onchange = e => { P.unit = +e.target.value; save(); renderHome(); };
  $$("[data-m]").forEach(b => b.onclick = () => location.hash = `#/u/${P.unit}/${b.dataset.m}`);
}

function renderGallery() {
  stopAll();
  app().innerHTML = `<div class="topbar"><button class="btn sm" onclick="location.hash=''">← 返回</button><div class="ttl">💗 好感度相册</div><div class="score"></div></div>
  <p class="muted center">在各自的玩法里答对题提升好感度，达到 ${CG_UNLOCK.join(" / ")} 解锁照片</p>
  <div class="grid">${Object.entries(GIRLS).map(([id, g]) => { const a = P.aff[id] || 0;
    return `<div class="card" style="--c:${g.color};margin:0"><div class="row">${avatar(id)}<div><b>${esc(g.name)}</b><div class="muted">${g.tags.map(esc).join(" · ")}</div><div>💗 ${a}</div></div></div>
    <div class="cgs">${g.cg.map((p, i) => a >= CG_UNLOCK[i]
      ? `<div class="cg"><span>放图片到<br>${esc(p)}</span><img src="${esc(p)}" onerror="this.remove()"></div>`
      : `<div class="cg"><div><div class="lock">🔒</div>💗${CG_UNLOCK[i]}</div></div>`).join("")}</div></div>`; }).join("")}</div>`;
}

/* ---------- 工具：体检 / 配音清单 / 进度备份 / 设置 ---------- */
function checkUnit(u) {
  const errs = []; const need = ["w", "ph", "pos", "core", "cn", "memo"];
  if (!u.id) errs.push("缺 id");
  (u.words || []).forEach((w, i) => {
    need.forEach(f => { if (!w[f]) errs.push(`第${i + 1}词 ${w.w || "?"} 缺 ${f}`); });
    if (!w.ex || !w.ex.en || !w.ex.cn) errs.push(`${w.w} 缺例句`);
    else if (!new RegExp("\\[\\[").test(w.ex.en) || formIn(w.ex.en, (w.w || "").toLowerCase()) === undefined) errs.push(`${w.w} 例句没用 [[ ]] 标出`);
    else { let hit = false; w.ex.en.replace(MARK, (m, f, h) => { if (headOf(f, h) === w.w.toLowerCase()) hit = true; }); if (!hit) errs.push(`${w.w} 例句里的 [[ ]] 和单词对不上（变形要写 [[变形|原形]]）`); }
    if (!w.wrong || w.wrong.length < 3) errs.push(`${w.w} 干扰项 wrong 少于 3 个`);
    else if (w.wrong.includes(w.core)) errs.push(`${w.w} 干扰项里混进了正确答案`);
    if (!w.col || w.col.length < 2) errs.push(`${w.w} 搭配 col 少于 2 个`);
  });
  if ((u.words || []).length !== 20) errs.push(`单词数是 ${(u.words || []).length}，应为 20`);
  if (!u.story) errs.push("缺 story"); else {
    const seen = new Set(); u.story.lines.forEach((L, i) => { L.en.replace(MARK, (m, f, h) => seen.add(headOf(f, h)));
      if (L.q && (L.q.ans >= L.q.opts.length)) errs.push(`剧情第${i + 1}句 q.ans 越界`); });
    const miss = u.words.filter(w => !seen.has(w.w.toLowerCase())).map(w => w.w); if (miss.length) errs.push("剧情里没出现：" + miss.join(", "));
  }
  if (!u.passage) errs.push("缺 passage"); else { const n = (u.passage.en.match(MARK) || []).length; if (n < 6) errs.push(`短文只挖了 ${n} 个空（建议 8-10）`); }
  return errs;
}
function voiceList(u) {
  const L = ["文件名\t要让 Muse 念的内容"];
  u.words.forEach(w => L.push(`audio/words/${w.w}.mp3\t${w.w}`));
  u.words.forEach(w => L.push(`${AU.sent(u, w.w)}\t${plain(w.ex.en)}`));
  (u.story?.lines || []).forEach((l, i) => L.push(`${AU.story(u, i)}\t[${l.who}] ${plain(l.en)}`));
  return L.join("\n");
}
function girlVoiceList() {
  const L = ["文件名\t台词"]; Object.entries(GIRLS).forEach(([id, g]) => Object.entries(g.lines).forEach(([t, arr]) => arr.forEach((s, i) => L.push(`${AU.girl(id, t, i)}\t[${g.name}] ${s}`)))); return L.join("\n");
}
function download(name, text) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })); a.download = name; a.click(); }

function renderTools() {
  stopAll();
  const rep = UNITS.map(u => { const e = checkUnit(u); return `<div><b>Unit ${pad(u.id)} ${esc(u.title)}</b>：${e.length ? `<span style="color:var(--bad)">${e.length} 个问题</span><ul>${e.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "✅ 完美"}</div>`; }).join("");
  app().innerHTML = `<div class="topbar"><button class="btn sm" onclick="location.hash=''">← 返回</button><div class="ttl">🛠 工具箱</div><div class="score"></div></div>
  <div class="card"><h3>① 数据体检（AI 生成的单元粘进来后先来这里看）</h3>${rep}</div>
  <div class="card"><h3>② 配音清单（给 Muse 用）</h3>
    <div class="row"><select id="vu">${UNITS.map((x, i) => `<option value="${i}">Unit ${pad(x.id)}</option>`).join("")}</select>
    <button class="btn sm" id="v1">生成单元清单</button><button class="btn sm" id="v2">生成角色台词清单</button><button class="btn sm pri" id="vd">下载为 txt</button></div>
    <textarea id="vt" readonly placeholder="点上面的按钮"></textarea></div>
  <div class="card"><h3>③ 进度备份（电脑 ↔ 手机搬家）</h3>
    <div class="row"><button class="btn sm" id="ex">导出进度</button><label class="btn sm">导入进度<input type="file" id="im" accept=".json" hidden></label>
    <button class="btn sm" id="rs" style="color:var(--bad)">清空全部进度</button></div></div>
  <div class="card"><h3>④ 设置</h3>
    <label class="row"><input type="checkbox" id="st" ${P.set.tts ? "checked" : ""}> 没有配音文件时用浏览器朗读英文</label>
    <label class="row"><input type="checkbox" id="sa" ${P.set.auto ? "checked" : ""}> 剧情模式自动朗读</label>
    <label class="row">语速 <input type="range" id="sr" min="0.5" max="1.3" step="0.05" value="${P.set.rate}"> <span id="srv">${P.set.rate}</span> <button class="btn sm" onclick="tts('Nobody realized the magnitude of the problem at first.')">试听</button></label></div>`;
  $("#v1").onclick = () => $("#vt").value = voiceList(UNITS[+$("#vu").value]);
  $("#v2").onclick = () => $("#vt").value = girlVoiceList();
  $("#vd").onclick = () => download("配音清单.txt", $("#vt").value);
  $("#ex").onclick = () => download(`单词进度_${dayStr()}.json`, JSON.stringify(P));
  $("#im").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { P = Object.assign(P, JSON.parse(t)); save(); toast("导入成功"); }); };
  $("#rs").onclick = () => { if (confirm("确定清空所有学习进度和好感度？")) { localStorage.removeItem(KEY); location.reload(); } };
  $("#st").onchange = e => { P.set.tts = e.target.checked; save(); };
  $("#sa").onchange = e => { P.set.auto = e.target.checked; save(); };
  $("#sr").oninput = e => { P.set.rate = +e.target.value; $("#srv").textContent = e.target.value; save(); };
}

/* ---------- 路由 ---------- */
function route() {
  $("#pop").classList.add("hidden"); window.scrollTo(0, 0);
  const h = location.hash.replace(/^#\/?/, "").split("/");
  if (h[0] === "gallery") return renderGallery();
  if (h[0] === "tools") return renderTools();
  if (h[0] === "u") { const u = UNITS[+h[1]]; const m = MODES.find(x => x.id === h[2]); if (u && m) return m.fn(u); }
  renderHome();
}
window.addEventListener("hashchange", route);
route();
