/* BAC Recall — app logic
   Data contract (assets/data.js, written separately):
     window.BAC_DATA = {
       italian:    [ {id, prompt, answer, note, group}, ... ],
       vocabulary: [ {id, prompt, answer, note, group}, ... ]
     }
   Missing/empty data.js is handled gracefully (empty-deck messages).
   Grades: localStorage "bac-recall-grades-v1" -> { [cardId]: {grade, ts} }
*/
(function () {
  "use strict";

  var GRADES_KEY = "bac-recall-grades-v1";
  var PREFS_KEY = "bac-recall-prefs-v1";

  var SUBJECTS = [
    { key: "italian", hue1: "#ff6b5e", hue2: "#ffb020",    name: "Italian",            icon: "It", desc: "Grammar rules and production traps — produce the form, don’t recognise it.", active: true },
    { key: "vocabulary", hue1: "#2dd4bf", hue2: "#10a37f", name: "Vocabulary",         icon: "Vo", desc: "Everyday words and expressions — recall the word, not the translation list.", active: true },
    { key: "french", hue1: "#4f8cff", hue2: "#38bdf8",     name: "French",             icon: "Fr", desc: "Coming soon.", active: false },
    { key: "arabic", hue1: "#ffb020", hue2: "#ff6b5e",     name: "Arabic",             icon: "Ar", desc: "Coming soon.", active: false },
    { key: "philosophy", hue1: "#8b7cf6", hue2: "#f472b6", name: "Philosophy",         icon: "Ph", desc: "Coming soon.", active: false },
    { key: "history", hue1: "#f472b6", hue2: "#ff6b5e",    name: "History-Geography",  icon: "Hi", desc: "Coming soon.", active: false },
    { key: "math", hue1: "#38bdf8", hue2: "#2dd4bf",       name: "Math",               icon: "Ma", desc: "Coming soon.", active: false },
    { key: "english", hue1: "#4ade80", hue2: "#2dd4bf",    name: "English",            icon: "En", desc: "Coming soon.", active: false }
  ];
  var DECK_NAMES = { italian: "Italian", vocabulary: "Vocabulary", misses: "Misses drill", due: "Misses + new" };

  /* ---------- data ---------- */
  function rawData() {
    var d = (typeof window !== "undefined" && window.BAC_DATA) || {};
    return (d && typeof d === "object") ? d : {};
  }
  function deckCards(key) {
    var arr = rawData()[key];
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (c) {
      return c && c.id != null && c.prompt != null && c.answer != null;
    }).map(function (c) {
      return {
        id: String(c.id),
        prompt: String(c.prompt),
        answer: String(c.answer),
        note: c.note ? String(c.note) : "",
        group: c.group ? String(c.group) : "General",
        deck: key
      };
    });
  }
  function allCards() {
    return deckCards("italian").concat(deckCards("vocabulary"));
  }

  /* ---------- storage ---------- */
  function loadJSON(key, fallback) {
    try {
      var v = window.localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode etc. */ }
  }
  var grades = loadJSON(GRADES_KEY, {});
  if (!grades || typeof grades !== "object") grades = {};
  var prefs = loadJSON(PREFS_KEY, {});
  if (!prefs || typeof prefs !== "object") prefs = {};

  /* ---------- sound (WebAudio, synthesized — no audio files) ---------- */
  var soundOn = prefs.sound !== false; /* ON by default */
  var audioCtx = null, masterGain = null;
  function ensureAudio() {
    if (!soundOn) return null;
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.55; /* low, tasteful overall */
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type, vol, delay, slideTo) {
    var ctx = ensureAudio(); if (!ctx) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(masterGain);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  function noiseBurst(dur, vol, filterType, fromHz, toHz, delay) {
    var ctx = ensureAudio(); if (!ctx) return;
    var t0 = ctx.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = filterType; f.Q.value = 1.1;
    f.frequency.setValueAtTime(fromHz, t0);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, toHz), t0 + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(masterGain);
    src.start(t0);
  }
  var sfx = {
    tap:    function () { tone(620, 0.09, "sine", 0.05, 0, 880); tone(1240, 0.05, "triangle", 0.015); },
    tick:   function () { tone(520, 0.055, "sine", 0.03, 0, 660); },
    reveal: function () { noiseBurst(0.22, 0.035, "bandpass", 500, 2400); tone(380, 0.16, "sine", 0.045, 0.05, 760); },
    owned:  function () { [659.25, 783.99, 987.77, 1318.51].forEach(function (f, i) { tone(f, 0.38, "sine", 0.05, i * 0.07); }); },
    miss:   function () { tone(196, 0.28, "sine", 0.06, 0, 146.83); noiseBurst(0.14, 0.02, "lowpass", 320, 120); },
    done:   function () { [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach(function (f, i) { tone(f, 0.5, "triangle", 0.045, i * 0.09); }); }
  };
  function updateSoundToggle() {
    var b = document.getElementById("sound-toggle");
    if (!b) return;
    b.textContent = soundOn ? "🔊" : "🔇";
    b.setAttribute("aria-pressed", soundOn ? "true" : "false");
    b.setAttribute("aria-label", soundOn ? "Sound on — tap to mute" : "Sound off — tap to unmute");
    b.classList.toggle("is-muted", !soundOn);
  }
  /* Init/resume AudioContext on first interaction (autoplay policy). */
  document.addEventListener("pointerdown", function () { ensureAudio(); }, { passive: true });
  document.addEventListener("keydown", function () { ensureAudio(); });

  function gradeOf(card) {
    var g = grades[card.id];
    return g && (g.grade === "owned" || g.grade === "miss") ? g.grade : null;
  }
  function setGrade(card, grade) {
    grades[card.id] = { grade: grade, ts: Date.now() };
    saveJSON(GRADES_KEY, grades);
  }

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* Misses first, then never-graded, then owned — stable within each band. */
  function dueOrder(cards) {
    var rank = { miss: 0, "null": 1, owned: 2 };
    return cards.map(function (c, i) { return { c: c, i: i }; })
      .sort(function (a, b) {
        var ra = rank[String(gradeOf(a.c))], rb = rank[String(gradeOf(b.c))];
        return ra !== rb ? ra - rb : a.i - b.i;
      })
      .map(function (x) { return x.c; });
  }
  function counts(cards) {
    var out = { total: cards.length, owned: 0, miss: 0, fresh: 0 };
    cards.forEach(function (c) {
      var g = gradeOf(c);
      if (g === "owned") out.owned++;
      else if (g === "miss") out.miss++;
      else out.fresh++;
    });
    return out;
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  /* ---------- views ---------- */
  var currentView = "home";
  function showView(name) {
    currentView = name;
    ["home", "study", "misses"].forEach(function (v) {
      var section = $("view-" + v);
      var on = v === name;
      section.hidden = !on;
      section.classList.toggle("is-active", on);
    });
    document.querySelectorAll(".nav-btn[data-nav]").forEach(function (b) {
      var on = b.getAttribute("data-nav") === name ||
               (name === "study" && b.getAttribute("data-nav") === "home");
      b.classList.toggle("is-active", on);
      if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
    if (name === "home") { renderHome(); startDots(); } else { stopDots(); }
    if (name === "misses") renderMisses();
    updateNavBadge();
  }

  function updateNavBadge() {
    var n = counts(allCards()).miss;
    var badge = $("nav-miss-count");
    badge.textContent = String(n);
    badge.hidden = n === 0;
  }

  /* ---------- home ---------- */
  function renderHome() {
    var total = counts(allCards());
    var pct = total.total ? Math.round((total.owned / total.total) * 100) : 0;
    var ring = $("hero-ring");
    if (ring) {
      ring.style.setProperty("--pct", pct);
      ring.setAttribute("aria-label", "Overall owned progress: " + pct + " percent, " + total.owned + " of " + total.total + " cards owned");
      $("hero-ring-pct").textContent = pct + "%";
      $("hero-progress-sub").textContent =
        total.owned + " of " + total.total + " cards owned · " +
        total.miss + " miss" + (total.miss === 1 ? "" : "es") + " waiting · " +
        total.fresh + " new";
    }

    var stats = $("hero-stats");
    stats.innerHTML = "";
    [
      { n: total.total, label: "Cards", cls: "" },
      { n: total.owned, label: "Owned", cls: "stat-owned" },
      { n: total.miss, label: "Misses", cls: "stat-miss" }
    ].forEach(function (s) {
      var box = el("div", "stat " + s.cls);
      box.appendChild(el("b", "", String(s.n)));
      box.appendChild(el("span", "", s.label));
      stats.appendChild(box);
    });

    var drillBtn = $("hero-drill-misses");
    drillBtn.disabled = total.miss === 0;
    drillBtn.textContent = total.miss > 0
      ? "Drill my misses (" + total.miss + ")"
      : "Drill my misses";

    var grid = $("subjects-grid");
    grid.innerHTML = "";
    var anyCards = false;

    SUBJECTS.forEach(function (s) {
      if (!s.active) {
        var soon = el("button", "subject is-soon");
        soon.type = "button";
        soon.disabled = true;
        soon.setAttribute("aria-label", s.name + " — coming soon");
        soon.style.setProperty("--hue1", s.hue1); soon.style.setProperty("--hue2", s.hue2);
        var topSoon = el("div", "subject-top");
        var leftSoon = el("div", "subject-top");
        leftSoon.style.gap = "12px";
        leftSoon.appendChild(el("span", "subject-icon", s.icon));
        leftSoon.appendChild(el("h3", "", s.name));
        topSoon.appendChild(leftSoon);
        topSoon.appendChild(el("span", "badge-soon", "Coming soon"));
        soon.appendChild(topSoon);
        soon.appendChild(el("p", "subject-desc", s.desc));
        grid.appendChild(soon);
        return;
      }

      var cards = deckCards(s.key);
      var c = counts(cards);
      if (cards.length) anyCards = true;

      var card = el("button", "subject tilt");
      card.type = "button";
      card.setAttribute("data-tilt", "6");
      card.style.setProperty("--hue1", s.hue1); card.style.setProperty("--hue2", s.hue2);
      card.setAttribute("aria-label",
        "Start " + s.name + " recall, " + c.total + " cards, " +
        c.owned + " owned, " + c.miss + " misses, " + c.fresh + " new");

      var top = el("div", "subject-top");
      var left = el("div", "subject-top");
      left.style.gap = "12px";
      left.appendChild(el("span", "subject-icon", s.icon));
      left.appendChild(el("h3", "", s.name));
      top.appendChild(left);
      var right = el("span", "subject-right");
      if (cards.length) {
        var spct = c.total ? Math.round((c.owned / c.total) * 100) : 0;
        var sring = el("span", "ring ring-sm");
        sring.style.setProperty("--pct", spct);
        sring.setAttribute("aria-hidden", "true");
        sring.appendChild(el("span", "", spct + "%"));
        right.appendChild(sring);
      }
      right.appendChild(el("span", "subject-cta", cards.length ? "Start →" : "Empty"));
      top.appendChild(right);
      card.appendChild(top);

      card.appendChild(el("p", "subject-desc", s.desc));

      if (cards.length) {
        var bar = el("div", "subject-bar");
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-label", s.name + " owned progress");
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", String(c.total));
        bar.setAttribute("aria-valuenow", String(c.owned));
        var fill = el("div", "subject-bar-fill");
        fill.style.width = (c.total ? Math.round((c.owned / c.total) * 100) : 0) + "%";
        bar.appendChild(fill);
        card.appendChild(bar);

        var meta = el("div", "subject-meta");
        meta.appendChild(el("span", "chip", c.total + " cards"));
        meta.appendChild(el("span", "chip chip-owned", c.owned + " owned"));
        if (c.miss) meta.appendChild(el("span", "chip chip-miss", c.miss + " miss"));
        if (c.fresh) meta.appendChild(el("span", "chip chip-new", c.fresh + " new"));
        card.appendChild(meta);
      } else {
        var metaEmpty = el("div", "subject-meta");
        metaEmpty.appendChild(el("span", "chip", "No cards yet"));
        card.appendChild(metaEmpty);
      }

      card.addEventListener("click", function () { startSession(s.key); });
      grid.appendChild(card);
    });

    if (!anyCards) {
      var note = el("div", "deck-empty-note");
      note.appendChild(el("strong", "", "Decks are empty right now. "));
      note.appendChild(document.createTextNode(
        "Cards load from assets/data.js — once that file is in place, Italian and Vocabulary will appear here ready to drill."));
      grid.appendChild(note);
    }
    updateNavBadge();
  }

  /* ---------- study session ---------- */
  var session = null; // {key, title, queue, index, revealed, owned, miss, missedCards}

  function sessionCards(key) {
    if (key === "misses") return allCards().filter(function (c) { return gradeOf(c) === "miss"; });
    if (key === "due") return allCards().filter(function (c) { return gradeOf(c) !== "owned"; });
    return deckCards(key);
  }

  function startSession(key) {
    var cards = sessionCards(key);
    var useShuffle = !!prefs.shuffle;
    $("shuffle-toggle").checked = useShuffle;

    // Default order is pedagogical: misses, then new, then owned.
    // Shuffle randomises within that intent only when the user asks for it.
    var queue = useShuffle ? shuffle(cards) : dueOrder(cards);

    session = {
      key: key,
      title: DECK_NAMES[key] || key,
      queue: queue,
      index: 0,
      revealed: false,
      owned: 0,
      miss: 0,
      missedCards: []
    };

    $("study-title").textContent = session.title;
    $("study-subtitle").textContent =
      key === "misses" ? "Only the cards you missed. Produce them clean this time." :
      key === "due" ? "Misses first, then cards you haven’t graded yet." :
      "Misses first, then new cards. Produce the answer, then reveal.";

    showView("study");
    renderCard();
    var first = queue.length ? $("btn-reveal") : $("study-back");
    if (first) first.focus({ preventScroll: true });
  }

  function renderCard() {
    var empty = $("study-empty");
    var complete = $("study-complete");
    var body = $("study-body");

    if (!session || session.queue.length === 0) {
      body.hidden = true; complete.hidden = true; empty.hidden = false;
      $("study-empty-title").textContent =
        session && session.key === "misses" ? "No misses to drill" : "No cards here yet";
      $("study-empty-text").textContent =
        session && session.key === "misses"
          ? "Nothing is graded Miss right now. Run a deck and grade honestly — misses will collect here."
          : "This deck is empty right now. Cards load from assets/data.js; check back once they’re added.";
      $("study-counter").textContent = "";
      setProgress(0);
      $("session-tally").textContent = "";
      return;
    }

    if (session.index >= session.queue.length) {
      body.hidden = true; empty.hidden = true; complete.hidden = false;
      $("study-counter").textContent = session.queue.length + " / " + session.queue.length;
      setProgress(100);
      renderTally();
      $("complete-summary").textContent =
        session.owned + " owned · " + session.miss + " miss" +
        (session.miss === 1 ? "" : "es") + " out of " + session.queue.length +
        (session.miss
          ? ". The misses are saved — drill them again while they’re fresh."
          : ". Clean run. They stay owned until a future miss says otherwise.");
      $("complete-drill-misses").disabled = session.miss === 0;
      $("complete-drill-misses").textContent =
        session.miss ? "Drill the misses (" + session.miss + ")" : "Drill the misses";
      updateNavBadge();
      return;
    }

    body.hidden = false; empty.hidden = true; complete.hidden = true;
    session.revealed = false;

    var card = session.queue[session.index];
    $("card-group").textContent = card.group;
    var status = $("card-status");
    var g = gradeOf(card);
    status.hidden = false;
    status.className = "pill " + (g === "miss" ? "pill-status-miss" : g === "owned" ? "pill-status-owned" : "pill-status-new");
    status.textContent = g === "miss" ? "Miss — back again" : g === "owned" ? "Owned before" : "New";
    if (session.key === "misses" || session.key === "due") {
      status.textContent += " · " + (DECK_NAMES[card.deck] || card.deck);
    }

    $("card-prompt").textContent = card.prompt;
    $("answer-text").textContent = card.answer;
    var note = $("answer-note");
    note.textContent = card.note;
    note.hidden = !card.note;

    $("card-answer").hidden = true;
    $("recall-card").classList.remove("is-revealed", "flip-in");
    void $("recall-card").offsetWidth; // restart card entrance animation
    $("recall-card").classList.add("card-in");
    $("btn-reveal").hidden = false;
    $("grade-row").hidden = true;
    $("study-hint").textContent = "Think first. Reveal only after you’ve produced an answer.";
    $("study-counter").textContent = "Card " + (session.index + 1) + " of " + session.queue.length;
    setProgress(Math.round((session.index / session.queue.length) * 100));
    renderTally();
  }

  function setProgress(pct) {
    $("study-progress-fill").style.width = pct + "%";
    $("study-progress").setAttribute("aria-valuenow", String(pct));
  }
  function renderTally() {
    var t = $("session-tally");
    t.innerHTML = "";
    if (!session) return;
    var o = el("span", "t-owned", "✓ " + session.owned + " owned");
    var m = el("span", "t-miss", "↺ " + session.miss + " miss");
    var left = el("span", "", (session.queue.length - session.index) + " left");
    t.appendChild(o); t.appendChild(m); t.appendChild(left);
  }

  function reveal() {
    if (!session || session.revealed || session.index >= session.queue.length) return;
    sfx.reveal();
    session.revealed = true;
    $("card-answer").hidden = false;
    var rc = $("recall-card");
    rc.classList.remove("card-in");
    void rc.offsetWidth;
    rc.classList.add("is-revealed", "flip-in");
    $("btn-reveal").hidden = true;
    $("grade-row").hidden = false;
    $("study-hint").textContent = "Grade honestly: Owned only if you produced it cleanly.  (1 = Miss · 2 = Owned)";
    $("btn-owned").focus({ preventScroll: true });
  }

  function grade(verdict) {
    if (!session || !session.revealed || session.index >= session.queue.length) return;
    var card = session.queue[session.index];
    if (verdict === "owned") sfx.owned(); else sfx.miss();
    setGrade(card, verdict);
    if (verdict === "owned") session.owned++;
    else { session.miss++; session.missedCards.push(card); }
    session.index++;
    updateNavBadge();
    renderCard();
    if (session.index < session.queue.length) {
      $("btn-reveal").focus({ preventScroll: true });
    } else {
      sfx.done();
      var done = $("complete-drill-misses");
      (done.disabled ? $("complete-again") : done).focus({ preventScroll: true });
    }
  }

  /* ---------- misses view ---------- */
  function renderMisses() {
    var cards = allCards();
    var c = counts(cards);
    var misses = cards.filter(function (x) { return gradeOf(x) === "miss"; });
    var fresh = cards.filter(function (x) { return gradeOf(x) === null; });

    var summary = $("misses-summary");
    summary.innerHTML = "";
    [
      { n: c.miss, label: "Misses", cls: "stat-miss" },
      { n: c.fresh, label: "New / due", cls: "" },
      { n: c.owned, label: "Owned", cls: "stat-owned" }
    ].forEach(function (s) {
      var box = el("div", "stat " + s.cls);
      box.appendChild(el("b", "", String(s.n)));
      box.appendChild(el("span", "", s.label));
      summary.appendChild(box);
    });

    $("misses-drill").disabled = misses.length === 0;
    $("misses-drill").textContent = misses.length ? "Drill misses only (" + misses.length + ")" : "Drill misses only";
    var dueCount = misses.length + fresh.length;
    $("misses-drill-due").disabled = dueCount === 0;
    $("misses-drill-due").textContent = dueCount ? "Drill misses + new (" + dueCount + ")" : "Drill misses + new";

    var list = $("misses-list");
    list.innerHTML = "";
    $("misses-empty").hidden = dueCount !== 0;
    if (cards.length === 0) {
      $("misses-empty-text").textContent =
        "No cards loaded yet. Once assets/data.js is in place, your misses and new cards will queue here.";
    }

    function addGroup(title, items, kind) {
      if (!items.length) return;
      list.appendChild(el("h2", "miss-group-title", title + " · " + items.length));
      items.forEach(function (card) {
        var item = el("div", "miss-item " + (kind === "miss" ? "is-miss" : "is-new"));
        var toggle = el("button", "miss-toggle");
        toggle.type = "button";
        toggle.setAttribute("aria-expanded", "false");
        toggle.appendChild(el("span", "miss-prompt", card.prompt));
        var meta = el("span", "miss-meta");
        meta.appendChild(el("span", "chip " + (kind === "miss" ? "chip-miss" : "chip-new"),
          kind === "miss" ? "Miss" : "New"));
        meta.appendChild(el("span", "chip", DECK_NAMES[card.deck] || card.deck));
        meta.appendChild(el("span", "chip", card.group));
        meta.appendChild(el("span", "miss-show", "Show answer"));
        toggle.appendChild(meta);

        var answer = el("div", "miss-answer");
        answer.hidden = true;
        answer.appendChild(document.createTextNode(card.answer));
        if (card.note) answer.appendChild(el("p", "answer-note", card.note));

        toggle.addEventListener("click", function () {
          var open = answer.hidden;
          answer.hidden = !open;
          toggle.setAttribute("aria-expanded", String(open));
          toggle.querySelector(".miss-show").textContent = open ? "Hide answer" : "Show answer";
        });

        item.appendChild(toggle);
        item.appendChild(answer);
        list.appendChild(item);
      });
    }
    addGroup("Misses — drill these first", misses, "miss");
    addGroup("New / due — not graded yet", fresh, "new");
    updateNavBadge();
  }

  /* ---------- home dot field (home only, lightweight) ----------
     Colorful dotted/particle accent over the dark-blue base, in the hero
     only. Canvas, capped particle count, devicePixelRatio capped at 1.5,
     paused when home is hidden / tab hidden, static frame (no animation)
     under prefers-reduced-motion. Study views never run it. */
  var dots = { raf: null, canvas: null, ctx: null, particles: [], w: 0, h: 0, running: false, px: 0, py: 0, tx: 0, ty: 0 };
  var DOT_COLORS = ["#2dd4bf", "#10a37f", "#ff6b5e", "#ffb020", "#4f8cff", "#38bdf8", "#8b7cf6", "#f472b6"];
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function sizeDots() {
    var canvas = dots.canvas;
    if (!canvas || !canvas.parentElement) return;
    var rect = canvas.parentElement.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    dots.w = Math.max(1, Math.round(rect.width));
    dots.h = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(dots.w * dpr);
    canvas.height = Math.round(dots.h * dpr);
    dots.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedDots();
  }
  function seedDots() {
    // ~1 dot per 9k px, hard-capped: cheap on a mid-range phone.
    var count = Math.min(90, Math.max(28, Math.round((dots.w * dots.h) / 9000)));
    dots.particles = [];
    for (var i = 0; i < count; i++) {
      dots.particles.push({
        x: Math.random() * dots.w,
        y: Math.random() * dots.h,
        r: 1.4 + Math.random() * 2.6,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        color: DOT_COLORS[i % DOT_COLORS.length],
        alpha: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        z: 0.25 + Math.random() * 0.75 // depth: nearer dots bigger, brighter, parallax more
      });
    }
  }
  function drawDots(time) {
    var ctx = dots.ctx;
    ctx.clearRect(0, 0, dots.w, dots.h);
    dots.px += (dots.tx - dots.px) * 0.06;
    dots.py += (dots.ty - dots.py) * 0.06;
    for (var i = 0; i < dots.particles.length; i++) {
      var p = dots.particles[i];
      var twinkle = 0.75 + 0.25 * Math.sin(time / 900 + p.phase);
      ctx.globalAlpha = Math.min(1, p.alpha * twinkle * (0.55 + p.z * 0.65));
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.z > 0.8 ? 8 : 0;
      ctx.beginPath();
      ctx.arc(p.x + dots.px * 22 * p.z, p.y + dots.py * 16 * p.z, p.r * (0.6 + p.z * 0.8), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
  function stepDots(time) {
    if (!dots.running) return;
    for (var i = 0; i < dots.particles.length; i++) {
      var p = dots.particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -6) p.x = dots.w + 6; else if (p.x > dots.w + 6) p.x = -6;
      if (p.y < -6) p.y = dots.h + 6; else if (p.y > dots.h + 6) p.y = -6;
    }
    drawDots(time || 0);
    dots.raf = window.requestAnimationFrame(stepDots);
  }
  function startDots() {
    if (!dots.canvas) {
      dots.canvas = $("home-dots");
      if (!dots.canvas) return;
      dots.ctx = dots.canvas.getContext("2d");
      if (!dots.ctx) return;
    }
    sizeDots();
    if (reducedMotion.matches) { drawDots(0); return; } // one static frame
    if (dots.running) return;
    dots.running = true;
    dots.raf = window.requestAnimationFrame(stepDots);
  }
  function stopDots() {
    dots.running = false;
    if (dots.raf) window.cancelAnimationFrame(dots.raf);
    dots.raf = null;
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopDots();
    else if (currentView === "home") startDots();
  });
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    if (currentView !== "home") return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      sizeDots();
      if (reducedMotion.matches) drawDots(0);
    }, 150);
  });
  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener("change", function () {
      stopDots();
      if (currentView === "home") startDots();
    });
  }

  /* ---------- 3D tilt (pointer-follow, capped, reduced-motion safe) ----------
     Delegated so dynamically rendered subject cards tilt too. Transform
     only (GPU-cheap), max a few degrees, reset on leave/up. Touch drag
     tilts without preventDefault, so scrolling still works. */
  var tiltEl = null, tiltRaf = null, tiltX = 0, tiltY = 0;
  function applyTilt() {
    tiltRaf = null;
    if (!tiltEl) return;
    var max = parseFloat(tiltEl.getAttribute("data-tilt") || "5");
    tiltEl.style.setProperty("--ry", (tiltX * max).toFixed(2) + "deg");
    tiltEl.style.setProperty("--rx", (-tiltY * max).toFixed(2) + "deg");
    tiltEl.style.setProperty("--gx", ((tiltX + 0.5) * 100).toFixed(1) + "%");
    tiltEl.style.setProperty("--gy", ((tiltY + 0.5) * 100).toFixed(1) + "%");
  }
  function resetTilt() {
    if (!tiltEl) return;
    tiltEl.classList.remove("is-tilting");
    tiltEl.style.setProperty("--rx", "0deg");
    tiltEl.style.setProperty("--ry", "0deg");
    tiltEl = null;
    dots.tx = 0; dots.ty = 0;
  }
  document.addEventListener("pointermove", function (e) {
    if (reducedMotion.matches) return;
    var t = e.target && e.target.closest ? e.target.closest(".tilt") : null;
    if (!t || t.disabled) { if (tiltEl && e.pointerType === "mouse") resetTilt(); return; }
    var rect = t.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    tiltX = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
    tiltY = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
    if (tiltEl !== t) { resetTilt(); tiltEl = t; t.classList.add("is-tilting"); }
    if (t.classList.contains("hero")) { dots.tx = tiltX; dots.ty = tiltY; }
    if (!tiltRaf) tiltRaf = window.requestAnimationFrame(applyTilt);
  }, { passive: true });
  document.addEventListener("pointerup", resetTilt, { passive: true });
  document.addEventListener("pointercancel", resetTilt, { passive: true });
  document.addEventListener("pointerleave", resetTilt, { passive: true });

  /* ---------- wiring ---------- */
  document.querySelectorAll("[data-nav]").forEach(function (b) {
    b.addEventListener("click", function () { showView(b.getAttribute("data-nav")); });
  });
  $("brand-home").addEventListener("click", function () { showView("home"); });
  $("hero-drill-misses").addEventListener("click", function () { startSession("misses"); });
  $("misses-drill").addEventListener("click", function () { startSession("misses"); });
  $("misses-drill-due").addEventListener("click", function () { startSession("due"); });
  $("study-back").addEventListener("click", function () { showView("home"); });
  $("btn-reveal").addEventListener("click", reveal);
  $("btn-miss").addEventListener("click", function () { grade("miss"); });
  $("btn-owned").addEventListener("click", function () { grade("owned"); });
  $("study-restart").addEventListener("click", function () {
    if (session) startSession(session.key);
  });
  $("complete-again").addEventListener("click", function () {
    if (session) startSession(session.key);
  });
  $("complete-drill-misses").addEventListener("click", function () { startSession("misses"); });
  $("shuffle-toggle").addEventListener("change", function (e) {
    prefs.shuffle = !!e.target.checked;
    saveJSON(PREFS_KEY, prefs);
    if (session) {
      // Re-queue only the cards not yet graded in this session.
      var rest = session.queue.slice(session.index);
      var done = session.queue.slice(0, session.index);
      session.queue = done.concat(prefs.shuffle ? shuffle(rest) : dueOrder(rest));
      renderCard();
      toast(prefs.shuffle ? "Shuffle on — remaining cards mixed." : "Shuffle off — misses and new cards first.");
    }
  });
  $("reset-progress").addEventListener("click", function () {
    if (!window.confirm("Reset all grades? Every card goes back to New. This cannot be undone.")) return;
    grades = {};
    saveJSON(GRADES_KEY, grades);
    renderHome();
    toast("All grades reset. Every card is New again.");
  });

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "Escape" && currentView !== "home") { showView("home"); return; }
    if (currentView !== "study" || !session) return;

    if ((e.key === " " || e.key === "Enter") && !session.revealed) {
      // Let focused buttons keep their native Space/Enter behaviour.
      if (tag === "BUTTON") return;
      e.preventDefault();
      reveal();
    } else if (session.revealed && e.key === "1") {
      e.preventDefault(); grade("miss");
    } else if (session.revealed && e.key === "2") {
      e.preventDefault(); grade("owned");
    }
  });

  /* Tap sounds: delegated, so dynamic subject cards count too.
     Reveal/Miss/Owned play their own sounds in reveal()/grade(). */
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!t || t.disabled) return;
    if (t.id === "sound-toggle" || t.id === "btn-reveal" || t.id === "btn-miss" || t.id === "btn-owned") return;
    if (t.hasAttribute("data-nav") || t.id === "brand-home" || t.id === "study-back") sfx.tick();
    else sfx.tap();
  });
  var soundBtn = $("sound-toggle");
  if (soundBtn) soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    prefs.sound = soundOn;
    saveJSON(PREFS_KEY, prefs);
    updateSoundToggle();
    if (soundOn) sfx.tap(); /* confirmation only when turning on */
    toast(soundOn ? "Sound on." : "Sound off.");
  });
  updateSoundToggle();

  /* ---------- boot ---------- */
  showView("home");
})();
