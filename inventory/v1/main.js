/* "Ennada Nadakkudhu Inga?!" landing — interactions + motion.
   Works without GSAP (CDN down / reduced motion): content stays visible, interactions still work. */

// ---------- CONFIG: change these before going live ----------
const CONFIG = {
  whatsappNumber: "", // e.g. "919876543210" — while empty, WhatsApp buttons scroll to the final CTA
  waMessage: "Hi! Ennoda marketing-ah paathu 'Ennada nadakkudhu inga' nu iruku. Pesalaama?",
  auditMessage: "Hi! Free marketing audit venum. Ennoda business:",
};

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const motion = hasGsap && !reduce;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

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
    const say = (t) => () => gsap.fromTo(cap, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, onStart: () => { cap.textContent = t; } });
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
    tl.from(sticker, { scale: 0, rotate: -40, duration: 0.7, ease: "back.out(2)" })
      .from(".loader__big span", { y: 90, rotate: () => gsap.utils.random(-14, 14), opacity: 0, stagger: 0.18, duration: 0.7, ease: "back.out(2)" }, "-=.3")
      .from([".loader__bar", ".loader__pct", cap], { opacity: 0, y: 12, stagger: 0.1, duration: 0.4 }, "-=.2")
      .add(to(34, 1.0, "power2.out"))
      .add(say("Algorithm-a convince pannitu irukkom… 🙏"))
      .add(to(37, 0.9))                                                       // the classic "stuck" moment
      .add(say("Agency report download aagudhu… 47 pages 😴"))
      .add(to(82, 0.8, "power2.inOut"))
      .add(say("Server-um ungala maadhiri dhaan… konjam stress 😅"))
      .add(to(100, 0.6, "power3.in"))
      .add(() => { sticker.src = "../../assets/img/stickers/aahaan.jpg?v=7"; })
      .add(say("Seri seri, ready! Vaanga 👇"))
      .to(sticker, { scale: 1.15, rotate: 6, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" })
      .addLabel("reveal", "+=.35")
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
    const tl = gsap.timeline({ repeat: -1, delay: 1.8 });
    toasts.forEach((t, i) => {
      const at = i * 1.6;
      tl.to(t, { autoAlpha: 1, scale: 1, y: 0, rotate: gsap.utils.random(-4, 4), duration: 0.45, ease: "back.out(2.2)" }, at)
        .to(t, { autoAlpha: 0, y: -14, scale: 0.9, duration: 0.35, ease: "power2.in" }, at + 2.4);
    });
  }

  /* ---------- header hide/show + sticky CTA ---------- */
  const top = $(".top");
  const sticky = $(".sticky-cta");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    top.classList.toggle("is-hidden", y > 300 && y > lastY);
    const finalTop = $("#pesalam").getBoundingClientRect().top;
    sticky && sticky.classList.toggle("is-in", y > window.innerHeight * 0.8 && finalTop > window.innerHeight * 0.75);
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- stress meter: climbs until the "plan" section, then relief ---------- */
  const stress = $(".stress");
  const fill = $(".stress__fill");
  const label = $(".stress__label b");
  const plan = $("#plan");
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
      label.textContent = "0% · Relief 😌";
    } else {
      fill.style.transform = `scaleX(${p})`;
      fill.style.background = lerpColor(p);
      label.textContent = `${Math.round(p * 99)}%${p > 0.75 ? " 🔥" : p > 0.4 ? " 😰" : ""}`;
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
    mm.add("(max-width: 800px)", () => {
      $$(".slot").forEach((slot) => gsap.from(slot, { y: 60, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: slot, start: "top 88%" } }));
    });

    // the final AAHAAN bounces in letter by letter
    gsap.from(".final__face", { y: 120, rotate: 25, opacity: 0, duration: 1, ease: "back.out(1.8)", scrollTrigger: { trigger: ".final", start: "top 70%" } });

    // marquee speeds up with scroll velocity
    const mq = $(".marquee__track");
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = Math.min(Math.abs(self.getVelocity()) / 1200, 4);
        mq.style.animationDuration = `${38 / (1 + v)}s`;
      },
    });
  } else {
    $$(".slot").forEach((s) => s.setAttribute("data-reveal", ""));
  }

  /* ---------- meme posters: click to flip ---------- */
  $$(".poster").forEach((p) => {
    p.setAttribute("aria-pressed", "false");
    p.addEventListener("click", () => {
      const on = p.classList.toggle("is-flipped");
      p.setAttribute("aria-pressed", String(on));
    });
  });

  /* ---------- custom cursor ---------- */
  const cur = $(".cursor");
  if (cur && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let x = 0, y = 0, cx = 0, cy = 0;
    window.addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; cur.style.opacity = 1; }, { passive: true });
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
    $$(".poster").forEach((p) => {
      p.addEventListener("mouseenter", () => { cur.classList.add("is-big"); cur.querySelector("span").textContent = p.classList.contains("is-flipped") ? "Thirumbu" : "Thiruppu"; });
      p.addEventListener("mouseleave", () => cur.classList.remove("is-big"));
      p.addEventListener("click", () => { cur.querySelector("span").textContent = p.classList.contains("is-flipped") ? "Thirumbu" : "Thiruppu"; });
    });
  }

  /* ---------- mind voice vs reality switch ---------- */
  const sw = $(".switch");
  const list = $(".mvr__list");
  $$(".switch__btn").forEach((b) =>
    b.addEventListener("click", () => {
      const side = b.dataset.side;
      sw.dataset.side = side;
      list.dataset.side = side;
      $$(".switch__btn").forEach((x) => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", String(on)); });
    })
  );

  /* ---------- damage meter quiz ---------- */
  const verdicts = [
    { max: 0, img: "aahaan", title: "Aahaan! 😎", msg: "Innum onnum tick pannala. Ivlo perfect-a? Unmaiya sollunga…" },
    { max: 2, img: "is-it", title: "Is it??? 🤨", msg: "Light damage dhaan. Neenga nalla pannreenga — aanaalum oru coffee pesalaam." },
    { max: 5, img: "pesitu-iruken-mama", title: "Pesitu irukken mama 😅", msg: "Medium damage. Innum time irukku — aana 'next month paathukalaam' sonna, idhu double aagum." },
    { max: 8, img: "shock-ayiten", title: "Naan apdiye shock aayiten! 😱", msg: "Heavy damage. Panam-um time-um leak aagudhu. Udane pesanum." },
    { max: 10, img: "yennada-nadakkuthu-inga", title: "Ennada nadakkudhu inga?! 😭", msg: "Full damage. Mobile-a keela vechu, oru tea kudichu, enga kitta pesunga. 🙏" },
  ];
  const boxes = $$(".checks input");
  const face = $(".meter__face");
  const bar = $(".meter__bar i");
  const score = $(".meter__score b");
  const title = $(".meter__title");
  const msg = $(".meter__msg");
  const cta = $(".meter__cta");
  const update = () => {
    const n = boxes.filter((b) => b.checked).length;
    const v = verdicts.find((x) => n <= x.max);
    bar.style.width = `${n * 10}%`;
    bar.style.backgroundSize = `${(100 / Math.max(n, 1)) * 10}% 100%`;
    score.textContent = n;
    title.textContent = v.title;
    msg.textContent = v.msg;
    const src = `../../assets/img/stickers/${v.img}.jpg?v=7`;
    if (!face.src.endsWith(src)) face.src = src;
    face.classList.remove("is-bump"); void face.offsetWidth; face.classList.add("is-bump");
    if (CONFIG.whatsappNumber) cta.href = wa(`Hi! Ennoda marketing damage score: ${n}/10 (${v.title.replace(/[^\w\s?!'.]/g, "").trim()}). Help pannunga!`);
  };
  boxes.forEach((b) => b.addEventListener("change", update));

  window.addEventListener("load", () => hasGsap && ScrollTrigger.refresh());
})();
