/* Unga business super-ah? · feed99.studios
   One screen = one idea. A scroll, swipe or ↓ key moves one screen; nothing moves by itself.
   Part 1 is the approved narration (10 screens). Part 2 is the game. Part 3 is feed99.studios.
   Every refresh starts again from screen 1. */

const CONFIG = {
  whatsappNumber: "", // e.g. "919876543210". While empty, the WhatsApp button shows a short note instead.
};

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const STK = (n) => `../assets/img/stickers/${n}.jpg?v=7`;
  const fmt = (n) => Math.round(n).toLocaleString("en-IN");
  // the main icons are the same Fluent 3D emoji the main Tamil founder site uses; arrows / ticks stay as line icons
  const EMO = { heart: "heart", repeat: "repeat", brief: "briefcase", bag: "cart", building: "office", leaf: "herb", home: "house", target: "target", chat: "speech", cal: "calendar", eye: "popcorn" };
  const icon = (id) => EMO[id] ? `<img class="emo" src="../assets/img/emoji/${EMO[id]}.png" alt="">` : `<svg class="ic"><use href="#i-${id}"/></svg>`;
  $$("svg.ic > use").forEach((u) => { const id = u.getAttribute("href").slice(3); if (EMO[id]) u.parentElement.outerHTML = icon(id); });
  const TARGET = { likes: 1000, shares: 100, biz: 25 };

  /* ---------- the four kinds of client ---------- */
  const TYPES = {
    kadai:    { label: "Kadai", ic: "bag", review: "“Semma quality anna!”", who: "customer", whoPl: "customers", story: "Oru customer-oda happy unboxing" },
    office:   { label: "Office space", ic: "building", review: "“Work panna semma place!”", who: "member", whoPl: "members", story: "Oru member-oda oru naal, 30 second-la" },
    wellness: { label: "Wellness", ic: "leaf", review: "“Udambu-ey maaridichu, thanks!”", who: "client", whoPl: "clients", story: "Oru client-oda before / after kadhai" },
    realty:   { label: "Real estate", ic: "home", review: "“Correct advice, nalla deal sir!”", who: "client", whoPl: "clients", story: "Oru family-oda puthu veedu kadhai" },
  };
  let T = TYPES.wellness;
  const fill = (s) => s.replace(/\{(\w+)\}/g, (_, k) => T[k] ?? "");

  /* ---------- the 4 rounds (good = what feed99.studios does every day) ---------- */
  const ROUNDS = [
    { q: "Indha vaaram enna post pannalaam?", a: [
      { t: "Logo + “Happy Monday” poster", g: { likes: 4 }, title: "Periyamma + 3 per.", msg: "Logo-va yaarum share panna maattaanga. Makkal kadhai dhaan share pannuvaanga.", face: "vada-poche" },
      { t: "{story}, oru chinna reel", good: true, g: { likes: 420, shares: 45, biz: 3 }, title: "Aahaan! Viral aagudhu!", msg: "Real {who}, real kadhai. Adhu dhaan share aagum.", face: "aahaan" },
      { t: "Indha vaaram skip. Time illa.", g: {}, title: "Post illa-na, neenga illa.", msg: "Online-la kaanama pona, {whoPl}-um kaanama poyiduvaanga.", face: "romba-torture" },
    ] },
    { q: "Ads-ku ₹5,000 irukku. Enna pannalaam?", a: [
      { t: "“Boost post” button-a amukku!", g: { likes: 90 }, title: "Likes vandhuchu. {whoPl} varala.", msg: "Yaarukku kaattanum-nu sollave illa. Ooru muzhukka kaattiduchu.", face: "is-it" },
      { t: "Cousin-kitta logo-va puthusa maathu", g: {}, title: "Logo maarudhu. Business maaradhu.", msg: "Logo-va paathu yaarum vaanga maattaanga.", face: "pesitu-iruken-mama" },
      { t: "Pakkathula irukkura correct aalunga-ku mattum kaattu", good: true, g: { likes: 260, shares: 15, biz: 10 }, title: "Correct aalunga, correct area!", msg: "Konja panam dhaan. Aana paakkuravanga ellam {whoPl} aaga varuvaanga.", face: "aahaan" },
    ] },
    { q: "WhatsApp-la oru enquiry: “Price enna?” Neenga…", a: [
      { t: "5 nimishathula reply + details + booking link", good: true, g: { biz: 8, shares: 5 }, title: "Speed-u! Deal confirm!", msg: "Fast reply-na nambikkai. Auto-reply set pannina, raathiri-um reply pogum.", face: "aahaan" },
      { t: "Naalaiku free-a irukkumbodhu reply", g: {}, title: "Competitor-kitta poyittanga!", msg: "Late-a reply panna, avanga interest kuraiyum. Wait panna maattaanga.", face: "shock-ayiten" },
      { t: "“Price DM-la sollrom” nu mattum podu", g: { biz: 1 }, title: "Konjam lazy-a irukke…", msg: "Answer illaadha oru line. Paadhi peru ange-ye vittuduvaanga.", face: "is-it" },
    ] },
    { q: "Eppadi post pannuveenga?", a: [
      { t: "Mood vandha appo", g: { likes: 20 }, title: "Mood-um varala, {whoPl}-um varala.", msg: "Regular-a varravanga dhaan makkal nyabagathula irukkaanga.", face: "romba-torture" },
      { t: "Oru plan: vaaram 3 post, fixed naal", good: true, g: { likes: 480, shares: 60, biz: 9 }, title: "Plan irundha, game namma kaila!", msg: "Regular-a vandha, makkal unga-la nyabagam vechuppaanga.", face: "aahaan" },
      { t: "Oru naal 10 post, appuram 1 maasam leave", g: { likes: 60, shares: 2 }, title: "Vandheenga… poyiteenga.", msg: "Oru naal flood, appuram silence. Makkal marandhuduvaanga.", face: "vada-poche" },
    ] },
  ];
  const GAIN_IC = { likes: "heart", shares: "repeat", biz: "brief" };

  /* ---------- build the round screens ---------- */
  const tpl = $("#rounds");
  ROUNDS.forEach((r, i) => {
    const s = document.createElement("section");
    s.className = "scr round"; s.id = `r${i}`;
    s.dataset.part = "2"; s.dataset.world = "off"; s.dataset.gate = ""; s.dataset.hud = "";
    s.innerHTML = `
      <div class="solo">
        <div class="round__top" data-step>
          <span class="round__bar">${ROUNDS.map((_, k) => `<i class="${k <= i ? "is-done" : ""}"></i>`).join("")}</span>
          <p class="eyebrow"><i></i>Round ${i + 1} / ${ROUNDS.length}</p>
        </div>
        <h2 class="round__q" data-step data-words>${r.q}</h2>
        <div class="answers" data-step>${r.a.map((a, k) => `<button class="ans" data-a="${k}"><span class="ans__k">${"ABC"[k]}</span><span class="ans__t" data-fill="${a.t.replace(/"/g, "&quot;")}"></span>${icon("right")}</button>`).join("")}</div>
        <div class="verdict">
          <img alt="">
          <div><span class="verdict__tag"></span><p class="verdict__title"></p><p class="verdict__msg"></p></div>
          <div class="verdict__foot"><span class="gains"></span><button class="btn" data-next>${i < ROUNDS.length - 1 ? "Adutha round" : "Result paakalaam"} ${icon("right")}</button></div>
        </div>
      </div>`;
    tpl.before(s);
  });
  tpl.remove();

  /* ---------- word-by-word reveals ---------- */
  const splitWords = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) if (!w.currentNode.parentElement.closest(".w, .dots") && w.currentNode.nodeValue.trim()) nodes.push(w.currentNode);
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(" "); return; }
        const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.append(s);
      });
      node.replaceWith(frag);
    });
    const dots = $(".dots", root);
    if (dots && !dots.closest(".w")) { const s = document.createElement("span"); s.className = "w"; dots.replaceWith(s); s.append(dots); }
    $$(".w", root).forEach((el, i) => el.style.setProperty("--i", i));
  };

  /* ---------- personalise for the chosen business ---------- */
  const applyType = () => {
    $$("[data-t]").forEach((el) => {
      const k = el.dataset.t;
      el.textContent = k === "whoPlCap" ? T.whoPl[0].toUpperCase() + T.whoPl.slice(1) : T[k];
    });
    $$("[data-fill]").forEach((el) => { el.textContent = fill(el.dataset.fill); });
  };

  /* ---------- the sphere of reels, which bursts and later becomes a cloud ---------- */
  const world = $(".world"), ball = $(".ball");
  const N = 32;
  const buildWorld = () => {
    const small = innerWidth < 860;
    const R = small ? 118 : Math.min(230, innerHeight * .27, innerWidth * .15);
    const W = innerWidth, H = innerHeight;
    ball.innerHTML = "";
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, lat = Math.asin(y) * 180 / Math.PI, lon = (i * 137.508) % 360;
      const t = document.createElement("span");
      t.className = "tile";
      t.innerHTML = `<img src="media/t/${String(i + 1).padStart(2, "0")}.jpg" alt="">`;
      t.style.setProperty("--sph", `rotateY(${lon}deg) rotateX(${lat}deg) translateZ(${R}px)`);
      t.style.setProperty("--burst", `rotateY(${lon}deg) rotateX(${lat}deg) translateZ(${R * 3.2}px)`);
      // cloud: scattered around the edges, leaving the middle free for the words and the reel
      const ang = (i / N) * Math.PI * 2 + Math.random() * .3, rx = W * (small ? .46 : .44), ry = H * .42;
      const k = .7 + Math.random() * .3;
      t.style.setProperty("--cld", `translate3d(${Math.cos(ang) * rx * k}px, ${Math.sin(ang) * ry * k}px, ${-Math.random() * 260}px) rotate(${(Math.random() - .5) * 24}deg)`);
      t.style.setProperty("--dl", `${(i % 8) * 60}ms`);
      ball.append(t);
    }
  };
  buildWorld();
  const setWorld = (mode) => {
    world.dataset.mode = mode || "off";
    world.style.top = ""; world.style.scale = "";
    // phones: fit the sphere into the free space between the words and the Scroll button
    if (mode === "sphere" && innerWidth < 860 && cur) {
      const txt = $(".txt, .solo", cur);
      const top = cur.getBoundingClientRect().top + txt.offsetTop + txt.offsetHeight + 24;
      const bottom = innerHeight - 96;
      const room = Math.max(120, bottom - top);
      const full = 2 * 118 + 60; // sphere height at scale 1, tiles included
      const k = Math.max(.42, Math.min(1, room / full, (innerWidth - 32) / full));
      world.style.top = `${top + room / 2}px`;
      world.style.scale = k;
    }
  };

  let rsz;
  addEventListener("resize", () => { clearTimeout(rsz); rsz = setTimeout(() => { buildWorld(); if (cur) setWorld(cur.dataset.world); }, 250); });

  /* ---------- score ---------- */
  const score = { likes: 0, shares: 0, biz: 0 };
  const chips = Object.fromEntries($$(".score .chip").map((c) => [c.dataset.k, c]));
  const tween = (el, from, to, ms = 1000) => {
    const t0 = performance.now();
    const tick = (t) => { const e = Math.min(1, (t - t0) / ms); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - e, 3))); if (e < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const addScore = (g) => {
    Object.entries(g).forEach(([k, v], j) => {
      if (!v) return;
      const c = chips[k], from = score[k];
      score[k] += v;
      setTimeout(() => {
        tween($("b", c), from, score[k], 900);
        c.classList.remove("is-bump"); void c.offsetWidth; c.classList.add("is-bump");
        const r = c.getBoundingClientRect(), f = document.createElement("span");
        f.className = "gain"; f.textContent = `+${fmt(v)}`;
        f.style.left = `${r.left + r.width / 2 - 18}px`; f.style.top = `${r.bottom + 8}px`;
        document.body.append(f); setTimeout(() => f.remove(), 1500);
      }, j * 160);
    });
  };
  const setScore = (l, s, b) => { score.likes = l; score.shares = s; score.biz = b; Object.keys(score).forEach((k) => { $("b", chips[k]).textContent = fmt(score[k]); }); };

  /* ---------- screens ---------- */
  const screens = $$(".scr");
  const nextBtn = $(".next");
  let idx = -1, cur = null, lastMove = -1e9, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  const canNext = () => idx < screens.length - 1 && (!cur.hasAttribute("data-gate") || cur.classList.contains("is-done"));
  // scrolling up always goes back one screen; answered rounds keep their answer (score can't change)
  const canBack = () => idx > 0;

  const parts = $$(".part");
  const updateParts = () => {
    const p = +cur.dataset.part;
    parts.forEach((el) => {
      const n = +el.dataset.p, same = screens.filter((s) => +s.dataset.part === n), at = same.indexOf(cur);
      el.classList.toggle("is-on", n === p); el.classList.toggle("is-past", n < p);
      $("u", el).style.width = n === p ? `${((at + 1) / same.length) * 100}%` : n < p ? "100%" : "0";
    });
    $(".hud").style.setProperty("--prog", `${((screens.indexOf(cur) + 1) / screens.length) * 100}%`);
  };

  const go = (i) => {
    if (i < 0 || i >= screens.length || i === idx) return;
    timers.forEach(clearTimeout); timers = [];
    if (cur) {
      cur.classList.remove("is-on");
      $$("video", cur).forEach((v) => { v.pause(); v.currentTime = 0; });
    }
    idx = i; cur = screens[i]; lastMove = performance.now();
    // each item appears about a second after the one before it
    $$("[data-step]", cur).forEach((el, k) => el.style.setProperty("--d", `${(.15 + k * (cur.dataset.part === "1" ? .85 : .55)).toFixed(2)}s`));
    $$(".why__item, .move", cur).forEach((el, k) => el.style.setProperty("--k", k));
    cur.scrollTop = 0;
    void cur.offsetWidth;
    cur.classList.add("is-on");
    document.body.classList.toggle("is-dark", cur.dataset.tone === "dark");
    document.body.classList.toggle("is-yellow", cur.dataset.tone === "yellow");
    document.body.classList.toggle("has-hud", cur.hasAttribute("data-hud"));
    setWorld(cur.dataset.world);
    updateParts();
    $$("video", cur).forEach((v) => { const p = v.play(); if (p) p.catch(() => {}); });
    const delayOf = (el) => { const s = el && el.closest("[data-step]"); return s ? parseFloat(s.style.getPropertyValue("--d")) * 1000 : 0; };
    $$("[data-count]", cur).forEach((b) => { b.textContent = "0"; b.parentElement.classList.remove("is-hot"); later(() => { tween(b, 0, +b.dataset.count, 2200); later(() => b.parentElement.classList.add("is-hot"), 2100); }, delayOf(b) + 700); });
    $$("[data-tick]", cur).forEach((b) => { b.textContent = "0"; later(() => tween(b, 0, +b.dataset.tick, 2400), delayOf(b) + 600); });
    $$("[data-typing]", cur).forEach((el) => typeOut(el, delayOf(el) + 500));
    const cyc = $("[data-cycle]", cur);
    if (cyc) startCycle(cyc, delayOf(cyc) + 1200);
    if (cur.id === "s-mission" && !score.likes) setScore(3, 0, 0);
    if (cur.id === "s-result") showResult();
    updateNext();
  };
  const updateNext = () => {
    const show = canNext() && !$("[data-next]", cur);
    nextBtn.classList.toggle("is-hidden", !show);
  };
  const step = (dir) => {
    if (performance.now() - lastMove < 1100) return; // one gesture = one screen
    if (dir > 0 && canNext()) go(idx + 1);
    else if (dir < 0 && canBack()) go(idx - 1);
  };

  /* typing effect for the founder's mind voice */
  const typeOut = (el, delay) => {
    const text = el.dataset.typing; el.textContent = "";
    [...text].forEach((ch, k) => later(() => { el.textContent += ch; }, delay + k * 55));
  };

  /* screen 3: the review card changes to a different kind of business every 2 seconds */
  const CYCLE = Object.values(TYPES);
  const startCycle = (card, delay) => {
    let n = 0;
    const show = () => {
      const t = CYCLE[n % CYCLE.length];
      $(".review__text", card).textContent = t.review;
      $(".review__tag", card).innerHTML = `${icon(t.ic)}<span>${t.label}</span>`;
      $$(".review__dots i", card).forEach((d, k) => d.classList.toggle("is-on", k === n % CYCLE.length));
    };
    show();
    const loop = () => later(() => { card.classList.add("is-swap"); later(() => { n++; show(); card.classList.remove("is-swap"); loop(); }, 350); }, 2000);
    later(loop, delay);
  };

  /* ---------- input: wheel, swipe, keys ---------- */
  const atEdge = (dir) => dir > 0 ? cur.scrollTop + cur.clientHeight >= cur.scrollHeight - 2 : cur.scrollTop <= 0;
  addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaY) < 8) return;
    const dir = Math.sign(e.deltaY);
    if (!atEdge(dir)) return; // let a tall screen scroll first
    e.preventDefault(); step(dir);
  }, { passive: false });
  let ty = null;
  addEventListener("touchstart", (e) => { ty = e.touches[0].clientY; }, { passive: true });
  addEventListener("touchend", (e) => {
    if (ty === null) return;
    const dy = ty - e.changedTouches[0].clientY; ty = null;
    if (Math.abs(dy) < 50) return;
    const dir = Math.sign(dy);
    if (atEdge(dir)) step(dir);
  }, { passive: true });
  addEventListener("keydown", (e) => {
    if (["ArrowDown", "PageDown", " "].includes(e.key) && !e.target.closest("button, a")) { e.preventDefault(); step(1); }
    else if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (cur.classList.contains("round") && /^[1-3abcABC]$/.test(e.key)) {
      const k = /\d/.test(e.key) ? +e.key - 1 : "abc".indexOf(e.key.toLowerCase());
      const b = $(`.ans[data-a="${k}"]`, cur); if (b) b.click();
    }
  });
  nextBtn.addEventListener("click", () => { lastMove = -1e9; step(1); });

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-next]")) { lastMove = -1e9; if (canNext()) go(idx + 1); return; }
    const b = e.target.closest(".biz__card");
    if (b && !cur.classList.contains("is-done")) {
      T = TYPES[b.dataset.type]; applyType();
      $$(".biz__card").forEach((x) => x.classList.toggle("is-picked", x === b));
      cur.classList.add("is-done");
      setTimeout(() => { lastMove = -1e9; go(idx + 1); }, 650);
      return;
    }
    const a = e.target.closest(".ans");
    if (a) answer(a);
  });

  /* ---------- a round ---------- */
  let goodCount = 0;
  const answer = (btn) => {
    const list = btn.parentElement;
    if (list.classList.contains("is-locked")) return;
    const r = +cur.id.slice(1), a = ROUNDS[r].a[+btn.dataset.a];
    list.classList.add("is-locked");
    btn.classList.add("is-picked", a.good ? "is-right" : "is-wrong");
    btn.querySelector(".ic:last-child").outerHTML = icon(a.good ? "check" : "x");
    if (a.good) goodCount++;
    const v = $(".verdict", cur), sc = cur;
    v.classList.toggle("is-good", !!a.good); v.classList.toggle("is-bad", !a.good);
    $("img", v).src = STK(a.face);
    $(".verdict__tag", v).innerHTML = a.good ? `${icon("check")} Correct move` : `${icon("x")} Idhu work aagadhu`;
    $(".verdict__title", v).textContent = fill(a.title);
    $(".verdict__msg", v).textContent = fill(a.msg);
    const gains = Object.entries(a.g).filter(([, n]) => n);
    $(".gains", v).innerHTML = gains.length ? gains.map(([k, n]) => `<span>${icon(GAIN_IC[k])}+${fmt(n)}</span>`).join("") : `<span>${icon("heart")}+0</span>`;
    setTimeout(() => {
      v.classList.add("is-in");
      sc.classList.add("is-done");
      addScore(a.g);
      if (sc === cur) updateNext();
      setTimeout(() => { if (sc.scrollHeight > sc.clientHeight) sc.scrollTo({ top: sc.scrollHeight, behavior: "smooth" }); }, 350);
    }, 450);
  };

  /* ---------- result ---------- */
  const showResult = () => {
    const tier = goodCount === ROUNDS.length ? { t: "Online-la King!", s: "naanum-rowdy-thaan" }
      : goodCount >= 2 ? { t: "Semma try! Konjam miss.", s: "pesitu-iruken-mama" }
      : { t: "Ennada nadakkudhu inga?!", s: "yennada-nadakkuthu-inga" };
    $("[data-r=count]").textContent = `${goodCount}/${ROUNDS.length}`;
    $("[data-r=sticker]").src = STK(tier.s);
    const title = $("[data-r=title]");
    title.textContent = tier.t; splitWords(title);
    $$(".kpi__row").forEach((row) => {
      const k = row.dataset.k, v = score[k], tgt = TARGET[k], b = $("b", row), u = $("u", row);
      row.classList.toggle("is-hit", v >= tgt);
      u.style.transition = "none"; u.style.width = "0"; void u.offsetWidth; u.style.transition = "";
      b.textContent = "0";
      u.style.width = `${Math.min(100, (v / tgt) * 100)}%`;
      later(() => tween(b, 0, v, 1600), 2600);
    });
  };

  /* ---------- final buttons ---------- */
  const toast = $(".toast");
  const say = (t) => { toast.textContent = t; toast.classList.add("is-in"); setTimeout(() => toast.classList.remove("is-in"), 2400); };
  const wa = $(".js-wa");
  if (CONFIG.whatsappNumber) {
    wa.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent("Hi feed99.studios! Unga likes game aadinen. Ennoda business-ku pesalaama?")}`;
  } else {
    wa.addEventListener("click", (e) => { e.preventDefault(); say("WhatsApp number innum add pannala."); });
  }
  $(".js-share").addEventListener("click", async () => {
    const url = location.href.split("?")[0];
    const text = `feed99.studios likes game-la naan ${fmt(score.likes)} likes, ${fmt(score.shares)} shares, ${fmt(score.biz)} ${T.whoPl} sambaarichen! Neengalum try pannunga:`;
    try {
      if (navigator.share) await navigator.share({ title: "The likes game", text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); say("Link copy aachu! Share pannunga."); }
    } catch (_) { /* share sheet closed */ }
  });
  $(".js-replay").addEventListener("click", () => {
    goodCount = 0; setScore(0, 0, 0);
    $$(".scr[data-gate]").forEach((s) => s.classList.remove("is-done"));
    $$(".answers").forEach((l) => {
      l.classList.remove("is-locked");
      $$(".ans", l).forEach((b) => { b.classList.remove("is-picked", "is-right", "is-wrong"); b.querySelector(".ic:last-child").outerHTML = icon("right"); });
    });
    $$(".verdict").forEach((v) => v.classList.remove("is-in"));
    $$(".biz__card").forEach((x) => x.classList.remove("is-picked"));
    lastMove = -1e9;
    go(screens.indexOf($("#s-pick")));
  });

  /* ---------- start: always from screen 1 ---------- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
  applyType();
  $$("[data-words]").forEach(splitWords);
  setWorld("hidden");
  requestAnimationFrame(() => requestAnimationFrame(() => go(0)));
})();
