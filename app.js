/* Hablamos: Spanish (Spain) course app.
   Learning model (after Duolingo's published approach):
   - words are taught, then recombined into many different sentences (not memorised phrases)
   - every word has a memory "half-life" (spaced repetition); weak words come back in practice
   - difficulty adapts inside a lesson: struggling -> recognition exercises, cruising -> production
   - short grammar tips, tap-any-word glosses, "pick the right form" grammar drills, and stories */
(() => {
  "use strict";
  const { COURSE, NAMES, PARADIGMS } = window;
  const DAY = 86400000;

  // ---------- Text helpers ----------
  const PUNCT = /[¿¡?!.,;:…"“”]/g;
  const clean = s => String(s).toLowerCase().replace(PUNCT, " ").replace(/\s+/g, " ").trim();
  const split = s => (s ? s.split("|") : []);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const uniq = a => [...new Set(a)];

  // ---------- Course model ----------
  const GLOSS = new Map();
  Object.entries(NAMES).forEach(([k, v]) => GLOSS.set(k, v));
  const UNITS = COURSE.map((u, ui) => ({
    ...u, index: ui,
    words: u.words.map(([es, en], wi) => ({ key: `w${ui}.${wi}`, es: es.replace(/[¿?…]/g, "").trim(), raw: es, en, unit: ui, k: clean(es) })),
    sentences: u.sentences.map((r, si) => ({ key: `s${ui}.${si}`, es: r[0], en: r[1], esAlts: split(r[2]), enAlts: split(r[3]), unit: ui }))
  }));
  const FIRST_UNIT = new Map();
  UNITS.forEach((u, ui) => [...COURSE[ui].words, ...(COURSE[ui].forms || [])].forEach(([es, en]) => { const k = clean(es); if (!GLOSS.has(k)) GLOSS.set(k, en); if (!FIRST_UNIT.has(k)) FIRST_UNIT.set(k, ui); }));
  const WORDS = UNITS.flatMap(u => u.words);
  const WORDS_BY_K = new Map();
  WORDS.forEach(w => { if (!WORDS_BY_K.has(w.k)) WORDS_BY_K.set(w.k, []); WORDS_BY_K.get(w.k).push(w); });
  const WORD = Object.fromEntries(WORDS.map(w => [w.key, w]));
  const MAXN = 5;

  // Split a Spanish sentence into glossable chunks (longest match first).
  function segment(s, maxUnit = 99) {
    const raw = s.split(/\s+/).filter(Boolean);
    const cl = raw.map(clean);
    const out = [];
    let i = 0;
    while (i < raw.length) {
      let hit = null;
      for (let n = Math.min(MAXN, raw.length - i); n >= 1; n--) {
        const k = cl.slice(i, i + n).join(" ");
        if (k && GLOSS.has(k)) { hit = { n, k }; break; }
      }
      const n = hit ? hit.n : 1, k = hit ? hit.k : cl[i];
      const words = (WORDS_BY_K.get(k) || []).filter(w => w.unit <= maxUnit);
      out.push({ text: raw.slice(i, i + n).join(" "), k, gloss: GLOSS.get(k) || "", word: words[0] || null });
      i += n;
    }
    return out;
  }
  const ALL_SENTENCES = UNITS.flatMap(u => u.sentences);
  ALL_SENTENCES.forEach(s => { s.words = uniq(segment(s.es, s.unit).filter(c => c.word).map(c => c.word.key)); });

  const LESSON_KINDS = [
    { kind: "learn1", label: "New words", icon: "📖", desc: "Meet the first new words and use them in sentences" },
    { kind: "learn2", label: "New words", icon: "📘", desc: "More new words, mixed with ones you know" },
    { kind: "build", label: "Sentences", icon: "🧩", desc: "Build and write full sentences, plus grammar" },
    { kind: "listen", label: "Listen & speak", icon: "🎧", desc: "Understand it by ear, then say it" },
    { kind: "story", label: "Story", icon: "💬", desc: "A real conversation in Spain" }
  ];
  const LESSONS = UNITS.flatMap(u => LESSON_KINDS.map(k => ({ id: `${u.index}-${k.kind}`, unit: u.index, ...k })));

  // ---------- Storage ----------
  const STORE_KEY = "hablamos.v1";
  let db = load();
  function load() {
    try { const raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); } catch (e) { }
    return { profiles: {}, current: null };
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) { toast("Couldn't save progress on this device"); } }
  const me = () => db.profiles[db.current];
  function migrate(p) {
    if (p.v === 2) return;
    // v1 was a phrase-based course: keep streak and XP, start the new course fresh.
    p.v = 2; p.done = {}; p.srs = {}; p.tips = {}; delete p.mistakes;
    p.settings = { sound: true, speak: true, ...p.settings, rate: 0.95 };
    p.upgraded = true;
    save();
  }
  function newProfile(name, avatar) {
    const id = "p" + Date.now().toString(36);
    db.profiles[id] = { id, name, avatar, v: 2, goal: 30, xp: 0, created: today(), done: {}, days: {}, freezes: 1, srs: {}, tips: {}, settings: { sound: true, speak: true, rate: 0.95 } };
    db.current = id; save();
  }

  // ---------- Dates and streaks ----------
  function dayKey(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
  const today = () => dayKey(new Date());
  function addDays(key, n) { const [y, m, d] = key.split("-").map(Number); return dayKey(new Date(y, m - 1, d + n)); }
  const active = (p, k) => p.days[k] && (p.days[k].lessons > 0 || p.days[k].frozen);
  function applyFreezes(p) {
    const keys = Object.keys(p.days).filter(k => active(p, k)).sort();
    if (!keys.length) return;
    const last = keys[keys.length - 1], yesterday = addDays(today(), -1);
    if (last >= yesterday) return;
    const missed = [];
    for (let k = addDays(last, 1); k <= yesterday; k = addDays(k, 1)) missed.push(k);
    if (missed.length <= p.freezes) {
      missed.forEach(k => { p.days[k] = { ...(p.days[k] || {}), frozen: true, xp: 0, lessons: 0 }; });
      p.freezes -= missed.length; p.freezeNotice = missed.length; save();
    }
  }
  function streak(p) {
    let k = today(); if (!active(p, k)) k = addDays(k, -1);
    let n = 0; while (active(p, k)) { if (p.days[k].lessons > 0) n++; k = addDays(k, -1); }
    return n;
  }
  const doneToday = p => !!(p.days[today()] && p.days[today()].lessons > 0);
  const xpToday = p => (p.days[today()] && p.days[today()].xp) || 0;

  // ---------- Spaced repetition (half-life model) ----------
  // Recall probability = 2^(-days since practice / half-life). Right answers grow the
  // half-life (more when the gap was long), wrong answers shrink it.
  function strength(p, key) { const r = p.srs[key]; return r ? Math.pow(2, -((Date.now() - r.t) / DAY) / r.h) : 0; }
  function introduce(p, key) { if (!p.srs[key]) p.srs[key] = { h: 0.4, t: Date.now(), n: 0, ok: 0 }; }
  function practise(p, key, ok, weight = 1) {
    introduce(p, key);
    const r = p.srs[key], gapDays = (Date.now() - r.t) / DAY;
    r.n++;
    if (ok) { r.ok++; r.h = Math.min(120, r.h * (gapDays > r.h * 0.5 ? 2.2 : 1.25)); }
    else r.h = Math.max(0.1, r.h * (weight >= 1 ? 0.5 : 0.75));
    r.t = Date.now();
  }
  const knownSet = p => new Set(Object.keys(p.srs));
  const sentenceReady = (s, known) => s.words.every(k => known.has(k));
  const weakWords = (p, n) => Object.keys(p.srs).filter(k => WORD[k]).map(k => [k, strength(p, k)]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);

  // ---------- Progress ----------
  const isDone = (p, l) => !!p.done[l.id];
  function currentLessonIndex(p) { const i = LESSONS.findIndex(l => !isDone(p, l)); return i === -1 ? LESSONS.length : i; }
  const unlocked = (p, idx) => idx <= currentLessonIndex(p);

  // ---------- Answer checking ----------
  const DIGITS = { "1": "uno", "2": "dos", "3": "tres", "4": "cuatro", "5": "cinco", "6": "seis", "7": "siete", "8": "ocho", "9": "nueve", "10": "diez", "20": "veinte", "100": "cien" };
  const norm = s => String(s).toLowerCase().normalize("NFC").replace(/[’`]/g, "'").replace(/€/g, " euros ").replace(/[¿¡?!.,;:"“”«»()…\-–—]/g, " ").replace(/\s+/g, " ").trim().split(" ").map(w => DIGITS[w] || w).join(" ");
  const bare = s => norm(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
    return prev[n];
  }
  function checkSpanish(input, answers) {
    const n = norm(input); if (!n) return { ok: false };
    for (const a of answers) if (norm(a) === n) return { ok: true };
    for (const a of answers) if (bare(a) === bare(input)) return { ok: true, note: `Mind the accents: <b>${esc(a)}</b>` };
    for (const a of answers) { const b = bare(a); if (b.length > 6 && lev(b, bare(input)) <= 1) return { ok: true, note: `Small typo. Correct spelling: <b>${esc(a)}</b>` }; }
    return { ok: false };
  }
  const CONTR = { "i'm": "i am", "it's": "it is", "that's": "that is", "what's": "what is", "where's": "where is", "he's": "he is", "she's": "she is", "we're": "we are", "you're": "you are", "they're": "they are", "don't": "do not", "doesn't": "does not", "isn't": "is not", "aren't": "are not", "can't": "cannot", "i'll": "i will", "i'd": "i would", "i've": "i have", "let's": "let us", "how's": "how is", "okay": "ok" };
  const normEn = s => String(s).toLowerCase().replace(/[’`]/g, "'").replace(/[?!.,;:"“”…]/g, " ").replace(/\s+/g, " ").trim().split(" ").map(w => CONTR[w] || w).join(" ").replace(/\bcan not\b/g, "cannot").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const checkEnglish = (input, answers) => answers.some(a => normEn(a) === normEn(input));
  function speechScore(heard, answers) {
    let best = 0;
    for (const a of answers) { const t = bare(a), h = bare(heard); best = Math.max(best, 1 - lev(t, h) / Math.max(t.length, h.length, 1)); }
    return best;
  }
  const esAnswers = s => [s.es, ...s.esAlts];
  const enAnswers = s => [s.en, ...s.enAlts];

  // ---------- Voice ----------
  let voices = [];
  // Apple's novelty "Eloquence" voices are the robotic ones; never pick them by default.
  const NOVELTY = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph)\b/i;
  function voiceScore(v) {
    if (!/^es/i.test(v.lang)) return -1000;
    let s = 0;
    if (/^es[-_]ES/i.test(v.lang)) s += 100;
    if (NOVELTY.test(v.name)) s -= 300;
    const id = `${v.voiceURI} ${v.name}`.toLowerCase();
    if (/premium/.test(id)) s += 45; else if (/enhanced|mejorad/.test(id)) s += 35;
    if (/neural|natural|online|google/.test(id)) s += 30;
    if (/m[oó]nica|jorge|marisol|elvira|[aá]lvaro|luc[ií]a|enrique|conchita/.test(id)) s += 8;
    return s;
  }
  const spanishVoices = () => voices.filter(v => /^es/i.test(v.lang)).sort((a, b) => voiceScore(b) - voiceScore(a));
  function loadVoices() { if ("speechSynthesis" in window) voices = speechSynthesis.getVoices(); }
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = () => { loadVoices(); if (tab === "me" && !S && me()) renderMe(); }; }
  function chosenVoice() { const want = me() && me().settings.voiceURI; return (want && voices.find(v => v.voiceURI === want)) || spanishVoices()[0]; }
  function say(text, slow) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    let t = String(text).replace(/[¿¡…]/g, "").trim();
    // On its own, voices read "y" as the letter name ("i griega"). As a word it's just "ee".
    if (/^y$/i.test(t)) t = "i";
    const u = new SpeechSynthesisUtterance(t);
    const v = chosenVoice(); if (v) u.voice = v;
    u.lang = v ? v.lang : "es-ES";
    const base = (me() && me().settings.rate) || 0.95;
    u.rate = slow ? Math.max(0.5, base * 0.6) : base;
    speechSynthesis.speak(u);
  }
  let actx;
  function beep(kind) {
    if (!me() || !me().settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { good: [660, 880], bad: [220, 180], done: [523, 659, 784, 1046] }[kind];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(); o.type = kind === "bad" ? "square" : "sine"; o.frequency.value = f;
        const t = actx.currentTime + i * 0.09; g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(kind === "bad" ? 0.05 : 0.15, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.2);
      });
    } catch (e) { }
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const speakPaused = () => Number(sessionStorage.getItem("hablamos.noSpeak") || 0) > Date.now();
  const speakOn = () => me().settings.speak && !!SR && !speakPaused();

  // ---------- UI helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const app = document.getElementById("app");
  function toast(msg) {
    const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.classList.add("show"), 10); setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2600);
  }
  // Spanish text where every word can be tapped for its meaning and pronunciation.
  function tappable(s, unit = 99) {
    return segment(s, unit).map(c => {
      const lead = (c.text.match(/^[¿¡"“]+/) || [""])[0], trail = (c.text.match(/[?!.,;:…"”]+$/) || [""])[0];
      const core = c.text.slice(lead.length, c.text.length - trail.length);
      return `${esc(lead)}<span class="tok" data-g="${esc(c.gloss)}" data-w="${esc(core)}">${esc(core)}</span>${esc(trail)}`;
    }).join(" ");
  }
  function wireTaps(root = app) {
    root.querySelectorAll(".tok").forEach(t => t.onclick = ev => {
      ev.stopPropagation();
      document.querySelectorAll(".glosspop").forEach(x => x.remove());
      say(t.dataset.w);
      if (!t.dataset.g) return;
      const pop = document.createElement("div"); pop.className = "glosspop"; pop.textContent = t.dataset.g;
      t.appendChild(pop); setTimeout(() => pop.remove(), 2500);
    });
  }
  document.addEventListener("click", () => document.querySelectorAll(".glosspop").forEach(x => x.remove()));

  // ---------- Exercise generation ----------
  const tokEn = s => s.replace(/[?!.,;:"“”…]/g, "").split(/\s+/).filter(Boolean);
  const tokEs = s => s.replace(/[¿¡?!.,;:"“”…]/g, "").split(/\s+/).filter(Boolean);
  function tiles(ans, otherTokens) {
    const lower = new Set(ans.map(w => w.toLowerCase()));
    const extra = uniq(shuffle(otherTokens)).filter(w => w && !lower.has(w.toLowerCase())).slice(0, Math.min(4, Math.max(2, Math.ceil(ans.length / 2))));
    return shuffle([...ans, ...extra]);
  }
  function makeFill(s) {
    const raw = s.es.split(/\s+/);
    const accepted = new Set(esAnswers(s).map(clean));
    const cands = [];
    raw.forEach((tok, i) => {
      const c = clean(tok);
      const par = PARADIGMS.find(P => P.includes(c));
      if (!par) return;
      let opts = par.filter(o => o !== c && !o.includes(" ")).filter(o => { const alt = raw.slice(); alt[i] = o; return !accepted.has(clean(alt.join(" "))); });
      // prefer forms the learner has already met
      const seen = opts.filter(o => (FIRST_UNIT.has(o) ? FIRST_UNIT.get(o) : 99) <= s.unit);
      if (seen.length) opts = seen;
      if (opts.length) cands.push({ i, c, opts });
    });
    if (!cands.length) return null;
    const ch = rnd(cands);
    const lead = (raw[ch.i].match(/^[¿¡]+/) || [""])[0], trail = (raw[ch.i].match(/[?!.,;:…]+$/) || [""])[0];
    return { type: "fill", s, before: raw.slice(0, ch.i).join(" "), after: raw.slice(ch.i + 1).join(" "), lead, trail, answer: ch.c, options: shuffle([ch.c, ...pick(ch.opts, 2)]) };
  }
  function sentEx(type, s, pool) {
    if (type === "fill") return makeFill(s) || sentEx("buildES", s, pool);
    const e = { type, s };
    const others = pool.filter(o => o !== s && o.key !== s.key);
    if (type === "buildEN") e.tiles = tiles(tokEn(s.en), others.flatMap(o => tokEn(o.en)));
    if (type === "buildES" || type === "listenTap") e.tiles = tiles(tokEs(s.es), others.flatMap(o => tokEs(o.es)));
    if (type === "listenMeaning") e.options = shuffle([s, ...pick(others.filter(o => o.en !== s.en), 2)]);
    return e;
  }
  function wordChoice(w, pool, reverse) {
    const others = pool.filter(o => o.key !== w.key && o.en !== w.en && o.k !== w.k);
    const fallback = WORDS.filter(o => o.key !== w.key && o.unit <= w.unit && o.en !== w.en);
    return { type: "wordChoice", w, reverse, options: shuffle([w, ...pick(others.length >= 2 ? others : fallback, 2)]) };
  }
  const exampleFor = w => ALL_SENTENCES.find(s => s.words.includes(w.key) && s.unit === w.unit) || ALL_SENTENCES.find(s => s.words.includes(w.key));

  function buildLesson(lesson) {
    const p = me(), unit = UNITS[lesson.unit], known = knownSet(p), half = Math.ceil(unit.words.length / 2);
    const reviewPool = ALL_SENTENCES.filter(s => s.unit < unit.index && sentenceReady(s, known));
    const reviewFor = n => {
      const weak = new Set(weakWords(p, 12));
      return reviewPool.map(s => [s, s.words.filter(k => weak.has(k)).length + Math.random()]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => ({ ...x[0], review: true }));
    };
    const out = [];
    if (lesson.kind === "learn1" || lesson.kind === "learn2") {
      const W = lesson.kind === "learn1" ? unit.words.slice(0, half) : unit.words.slice(half);
      if (lesson.kind === "learn1" && unit.tip) out.push({ type: "tip", unit });
      const k2 = new Set(known), used = new Set();
      const mix = ["buildEN", "buildES", "fill", "listenTap", "buildEN", "buildES"];
      let m = 0;
      W.forEach((w, i) => {
        out.push({ type: "newWord", w });
        k2.add(w.key);
        if (i % 2 === 1 || i === W.length - 1) {
          // use the words just learned inside a real sentence straight away
          const s = shuffle(unit.sentences).find(s => !used.has(s) && sentenceReady(s, k2) && s.words.some(k => W.slice(0, i + 1).some(x => x.key === k)));
          if (s) { used.add(s); out.push(sentEx(mix[m++ % mix.length], s, unit.sentences)); }
          else out.push(wordChoice(W[i - 1] || w, unit.words.filter(x => k2.has(x.key)), i % 4 === 3));
        }
      });
      out.push({ type: "match", pairs: pick(W.filter(w => w.raw.length < 26), 5) });
      shuffle(unit.sentences.filter(s => !used.has(s) && sentenceReady(s, k2) && s.words.some(k => W.some(x => x.key === k)))).slice(0, 5)
        .forEach(s => out.push(sentEx(mix[m++ % mix.length], s, unit.sentences)));
      if (lesson.kind === "learn2") reviewFor(2).forEach(s => out.push(sentEx("buildEN", s, reviewPool)));
      return out;
    }
    const unitReady = unit.sentences.filter(s => sentenceReady(s, known));
    if (lesson.kind === "build") {
      const types = ["buildES", "fill", "buildEN", "typeES", "fill", "typeES", "buildEN", "typeES", "buildES", "fill", "typeES", "buildEN"];
      return shuffle(pick(unitReady, 9).concat(reviewFor(3))).map((s, i) => sentEx(types[i % types.length], s, unit.sentences));
    }
    if (lesson.kind === "listen") {
      const types = speakOn() ? ["listenTap", "speak", "listenMeaning", "listenType", "speak", "listenTap", "speak", "listenType", "listenMeaning", "speak", "listenType"]
        : ["listenTap", "listenType", "listenMeaning", "listenType", "listenTap"];
      return shuffle(pick(unitReady, 9).concat(reviewFor(2))).map((s, i) => sentEx(types[i % types.length], s, unit.sentences));
    }
    if (lesson.kind === "story") return unit.story.lines.map((l, i) => Array.isArray(l) ? { type: "storyLine", unit, idx: i } : { type: "storyQ", unit, idx: i, q: l.q, answer: l.options[0], options: shuffle(l.options) });
    return out;
  }
  // Personal practice: sentences built around your weakest words.
  function buildPractice(mode) {
    const p = me(), known = knownSet(p);
    const pool = ALL_SENTENCES.filter(s => sentenceReady(s, known));
    if (!pool.length) return [];
    if (mode === "weak") {
      const weakSet = new Set(weakWords(p, 10));
      const S = pool.map(s => [s, s.words.filter(k => weakSet.has(k)).length * 2 + Math.random()]).sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => x[0]);
      const t = ["buildES", "typeES", "fill", "listenTap", "buildEN", speakOn() ? "speak" : "listenType"];
      return S.map((s, i) => ({ ...sentEx(t[i % t.length], s, pool), weak: s.words.filter(k => weakSet.has(k)).map(k => WORD[k].es) }));
    }
    const types = { listen: ["listenTap", "listenType", "listenMeaning"], speak: speakOn() ? ["speak"] : ["listenType"], write: ["typeES", "buildEN", "typeES", "fill"] }[mode];
    return pick(pool, 10).map((s, i) => sentEx(types[i % types.length], s, pool));
  }

  // ---------- Screens ----------
  let tab = "learn";
  let S = null;
  function render() {
    if (!db.current || !me()) return renderProfiles();
    migrate(me()); applyFreezes(me());
    if (tab === "learn") renderLearn(); else if (tab === "practice") renderPractice(); else renderMe();
  }
  function topBar() {
    const p = me(), s = streak(p), pct = Math.min(100, Math.round(xpToday(p) / p.goal * 100));
    return `<header class="top"><button class="chip" data-go="me" aria-label="Profile">${esc(p.avatar)}</button><div class="chip flag">🇪🇸 Español</div>
      <div class="chip streak ${doneToday(p) ? "lit" : ""}" title="Day streak">🔥 ${s}</div><div class="chip" title="Streak freezes">🧊 ${p.freezes}</div>
      <div class="ring" style="--p:${pct}" title="Daily goal">${xpToday(p)}<small>/${p.goal}</small></div></header>`;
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
    app.innerHTML = `<div class="screen center"><div class="logo">¡Hablamos!</div><p class="muted">Spanish from Spain, five minutes a day.</p>
      ${ps.length ? `<h3>Who's learning?</h3><div class="plist">${ps.map(p => `<button class="pcard" data-id="${p.id}"><span class="av">${esc(p.avatar)}</span><b>${esc(p.name)}</b><small>🔥 ${streak(p)} · ${p.xp} XP</small></button>`).join("")}</div><div class="or">or add someone</div>` : `<h3>Create your profile</h3>`}
      <form id="newp" class="card"><input id="pname" maxlength="20" placeholder="Your name" autocomplete="given-name" required>
        <div class="avs">${avatars.map((a, i) => `<button type="button" class="avbtn ${i === 0 ? "on" : ""}" data-a="${a}">${a}</button>`).join("")}</div>
        <button class="btn primary" type="submit">Start learning</button></form><p class="muted small">Progress is saved on this phone.</p></div>`;
    let av = avatars[0];
    app.querySelectorAll(".avbtn").forEach(b => b.onclick = () => { app.querySelectorAll(".avbtn").forEach(x => x.classList.remove("on")); b.classList.add("on"); av = b.dataset.a; });
    app.querySelectorAll(".pcard").forEach(b => b.onclick = () => { db.current = b.dataset.id; save(); tab = "learn"; render(); });
    $("#newp").onsubmit = e => { e.preventDefault(); const name = $("#pname").value.trim(); if (name) { newProfile(name, av); tab = "learn"; render(); } };
  }

  function renderLearn() {
    const p = me(), cur = currentLessonIndex(p);
    let html = topBar() + `<main class="screen path">`;
    if (p.upgraded) html += `<div class="banner ice">✨ New course! You learn words one at a time and use them in lots of different sentences, plus stories and grammar tips. Your streak and XP carried over.</div>`;
    if (p.freezeNotice) html += `<div class="banner ice">🧊 A streak freeze saved your streak.</div>`;
    if (p.upgraded || p.freezeNotice) { delete p.upgraded; delete p.freezeNotice; save(); }
    html += doneToday(p)
      ? `<div class="banner ok">🔥 Streak extended today. ${xpToday(p) >= p.goal ? "Daily goal smashed." : `${p.goal - xpToday(p)} XP to your daily goal.`}</div>`
      : `<div class="banner warn">${streak(p) ? `Do a lesson today to keep your ${streak(p)}-day streak.` : "Do one lesson to start a streak."}</div>`;
    const knownW = Object.keys(p.srs).filter(k => WORD[k]);
    const fading = knownW.filter(k => strength(p, k) < 0.5).length;
    if (knownW.length >= 8 && fading >= 4) html += `<button class="banner review" data-weak>🎯 ${fading} words are fading. Tap for a personal practice lesson.</button>`;
    UNITS.forEach(u => {
      const ls = LESSONS.filter(l => l.unit === u.index);
      html += `<section class="unit u${u.index % 6}"><div class="unithead"><div><small>Unit ${u.index + 1}</small><h2>${u.icon} ${esc(u.title)}</h2><p>${esc(u.subtitle)}</p></div>
        <button class="tipbtn" data-tip="${u.index}">📒 Tip</button></div><div class="nodes">${ls.map(l => {
          const idx = LESSONS.indexOf(l), state = isDone(p, l) ? "done" : idx === cur ? "current" : "locked";
          const off = Math.round(Math.sin((idx % 8) / 8 * Math.PI * 2) * 70);
          return `<div class="nodewrap" style="transform:translateX(${off}px)">${state === "current" ? `<div class="bubble">START</div>` : ""}
            <button class="node ${state}" data-lesson="${idx}" aria-label="${esc(l.label)}">${state === "locked" ? "🔒" : l.icon}</button><div class="nlabel">${esc(l.label)}</div></div>`;
        }).join("")}</div></section>`;
    });
    if (cur >= LESSONS.length) html += `<div class="card center"><h2>🎓 A1 complete!</h2><p>Keep your words strong in Practice.</p></div>`;
    app.innerHTML = html + `</main>` + nav();
    wire();
    app.querySelectorAll("[data-lesson]").forEach(b => b.onclick = () => {
      const idx = Number(b.dataset.lesson);
      if (!unlocked(p, idx)) { toast("Finish the lessons before this one first"); return; }
      lessonSheet(LESSONS[idx]);
    });
    app.querySelectorAll("[data-tip]").forEach(b => b.onclick = () => tipSheet(UNITS[Number(b.dataset.tip)]));
    const wb = app.querySelector("[data-weak]");
    if (wb) wb.onclick = () => startSession({ practice: "weak", exercises: buildPractice("weak"), title: "Personal practice" });
    const curNode = app.querySelector(".node.current");
    if (curNode && !renderLearn.scrolled) { curNode.scrollIntoView({ block: "center" }); renderLearn.scrolled = true; }
  }
  function sheet(html) {
    const el = document.createElement("div"); el.className = "sheetbg"; el.innerHTML = `<div class="sheet">${html}</div>`;
    document.body.appendChild(el); el.onclick = e => { if (e.target === el) el.remove(); };
    return el;
  }
  function tipSheet(u) {
    const el = sheet(`<small>Unit ${u.index + 1} tip</small><h2>${esc(u.tip.title)}</h2><div class="tipbody">${u.tip.body}</div>
      <h3>Words in this unit</h3><div class="wordgrid">${u.words.map(w => `<button class="wchip" data-say="${esc(w.es)}"><b>${esc(w.raw)}</b><span>${esc(w.en)}</span></button>`).join("")}</div>
      <button class="btn ghost" id="close">Close</button>`);
    el.querySelectorAll("[data-say]").forEach(b => b.onclick = () => say(b.dataset.say));
    $("#close", el).onclick = () => el.remove();
  }
  function lessonSheet(l) {
    const u = UNITS[l.unit], done = isDone(me(), l);
    const el = sheet(`<small>Unit ${u.index + 1} · ${esc(u.title)}</small><h2>${l.icon} ${esc(l.label)}</h2><p>${esc(l.desc)}</p>
      ${l.kind === "listen" && !SR ? `<p class="muted small">Speech recognition isn't available in this browser, so this lesson is listening only. Use Safari on iPhone or Chrome on Android.</p>` : ""}
      <button class="btn primary" id="go">${done ? "Practise again (+5 XP)" : "Start (+10 XP)"}</button><button class="btn ghost" id="cancel">Not now</button>`);
    $("#cancel", el).onclick = () => el.remove();
    $("#go", el).onclick = () => { el.remove(); startSession({ lesson: l, exercises: buildLesson(l), title: `${u.title}: ${l.label}` }); };
  }

  const strengthBars = v => { const n = v > 0.8 ? 4 : v > 0.6 ? 3 : v > 0.4 ? 2 : v > 0.2 ? 1 : 0; return `<span class="bars">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`; };
  function renderPractice() {
    const p = me(), knownWords = WORDS.filter(w => p.srs[w.key]);
    const weakN = knownWords.filter(w => strength(p, w.key) < 0.5).length;
    const card = (mode, icon, title, desc) => `<button class="pcard wide" data-mode="${mode}"><span class="av">${icon}</span><div><b>${title}</b><small>${desc}</small></div></button>`;
    app.innerHTML = topBar() + `<main class="screen"><h2>Practice</h2><p class="muted">Only uses words you've learned. Counts towards your streak.</p>
      ${knownWords.length < 4 ? `<div class="card muted">Finish your first lesson to unlock practice.</div>` : `<div class="plist">
        ${card("weak", "🎯", "Personal practice", weakN ? `${weakN} weak word${weakN > 1 ? "s" : ""} to strengthen` : "Sentences built around your weakest words")}
        ${card("listen", "🎧", "Listening", "Hear and understand")}
        ${card("speak", "🗣️", "Speaking", SR ? "Say it out loud" : "Not supported in this browser")}
        ${card("write", "✍️", "Writing", "Type it in Spanish")}</div>`}
      <h3>Your words <small class="muted">(${knownWords.length})</small></h3><p class="muted small">Bars show how fresh each word is in your memory. They fade over time and practice tops them up. Tap to hear.</p>
      <div class="wordlist">${UNITS.map(u => { const ws = u.words.filter(w => p.srs[w.key]); return ws.length ? `<details><summary>${u.icon} ${esc(u.title)} <span class="muted small">${ws.length}/${u.words.length}</span></summary>${ws.sort((a, b) => strength(p, a.key) - strength(p, b.key)).map(w => `<button class="phrase" data-say="${esc(w.es)}"><span class="pw"><b>${esc(w.raw)}</b><span>${esc(w.en)}</span></span>${strengthBars(strength(p, w.key))}</button>`).join("")}</details>` : ""; }).join("") || `<p class="muted small">Nothing yet.</p>`}</div>
      </main>` + nav();
    wire();
    app.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
      const ex = buildPractice(b.dataset.mode);
      if (!ex.length) return toast("Learn a few more words first");
      startSession({ practice: b.dataset.mode, exercises: ex, title: { weak: "Personal practice", listen: "Listening practice", speak: "Speaking practice", write: "Writing practice" }[b.dataset.mode] });
    });
    app.querySelectorAll("[data-say]").forEach(b => b.onclick = () => say(b.dataset.say));
  }

  function renderMe() {
    const p = me(), week = [];
    for (let i = 6; i >= 0; i--) {
      const k = addDays(today(), -i), [y, m, d] = k.split("-").map(Number);
      const name = new Date(y, m - 1, d).toLocaleDateString("en-NZ", { weekday: "short" }).slice(0, 2);
      const st = p.days[k] && p.days[k].lessons > 0 ? "on" : p.days[k] && p.days[k].frozen ? "ice" : "";
      week.push(`<div class="wd ${st}"><span>${st === "on" ? "🔥" : st === "ice" ? "🧊" : "·"}</span><small>${name}</small></div>`);
    }
    const best = (() => { let b = 0, run = 0, prev = null; Object.keys(p.days).sort().forEach(k => { if (active(p, k)) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; b = Math.max(b, run); prev = k; } }); return b; })();
    const vs = spanishVoices(), cv = chosenVoice();
    app.innerHTML = topBar() + `<main class="screen">
      <div class="card center"><div class="bigav">${esc(p.avatar)}</div><h2>${esc(p.name)}</h2><p class="muted small">Learning since ${p.created.split("-").reverse().join("/")}</p></div>
      <div class="stats"><div class="stat"><b>🔥 ${streak(p)}</b><small>Day streak</small></div><div class="stat"><b>🏅 ${best}</b><small>Best streak</small></div>
        <div class="stat"><b>⚡ ${p.xp}</b><small>Total XP</small></div><div class="stat"><b>🧠 ${Object.keys(p.srs).filter(k => WORD[k]).length}</b><small>Words learned</small></div></div>
      <div class="card"><h3>This week</h3><div class="week">${week.join("")}</div><p class="muted small">Every 7 days of streak earns a 🧊 streak freeze (max 2). It covers one missed day automatically.</p></div>
      <div class="card settings"><h3>Voice</h3>
        <label>Spanish voice <select id="voice">${vs.length ? vs.map(v => `<option value="${esc(v.voiceURI)}" ${cv && cv.voiceURI === v.voiceURI ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})${/^es[-_]ES/i.test(v.lang) ? "" : " · not Spain"}</option>`).join("") : `<option>No Spanish voices found</option>`}</select></label>
        <button class="btn ghost" id="testvoice">🔊 Test voice</button>
        <details class="help" open><summary>Get a natural-sounding voice</summary>
          <p><b>iPhone:</b> Settings → Accessibility → Read &amp; Speak (or Spoken Content) → Voices → Spanish → <b>Spain</b>. Download <b>Mónica (Enhanced)</b> or <b>Jorge (Enhanced)</b>, or a Premium voice if one is offered. Then close and reopen Hablamos and pick it above.</p>
          <p><b>Android:</b> Settings → search "Text-to-speech" → Speech Services by Google → Install voice data → Español (España). Then pick the Google voice above.</p>
          <p class="muted small">Avoid Eddy, Flo, Reed, Rocko, Sandy, Shelley, Grandma and Grandpa. Those are the robotic ones.</p></details>
        <label>Voice speed <select id="rate">${[[0.75, "Slow"], [0.95, "Normal"], [1.05, "Natural"]].map(([v, t]) => `<option value="${v}" ${p.settings.rate === v ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
      <div class="card settings"><h3>Settings</h3>
        <label>Daily goal <select id="goal">${[[10, "casual"], [20, "regular"], [30, "serious"], [50, "intense"]].map(([g, t]) => `<option value="${g}" ${p.goal === g ? "selected" : ""}>${g} XP (${t})</option>`).join("")}</select></label>
        <label class="row">Sound effects <input type="checkbox" id="sound" ${p.settings.sound ? "checked" : ""}></label>
        <label class="row">Speaking exercises <input type="checkbox" id="speak" ${p.settings.speak ? "checked" : ""}></label></div>
      <div class="card"><h3>Backup</h3><p class="muted small">Progress lives on this phone. Copy a backup code to move it to another phone or browser.</p>
        <button class="btn ghost" id="export">Copy backup code</button><button class="btn ghost" id="import">Restore from code</button></div>
      <button class="btn ghost" id="switch">Switch profile</button><button class="btn danger" id="del">Delete this profile</button></main>` + nav();
    wire();
    $("#voice").onchange = e => { p.settings.voiceURI = e.target.value; save(); say("Hola, ¿qué tal? Me llamo Lucía."); };
    $("#testvoice").onclick = () => say("Hola, ¿qué tal? Vamos a la playa esta tarde, ¿vale?");
    $("#goal").onchange = e => { p.goal = Number(e.target.value); save(); render(); };
    $("#rate").onchange = e => { p.settings.rate = Number(e.target.value); save(); say("¿Me pones una caña, por favor?"); };
    $("#sound").onchange = e => { p.settings.sound = e.target.checked; save(); };
    $("#speak").onchange = e => { p.settings.speak = e.target.checked; save(); };
    $("#switch").onclick = () => { db.current = null; save(); render(); };
    $("#del").onclick = () => { if (!confirm(`Delete ${p.name}'s profile and all progress on this phone?`)) return; delete db.profiles[p.id]; db.current = null; save(); render(); };
    $("#export").onclick = async () => { const code = btoa(unescape(encodeURIComponent(JSON.stringify(p)))); try { await navigator.clipboard.writeText(code); toast("Backup code copied"); } catch (e) { prompt("Copy this backup code:", code); } };
    $("#import").onclick = () => {
      const code = prompt("Paste a backup code:"); if (!code) return;
      try { const data = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (!data.id || !data.days) throw 0; db.profiles[data.id] = data; db.current = data.id; save(); toast(`Restored ${data.name}`); render(); }
      catch (e) { toast("That code didn't work"); }
    };
  }

  // ---------- Lesson session ----------
  const graded = e => !["tip", "newWord", "storyLine"].includes(e.type);
  function startSession(opts) {
    if ("speechSynthesis" in window) { try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance("")); } catch (e) { } }
    const ex = opts.exercises.filter(Boolean);
    S = { ...opts, exercises: ex, queue: ex.slice(), steps: ex.length, done: 0, wrong: 0, graded: ex.filter(graded).length || 1, combo: 0, bestCombo: 0, skill: 0.6, hardRight: 0, start: Date.now(), retried: new Set() };
    nextExercise();
  }
  function quitSession() { if (S && S.done > 0 && !confirm("Quit this lesson? You'll lose this lesson's progress.")) return; stopListening(); S = null; render(); }

  function frame(body, opts = {}) {
    const pct = Math.round(S.done / S.steps * 100);
    app.innerHTML = `<div class="lesson"><div class="lbar"><button class="x" id="quit" aria-label="Quit">✕</button><div class="prog"><div style="width:${pct}%"></div></div>${S.combo >= 3 ? `<span class="combo">🔥${S.combo}</span>` : ""}</div>
      <div class="lbody">${body}</div>
      <div class="lfoot" id="foot">${opts.skip ? `<button class="btn ghost small" id="skip">${opts.skip}</button>` : ""}
        <button class="btn ${opts.ghost ? "ghost" : "primary"}" id="check" ${opts.ready ? "" : "disabled"}>${opts.checkLabel || "Check"}</button></div></div>`;
    $("#quit").onclick = quitSession;
    wireAudio(); wireTaps();
  }
  const audioBtns = text => `<div class="audios"><button class="speaker" data-play="${esc(text)}" aria-label="Play">🔊</button><button class="speaker slow" data-play-slow="${esc(text)}" aria-label="Play slowly">🐢</button></div>`;
  const bigAudio = text => `<div class="bigaudio"><button class="speaker big" data-play="${esc(text)}">🔊</button><button class="speaker slow" data-play-slow="${esc(text)}">🐢</button></div>`;
  function wireAudio(root = app) {
    root.querySelectorAll("[data-play]").forEach(b => b.onclick = () => say(b.dataset.play));
    root.querySelectorAll("[data-play-slow]").forEach(b => b.onclick = () => say(b.dataset.playSlow, true));
  }
  const accentBar = () => `<div class="accents">${["á", "é", "í", "ó", "ú", "ñ", "ü", "¿", "¡"].map(c => `<button type="button" data-ch="${c}">${c}</button>`).join("")}</div>`;
  function wireAccents(input) {
    let caret = null;
    const keep = () => { if (document.activeElement === input) caret = [input.selectionStart, input.selectionEnd]; };
    ["keyup", "click", "input", "select"].forEach(ev => input.addEventListener(ev, keep));
    app.querySelectorAll("[data-ch]").forEach(b => b.onpointerdown = e => {
      e.preventDefault();
      const len = input.value.length;
      let [s, en] = document.activeElement === input ? [input.selectionStart, input.selectionEnd] : (caret || [len, len]);
      if (s == null || s > len) s = len; if (en == null || en > len || en < s) en = s;
      input.value = input.value.slice(0, s) + b.dataset.ch + input.value.slice(en);
      caret = [s + 1, s + 1];
      if (document.activeElement === input) input.setSelectionRange(s + 1, s + 1);
      input.dispatchEvent(new Event("input"));
    });
  }
  const tags = e => `${e.s && e.s.review ? `<div class="tag review">REVIEW</div>` : ""}${e.weak && e.weak.length ? `<div class="tag weak">WEAK WORD: ${esc(e.weak.join(", "))}</div>` : ""}${e.hard ? `<div class="tag hard">HARD EXERCISE</div>` : ""}`;

  // Adaptive difficulty: swap production <-> recognition depending on how it's going.
  function adapt(e) {
    if (!e.s || e.adapted) return e;
    e.adapted = true;
    const pool = UNITS[e.s.unit].sentences;
    let out = e;
    if (S.skill < 0.4) {
      if (e.type === "typeES") out = sentEx("buildES", e.s, pool);
      if (e.type === "listenType") out = sentEx("listenTap", e.s, pool);
    } else if (S.skill > 0.8 && Math.random() < 0.5) {
      if (e.type === "buildES") out = { ...sentEx("typeES", e.s, pool), hard: true };
      if (e.type === "listenTap") out = { ...sentEx("listenType", e.s, pool), hard: true };
    }
    if (out !== e) { out.adapted = true; out.weak = e.weak; out.s = e.s; }
    return out;
  }

  function nextExercise() {
    if (!S.queue.length) return finishSession();
    S.queue[0] = adapt(S.queue[0]);
    const e = S.queue[0];
    ({ tip: showTip, newWord: showNewWord, wordChoice: showWordChoice, match: showMatch, buildES: showBuild, buildEN: showBuild, listenTap: showBuild,
      typeES: showType, listenType: showType, listenMeaning: showListenMeaning, fill: showFill, speak: showSpeak, storyLine: showStory, storyQ: showStory })[e.type](e);
  }
  function advance() { S.queue.shift(); S.done++; nextExercise(); }

  function showTip(e) {
    me().tips[e.unit.index] = true; save();
    frame(`<div class="tag tipt">GRAMMAR TIP</div><h2>${esc(e.unit.tip.title)}</h2><div class="tipbody card">${e.unit.tip.body}</div>`, { ready: true, checkLabel: "Got it" });
    $("#check").onclick = advance;
  }
  function showNewWord(e) {
    const w = e.w, ex = exampleFor(w);
    introduce(me(), w.key); save();
    frame(`<div class="tag new">NEW WORD</div><div class="newword card"><div class="nw-es">${esc(w.raw)}</div><div class="nw-en">${esc(w.en)}</div>${audioBtns(w.es)}</div>
      ${ex ? `<p class="muted small">In a sentence (tap any word):</p><div class="prompt"><div class="es">${tappable(ex.es, ex.unit)}</div><div class="muted">${esc(ex.en)}</div></div>` : ""}`, { ready: true, checkLabel: "Continue" });
    setTimeout(() => say(w.es), 250);
    $("#check").onclick = advance;
  }
  function choiceUI(options, label, onPick) {
    let sel = null;
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => { app.querySelectorAll(".opt").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); sel = options[Number(b.dataset.i)]; onPick && onPick(sel); $("#check").disabled = false; });
    return { get: () => sel, mark: correct => app.querySelectorAll(".opt").forEach((b, i) => { b.disabled = true; if (options[i] === correct) b.classList.add("right"); else if (options[i] === sel) b.classList.add("wrong"); }) };
  }
  function showWordChoice(e) {
    const rev = e.reverse;
    frame(`<h2>${rev ? "Which one means…" : "What does this mean?"}</h2><div class="prompt">${rev ? `<div class="en">“${esc(e.w.en)}”</div>` : `${audioBtns(e.w.es)}<div class="es">${esc(e.w.raw)}</div>`}</div>
      <div class="options">${e.options.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span>${esc(rev ? o.raw : o.en)}</button>`).join("")}</div>`);
    if (!rev) setTimeout(() => say(e.w.es), 250);
    const c = choiceUI(e.options, null, sel => rev && say(sel.es));
    $("#check").onclick = () => { const ok = c.get() === e.w; c.mark(e.w); grade(ok, e, ok ? null : `<b>${esc(e.w.raw)}</b> = ${esc(e.w.en)}`, { words: [e.w.key] }); };
  }
  function showMatch(e) {
    const left = shuffle(e.pairs), right = shuffle(e.pairs);
    frame(`<h2>Tap the matching pairs</h2><div class="match"><div class="col">${left.map(w => `<button class="tile mt" data-side="l" data-k="${w.key}">${esc(w.raw)}</button>`).join("")}</div>
      <div class="col">${right.map(w => `<button class="tile mt" data-side="r" data-k="${w.key}">${esc(w.en)}</button>`).join("")}</div></div>`, { checkLabel: "Continue" });
    let selL = null, selR = null, matched = 0, misses = 0;
    const tilesEl = app.querySelectorAll(".mt");
    tilesEl.forEach(b => b.onclick = () => {
      if (b.classList.contains("gone")) return;
      if (b.dataset.side === "l") { selL = b; say(WORD[b.dataset.k].es); } else selR = b;
      tilesEl.forEach(t => t.classList.toggle("sel", t === selL || t === selR));
      if (!(selL && selR)) return;
      const l = selL, r = selR; selL = selR = null;
      if (l.dataset.k === r.dataset.k) {
        [l, r].forEach(t => { t.classList.remove("sel"); t.classList.add("gone"); }); matched++; beep("good");
        practise(me(), l.dataset.k, true, 0.5);
        if (matched === e.pairs.length) { save(); $("#check").disabled = false; $("#check").onclick = () => { if (!misses) S.combo++; advance(); }; }
      } else {
        misses++; beep("bad"); practise(me(), l.dataset.k, false, 0.5);
        [l, r].forEach(t => { t.classList.remove("sel"); t.classList.add("shake"); setTimeout(() => t.classList.remove("shake"), 400); });
      }
    });
  }
  function showBuild(e) {
    const s = e.s, kind = e.type;
    const head = { buildES: "Write this in Spanish", buildEN: "Translate this sentence", listenTap: "Tap what you hear" }[kind];
    const prompt = kind === "buildES" ? `<div class="prompt"><div class="en">${esc(s.en)}</div></div>`
      : kind === "buildEN" ? `<div class="prompt">${audioBtns(s.es)}<div class="es">${tappable(s.es, s.unit)}</div></div>` : bigAudio(s.es);
    frame(`${tags(e)}<h2>${head}</h2>${prompt}<div class="answer" id="ans"></div><div class="bank" id="bank">${e.tiles.map((t, i) => `<button class="tile" data-t="${i}">${esc(t)}</button>`).join("")}</div>`);
    if (kind !== "buildES") setTimeout(() => say(s.es), 300);
    const chosen = [], ans = $("#ans");
    const draw = () => {
      ans.innerHTML = chosen.map(i => `<button class="tile" data-c="${i}">${esc(e.tiles[i])}</button>`).join("");
      app.querySelectorAll("#bank .tile").forEach(b => b.classList.toggle("used", chosen.includes(Number(b.dataset.t))));
      ans.querySelectorAll(".tile").forEach(b => b.onclick = () => { chosen.splice(chosen.indexOf(Number(b.dataset.c)), 1); draw(); });
      $("#check").disabled = !chosen.length;
    };
    app.querySelectorAll("#bank .tile").forEach(b => b.onclick = () => { const i = Number(b.dataset.t); if (chosen.includes(i)) return; chosen.push(i); if (kind !== "buildEN") say(e.tiles[i]); draw(); });
    $("#check").onclick = () => {
      const text = chosen.map(i => e.tiles[i]).join(" ");
      const ok = kind === "buildEN" ? checkEnglish(text, enAnswers(s)) : checkSpanish(text, esAnswers(s)).ok;
      grade(ok, e, ok ? null : kind === "buildEN" ? `<b>${esc(s.en)}</b>` : `<b>${esc(s.es)}</b> <span class="muted">(${esc(s.en)})</span>`, { words: s.words });
    };
  }
  function showType(e) {
    const s = e.s, listen = e.type === "listenType";
    frame(`${tags(e)}<h2>${listen ? "Type what you hear" : "Write this in Spanish"}</h2>${listen ? bigAudio(s.es) : `<div class="prompt"><div class="en">${esc(s.en)}</div></div>`}
      <textarea id="typed" rows="2" lang="es" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Type in Spanish"></textarea>${accentBar()}`);
    const input = $("#typed"); wireAccents(input);
    input.oninput = () => { $("#check").disabled = !input.value.trim(); };
    input.onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); if (input.value.trim()) $("#check").click(); } };
    $("#check").onclick = () => {
      input.disabled = true;
      const r = checkSpanish(input.value, esAnswers(s));
      grade(r.ok, e, r.ok ? r.note : `<b>${esc(s.es)}</b> <span class="muted">(${esc(s.en)})</span>`, { words: s.words, hard: true });
    };
    if (listen) setTimeout(() => say(s.es), 300); else setTimeout(() => input.focus(), 50);
  }
  function showListenMeaning(e) {
    frame(`${tags(e)}<h2>What did they say?</h2>${bigAudio(e.s.es)}<div class="options">${e.options.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span>${esc(o.en)}</button>`).join("")}</div>`);
    setTimeout(() => say(e.s.es), 300);
    const c = choiceUI(e.options);
    $("#check").onclick = () => { const ok = c.get() === e.s; c.mark(e.s); grade(ok, e, ok ? esc(e.s.es) : `<b>${esc(e.s.es)}</b> = ${esc(e.s.en)}`, { words: e.s.words }); };
  }
  function showFill(e) {
    frame(`${tags(e)}<div class="tag tipt">GRAMMAR</div><h2>Pick the right word</h2><div class="prompt"><div class="en">${esc(e.s.en)}</div></div>
      <div class="fillline">${esc(e.before)} ${esc(e.lead)}<span class="blank" id="blank">____</span>${esc(e.trail)} ${esc(e.after)}</div>
      <div class="options row">${e.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div>`);
    const c = choiceUI(e.options, null, sel => { $("#blank").textContent = sel; $("#blank").classList.add("filled"); say(sel); });
    $("#check").onclick = () => { const ok = c.get() === e.answer; c.mark(e.answer); grade(ok, e, ok ? null : `<b>${esc(e.s.es)}</b>`, { words: e.s.words }); };
  }

  let rec = null;
  function stopListening() { if (rec) { try { rec.abort(); } catch (e) { } rec = null; } }
  function showSpeak(e) {
    const s = e.s; let tries = 0;
    frame(`${tags(e)}<h2>Say this out loud</h2><div class="prompt">${audioBtns(s.es)}<div class="es">${tappable(s.es, s.unit)}</div><div class="muted">${esc(s.en)}</div></div>
      <button class="mic" id="mic"><span>🎤</span><b id="miclbl">Tap to speak</b></button><div class="heard" id="heard"></div>`, { skip: "Can't speak now", checkLabel: "Skip", ready: true, ghost: true });
    const mic = $("#mic"), heard = $("#heard"), lbl = $("#miclbl");
    $("#check").onclick = () => { stopListening(); grade(false, e, `<b>${esc(s.es)}</b>`, { noPenalty: true }); };
    $("#skip").onclick = () => {
      stopListening(); sessionStorage.setItem("hablamos.noSpeak", String(Date.now() + 15 * 60 * 1000));
      S.queue = S.queue.map(x => x.type === "speak" ? { ...sentEx("listenType", x.s, [x.s]), adapted: true } : x);
      toast("Speaking turned off for 15 minutes"); nextExercise();
    };
    mic.onclick = () => {
      if (rec) { stopListening(); mic.classList.remove("live"); lbl.textContent = "Tap to speak"; return; }
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      rec = new SR(); rec.lang = "es-ES"; rec.interimResults = true; rec.maxAlternatives = 5; rec.continuous = false;
      let finalAlts = [], interim = "";
      mic.classList.add("live"); lbl.textContent = "Listening…"; heard.textContent = "";
      rec.onresult = ev => { interim = ""; for (let i = ev.resultIndex; i < ev.results.length; i++) { const r = ev.results[i]; if (r.isFinal) finalAlts = Array.from(r).map(a => a.transcript); else interim += r[0].transcript; } heard.textContent = finalAlts[0] || interim; };
      rec.onerror = ev => {
        mic.classList.remove("live"); lbl.textContent = "Tap to speak";
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") heard.innerHTML = `Microphone blocked. Allow mic access for this site, or tap <b>Can't speak now</b>.`;
        else if (ev.error === "no-speech") heard.textContent = "Didn't catch anything. Try again.";
        else if (ev.error !== "aborted") heard.textContent = `Speech error: ${ev.error}`;
        rec = null;
      };
      rec.onend = () => {
        mic.classList.remove("live"); lbl.textContent = "Tap to speak";
        const alts = finalAlts.length ? finalAlts : (interim ? [interim] : []); rec = null;
        if (!alts.length) return;
        tries++;
        const scored = alts.map(a => [a, speechScore(a, esAnswers(s))]).sort((a, b) => b[1] - a[1]);
        heard.innerHTML = `You said: “${esc(scored[0][0])}”`;
        if (scored[0][1] >= 0.72) grade(true, e, scored[0][1] < 0.9 ? `Close enough. Aim for: <b>${esc(s.es)}</b>` : null, { words: s.words, hard: true });
        else if (tries >= 3) grade(false, e, `<b>${esc(s.es)}</b>`, { noPenalty: true });
        else heard.innerHTML += `<br><span class="muted">Not quite. Listen again and have another go (${3 - tries} left).</span>`;
      };
      try { rec.start(); } catch (err) { rec = null; heard.textContent = "Couldn't start the microphone."; }
    };
  }
  function showStory(e) {
    const lines = e.unit.story.lines;
    const shown = lines.slice(0, e.idx + 1).filter(Array.isArray);
    const convo = shown.map((l, i) => {
      const isLast = i === shown.length - 1 && e.type === "storyLine";
      return `<div class="sline ${l[0] === "Sam" ? "right" : "left"} ${isLast ? "new" : ""}"><small>${esc(l[0])}</small><div class="bubble2"><button class="speaker tiny" data-play="${esc(l[1])}">🔊</button><span>${tappable(l[1], e.unit.index)}</span></div>${isLast ? `<button class="reveal" data-en="${esc(l[2])}">Show English</button>` : ""}</div>`;
    }).join("");
    const q = e.type === "storyQ" ? `<div class="storyq"><h3>${esc(e.q)}</h3><div class="options">${e.options.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span>${esc(o)}</button>`).join("")}</div></div>` : "";
    frame(`<div class="tag story">STORY · ${esc(e.unit.story.title)}</div><div class="convo">${convo}</div>${q}`, e.type === "storyLine" ? { ready: true, checkLabel: "Continue" } : {});
    const rv = app.querySelector(".reveal"); if (rv) rv.onclick = () => { rv.outerHTML = `<div class="muted small en-reveal">${esc(rv.dataset.en)}</div>`; };
    const target = app.querySelector(".storyq") || app.querySelector(".sline.new"); if (target) target.scrollIntoView({ block: "nearest" });
    if (e.type === "storyLine") { setTimeout(() => say(lines[e.idx][1]), 250); $("#check").onclick = advance; return; }
    const c = choiceUI(e.options);
    $("#check").onclick = () => { const ok = c.get() === e.answer; c.mark(e.answer); grade(ok, e, ok ? null : `<b>${esc(e.answer)}</b>`, {}); };
  }

  const PRAISE = ["¡Muy bien!", "¡Perfecto!", "¡Genial!", "¡Eso es!", "¡Estupendo!", "¡Bien hecho!", "¡Olé!"];
  function grade(ok, e, html, opts = {}) {
    const p = me(), foot = $("#foot");
    stopListening();
    (opts.words || []).forEach(k => practise(p, k, ok, ok ? 1 : 0.7));
    if (ok) {
      S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo); S.skill += (1 - S.skill) * 0.15;
      if (opts.hard || e.hard) S.hardRight++;
      beep("good");
      if (e.s && ["buildES", "typeES", "fill", "buildEN"].includes(e.type)) setTimeout(() => say(e.s.es), 150);
    } else {
      S.combo = 0; S.skill -= S.skill * 0.3;
      if (!opts.noPenalty) S.wrong++;
      beep("bad");
    }
    save();
    foot.className = `lfoot ${ok ? "good" : "bad"}`;
    const replay = e.s ? e.s.es : e.w ? e.w.es : null;
    foot.innerHTML = `<div class="fb"><b>${ok ? rnd(PRAISE) : opts.noPenalty ? "Let's move on" : "Correct answer:"}</b>${html ? `<div>${html}</div>` : ""}
      ${replay && !ok ? `<button class="speaker small" data-play="${esc(replay)}">🔊</button>` : ""}</div>
      <button class="btn ${ok ? "primary" : "red"}" id="cont">Continue</button>`;
    wireAudio(foot);
    $("#cont").onclick = () => {
      S.queue.shift();
      // Mistakes come back once at the end of the lesson.
      if (!ok && !opts.noPenalty && !S.retried.has(e) && e.type !== "storyQ") {
        const again = e.s ? sentEx(e.type === "typeES" ? "buildES" : e.type, e.s, UNITS[e.s.unit].sentences) : { ...e, options: e.options && shuffle(e.options) };
        again.adapted = true; S.retried.add(e); S.retried.add(again);
        S.queue.push(again); S.steps++;
      }
      S.done++;
      nextExercise();
    };
    $("#cont").focus();
  }

  function finishSession() {
    const p = me(), k = today(), firstToday = !doneToday(p), before = streak(p);
    const firstTime = S.lesson && !isDone(p, S.lesson);
    let xp = S.lesson ? (firstTime ? 10 : 5) : 10;
    const perfect = S.wrong === 0;
    if (perfect) xp += 5;
    xp += Math.min(5, S.hardRight);
    p.xp += xp;
    p.days[k] = p.days[k] || { xp: 0, lessons: 0 }; delete p.days[k].frozen;
    p.days[k].xp += xp; p.days[k].lessons++;
    if (S.lesson) p.done[S.lesson.id] = { at: k, perfect: perfect || !!(p.done[S.lesson.id] || {}).perfect };
    const after = streak(p);
    let earned = false;
    if (firstToday && after > 0 && after % 7 === 0 && p.freezes < 2) { p.freezes++; earned = true; }
    save(); beep("done");
    const secs = Math.round((Date.now() - S.start) / 1000), acc = Math.max(0, Math.round((S.graded - S.wrong) / S.graded * 100));
    const unitDone = S.lesson && firstTime && LESSONS.filter(l => l.unit === S.lesson.unit).every(l => isDone(p, l));
    const learned = S.exercises.filter(e => e.type === "newWord").map(e => e.w);
    app.innerHTML = `<div class="screen center finish"><div class="confetti">${Array.from({ length: 24 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>
      <div class="bigemoji">${unitDone ? "🏆" : perfect ? "🌟" : "🎉"}</div><h1>${unitDone ? "Unit complete!" : "Lesson complete!"}</h1><p class="muted">${esc(S.title)}</p>
      <div class="stats"><div class="stat gold"><b>+${xp}</b><small>XP</small></div><div class="stat green"><b>${acc}%</b><small>${perfect ? "Perfect" : "Accuracy"}</small></div>
        <div class="stat blue"><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</b><small>Time</small></div></div>
      ${learned.length ? `<div class="card"><h3>Words you learned</h3><div class="wordgrid">${learned.map(w => `<button class="wchip" data-say="${esc(w.es)}"><b>${esc(w.raw)}</b><span>${esc(w.en)}</span></button>`).join("")}</div></div>` : ""}
      ${firstToday ? `<div class="card streakcard"><div class="flame">🔥</div><h2>${after} day streak!</h2><p>${before === 0 && after === 1 ? "Streak started. Come back tomorrow." : "Streak extended."}${earned ? " You earned a 🧊 streak freeze." : ""}</p></div>` : ""}
      <button class="btn primary" id="fin">Continue</button></div>`;
    app.querySelectorAll("[data-say]").forEach(b => b.onclick = () => say(b.dataset.say));
    $("#fin").onclick = () => { S = null; tab = "learn"; render(); window.scrollTo(0, 0); };
  }

  // ---------- Boot ----------
  document.addEventListener("keydown", e => {
    if (!S || document.activeElement.tagName === "TEXTAREA") return;
    if (/^[1-4]$/.test(e.key)) { const b = app.querySelectorAll(".opt")[Number(e.key) - 1]; if (b && !b.disabled) b.click(); }
  });
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { });
  window.__hablamos = { session: () => S, UNITS, LESSONS, WORDS, ALL_SENTENCES, segment, makeFill, checkSpanish, checkEnglish, streak, buildLesson, buildPractice, db: () => db, voiceScore };
  render();
})();
