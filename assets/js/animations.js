/**
 * Minusha Nimsara — GSAP Motion System
 * Separated from application logic in script.js
 */
(() => {
  "use strict";

  const MNAnimations = {
    ctx: null,
    smoother: null,
    typewriter: null,
    splits: [],
    ready: false,
    reduceMotion: false
  };

  function waitForGsap(timeoutMs = 500) {
    return new Promise((resolve) => {
      const start = Date.now();
      const tick = () => {
        if (window.gsap && window.ScrollTrigger) {
          resolve(true);
          return;
        }
        if (Date.now() - start > timeoutMs) {
          resolve(false);
          return;
        }
        requestAnimationFrame(tick);
      };
      tick();
    });
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if ([...document.scripts].some((s) => s.src.includes(src))) {
        resolve();
        return;
      }
      const el = document.createElement("script");
      el.src = src;
      el.async = true;
      el.onload = () => resolve();
      el.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(el);
    });
  }

  async function loadOptionalPlugins() {
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const base = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";
    const files = [];
    if (desktop) {
      files.push("CustomEase.min.js", "Flip.min.js", "SplitText.min.js");
      if (window.matchMedia("(min-width: 1024px)").matches) {
        files.push("ScrollSmoother.min.js");
      }
    }
    await Promise.allSettled(files.map((file) => loadScript(base + file)));
  }

  function revealAllFallback() {
    document.documentElement.classList.add("motion-fallback");
    document.querySelectorAll("[data-reveal], [data-hero]").forEach((el) => {
      el.style.opacity = "";
      el.style.transform = "";
      el.classList.add("is-visible");
    });
  }

  function registerPlugins() {
    const plugins = [];
    if (window.ScrollTrigger) plugins.push(window.ScrollTrigger);
    if (window.ScrollSmoother) plugins.push(window.ScrollSmoother);
    if (window.SplitText) plugins.push(window.SplitText);
    if (window.Flip) plugins.push(window.Flip);
    if (window.CustomEase) plugins.push(window.CustomEase);
    gsap.registerPlugin(...plugins);

    if (window.CustomEase) {
      CustomEase.create("mnSoft", "0.22, 1, 0.36, 1");
      CustomEase.create("mnExpo", "0.16, 1, 0.3, 1");
    }
  }

  function softEase() {
    return window.CustomEase ? "mnSoft" : "power3.out";
  }

  function expoEase() {
    return window.CustomEase ? "mnExpo" : "power4.out";
  }

  function initScrollSmoother(mm) {
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      if (!window.ScrollSmoother) return;
      const wrapper = document.querySelector("#smooth-wrapper");
      const content = document.querySelector("#smooth-content");
      if (!wrapper || !content) return;

      MNAnimations.smoother = ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1.05,
        effects: true,
        smoothTouch: 0,
        normalizeScroll: false,
        ignoreMobileResize: true
      });

      return () => {
        if (MNAnimations.smoother) {
          MNAnimations.smoother.kill();
          MNAnimations.smoother = null;
        }
      };
    });
  }

  function createTypewriter() {
    const textEl = document.querySelector("[data-typewriter]");
    if (!textEl) return null;

    let titles;
    try {
      titles = JSON.parse(textEl.dataset.typewriter);
    } catch (_) {
      return null;
    }
    if (!Array.isArray(titles) || !titles.length) return null;

    const staticText = textEl.textContent;
    const cursor = textEl.parentElement?.querySelector(".hero-role-cursor");
    const random = gsap.utils.random;
    let tl = null;
    let index = 0;
    let running = false;
    let inView = true;
    let observer = null;

    const setTyping = (active) => cursor?.classList.toggle("is-typing", active);
    const render = (value) => {
      textEl.textContent = value;
    };

    // One timeline per title so every cycle gets fresh, natural-feeling timings
    const playTitle = () => {
      const title = titles[index];
      tl = gsap.timeline({
        paused: !inView,
        onComplete: () => {
          index = (index + 1) % titles.length;
          playTitle();
        }
      });

      tl.call(() => setTyping(true));
      for (let i = 1; i <= title.length; i += 1) {
        const pause = title[i - 2] === " " ? random(0.08, 0.09) : random(0.06, 0.09);
        tl.call(render, [title.slice(0, i)], `+=${pause}`);
      }
      tl.call(() => setTyping(false));
      tl.call(() => setTyping(true), null, `+=${random(1.9, 2.1)}`);
      for (let i = title.length - 1; i >= 0; i -= 1) {
        tl.call(render, [title.slice(0, i)], `+=${random(0.03, 0.05)}`);
      }
      tl.call(() => setTyping(false));
      tl.to({}, { duration: 0.35 });
    };

    return {
      prepare() {
        render("");
      },
      start() {
        if (running) return;
        running = true;
        index = 0;
        playTitle();

        const hero = textEl.closest(".hero");
        if (hero && "IntersectionObserver" in window) {
          observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            if (!tl) return;
            if (inView) tl.resume();
            else tl.pause();
          });
          observer.observe(hero);
        }
      },
      kill() {
        running = false;
        tl?.kill();
        tl = null;
        observer?.disconnect();
        observer = null;
        setTyping(false);
        render(staticText);
      }
    };
  }

  function initHero() {
    const nav = document.querySelector('[data-hero="nav"]');
    const kicker = document.querySelector('[data-hero="kicker"]');
    const name = document.querySelector('[data-hero="name"]');
    const headline = document.querySelector('[data-hero="headline"]');
    const lead = document.querySelector('[data-hero="lead"]');
    const cta = document.querySelector('[data-hero="cta"]');
    const social = document.querySelector('[data-hero="social"]');
    const visual = document.querySelector('[data-hero="visual"]');
    const meta = document.querySelector('[data-hero="meta"]');
    const scroll = document.querySelector('[data-hero="scroll"]');
    const role = document.querySelector('[data-hero="role"]');

    MNAnimations.typewriter?.kill();
    MNAnimations.typewriter = createTypewriter();
    MNAnimations.typewriter?.prepare();

    const intro = [kicker, role, headline, lead, cta, social, visual, meta, scroll].filter(Boolean);
    gsap.set(intro, { opacity: 0, y: 28 });
    if (nav) gsap.set(nav, { opacity: 0, y: -18 });

    const tl = gsap.timeline({
      defaults: { ease: expoEase() },
      onComplete: () => document.documentElement.classList.add("hero-ready")
    });

    if (nav) {
      tl.to(nav, { opacity: 1, y: 0, duration: 0.7 }, 0.05);
    }

    if (kicker) {
      tl.to(kicker, { opacity: 1, y: 0, duration: 0.55 }, 0.15);
    }

    if (name) {
      // Masked line reveal — more reliable than char-splitting for large display type
      const mask = name.parentElement;
      if (mask && !mask.classList.contains("hero-title")) {
        gsap.set(mask, { overflow: "hidden" });
      } else {
        gsap.set(name, { overflow: "hidden" });
      }
      gsap.set(name, {
        opacity: 1,
        yPercent: 110,
        clipPath: "inset(0 0 100% 0)"
      });
      tl.to(
        name,
        {
          yPercent: 0,
          clipPath: "inset(0 0 0% 0)",
          duration: 1.05,
          ease: expoEase()
        },
        0.28
      );
    }

    if (role) {
      tl.to(role, { opacity: 1, y: 0, duration: 0.6 }, "-=0.55");
      if (MNAnimations.typewriter) {
        tl.call(() => MNAnimations.typewriter?.start(), null, "-=0.2");
      }
    }

    if (headline) tl.to(headline, { opacity: 1, y: 0, duration: 0.7 }, "-=0.45");
    if (lead) tl.to(lead, { opacity: 1, y: 0, duration: 0.7 }, "-=0.5");
    if (cta) {
      const buttons = cta.querySelectorAll(".btn");
      gsap.set(buttons, { opacity: 0, y: 18 });
      gsap.set(cta, { opacity: 1, y: 0 });
      tl.to(buttons, { opacity: 1, y: 0, duration: 0.55, stagger: 0.08 }, "-=0.4");
    }
    if (social) {
      const icons = social.querySelectorAll(".social-link");
      gsap.set(icons, { opacity: 0, y: 14, scale: 0.92 });
      gsap.set(social, { opacity: 1, y: 0 });
      tl.to(icons, { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.06 }, "-=0.3");
    }
    if (visual) tl.to(visual, { opacity: 1, y: 0, duration: 0.9, ease: softEase() }, 0.35);
    if (meta) tl.to(meta, { opacity: 1, y: 0, duration: 0.5 }, "-=0.45");
    if (scroll) tl.to(scroll, { opacity: 1, y: 0, duration: 0.5 }, "-=0.25");

    return tl;
  }

  function initScrollReveals(mm) {
    const reveal = (selector, vars = {}) => {
      gsap.utils.toArray(selector).forEach((el) => {
        if (el.closest(".hero")) return;
        gsap.fromTo(
          el,
          { opacity: 0, y: vars.y ?? 36 },
          {
            opacity: 1,
            y: 0,
            duration: vars.duration ?? 0.85,
            ease: softEase(),
            scrollTrigger: {
              trigger: el,
              start: vars.start || "top 88%",
              once: true
            }
          }
        );
      });
    };

    reveal(".section-heading");
    reveal(".about-copy");
    reveal(".about-aside", { y: 24 });
    reveal(".archive");
    reveal(".contact-copy");
    reveal(".contact-form", { y: 30 });
    reveal(".footer", { y: 24 });

    gsap.utils.toArray(".project-feature").forEach((card, i) => {
      const media = card.querySelector(".project-media-inner");
      const body = card.querySelector(".project-body");
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: "top 82%",
          once: true
        }
      });
      gsap.set(card, { opacity: 1 });
      if (media) {
        gsap.set(media, { opacity: 0, y: 40, scale: 0.98 });
        tl.to(media, { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: softEase() }, 0);
      }
      if (body) {
        gsap.set(body, { opacity: 0, y: 28 });
        tl.to(body, { opacity: 1, y: 0, duration: 0.7, ease: softEase() }, 0.12);
      }
      const badges = card.querySelectorAll(".tech-list li, .pill");
      if (badges.length) {
        gsap.set(badges, { opacity: 0, y: 10 });
        tl.to(badges, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04 }, 0.28);
      }
    });

    gsap.utils.toArray(".bento-card").forEach((card, i) => {
      gsap.fromTo(
        card,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          delay: i * 0.05,
          ease: softEase(),
          scrollTrigger: { trigger: card, start: "top 90%", once: true }
        }
      );
    });

    gsap.utils.toArray(".edu-card").forEach((card, i) => {
      gsap.fromTo(
        card,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          delay: i * 0.08,
          ease: softEase(),
          scrollTrigger: { trigger: card, start: "top 90%", once: true }
        }
      );
    });

    // Word reveals only on larger screens for performance
    mm.add("(min-width: 768px)", () => {
      if (!window.SplitText) return;
      const splits = [];
      gsap.utils.toArray(".section-heading h2").forEach((heading) => {
        const headingOpts = { type: "words", tag: "span", aria: "auto" };
        const split = typeof SplitText.create === "function"
          ? SplitText.create(heading, headingOpts)
          : new SplitText(heading, headingOpts);
        splits.push(split);
        MNAnimations.splits.push(split);
        gsap.from(split.words, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.04,
          ease: softEase(),
          scrollTrigger: { trigger: heading, start: "top 88%", once: true }
        });
      });
      return () => {
        splits.forEach((split) => {
          try {
            split.revert?.();
          } catch (_) {}
        });
      };
    });

    // Desktop-only parallax
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const image = document.querySelector('[data-parallax="hero-image"] img');
      if (image) {
        gsap.to(image, {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "bottom top",
            scrub: true
          }
        });
      }

      gsap.utils.toArray(".project-media-inner").forEach((media) => {
        gsap.to(media, {
          y: -18,
          ease: "none",
          scrollTrigger: {
            trigger: media,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });
      });
    });
  }

  function initTimeline() {
    const timeline = document.querySelector('[data-animate="timeline"]');
    if (!timeline) return;

    const progress = timeline.querySelector(".timeline-progress");
    const item = timeline.querySelector(".timeline-item");
    const marker = timeline.querySelector(".timeline-marker");
    const card = timeline.querySelector(".timeline-card");

    if (progress) {
      gsap.set(progress, { scaleY: 0, transformOrigin: "top center" });
      gsap.to(progress, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: timeline,
          start: "top 75%",
          end: "bottom 55%",
          scrub: true
        }
      });
    }

    if (marker) {
      gsap.fromTo(
        marker,
        { scale: 0.4, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: softEase(),
          scrollTrigger: { trigger: item || timeline, start: "top 80%", once: true }
        }
      );
    }

    if (card) {
      gsap.fromTo(
        card,
        { opacity: 0, x: -24 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          ease: softEase(),
          scrollTrigger: { trigger: card, start: "top 85%", once: true }
        }
      );

      const listItems = card.querySelectorAll(".timeline-list li");
      if (listItems.length) {
        gsap.from(listItems, {
          opacity: 0,
          y: 12,
          duration: 0.45,
          stagger: 0.06,
          ease: softEase(),
          scrollTrigger: { trigger: card, start: "top 80%", once: true }
        });
      }
    }
  }

  function initMagnetic(mm) {
    mm.add("(hover: hover) and (pointer: fine) and (min-width: 1024px)", () => {
      const cleanups = [];
      document.querySelectorAll(".magnetic").forEach((el) => {
        if (el.hasAttribute("hidden")) return;
        const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });

        const onMove = (event) => {
          const rect = el.getBoundingClientRect();
          const relX = event.clientX - rect.left - rect.width / 2;
          const relY = event.clientY - rect.top - rect.height / 2;
          xTo(relX * 0.28);
          yTo(relY * 0.32);
        };
        const onLeave = () => {
          xTo(0);
          yTo(0);
        };

        el.addEventListener("mousemove", onMove);
        el.addEventListener("mouseleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("mousemove", onMove);
          el.removeEventListener("mouseleave", onLeave);
          gsap.set(el, { x: 0, y: 0 });
        });
      });
      return () => cleanups.forEach((fn) => fn());
    });
  }

  function initCursor(mm) {
    mm.add("(hover: hover) and (pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const follower = document.getElementById("cursorFollower");
      if (!follower) return;

      document.documentElement.classList.add("has-cursor-follower");
      gsap.set(follower, { xPercent: -50, yPercent: -50, opacity: 0 });

      const xTo = gsap.quickTo(follower, "x", { duration: 0.28, ease: "power3" });
      const yTo = gsap.quickTo(follower, "y", { duration: 0.28, ease: "power3" });

      const onMove = (event) => {
        xTo(event.clientX);
        yTo(event.clientY);
        gsap.to(follower, { opacity: 1, duration: 0.25, overwrite: "auto" });
      };

      const onOver = (event) => {
        if (event.target.closest("a, button, .magnetic, .project-feature, .filter-btn")) {
          follower.classList.add("is-active");
        }
      };
      const onOut = () => follower.classList.remove("is-active");

      window.addEventListener("mousemove", onMove);
      document.addEventListener("mouseover", onOver);
      document.addEventListener("mouseout", onOut);

      return () => {
        window.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseover", onOver);
        document.removeEventListener("mouseout", onOut);
        document.documentElement.classList.remove("has-cursor-follower");
        gsap.set(follower, { opacity: 0 });
      };
    });
  }

  function initNavMotion() {
    const navbar = document.getElementById("navbar");
    if (!navbar) return;

    ScrollTrigger.create({
      start: 24,
      onUpdate: (self) => {
        navbar.classList.toggle("is-scrolled", self.scroll() > 24);
      }
    });
  }

  function initMobileMenuMotion() {
    const links = document.getElementById("navLinks");
    const hamburger = document.getElementById("hamburger");
    if (!links || !hamburger) return;

    const animateOpen = () => {
      const items = links.querySelectorAll(".nav-link");
      gsap.fromTo(
        links,
        { opacity: 0, y: -12 },
        { opacity: 1, y: 0, duration: 0.35, ease: softEase() }
      );
      gsap.fromTo(
        items,
        { opacity: 0, x: -10 },
        { opacity: 1, x: 0, duration: 0.35, stagger: 0.04, ease: softEase() }
      );
    };

    const observer = new MutationObserver(() => {
      if (links.classList.contains("is-open")) animateOpen();
    });
    observer.observe(links, { attributes: true, attributeFilter: ["class"] });
  }

  function filterProjects(filter) {
    const cards = gsap.utils.toArray(".project-feature");
    if (!cards.length) return;

    const useFlip = window.Flip && !MNAnimations.reduceMotion && window.matchMedia("(min-width: 768px)").matches;
    const state = useFlip ? Flip.getState(cards) : null;

    cards.forEach((card) => {
      const categories = (card.dataset.categories || "").split(/\s+/);
      const show = filter === "all" || categories.includes(filter);
      card.classList.toggle("is-hidden", !show);
      card.style.display = show ? "" : "none";
    });

    if (useFlip && state) {
      Flip.from(state, {
        duration: 0.55,
        ease: softEase(),
        absolute: false,
        nested: true,
        onComplete: () => ScrollTrigger.refresh()
      });
    } else {
      ScrollTrigger.refresh();
    }
  }

  function animateModalOpen(panel) {
    if (!panel || MNAnimations.reduceMotion || !window.gsap) return;
    gsap.fromTo(
      panel,
      { opacity: 0, y: 28, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: softEase() }
    );
  }

  function animateModalClose(panel, onDone) {
    if (!panel || MNAnimations.reduceMotion || !window.gsap) {
      onDone?.();
      return;
    }
    gsap.to(panel, {
      opacity: 0,
      y: 16,
      scale: 0.98,
      duration: 0.28,
      ease: "power2.in",
      onComplete: onDone
    });
  }

  function refresh() {
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    if (MNAnimations.smoother) MNAnimations.smoother.refresh();
  }

  async function init() {
    MNAnimations.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ok = await waitForGsap();
    if (!ok || MNAnimations.reduceMotion) {
      revealAllFallback();
      MNAnimations.ready = false;
      return MNAnimations;
    }

    try {
      // Hero runs on core GSAP so the intro never waits on optional plugin downloads
      gsap.registerPlugin(ScrollTrigger);
      document.documentElement.classList.add("js-motion");
      MNAnimations.ctx = gsap.context(() => initHero());

      await loadOptionalPlugins();
      registerPlugins();

      MNAnimations.ctx.add(() => {
        const mm = gsap.matchMedia();

        if (!MNAnimations.reduceMotion) {
          initScrollSmoother(mm);
          initScrollReveals(mm);
          initTimeline();
          initMagnetic(mm);
          initCursor(mm);
          initNavMotion();
          initMobileMenuMotion();
        } else {
          revealAllFallback();
        }

        // Safety: never leave content invisible
        window.setTimeout(() => {
          document.querySelectorAll("[data-hero], [data-reveal], .project-feature, .bento-card").forEach((el) => {
            if (getComputedStyle(el).opacity === "0") {
              gsap.set(el, { clearProps: "opacity,transform" });
            }
          });
        }, 3200);

        window.addEventListener("load", () => refresh());
        if (document.fonts?.ready) {
          document.fonts.ready.then(() => refresh());
        }
      });

      MNAnimations.ready = true;
    } catch (error) {
      console.error("MNAnimations init failed:", error);
      revealAllFallback();
      MNAnimations.ready = false;
    }

    return MNAnimations;
  }

  function destroy() {
    MNAnimations.typewriter?.kill();
    MNAnimations.typewriter = null;
    MNAnimations.splits.forEach((split) => {
      try {
        split.revert?.();
      } catch (_) {}
    });
    MNAnimations.splits = [];
    MNAnimations.ctx?.revert();
    MNAnimations.ctx = null;
    if (MNAnimations.smoother) {
      MNAnimations.smoother.kill();
      MNAnimations.smoother = null;
    }
  }

  window.MNAnimations = {
    init,
    destroy,
    refresh,
    filterProjects,
    animateModalOpen,
    animateModalClose,
    get smoother() {
      return MNAnimations.smoother;
    },
    get ready() {
      return MNAnimations.ready;
    }
  };
})();
