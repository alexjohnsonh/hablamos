/* Hablamos: a small Spanish course web app. Progress is stored per profile on the device. */
(() => {
  "use strict";

  // ---------- Course model ----------
  const UNITS = window.COURSE.map((u, ui) => ({
    ...u,
    index: ui,
    items: u.items.map((r, ii) => ({
      key: `u${ui}i${ii}`,
      unit: ui,
      es: r[0],
      en: r[1],
      esAlts: r[2] ? r[2].split("|") : [],
      enAlts: r[3] ? r[3].split("|") : []
    }))
  }));
  const ALL_ITEMS = UNITS.flatMap(u => u.items);
  const ITEM = Object.fromEntries(ALL_ITEMS.map(i => [i.key, i]));

  const LESSON_KINDS = [
    { kind: "learn1", label: "Learn", icon: "📖", desc: "New phrases, part 1" },
    { kind: "learn2", label: "Learn", icon: "📘", desc: "New phrases, part 2" },
    { kind: "listen", label: "Listening", icon: "🎧", desc: "Hear it, pick it, type it" },
    { kind: "speak", label: "Speaking", icon: "🗣️", desc: "Say the phrases out loud" },
    { kind: "write", label: "Writing", icon: "✍️", desc: "Translate into Spanish" }
  ];
  const LESSONS = UNITS.flatMap(u => LESSON_KINDS.map((k, li) => ({
    id: `${u.index}-${k.kind}`, unit: u.index, n: li, ...k
  })));

  // ---------- Storage ----------
  const STORE_KEY = "hablamos.v1";
  let db = load();
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* storage unavailable */ }
    return { profiles: {}, current: null };
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) { toast("Couldn't save progress on this device"); }
  }
  const me = () => db.profiles[db.current];

  function newProfile(name, avatar) {
    const id = "p" + Date.now().toString(36);
    db.profiles[id] = {
      id, name, avatar, goal: 30, xp: 0, created: today(),
      done: {}, days: {}, freezes: 1, mistakes: {},
      settings: { sound: true, speak: true, rate: 0.9 }
    };
    db.current = id;
    save();
  }

  // ---------- Dates and streaks ----------
  function dayKey(d) {
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  }
  const today = () => dayKey(new Date());
  function addDays(key, n) {
    const [y, m, d] = key.split("-").map(Number);
    return dayKey(new Date(y, m - 1, d + n));
  }
  const active = (p, k) => p.days[k] && (p.days[k].lessons > 0 || p.days[k].frozen);

  // Spend streak freezes on missed days since the last active day.
  function applyFreezes(p) {
    const keys = Object.keys(p.days).filter(k => p.days[k].lessons > 0 || p.days[k].frozen).sort();
    if (!keys.length) return;
    const last = keys[keys.length - 1];
    const yesterday = addDays(today(), -1);
    if (last >= yesterday) return;
    const missed = [];
    for (let k = addDays(last, 1); k <= yesterday; k = addDays(k, 1)) missed.push(k);
    if (missed.length <= p.freezes) {
      missed.forEach(k => { p.days[k] = { ...(p.days[k] || {}), frozen: true, xp: 0, lessons: 0 }; });
      p.freezes -= missed.length;
      p.freezeNotice = missed.length;
      save();
    }
  }
  function streak(p) {
    let k = today();
    if (!active(p, k)) k = addDays(k, -1);
    let n = 0;
    // frozen days keep the streak alive but don't add to it
    while (active(p, k)) { if (p.days[k].lessons > 0) n++; k = addDays(k, -1); }
    return n;
  }
  const doneToday = p => !!(p.days[today()] && p.days[today()].lessons > 0);
  const xpToday = p => (p.days[today()] && p.days[today()].xp) || 0;

  // ---------- Progress helpers ----------
  const isDone = (p, l) => !!p.done[l.id];
  function currentLessonIndex(p) {
    const i = LESSONS.findIndex(l => !isDone(p, l));
    return i === -1 ? LESSONS.length : i;
  }
  const unlocked = (p, idx) => idx <= currentLessonIndex(p);
  function unlockedItems(p) {
    const cur = currentLessonIndex(p);
    const maxUnit = Math.min(UNITS.length - 1, LESSONS[Math.min(cur, LESSONS.length - 1)].unit);
    const items = [];
    UNITS.forEach(u => { if (u.index < maxUnit || (u.index === maxUnit && cur > maxUnit * 5)) items.push(...u.items); });
    return items.length ? items : UNITS[0].items.slice(0, 7);
  }

  // ---------- Text matching ----------
  const DIGITS = { "0": "cero", "1": "uno", "2": "dos", "3": "tres", "4": "cuatro", "5": "cinco", "6": "seis", "7": "siete", "8": "ocho", "9": "nueve", "10": "diez", "20": "veinte", "30": "treinta", "100": "cien" };
  function norm(s) {
    return String(s).toLowerCase().normalize("NFC")
      .replace(/[’`]/g, "'")
      .replace(/€/g, " euros ")
      .replace(/[¿¡?!.,;:"“”«»()…\-–—]/g, " ")
      .replace(/\s+/g, " ").trim()
      .split(" ").map(w => DIGITS[w] || w).join(" ");
  }
  const bare = s => norm(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  const answersFor = item => [item.es, ...item.esAlts];

  // Returns { ok, note, best }
  function checkSpanish(input, item) {
    const answers = answersFor(item);
    const n = norm(input);
    if (!n) return { ok: false };
    for (const a of answers) if (norm(a) === n) return { ok: true, best: a };
    for (const a of answers) if (bare(a) === bare(input)) return { ok: true, best: a, note: `Mind the accents: <b>${esc(a)}</b>` };
    for (const a of answers) {
      const b = bare(a);
      if (b.length > 6 && lev(b, bare(input)) <= 1) return { ok: true, best: a, note: `Small typo. Correct spelling: <b>${esc(a)}</b>` };
    }
    return { ok: false, best: item.es };
  }
  function speechScore(heard, item) {
    let best = 0;
    for (const a of answersFor(item)) {
      const t = bare(a), h = bare(heard);
      const s = 1 - lev(t, h) / Math.max(t.length, h.length, 1);
      best = Math.max(best, s);
    }
    return best;
  }

  // ---------- Audio ----------
  let voices = [];
  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    voices = speechSynthesis.getVoices();
  }
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function spanishVoice() {
    return voices.find(v => v.lang === "es-ES" && /google|mónica|monica|jorge|paulina|enhanced|premium/i.test(v.name))
      || voices.find(v => v.lang === "es-ES")
      || voices.find(v => /^es[-_]ES/i.test(v.lang))
      || voices.find(v => /^es/i.test(v.lang));
  }
  function say(text, slow) {
    if (!("speechSynthesis" in window)) { toast("Audio isn't supported in this browser"); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[¿¡]/g, ""));
    const v = spanishVoice();
    if (v) u.voice = v;
    u.lang = v ? v.lang : "es-ES";
    const base = (me() && me().settings.rate) || 0.9;
    u.rate = slow ? Math.max(0.5, base * 0.65) : base;
    speechSynthesis.speak(u);
  }
  let actx;
  function beep(kind) {
    if (!me() || !me().settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { good: [660, 880], bad: [220, 180], done: [523, 659, 784, 1046] }[kind];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === "bad" ? "square" : "sine";
        o.frequency.value = f;
        const t = actx.currentTime + i * 0.09;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(kind === "bad" ? 0.05 : 0.15, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g).connect(actx.destination);
        o.start(t); o.stop(t + 0.2);
      });
    } catch (e) { /* no audio */ }
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  // ---------- Utilities ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const words = s => s.replace(/[¿¡?!.,;:]/g, "").split(/\s+/).filter(Boolean);
  const isShort = it => words(it.es).length <= 3 && it.en.length <= 22;
  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("show"), 10);
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2600);
  }
  const app = document.getElementById("app");

  // ---------- Exercise generation ----------
  function distractors(item, pool, n, field) {
    const sameShape = pool.filter(o => o.key !== item.key && o[field] !== item[field] && o.en.split(" (")[0] !== item.en.split(" (")[0]
      && Math.abs(words(o.es).length - words(item.es).length) <= 2);
    const others = pool.filter(o => o.key !== item.key && o[field] !== item[field] && o.en.split(" (")[0] !== item.en.split(" (")[0]);
    let chosen = pick(sameShape, n);
    if (chosen.length < n) chosen = chosen.concat(pick(others.filter(o => !chosen.includes(o)), n - chosen.length));
    if (chosen.length < n) chosen = chosen.concat(pick(ALL_ITEMS.filter(o => o.key !== item.key && !chosen.includes(o) && o.en !== item.en), n - chosen.length));
    return chosen;
  }
  function ex(type, item, pool, extra = {}) {
    const e = { type, item, ...extra };
    if (type === "choiceEsEn" || type === "listenMeaning") e.options = shuffle([item, ...distractors(item, pool, 3, "en")]);
    if (type === "choiceEnEs" || type === "listenChoice") e.options = shuffle([item, ...distractors(item, pool, 3, "es")]);
    if (type === "build") {
      const extraWords = shuffle(distractors(item, pool, 4, "es").flatMap(o => words(o.es)))
        .filter(w => !words(item.es).map(x => x.toLowerCase()).includes(w.toLowerCase()));
      const nExtra = Math.min(3, Math.max(2, Math.ceil(words(item.es).length / 2)));
      e.tiles = shuffle([...words(item.es), ...[...new Set(extraWords)].slice(0, nExtra)]);
    }
    return e;
  }
  function matchEx(items) {
    const pairs = pick(items, Math.min(5, items.length));
    return { type: "match", pairs, left: shuffle(pairs), right: shuffle(pairs) };
  }

  function buildLesson(lesson) {
    const unit = UNITS[lesson.unit];
    const items = unit.items;
    const half = Math.ceil(items.length / 2);
    const pool = items.concat(lesson.unit > 0 ? UNITS[lesson.unit - 1].items : []);
    const speakOn = me().settings.speak && !!SR && !speakPausedUntil();
    let out = [];
    if (lesson.kind === "learn1" || lesson.kind === "learn2") {
      const S = lesson.kind === "learn1" ? items.slice(0, half) : items.slice(half);
      const reinforce = ["build", "listenChoice", "choiceEnEs", "build", "listenType"];
      S.forEach((it, i) => {
        out.push(ex("choiceEsEn", it, pool, { isNew: true }));
        if (i > 0) out.push(ex(reinforce[(i - 1) % reinforce.length], S[i - 1], pool));
      });
      out.push(ex("build", S[S.length - 1], pool));
      const shorts = S.filter(isShort);
      out.splice(Math.min(out.length, 6), 0, matchEx(shorts.length >= 3 ? shorts : S));
      if (lesson.kind === "learn2") {
        out.push(ex("write", pick(items.slice(0, half), 1)[0], pool));
      }
    } else if (lesson.kind === "listen") {
      const S = pick(items, 10);
      const t = ["listenChoice", "listenType", "listenMeaning", "listenType", "listenChoice"];
      out = S.map((it, i) => ex(t[i % t.length], it, pool));
    } else if (lesson.kind === "speak") {
      const S = pick(items, 9);
      out = S.map((it, i) => speakOn ? ex(i % 4 === 3 ? "listenChoice" : "speak", it, pool) : ex(i % 2 ? "listenType" : "listenChoice", it, pool));
    } else if (lesson.kind === "write") {
      const S = pick(items, 10);
      const t = ["write", "build", "write", "listenType", "write"];
      out = S.map((it, i) => ex(t[i % t.length], it, pool));
    }
    return out;
  }

  function buildPractice(mode) {
    const p = me();
    const pool = unlockedItems(p);
    const speakOn = p.settings.speak && !!SR && !speakPausedUntil();
    let S;
    if (mode === "mistakes") {
      const ranked = Object.entries(p.mistakes).filter(([k, w]) => w > 0 && ITEM[k]).sort((a, b) => b[1] - a[1]).map(([k]) => ITEM[k]);
      S = ranked.slice(0, 10);
      if (S.length < 10) S = S.concat(pick(pool.filter(i => !S.includes(i)), 10 - S.length));
      const t = ["write", "listenType", "build", "choiceEnEs", speakOn ? "speak" : "listenChoice"];
      return shuffle(S).map((it, i) => ex(t[i % t.length], it, pool));
    }
    S = pick(pool, 10);
    const types = {
      listen: ["listenChoice", "listenType", "listenMeaning"],
      speak: speakOn ? ["speak"] : ["listenType"],
      write: ["write", "build", "write"]
    }[mode];
    return S.map((it, i) => ex(types[i % types.length], it, pool));
  }

  // "Can't speak now" pauses speaking exercises for 15 minutes.
  const speakPausedUntil = () => { const t = Number(sessionStorage.getItem("hablamos.noSpeak") || 0); return t > Date.now() ? t : 0; };

  // ---------- Screens ----------
  let tab = "learn";

  function render() {
    if (!db.current || !me()) return renderProfiles();
    applyFreezes(me());
    if (tab === "learn") renderLearn();
    else if (tab === "practice") renderPractice();
    else renderMe();
  }

  function topBar() {
    const p = me(), s = streak(p), today_ = doneToday(p);
    const pct = Math.min(100, Math.round(xpToday(p) / p.goal * 100));
    return `<header class="top">
      <button class="chip" data-go="me" aria-label="Profile">${esc(p.avatar)}</button>
      <div class="chip flag">🇪🇸 Español</div>
      <div class="chip streak ${today_ ? "lit" : ""}" title="Day streak">🔥 ${s}</div>
      <div class="chip" title="Streak freezes">🧊 ${p.freezes}</div>
      <div class="ring" style="--p:${pct}" title="Daily goal">${xpToday(p)}<small>/${p.goal}</small></div>
    </header>`;
  }
  function nav() {
    const b = (id, icon, label) => `<button class="${tab === id ? "on" : ""}" data-tab="${id}"><span>${icon}</span>${label}</button>`;
    return `<nav class="bottom">${b("learn", "🏠", "Learn")}${b("practice", "🏋️", "Practice")}${b("me", "👤", "Profile")}</nav>`;
  }
  function wire() {
    app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); window.scrollTo(0, 0); });
    app.querySelectorAll("[data-go]").forEach(b => b.onclick = () => { tab = b.dataset.go; render(); });
  }

  function renderProfiles() {
    const ps = Object.values(db.profiles);
    const avatars = ["🦊", "🐨", "🐙", "🦉", "🐢", "🐝", "🦄", "🐧", "🦁", "🐸", "🌵", "🌻"];
    app.innerHTML = `<div class="screen center">
      <div class="logo">¡Hablamos!</div>
      <p class="muted">Spanish from Spain, five minutes a day.</p>
      ${ps.length ? `<h3>Who's learning?</h3><div class="plist">${ps.map(p => `
        <button class="pcard" data-id="${p.id}"><span class="av">${esc(p.avatar)}</span><b>${esc(p.name)}</b><small>🔥 ${streak(p)} · ${p.xp} XP</small></button>`).join("")}</div>
        <div class="or">or add someone</div>` : `<h3>Create your profile</h3>`}
      <form id="newp" class="card">
        <input id="pname" maxlength="20" placeholder="Your name" autocomplete="given-name" required>
        <div class="avs">${avatars.map((a, i) => `<button type="button" class="avbtn ${i === 0 ? "on" : ""}" data-a="${a}">${a}</button>`).join("")}</div>
        <button class="btn primary" type="submit">Start learning</button>
      </form>
      <p class="muted small">Progress is saved on this phone. Each person uses their own phone, or their own profile here.</p>
    </div>`;
    let av = avatars[0];
    app.querySelectorAll(".avbtn").forEach(b => b.onclick = () => { app.querySelectorAll(".avbtn").forEach(x => x.classList.remove("on")); b.classList.add("on"); av = b.dataset.a; });
    app.querySelectorAll(".pcard").forEach(b => b.onclick = () => { db.current = b.dataset.id; save(); tab = "learn"; render(); });
    $("#newp").onsubmit = e => {
      e.preventDefault();
      const name = $("#pname").value.trim();
      if (!name) return;
      newProfile(name, av); tab = "learn"; render();
    };
  }

  function renderLearn() {
    const p = me();
    const cur = currentLessonIndex(p);
    const notice = p.freezeNotice ? `<div class="banner ice">🧊 A streak freeze saved your streak${p.freezeNotice > 1 ? ` (${p.freezeNotice} days)` : ""}.</div>` : "";
    if (p.freezeNotice) { delete p.freezeNotice; save(); }
    const status = doneToday(p)
      ? `<div class="banner ok">🔥 Streak extended today. ${xpToday(p) >= p.goal ? "Daily goal smashed." : `${p.goal - xpToday(p)} XP to your daily goal.`}</div>`
      : `<div class="banner warn">${streak(p) ? `Do a lesson today to keep your ${streak(p)}-day streak.` : "Do one lesson to start a streak."}</div>`;
    let html = topBar() + `<main class="screen path">${notice}${status}`;
    UNITS.forEach(u => {
      const ls = LESSONS.filter(l => l.unit === u.index);
      const unitDone = ls.every(l => isDone(p, l));
      html += `<section class="unit u${u.index % 6}">
        <div class="unithead"><div><small>Unit ${u.index + 1}</small><h2>${u.icon} ${esc(u.title)}</h2><p>${esc(u.subtitle)}</p></div>${unitDone ? `<span class="trophy">🏆</span>` : ""}</div>
        <div class="nodes">${ls.map(l => {
          const idx = LESSONS.indexOf(l);
          const state = isDone(p, l) ? "done" : idx === cur ? "current" : "locked";
          const off = Math.round(Math.sin((idx % 8) / 8 * Math.PI * 2) * 70);
          return `<div class="nodewrap" style="transform:translateX(${off}px)">
            ${state === "current" ? `<div class="bubble">START</div>` : ""}
            <button class="node ${state}" data-lesson="${idx}" aria-label="${esc(l.label)}">${state === "locked" ? "🔒" : l.icon}</button>
            <div class="nlabel">${esc(l.label)}</div></div>`;
        }).join("")}</div></section>`;
    });
    if (cur >= LESSONS.length) html += `<div class="card center"><h2>🎓 Course complete!</h2><p>Keep your streak going in Practice.</p></div>`;
    html += `</main>` + nav();
    app.innerHTML = html;
    wire();
    app.querySelectorAll("[data-lesson]").forEach(b => b.onclick = () => {
      const idx = Number(b.dataset.lesson);
      if (!unlocked(p, idx)) { toast("Finish the lessons before this one first"); return; }
      lessonSheet(LESSONS[idx]);
    });
    const curNode = app.querySelector(".node.current");
    if (curNode && !renderLearn.scrolled) { curNode.scrollIntoView({ block: "center" }); renderLearn.scrolled = true; }
  }

  function lessonSheet(l) {
    const u = UNITS[l.unit];
    const done = isDone(me(), l);
    const sheet = document.createElement("div");
    sheet.className = "sheetbg";
    sheet.innerHTML = `<div class="sheet"><small>Unit ${u.index + 1} · ${esc(u.title)}</small>
      <h2>${l.icon} ${esc(l.label)}</h2><p>${esc(l.desc)}</p>
      ${l.kind === "speak" && !SR ? `<p class="muted small">Speech recognition isn't available in this browser, so this lesson uses listening exercises instead. Chrome on Android or Safari on iPhone support it.</p>` : ""}
      <button class="btn primary" id="go">${done ? "Practise again (+5 XP)" : "Start (+10 XP)"}</button>
      <button class="btn ghost" id="cancel">Not now</button></div>`;
    document.body.appendChild(sheet);
    const close = () => sheet.remove();
    sheet.onclick = e => { if (e.target === sheet) close(); };
    $("#cancel", sheet).onclick = close;
    $("#go", sheet).onclick = () => { close(); startSession({ lesson: l, exercises: buildLesson(l), title: `${u.title}: ${l.label}` }); };
  }

  function renderPractice() {
    const p = me();
    const nMist = Object.values(p.mistakes).filter(w => w > 0).length;
    const card = (mode, icon, title, desc) => `<button class="pcard wide" data-mode="${mode}"><span class="av">${icon}</span><div><b>${title}</b><small>${desc}</small></div></button>`;
    app.innerHTML = topBar() + `<main class="screen">
      <h2>Practice</h2><p class="muted">Uses everything you've unlocked. Counts towards your streak.</p>
      <div class="plist">
        ${card("mistakes", "🎯", "Fix my mistakes", nMist ? `${nMist} phrase${nMist > 1 ? "s" : ""} to review` : "Mixed review")}
        ${card("listen", "🎧", "Listening", "Hear and understand")}
        ${card("speak", "🗣️", "Speaking", SR ? "Say it out loud" : "Not supported in this browser, uses listening")}
        ${card("write", "✍️", "Writing", "Type it in Spanish")}
      </div>
      <h3>Phrasebook</h3><p class="muted small">Tap to hear.</p>
      <div class="phrasebook">${UNITS.filter(u => LESSONS.some(l => l.unit === u.index && isDone(p, l))).map(u => `
        <details><summary>${u.icon} ${esc(u.title)}</summary>${u.items.map(i => `<button class="phrase" data-say="${esc(i.es)}"><b>${esc(i.es)}</b><span>${esc(i.en)}</span></button>`).join("")}</details>`).join("") || `<p class="muted small">Finish a lesson to fill this up.</p>`}
      </div></main>` + nav();
    wire();
    app.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
      const titles = { mistakes: "Fix my mistakes", listen: "Listening practice", speak: "Speaking practice", write: "Writing practice" };
      startSession({ practice: b.dataset.mode, exercises: buildPractice(b.dataset.mode), title: titles[b.dataset.mode] });
    });
    app.querySelectorAll("[data-say]").forEach(b => b.onclick = () => say(b.dataset.say));
  }

  function renderMe() {
    const p = me();
    const lessonsDone = Object.keys(p.done).length;
    const week = [];
    for (let i = 6; i >= 0; i--) {
      const k = addDays(today(), -i);
      const [y, m, d] = k.split("-").map(Number);
      const name = new Date(y, m - 1, d).toLocaleDateString("en-NZ", { weekday: "short" }).slice(0, 2);
      const st = p.days[k] && p.days[k].lessons > 0 ? "on" : p.days[k] && p.days[k].frozen ? "ice" : "";
      week.push(`<div class="wd ${st}"><span>${st === "on" ? "🔥" : st === "ice" ? "🧊" : "·"}</span><small>${name}</small></div>`);
    }
    const best = (() => { const ks = Object.keys(p.days).sort(); let b = 0, run = 0, prev = null; ks.forEach(k => { if (active(p, k)) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; b = Math.max(b, run); prev = k; } }); return b; })();
    app.innerHTML = topBar() + `<main class="screen">
      <div class="card center"><div class="bigav">${esc(p.avatar)}</div><h2>${esc(p.name)}</h2><p class="muted small">Learning since ${p.created.split("-").reverse().join("/")}</p></div>
      <div class="stats">
        <div class="stat"><b>🔥 ${streak(p)}</b><small>Day streak</small></div>
        <div class="stat"><b>🏅 ${best}</b><small>Best streak</small></div>
        <div class="stat"><b>⚡ ${p.xp}</b><small>Total XP</small></div>
        <div class="stat"><b>📚 ${lessonsDone}/${LESSONS.length}</b><small>Lessons</small></div>
      </div>
      <div class="card"><h3>This week</h3><div class="week">${week.join("")}</div>
        <p class="muted small">You earn a 🧊 streak freeze every 7 days of streak (max 2). A freeze covers one missed day automatically.</p></div>
      <div class="card settings">
        <h3>Settings</h3>
        <label>Daily goal <select id="goal">${[10, 20, 30, 50].map(g => `<option value="${g}" ${p.goal === g ? "selected" : ""}>${g} XP${g === 10 ? " (casual)" : g === 20 ? " (regular)" : g === 30 ? " (serious)" : " (intense)"}</option>`).join("")}</select></label>
        <label>Voice speed <select id="rate">${[[0.75, "Slow"], [0.9, "Normal"], [1, "Natural"]].map(([v, t]) => `<option value="${v}" ${p.settings.rate === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
        <label class="row">Sound effects <input type="checkbox" id="sound" ${p.settings.sound ? "checked" : ""}></label>
        <label class="row">Speaking exercises <input type="checkbox" id="speak" ${p.settings.speak ? "checked" : ""}></label>
        <button class="btn ghost" id="testvoice">🔊 Test the Spanish voice</button>
        <p class="muted small" id="voiceinfo"></p>
      </div>
      <div class="card">
        <h3>Backup</h3>
        <p class="muted small">Progress lives on this phone. Copy a backup code to move it to another phone or browser.</p>
        <button class="btn ghost" id="export">Copy backup code</button>
        <button class="btn ghost" id="import">Restore from code</button>
      </div>
      <button class="btn ghost" id="switch">Switch profile</button>
      <button class="btn danger" id="del">Delete this profile</button>
    </main>` + nav();
    wire();
    const v = spanishVoice();
    $("#voiceinfo").textContent = v ? `Voice: ${v.name} (${v.lang})` : "No Spanish voice found yet. Tap test; if it sounds English, install a Spanish (Spain) voice in your phone's text-to-speech settings.";
    $("#goal").onchange = e => { p.goal = Number(e.target.value); save(); render(); };
    $("#rate").onchange = e => { p.settings.rate = Number(e.target.value); save(); };
    $("#sound").onchange = e => { p.settings.sound = e.target.checked; save(); };
    $("#speak").onchange = e => { p.settings.speak = e.target.checked; save(); };
    $("#testvoice").onclick = () => say("Hola, ¿qué tal? Vamos a aprender español.");
    $("#switch").onclick = () => { db.current = null; save(); render(); };
    $("#del").onclick = () => {
      if (!confirm(`Delete ${p.name}'s profile and all progress on this phone?`)) return;
      delete db.profiles[p.id]; db.current = null; save(); render();
    };
    $("#export").onclick = async () => {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(p))));
      try { await navigator.clipboard.writeText(code); toast("Backup code copied"); }
      catch (e) { prompt("Copy this backup code:", code); }
    };
    $("#import").onclick = () => {
      const code = prompt("Paste a backup code:");
      if (!code) return;
      try {
        const data = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
        if (!data.id || !data.days) throw new Error("bad");
        db.profiles[data.id] = data; db.current = data.id; save(); toast(`Restored ${data.name}`); render();
      } catch (e) { toast("That code didn't work"); }
    };
  }

  // ---------- Lesson session ----------
  let S = null;
  function startSession(opts) {
    if ("speechSynthesis" in window) { try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance("")); } catch (e) { } } // unlock audio on iOS
    S = { ...opts, queue: opts.exercises.slice(), total: opts.exercises.length, done: 0, wrong: 0, combo: 0, bestCombo: 0, start: Date.now(), retried: new Set() };
    nextExercise();
  }
  function quitSession() {
    if (S && S.done > 0 && !confirm("Quit this lesson? You'll lose this lesson's progress.")) return;
    stopListening(); S = null; render();
  }

  function frame(body, opts = {}) {
    const pct = Math.round(S.done / (S.total) * 100);
    app.innerHTML = `<div class="lesson">
      <div class="lbar"><button class="x" id="quit" aria-label="Quit">✕</button><div class="prog"><div style="width:${pct}%"></div></div>${S.combo >= 3 ? `<span class="combo">🔥${S.combo}</span>` : ""}</div>
      <div class="lbody">${body}</div>
      <div class="lfoot" id="foot">
        ${opts.skip ? `<button class="btn ghost small" id="skip">${opts.skip}</button>` : ""}
        <button class="btn primary" id="check" ${opts.ready ? "" : "disabled"}>${opts.checkLabel || "Check"}</button>
      </div></div>`;
    $("#quit").onclick = quitSession;
  }

  const audioBtns = text => `<div class="audios"><button class="speaker" data-play="${esc(text)}" aria-label="Play">🔊</button><button class="speaker slow" data-play-slow="${esc(text)}" aria-label="Play slowly">🐢</button></div>`;
  function wireAudio() {
    app.querySelectorAll("[data-play]").forEach(b => b.onclick = () => say(b.dataset.play));
    app.querySelectorAll("[data-play-slow]").forEach(b => b.onclick = () => say(b.dataset.playSlow, true));
  }
  const accentBar = () => `<div class="accents">${["á", "é", "í", "ó", "ú", "ñ", "ü", "¿", "¡"].map(c => `<button type="button" data-ch="${c}">${c}</button>`).join("")}</div>`;
  function wireAccents(input) {
    // Remember the caret while typing; iOS reports a bogus selection once the field loses focus.
    let caret = null;
    const keep = () => { if (document.activeElement === input) caret = [input.selectionStart, input.selectionEnd]; };
    ["keyup", "click", "input", "select"].forEach(ev => input.addEventListener(ev, keep));
    input.addEventListener("blur", () => { if (caret && caret[0] === 0 && caret[1] === input.value.length && input.value) caret = null; });
    app.querySelectorAll("[data-ch]").forEach(b => b.onpointerdown = e => {
      e.preventDefault();
      const len = input.value.length;
      let [s, en] = document.activeElement === input ? [input.selectionStart, input.selectionEnd] : (caret || [len, len]);
      if (s == null || s > len) s = len;
      if (en == null || en > len || en < s) en = s;
      input.value = input.value.slice(0, s) + b.dataset.ch + input.value.slice(en);
      caret = [s + 1, s + 1];
      if (document.activeElement === input) input.setSelectionRange(s + 1, s + 1);
      input.dispatchEvent(new Event("input"));
    });
  }

  function nextExercise() {
    if (!S.queue.length) return finishSession();
    const e = S.queue[0];
    ({
      choiceEsEn: showChoice, choiceEnEs: showChoice, listenChoice: showChoice, listenMeaning: showChoice,
      build: showBuild, write: showType, listenType: showType, speak: showSpeak, match: showMatch
    })[e.type](e);
  }

  function showChoice(e) {
    const audio = e.type === "listenChoice" || e.type === "listenMeaning";
    const optField = (e.type === "choiceEsEn" || e.type === "listenMeaning") ? "en" : "es";
    const heading = { choiceEsEn: "What does this mean?", choiceEnEs: "Select the Spanish", listenChoice: "What did you hear?", listenMeaning: "What does this mean?" }[e.type];
    let prompt;
    if (audio) prompt = `<div class="bigaudio"><button class="speaker big" data-play="${esc(e.item.es)}">🔊</button><button class="speaker slow" data-play-slow="${esc(e.item.es)}">🐢</button></div>`;
    else if (e.type === "choiceEsEn") prompt = `<div class="prompt">${audioBtns(e.item.es)}<div class="es">${esc(e.item.es)}</div></div>`;
    else prompt = `<div class="prompt"><div class="en">${esc(e.item.en)}</div></div>`;
    frame(`${e.isNew ? `<div class="newtag">NEW PHRASE</div>` : ""}<h2>${heading}</h2>${prompt}
      <div class="options">${e.options.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span>${esc(o[optField])}</button>`).join("")}</div>`);
    wireAudio();
    let sel = null;
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      app.querySelectorAll(".opt").forEach(x => x.classList.remove("sel"));
      b.classList.add("sel"); sel = e.options[Number(b.dataset.i)];
      if (optField === "es") say(sel.es);
      $("#check").disabled = false;
    });
    $("#check").onclick = () => {
      const ok = sel === e.item;
      app.querySelectorAll(".opt").forEach((b, i) => { b.disabled = true; if (e.options[i] === e.item) b.classList.add("right"); else if (e.options[i] === sel) b.classList.add("wrong"); });
      grade(ok, e, ok ? null : (optField === "en" ? `${esc(e.item.es)} = <b>${esc(e.item.en)}</b>` : `<b>${esc(e.item.es)}</b>`));
    };
    if (audio || e.isNew) setTimeout(() => say(e.item.es), 300);
  }

  function showBuild(e) {
    frame(`<h2>Write this in Spanish</h2><div class="prompt"><div class="en">${esc(e.item.en)}</div></div>
      <div class="answer" id="ans"></div><div class="bank" id="bank">${e.tiles.map((t, i) => `<button class="tile" data-t="${i}">${esc(t)}</button>`).join("")}</div>`);
    const chosen = [];
    const ans = $("#ans");
    const draw = () => {
      ans.innerHTML = chosen.map(i => `<button class="tile" data-c="${i}">${esc(e.tiles[i])}</button>`).join("");
      app.querySelectorAll("#bank .tile").forEach(b => b.classList.toggle("used", chosen.includes(Number(b.dataset.t))));
      ans.querySelectorAll(".tile").forEach(b => b.onclick = () => { chosen.splice(chosen.indexOf(Number(b.dataset.c)), 1); draw(); });
      $("#check").disabled = !chosen.length;
    };
    app.querySelectorAll("#bank .tile").forEach(b => b.onclick = () => {
      const i = Number(b.dataset.t);
      if (chosen.includes(i)) return;
      chosen.push(i); draw();
    });
    $("#check").onclick = () => {
      const r = checkSpanish(chosen.map(i => e.tiles[i]).join(" "), e.item);
      grade(r.ok, e, r.ok ? null : `<b>${esc(e.item.es)}</b>`);
    };
  }

  function showType(e) {
    const listen = e.type === "listenType";
    frame(`<h2>${listen ? "Type what you hear" : "Write this in Spanish"}</h2>
      ${listen ? `<div class="bigaudio"><button class="speaker big" data-play="${esc(e.item.es)}">🔊</button><button class="speaker slow" data-play-slow="${esc(e.item.es)}">🐢</button></div>`
        : `<div class="prompt"><div class="en">${esc(e.item.en)}</div></div>`}
      <textarea id="typed" rows="2" lang="es" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${listen ? "Type in Spanish" : "Type in Spanish"}"></textarea>${accentBar()}`);
    wireAudio();
    const input = $("#typed");
    wireAccents(input);
    input.oninput = () => { $("#check").disabled = !input.value.trim(); };
    input.onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); if (input.value.trim()) $("#check").click(); } };
    $("#check").onclick = () => {
      input.disabled = true;
      const r = checkSpanish(input.value, e.item);
      grade(r.ok, e, r.ok ? r.note : `<b>${esc(e.item.es)}</b>${listen ? ` <span class="muted">(${esc(e.item.en)})</span>` : ""}`);
    };
    if (listen) setTimeout(() => say(e.item.es), 300);
    else setTimeout(() => input.focus(), 50);
  }

  let rec = null;
  function stopListening() { if (rec) { try { rec.abort(); } catch (e) { } rec = null; } }
  function showSpeak(e) {
    let tries = 0;
    frame(`<h2>Say this out loud</h2><div class="prompt">${audioBtns(e.item.es)}<div class="es">${esc(e.item.es)}</div><div class="muted">${esc(e.item.en)}</div></div>
      <button class="mic" id="mic"><span>🎤</span><b id="miclbl">Tap to speak</b></button><div class="heard" id="heard"></div>`,
      { skip: "Can't speak now", checkLabel: "Skip", ready: true });
    wireAudio();
    $("#check").className = "btn ghost";
    const mic = $("#mic"), heard = $("#heard"), lbl = $("#miclbl");
    $("#check").onclick = () => { stopListening(); grade(false, e, `<b>${esc(e.item.es)}</b>`, { noPenalty: true }); };
    $("#skip").onclick = () => {
      stopListening();
      sessionStorage.setItem("hablamos.noSpeak", String(Date.now() + 15 * 60 * 1000));
      // swap remaining speaking exercises for listening ones
      S.queue = S.queue.map(x => x.type === "speak" ? ex("listenType", x.item, [x.item]) : x);
      toast("Speaking turned off for 15 minutes");
      nextExercise();
    };
    mic.onclick = () => {
      if (rec) { stopListening(); mic.classList.remove("live"); lbl.textContent = "Tap to speak"; return; }
      speechSynthesis && speechSynthesis.cancel();
      rec = new SR();
      rec.lang = "es-ES"; rec.interimResults = true; rec.maxAlternatives = 5; rec.continuous = false;
      let finalAlts = [], interim = "";
      mic.classList.add("live"); lbl.textContent = "Listening…"; heard.textContent = "";
      rec.onresult = ev => {
        interim = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const r = ev.results[i];
          if (r.isFinal) finalAlts = Array.from(r).map(a => a.transcript);
          else interim += r[0].transcript;
        }
        heard.textContent = finalAlts[0] || interim;
      };
      rec.onerror = ev => {
        mic.classList.remove("live"); lbl.textContent = "Tap to speak";
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") heard.innerHTML = `Microphone blocked. Allow mic access for this site in your browser settings, or tap <b>Can't speak now</b>.`;
        else if (ev.error === "no-speech") heard.textContent = "Didn't catch anything. Try again.";
        else if (ev.error !== "aborted") heard.textContent = `Speech error: ${ev.error}`;
        rec = null;
      };
      rec.onend = () => {
        mic.classList.remove("live"); lbl.textContent = "Tap to speak";
        const alts = finalAlts.length ? finalAlts : (interim ? [interim] : []);
        rec = null;
        if (!alts.length) return;
        tries++;
        const score = Math.max(...alts.map(a => speechScore(a, e.item)));
        const shown = alts.reduce((b, a) => speechScore(a, e.item) > speechScore(b, e.item) ? a : b, alts[0]);
        heard.innerHTML = `You said: “${esc(shown)}”`;
        if (score >= 0.72) grade(true, e, score < 0.9 ? `Close enough. Aim for: <b>${esc(e.item.es)}</b>` : null);
        else if (tries >= 3) grade(false, e, `<b>${esc(e.item.es)}</b>`, { noPenalty: true });
        else heard.innerHTML += `<br><span class="muted">Not quite. Listen again and have another go (${3 - tries} left).</span>`;
      };
      try { rec.start(); } catch (err) { rec = null; heard.textContent = "Couldn't start the microphone."; }
    };
  }

  function showMatch(e) {
    frame(`<h2>Tap the matching pairs</h2><div class="match"><div class="col">${e.left.map((it, i) => `<button class="tile mt" data-side="l" data-k="${it.key}">${esc(it.es)}</button>`).join("")}</div>
      <div class="col">${e.right.map(it => `<button class="tile mt" data-side="r" data-k="${it.key}">${esc(it.en)}</button>`).join("")}</div></div>`, { ready: false, checkLabel: "Continue" });
    let selL = null, selR = null, matched = 0, misses = 0;
    const tiles = app.querySelectorAll(".mt");
    tiles.forEach(b => b.onclick = () => {
      if (b.classList.contains("gone")) return;
      if (b.dataset.side === "l") { selL = b; say(ITEM[b.dataset.k].es); } else selR = b;
      tiles.forEach(t => t.classList.toggle("sel", t === selL || t === selR));
      if (selL && selR) {
        const l = selL, r = selR; selL = selR = null;
        if (l.dataset.k === r.dataset.k) {
          [l, r].forEach(t => { t.classList.remove("sel"); t.classList.add("gone"); });
          matched++; beep("good");
          if (matched === e.pairs.length) { $("#check").disabled = false; $("#check").onclick = () => { S.done++; S.queue.shift(); S.combo += misses ? 0 : 1; nextExercise(); }; }
        } else {
          misses++; beep("bad");
          [l, r].forEach(t => { t.classList.remove("sel"); t.classList.add("shake"); setTimeout(() => t.classList.remove("shake"), 400); });
        }
      }
    });
  }

  const PRAISE = ["¡Muy bien!", "¡Perfecto!", "¡Genial!", "¡Eso es!", "¡Estupendo!", "¡Bien hecho!"];
  function grade(ok, e, html, opts = {}) {
    const p = me();
    const foot = $("#foot");
    stopListening();
    if (ok) {
      S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo);
      if (p.mistakes[e.item.key]) { p.mistakes[e.item.key] = Math.max(0, p.mistakes[e.item.key] - 1); }
      beep("good");
      if (["build", "write", "listenType", "choiceEnEs"].includes(e.type)) setTimeout(() => say(e.item.es), 150);
    } else {
      S.combo = 0;
      if (!opts.noPenalty) { S.wrong++; p.mistakes[e.item.key] = (p.mistakes[e.item.key] || 0) + 2; }
      beep("bad");
    }
    save();
    foot.className = `lfoot ${ok ? "good" : "bad"}`;
    foot.innerHTML = `<div class="fb"><b>${ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : opts.noPenalty ? "Let's move on" : "Correct answer:"}</b>
      ${html ? `<div>${html}</div>` : ""}${!ok ? `<button class="speaker small" data-play="${esc(e.item.es)}">🔊</button>` : ""}</div>
      <button class="btn ${ok ? "primary" : "red"}" id="cont">Continue</button>`;
    wireAudio();
    $("#cont").onclick = () => {
      S.queue.shift();
      if (!ok && !opts.noPenalty && !S.retried.has(e)) { S.retried.add(e); S.queue.push(e); S.total++; }
      S.done++;
      nextExercise();
    };
    $("#cont").focus();
  }

  function finishSession() {
    const p = me();
    const k = today();
    const firstToday = !doneToday(p);
    const before = streak(p);
    const firstTime = S.lesson && !isDone(p, S.lesson);
    let xp = S.lesson ? (firstTime ? 10 : 5) : 10;
    const perfect = S.wrong === 0;
    if (perfect) xp += 5;
    if (S.bestCombo >= 8) xp += 2;
    p.xp += xp;
    p.days[k] = p.days[k] || { xp: 0, lessons: 0 };
    delete p.days[k].frozen;
    p.days[k].xp += xp; p.days[k].lessons++;
    if (S.lesson) p.done[S.lesson.id] = { at: k, best: Math.max(perfect ? 1 : 0, (p.done[S.lesson.id] || {}).best || 0) };
    const after = streak(p);
    let earned = false;
    if (firstToday && after > 0 && after % 7 === 0 && p.freezes < 2) { p.freezes++; earned = true; }
    save();
    beep("done");
    const secs = Math.round((Date.now() - S.start) / 1000);
    const acc = Math.round((S.total - S.wrong) / S.total * 100);
    const unitDone = S.lesson && LESSONS.filter(l => l.unit === S.lesson.unit).every(l => isDone(p, l)) && firstTime;
    app.innerHTML = `<div class="screen center finish">
      <div class="confetti">${Array.from({ length: 24 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>
      <div class="bigemoji">${unitDone ? "🏆" : perfect ? "🌟" : "🎉"}</div>
      <h1>${unitDone ? "Unit complete!" : "Lesson complete!"}</h1>
      <p class="muted">${esc(S.title)}</p>
      <div class="stats">
        <div class="stat gold"><b>+${xp}</b><small>XP</small></div>
        <div class="stat green"><b>${acc}%</b><small>${perfect ? "Perfect" : "Accuracy"}</small></div>
        <div class="stat blue"><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</b><small>Time</small></div>
      </div>
      ${firstToday ? `<div class="card streakcard"><div class="flame">🔥</div><h2>${after} day streak!</h2><p>${before === 0 && after === 1 ? "Streak started. Come back tomorrow." : "Streak extended."}${earned ? " You earned a 🧊 streak freeze." : ""}</p></div>` : ""}
      <button class="btn primary" id="fin">Continue</button></div>`;
    $("#fin").onclick = () => { S = null; tab = "learn"; render(); window.scrollTo(0, 0); };
  }

  // ---------- Boot ----------
  document.addEventListener("keydown", e => {
    if (!S) return;
    if (/^[1-4]$/.test(e.key) && document.activeElement.tagName !== "TEXTAREA") { const b = app.querySelector(`.opt[data-i="${Number(e.key) - 1}"]`); if (b && !b.disabled) b.click(); }
  });
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { });
  window.__hablamos = { session: () => S, UNITS, LESSONS, checkSpanish, speechScore, norm, streak, buildLesson, db: () => db };
  render();
})();
