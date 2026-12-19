/* "Ennada Nadakkudhu Inga?!" landing — interactions + motion.
   Works without GSAP (CDN down / reduced motion): content stays visible, interactions still work. */

// ---------- CONFIG: change these before going live ----------
const CONFIG = {
  whatsappNumber: "", // e.g. "919876543210" — while empty, WhatsApp buttons scroll to the final CTA
  waMessage: "Hi feed99.studios! Ennoda marketing-ah paathu 'Ennada nadakkudhu inga' nu iruku. Pesalaama?",
  auditMessage: "Hi feed99.studios! Free marketing audit venum. Ennoda business:",
};

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  /* ---------- every refresh starts from the title card ---------- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search); // a #section in the URL would jump there
  const toTop = () => window.scrollTo(0, 0);
  toTop();
  window.addEventListener("beforeunload", toTop);                           // mobile browsers remember the last position
  window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); }); // back/forward cache: replay from the start
  window.addEventListener("load", toTop);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const motion = hasGsap && !reduce;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- rich emoji: swap system emoji for Microsoft Fluent 3D (MIT, assets/img/emoji) ---------- */
  const EMO = {
    "😏": "smirk", "🍿": "popcorn", "🙏": "pray", "👇": "point-down", "👆": "point-up", "🎬": "clapper",
    "😰": "anxious", "🔥": "fire", "😌": "relieved", "🎉": "party", "❤️": "heart", "❤": "heart", "📩": "envelope",
    "💸": "money-wings", "🤡": "clown", "📉": "chart-down", "👑": "crown", "🔍": "magnifier", "😈": "devil",
    "🥲": "tear-smile", "🩺": "stethoscope", "😎": "sunglasses", "🤨": "raised-brow", "😅": "sweat-smile",
    "😱": "scream", "😭": "sob", "😉": "wink", "🚨": "siren", "🧠": "brain", "⚡": "zap", "🗣️": "speaking",
    "🗣": "speaking", "💬": "speech", "🛒": "cart", "🤏": "pinch", "📱": "phone",
  };
  const emoRe = new RegExp(`(${Object.keys(EMO).sort((a, b) => b.length - a.length).join("|")})\\uFE0F?`, "gu");
  const richEmoji = (root) => {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const hits = [];
    while (walker.nextNode()) { emoRe.lastIndex = 0; if (emoRe.test(walker.currentNode.nodeValue)) hits.push(walker.currentNode); }
    hits.forEach((node) => {
      const frag = document.createDocumentFragment();
      let last = 0;
      node.nodeValue.replace(emoRe, (m, ch, i) => {
        frag.append(node.nodeValue.slice(last, i));
        const img = document.createElement("img");
        img.className = "emo"; img.src = `assets/img/emoji/${EMO[ch]}.png`; img.alt = ch; img.draggable = false;
        frag.append(img);
        last = i + m.length;
      });
      frag.append(node.nodeValue.slice(last));
      node.replaceWith(frag);
    });
  };
  richEmoji(document.body);
  // set text that may hold emoji (only touches the DOM when the text really changes)
  const setRich = (el, t) => { if (!el || el.dataset.t === t) return; el.dataset.t = t; el.textContent = t; richEmoji(el); };

  /* ---------- WhatsApp links ---------- */
  const wa = (msg) => `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  if (CONFIG.whatsappNumber) {
    $$(".js-wa").forEach((a) => { a.href = wa(a.dataset.msg || CONFIG.waMessage); a.target = "_blank"; a.rel = "noopener"; });
    $$(".js-audit").forEach((a) => { a.href = wa(CONFIG.auditMessage); a.target = "_blank"; a.rel = "noopener"; });
  }

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id.length > 1 && $(id);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -20, duration: 1.4 });
      })
    );
  }

  /* ---------- split headings into masked words ---------- */
  const split = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) return frag.append(" ");
          const o = document.createElement("span"); o.className = "split-word";
          const i = document.createElement("span"); i.textContent = w;
          o.append(i); frag.append(o);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && (n.tagName === "S" || n.classList.contains("hl") || n.classList.contains("red"))) {
        // keep styled phrases whole so strike-throughs / highlights stay intact
        const o = document.createElement("span"); o.className = "split-word";
        const i = document.createElement("span");
        n.replaceWith(o); i.append(n); o.append(i);
      } else if (n.nodeType === 1 && n.tagName !== "BR") split(n);
    });
  };
  const heads = $$("[data-split]");
  if (motion) heads.forEach((h) => { h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim()); split(h); });

  /* ---------- reveal on scroll (CSS transitions, staggered per batch) ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty("--d", `${i * 0.08}s`);
      e.target.classList.add("is-in");
      revealIO.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  const startReveals = () => $$("[data-reveal]").forEach((el) => revealIO.observe(el));

  /* ---------- intro: preloader → hero ---------- */
  const loader = $("#loader");
  const heroWords = () => $$(".hero__title .split-word > span");

  // Hide the hero's animated parts right away, so it never shows in its final state and then "jumps" back.
  if (motion) {
    gsap.set(heroWords(), { yPercent: 120, rotate: 6 });
    gsap.set(".hero__face", { autoAlpha: 0, y: -240, rotation: -18 });
    gsap.set(".hero__shout", { autoAlpha: 0, scale: 2.2 });
    gsap.set(".toast", { autoAlpha: 0, scale: 0.6, y: 20 });
  }

  let introDone = false;
  const heroIntro = () => {
    if (introDone) return;
    introDone = true;
    startReveals();
    if (!motion) return;
    // hero headline: words rise in
    gsap.to(heroWords(), { yPercent: 0, rotate: 0, duration: 1.05, ease: "back.out(1.6)", stagger: 0.05, delay: 0.1 });
    // the other headings animate when scrolled to
    heads.filter((h) => !h.closest(".hero")).forEach((h) => {
      gsap.from(h.querySelectorAll(".split-word > span"), {
        yPercent: 120, rotate: 6, duration: 1.05, ease: "back.out(1.6)", stagger: 0.05,
        scrollTrigger: { trigger: h, start: "top 85%" },
      });
    });
    // sticker card: fades in quickly, drops with a bounce (opacity is NOT bounced, so no flicker)
    gsap.to(".hero__face", { autoAlpha: 1, duration: 0.3, delay: 0.45 });
    gsap.to(".hero__face", { y: 0, rotation: 0, duration: 1.1, ease: "bounce.out", delay: 0.45 });
    gsap.to(".hero__shout", { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power4.in", delay: 1.35 });
    toastLoop();
  };

  if (motion && loader) {
    document.documentElement.style.overflow = "hidden";
    lenis && lenis.stop();
    const cap = $(".loader__cap");
    const pctEl = $(".loader__pct b");
    const sticker = $(".loader__sticker");
    const prog = { p: 0 };
    const say = (t) => () => gsap.fromTo(cap, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, onStart: () => setRich(cap, t) });
    const to = (p, d, ease = "power1.inOut") =>
      gsap.to(prog, { p, duration: d, ease, onUpdate: () => {
        pctEl.textContent = Math.round(prog.p);
        $(".loader__bar i").style.width = prog.p + "%";
      } });
    const tl = gsap.timeline({
      onComplete: () => {
        loader.remove();
        lenis && (lenis.start(), lenis.scrollTo(0, { immediate: true }));
        ScrollTrigger.refresh(); // the scrollbar is back now, so re-measure the pinned sections
      },
    });
    // every caption stays up ~2.5s (the review said they changed too fast to read)
    tl.from(sticker, { scale: 0, rotate: -40, duration: 0.7, ease: "back.out(2)" })
      .from(".loader__presents", { opacity: 0, y: -14, duration: 0.5 }, "-=.4")
      .from(".loader__big span", { y: 90, rotate: () => gsap.utils.random(-14, 14), opacity: 0, stagger: 0.18, duration: 0.7, ease: "back.out(2)" }, "-=.3")
      .from([".loader__bar", ".loader__pct", cap], { opacity: 0, y: 12, stagger: 0.1, duration: 0.4 }, "-=.2")
      .add(to(38, 2.3, "power2.out"))                                         // caption 1 (from the HTML) is read here
      .add(say("Projector-a convince pannitu irukkom… 🙏"))
      .add(to(41, 1.4))                                                       // the classic "stuck" moment
      .add(to(100, 1.2, "power2.inOut"))
      .add(() => { sticker.src = "assets/img/stickers/aahaan.jpg?v=7"; })
      .add(say("Seri seri, ready! Vaanga 👇"))
      .to(sticker, { scale: 1.15, rotate: 6, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" })
      .to({}, { duration: 0.9 })
      .addLabel("reveal")
      .to(loader, { yPercent: -100, duration: 1.0, ease: "power4.inOut" }, "reveal")
      .add(() => {
        document.documentElement.style.overflow = "";
        window.scrollTo(0, 0);
        heroIntro();
      }, "reveal+=.35");
  } else {
    loader && loader.remove();
    heroIntro();
  }

  /* ---------- hero notification toasts (looping) ---------- */
  function toastLoop() {
    // one notification at a time (two briefly overlap) so the sticker stays visible
    const toasts = $$(".toast");
    if (!toasts.length) return;
    // one at a time, each held ~3.6s so a founder can actually read it
    const tl = gsap.timeline({ repeat: -1, delay: 1.8 });
    toasts.forEach((t, i) => {
      const at = i * 4.2;
      tl.to(t, { autoAlpha: 1, scale: 1, y: 0, rotate: gsap.utils.random(-3, 3), duration: 0.55, ease: "back.out(1.8)" }, at)
        .to(t, { autoAlpha: 0, y: -12, scale: 0.94, duration: 0.45, ease: "power2.in" }, at + 3.6);
    });
  }

  /* ---------- header hide/show + sticky CTA ---------- */
  const top = $(".top");
  const sticky = $(".sticky-cta");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    // phones: the title card already shows the logo big, so the bar waits until it has scrolled away
    const onPoster = window.innerWidth <= 760 && y < $(".hero__title").getBoundingClientRect().bottom + y - 40;
    top.classList.toggle("is-hidden", onPoster || (y > 300 && y > lastY));
    $(".stress").classList.toggle("is-low", !top.classList.contains("is-hidden"));
    const finalTop = $("#pesalam").getBoundingClientRect().top;
    sticky && sticky.classList.toggle("is-in", y > window.innerHeight * 0.8 && finalTop > window.innerHeight * 0.75);
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- story rail: which reel you're watching ---------- */
  const reelLabel = $(".stress__reel");
  const reelIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) setRich(reelLabel, e.target.dataset.reel); });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("[data-reel]").forEach((s) => reelIO.observe(s));

  /* ---------- stress meter: climbs until feed99.studios walks in, then relief ---------- */
  const stress = $(".stress");
  const fill = $(".stress__fill");
  const label = $(".stress__label b");
  const plan = $("#feed99");
  const lerpColor = (p) => {
    const a = [255, 194, 26], b = [232, 48, 74];
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(",")})`;
  };
  const updateStress = () => {
    const end = plan.offsetTop - window.innerHeight * 0.5;
    const y = window.scrollY;
    const p = Math.min(Math.max(y / end, 0), 1);
    const relief = y >= end;
    stress.classList.toggle("is-on", y > 80);
    stress.classList.toggle("is-relief", relief);
    if (relief) {
      fill.style.transform = "scaleX(1)";
      setRich(label, "Stress 0% · Relief 😌");
    } else {
      fill.style.transform = `scaleX(${p})`;
      fill.style.background = lerpColor(p);
      setRich(label, `Stress ${Math.round(p * 99)}%${p > 0.75 ? " 🔥" : p > 0.4 ? " 😰" : ""}`);
    }
  };
  window.addEventListener("scroll", updateStress, { passive: true });
  window.addEventListener("resize", updateStress);
  updateStress();

  /* ---------- day in the life: horizontal pinned scroll on desktop ---------- */
  if (motion) {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 801px)", () => {
      const track = $(".day__track");
      const dist = () => track.scrollWidth - window.innerWidth;
      const tween = gsap.to(track, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".day", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true },
      });
      $$(".slot", track).forEach((slot) => {
        gsap.from(slot.querySelector(".slot__face"), {
          scale: 0.3, rotate: -30, ease: "back.out(2)",
          scrollTrigger: { trigger: slot, containerAnimation: tween, start: "left 85%", end: "left 55%", scrub: 1 },
        });
        const stamp = slot.querySelector(".stamp");
        stamp && gsap.from(stamp, {
          scale: 3, opacity: 0, rotate: 15, ease: "power4.in",
          scrollTrigger: { trigger: slot, containerAnimation: tween, start: "left 60%", end: "left 40%", scrub: 0.6 },
        });
      });
    });

    // the final AAHAAN bounces in letter by letter
    gsap.from(".final__face", { y: 120, rotate: 25, opacity: 0, duration: 1, ease: "back.out(1.8)", scrollTrigger: { trigger: ".final", start: "top 70%" } });

    // INTERVAL slams in
    gsap.from(".interval__word", { scale: 2.4, opacity: 0, rotate: -6, duration: 0.7, ease: "power4.in", scrollTrigger: { trigger: ".interval", start: "top 75%" } });

    // mass entry: the feed99.studios wordmark slams in. It replays EVERY time the section
    // comes into view, scrolling down or back up, on phones and desktop alike.
    // Each part watches ITSELF (not the whole tall section), so it always plays where you can see it.
    const replay = (trigger, tl) => {
      // play once it is well inside the screen (from below or from above)…
      ScrollTrigger.create({ trigger, start: "top 85%", end: "bottom 15%",
        onEnter: () => tl.restart(), onEnterBack: () => tl.restart() });
      // …and quietly reset only after it has gone completely off screen
      ScrollTrigger.create({ trigger, start: "top bottom", end: "bottom top",
        onLeave: () => tl.pause(0), onLeaveBack: () => tl.pause(0) });
    };
    replay(".entry__logo", gsap.timeline({ paused: true })
      .fromTo(".entry__burst", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: "power2.out" }, 0)
      .fromTo(".entry__pre", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" }, 0)
      .fromTo(".entry__logo .f99", { scale: 0.2, rotate: -14, opacity: 0, filter: "blur(10px)" },
        { scale: 1, rotate: 0, opacity: 1, filter: "blur(0px)", duration: 0.9, ease: "back.out(2.2)" }, 0.2)
      .fromTo(".entry__logo .f99__dot", { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(4)" }, 0.85)
      .fromTo(".entry__line", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "back.out(1.6)" }, 0.8));
    replay(".entry__pillars", gsap.timeline({ paused: true })
      .fromTo(".entry__pillars li", { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.15, ease: "back.out(1.5)" }));

    // proof numbers count up
    $$(".proof__nums b").forEach((b) => {
      const n = +b.dataset.count, suf = b.dataset.suffix || "", o = { v: 0 };
      gsap.to(o, { v: n, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: b, start: "top 88%" },
        onUpdate: () => { b.textContent = Math.round(o.v) + suf; } });
    });
  }

  /* ---------- day in the life (phones): a deck that turns as you scroll ----------
     The section pins. Scrolling down lifts the front card and tucks it behind the deck,
     bringing the next card forward; scrolling up plays it backwards. */
  const track = $(".day__track");
  const slots = track ? $$(".slot", track) : [];
  const countEl = $(".deck-ui__count b");
  const N = slots.length;
  const PEEK = 16;
  let cardH = 0;
  const measureDeck = () => {
    track.classList.add("is-deck");
    slots.forEach((s) => (s.style.minHeight = ""));
    cardH = Math.max(...slots.map((s) => s.offsetHeight));
    slots.forEach((s) => (s.style.minHeight = cardH + "px"));
    track.style.height = cardH + PEEK * 5 + "px";
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const renderDeck = (p) => { // p goes 0 → N-1: how many cards have gone to the back
    slots.forEach((s, i) => {
      const d = i - p;
      let y, sc, rot, z, op = 1;
      if (d >= 0) {
        // still waiting in the deck: each one a little lower and smaller
        const k = Math.min(d, 3);
        y = PEEK * 2 + k * PEEK; sc = 1 - k * 0.05; rot = Math.min(d, 1) * (i % 2 ? -2.5 : 2.5);
        z = 100 - i; op = d > 3 ? Math.max(0, 4 - d) : 1;
      } else if (d > -1) {
        // on its way back: lift up first, then drop behind the deck
        const t = -d, lift = -cardH * 0.42;
        if (t < 0.5) { const u = t / 0.5; y = lerp(PEEK * 2, lift, u); sc = lerp(1, 0.95, u); rot = lerp(0, -6, u); z = 200; }
        else { const u = (t - 0.5) / 0.5; y = lerp(lift, 0, u); sc = lerp(0.95, 0.9, u); rot = lerp(-6, 0, u); z = 50 + i; }
      } else {
        // already seen: resting behind, just peeking over the top
        y = 0; sc = 0.9; rot = 0; z = 50 + i; op = d < -2 ? 0 : 1;
      }
      s.style.transform = `translateY(${y}px) scale(${sc}) rotate(${rot}deg)`;
      s.style.zIndex = String(Math.round(z));
      s.style.opacity = String(op);
    });
    if (countEl) countEl.textContent = Math.min(N, Math.round(p) + 1);
  };
  if (motion && N) {
    gsap.matchMedia().add("(max-width: 800px)", () => {
      const state = { p: 0 };
      measureDeck();
      renderDeck(0);
      const onRefreshInit = () => measureDeck();
      ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
      gsap.to(state, {
        p: N - 1, ease: "none",
        onUpdate: () => renderDeck(state.p),
        scrollTrigger: {
          trigger: ".day",
          start: () => ($(".day").offsetHeight > window.innerHeight ? "bottom bottom" : "top top"),
          end: () => "+=" + window.innerHeight * 0.55 * (N - 1),
          pin: true, scrub: 0.4, invalidateOnRefresh: true,
          // inertia off: a quick flick still moves one card, never skips to the end
          snap: { snapTo: 1 / (N - 1), inertia: false, duration: { min: 0.2, max: 0.5 }, delay: 0.08, ease: "power1.inOut" },
        },
      });
      return () => {
        ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
        track.classList.remove("is-deck");
        track.style.height = "";
        slots.forEach((s) => (s.style.cssText = ""));
      };
    });
  }
  // the deck pin is created after the triggers below it on the page: put every trigger back
  // in page order and re-measure, so Reel 04, proof and climax fire at the right spot
  if (motion) { ScrollTrigger.sort(); ScrollTrigger.refresh(); }

  /* ---------- reel 3: damage report (10-point check, signed by feed99) ---------- */
  const verdicts = [
    { max: 0, img: "aahaan", title: "Aahaan! 😎", msg: "Innum onnum tick pannala. Ivlo perfect-a? Unmaiya sollunga…",
      rx: "Onnum illa-na super! Aana oru free audit-la double-check pannalaam. 😉" },
    { max: 2, img: "is-it", title: "Is it??? 🤨", msg: "Light damage dhaan. Aana idhu dhaan aarambam.",
      rx: "Oru content calendar. Maasam 12 post, plan-oda. feed99.studios pod set panni tharum." },
    { max: 5, img: "pesitu-iruken-mama", title: "Pesitu irukken mama 😅", msg: "Medium damage. 'Next month paathukalaam' sonna, idhu double aagum.",
      rx: "Content plan + WhatsApp enquiry flow. 30 naal-la difference theriyum." },
    { max: 8, img: "shock-ayiten", title: "Shock aayiten! 😱", msg: "Heavy damage. Panam-um time-um leak aagudhu.",
      rx: "Full feed99.studios pod: strategy, content, ads, WhatsApp automation. Udane." },
    { max: 10, img: "yennada-nadakkuthu-inga", title: "Ennada nadakkudhu inga?! 😭", msg: "Full damage. Mobile-a keela vechu, oru tea kudinga.",
      rx: "Emergency case 🚨 Interval-ku apram varra hero entry unga-kku dhaan. Scroll pannunga." },
  ];
  const boxes = $$(".checks input");
  if (boxes.length) {
    const face = $(".report__face");
    const needle = $(".gauge__needle");
    const scoreEl = $(".gauge__score b");
    const titleEl = $(".report__title");
    const msgEl = $(".report__msg");
    const rxEl = $(".report__rx span");
    const cta = $(".report__cta");
    const miniFill = $(".minibar u");
    const miniScore = $(".minibar b");
    const update = () => {
      const n = boxes.filter((b) => b.checked).length;
      const v = verdicts.find((x) => n <= x.max);
      needle.style.transform = `rotate(${-90 + n * 18}deg)`;
      scoreEl.textContent = n;
      miniScore.textContent = `${n}/10`;
      miniFill.style.width = `${n * 10}%`;
      miniFill.style.backgroundPosition = `${n * 10}% 0`;
      setRich(titleEl, v.title);
      setRich(msgEl, v.msg);
      setRich(rxEl, v.rx);
      const src = `assets/img/stickers/${v.img}.jpg?v=7`;
      if (!face.src.endsWith(src)) face.src = src;
      face.classList.remove("is-bump"); void face.offsetWidth; face.classList.add("is-bump");
      if (CONFIG.whatsappNumber) cta.href = wa(`Hi feed99.studios! Ennoda marketing damage score: ${n}/10 (${v.title.replace(/[^\w\s?!'.]/g, "").trim()}). Help pannunga!`);
    };
    boxes.forEach((b) => b.addEventListener("change", update));
  }

  /* ---------- custom cursor ---------- */
  const cur = $(".cursor");
  if (cur && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let x = 0, y = 0, cx = 0, cy = 0;
    window.addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; cur.style.opacity = 1; }, { passive: true });
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
  }

  window.addEventListener("load", () => hasGsap && ScrollTrigger.refresh());
})();
