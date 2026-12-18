(() => {
  "use strict";

  const GITHUB_USER = "MinushaNimsara";
  const GITHUB_API = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=30`;
  const CACHE_KEY = "mn_github_repos_v1";
  const CACHE_TTL_MS = 1000 * 60 * 60 * 6;
  const EMAIL = "minushanimsara37@gmail.com";
  // Flip to true when the final CV PDF is ready to publish.
  const CV_READY = false;

  const FALLBACK_REPOS = [
    {
      name: "stock-tracker",
      description: "A4 Format Stock Management System",
      html_url: "https://github.com/MinushaNimsara/stock-tracker",
      language: "Python",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: "2026-03-10T07:58:35Z"
    },
    {
      name: "LifeMate_ai",
      description: "Android task manager and mood journal",
      html_url: "https://github.com/MinushaNimsara/LifeMate_ai",
      language: "Kotlin",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: "2026-01-01T00:00:00Z"
    },
    {
      name: "MegaCityCabSystem",
      description: "Online vehicle reservation system",
      html_url: "https://github.com/MinushaNimsara/MegaCityCabSystem",
      language: "Java",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: "2025-03-13T01:31:11Z"
    },
    {
      name: "The-Safari-Beyond-Website",
      description: "Tourist safari vehicle management system",
      html_url: "https://github.com/MinushaNimsara/The-Safari-Beyond-Website",
      language: "PHP",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: "2025-07-17T10:16:14Z"
    },
    {
      name: "TechFix",
      description: "Computer shop inventory and sales tooling",
      html_url: "https://github.com/MinushaNimsara/TechFix",
      language: "Java",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: "2025-01-01T00:00:00Z"
    },
    {
      name: "AeroFit",
      description: "Front-end fitness product experience",
      html_url: "https://github.com/MinushaNimsara/AeroFit",
      language: "JavaScript",
      stargazers_count: 0,
      forks_count: 0,
      updated_at: "2025-01-01T00:00:00Z"
    }
  ];

  const LANGUAGE_COLORS = {
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    Python: "#3572a5",
    Java: "#b07219",
    Kotlin: "#a97bff",
    PHP: "#4f5d95",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Dart: "#00b4ab",
    Shell: "#89e051"
  };

  const PROJECT_DETAILS = {
    "stock-tracker": {
      kicker: "01 — Featured Project",
      title: "Stock Tracker",
      summary:
        "Inventory management interface and REST API for tracking department-level A4 paper usage.",
      tech: ["React", "FastAPI"],
      points: [
        "Department-level A4 paper usage tracking by date.",
        "Administrator-only editing controls.",
        "Monthly reporting that packages CSV files into a ZIP download."
      ],
      github: "https://github.com/MinushaNimsara/stock-tracker"
    },
    lifemate: {
      kicker: "02 — Featured Project",
      title: "LifeMate",
      summary:
        "Android task management and mood journaling application with local-first persistence.",
      tech: ["Kotlin", "Jetpack Compose", "Room"],
      points: [
        "Task manager and mood journal built with Jetpack Compose.",
        "Local persistence with Room.",
        "Reactive pending and completed task lists using Kotlin Flow."
      ],
      github: "https://github.com/MinushaNimsara/LifeMate_ai"
    },
    megacitycab: {
      kicker: "03 — Featured Project",
      title: "MegaCityCab",
      summary:
        "Vehicle reservation system with booking management, tracking, and payment functionality.",
      tech: ["Java", "Spring Boot", "MySQL"],
      points: [
        "Booking management for vehicle reservations.",
        "Tracking and payment functionality.",
        "Backed by Java, Spring Boot, and MySQL."
      ],
      github: "https://github.com/MinushaNimsara/MegaCityCabSystem"
    },
    safari: {
      kicker: "04 — Featured Project",
      title: "The Safari Beyond",
      summary:
        "Travel and safari reservation website with booking and payment integration.",
      tech: ["PHP", "JavaScript", "MySQL"],
      points: [
        "User-facing booking interface for safari and travel reservations.",
        "Payment integration on the reservation flow.",
        "Built with PHP, JavaScript, and MySQL."
      ],
      github: "https://github.com/MinushaNimsara/The-Safari-Beyond-Website"
    }
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function setYear() {
    const el = $("#currentYear");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  function initCvSlots() {
    $$(".cv-action, [data-cv-slot]").forEach((el) => {
      if (CV_READY) {
        el.hidden = false;
        el.removeAttribute("aria-hidden");
      } else {
        el.hidden = true;
        el.setAttribute("aria-hidden", "true");
      }
    });
    document.documentElement.classList.toggle("cv-ready", CV_READY);
  }

  function scrollToTarget(target, offset = 88) {
    if (!target) return;
    const animations = window.MNAnimations;
    if (animations?.smoother) {
      animations.smoother.scrollTo(target, true, `top ${offset}px`);
      return;
    }
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  }

  function initTheme() {
    const root = document.documentElement;
    const toggle = $("#themeToggle");
    const themeMeta = $("#themeColorMeta");
    if (!toggle) return;

    const sync = () => {
      const isLight = root.getAttribute("data-theme") === "light";
      toggle.setAttribute("aria-pressed", String(isLight));
      toggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
      if (themeMeta) {
        themeMeta.setAttribute("content", isLight ? "#F7F7F5" : "#08090B");
      }
    };

    sync();

    toggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("mn_theme", next);
      } catch (_) {}
      sync();
    });
  }

  function initNavigation() {
    const navbar = $("#navbar");
    const links = $("#navLinks");
    const hamburger = $("#hamburger");
    const scrollTop = $("#scrollTop");
    const progress = $("#scrollProgress");
    const sections = $$("main section[id]");

    const closeMenu = () => {
      links?.classList.remove("is-open");
      hamburger?.classList.remove("is-open");
      hamburger?.setAttribute("aria-expanded", "false");
      hamburger?.setAttribute("aria-label", "Open menu");
      document.body.classList.remove("menu-open");
    };

    hamburger?.addEventListener("click", () => {
      const open = !links?.classList.contains("is-open");
      links?.classList.toggle("is-open", open);
      hamburger.classList.toggle("is-open", open);
      hamburger.setAttribute("aria-expanded", String(open));
      hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("menu-open", open);
    });

    $$(".nav-link").forEach((link) => {
      link.addEventListener("click", () => closeMenu());
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", (event) => {
      if (!links?.classList.contains("is-open")) return;
      if (links.contains(event.target) || hamburger?.contains(event.target)) return;
      closeMenu();
    });

    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      navbar?.classList.toggle("is-scrolled", y > 12);
      scrollTop?.classList.toggle("is-visible", y > 500);

      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? (y / max) * 100 : 0;
        progress.style.width = `${Math.min(100, Math.max(0, ratio))}%`;
      }

      let current = "home";
      for (const section of sections) {
        const top = section.offsetTop - 140;
        if (y >= top) current = section.id;
      }

      $$(".nav-link").forEach((link) => {
        link.classList.toggle("is-active", link.dataset.section === current);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    scrollTop?.addEventListener("click", () => {
      if (!window.MNAnimations?.smoother) {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      } else {
        window.MNAnimations.smoother.scrollTo(0, true);
      }
    });

    $$('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        scrollToTarget(target, 88);
      });
    });
  }

  function initFilters() {
    const buttons = $$(".filter-btn");
    if (!buttons.length) return;

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter || "all";
        buttons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", String(active));
        });

        if (window.MNAnimations?.filterProjects) {
          window.MNAnimations.filterProjects(filter);
        } else {
          $$(".project-feature").forEach((card) => {
            const categories = (card.dataset.categories || "").split(/\s+/);
            const show = filter === "all" || categories.includes(filter);
            card.classList.toggle("is-hidden", !show);
            card.style.display = show ? "" : "none";
          });
        }
      });
    });
  }

  function initModal() {
    const modal = $("#projectModal");
    if (!modal) return;

    const panel = $(".modal-panel", modal);
    const title = $("#modalTitle");
    const kicker = $("#modalKicker");
    const summary = $("#modalSummary");
    const tech = $("#modalTech");
    const body = $("#modalBody");
    const actions = $("#modalActions");
    let lastFocus = null;

    const close = () => {
      const finish = () => {
        modal.hidden = true;
        document.body.style.overflow = "";
        lastFocus?.focus?.();
      };
      if (window.MNAnimations?.animateModalClose) {
        window.MNAnimations.animateModalClose(panel, finish);
      } else {
        finish();
      }
    };

    const open = (id) => {
      const data = PROJECT_DETAILS[id];
      if (!data) return;
      lastFocus = document.activeElement;
      kicker.textContent = data.kicker;
      title.textContent = data.title;
      summary.textContent = data.summary;
      tech.innerHTML = data.tech.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
      body.innerHTML = `<ul>${data.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>`;
      actions.innerHTML = `<a class="btn btn-secondary" href="${escapeHtml(data.github)}" target="_blank" rel="noopener noreferrer">View on GitHub</a>`;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      panel?.focus();
      window.MNAnimations?.animateModalOpen?.(panel);
    };

    $$("[data-open-project]").forEach((trigger) => {
      trigger.addEventListener("click", () => open(trigger.dataset.openProject));
    });

    modal.addEventListener("click", (event) => {
      if (event.target.matches("[data-close-modal]")) close();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) close();
    });
  }

  function initCopyEmail() {
    $$("[data-copy]").forEach((button) => {
      button.addEventListener("click", async () => {
        const value = button.dataset.copy || EMAIL;
        try {
          await navigator.clipboard.writeText(value);
          const previous = button.textContent;
          button.textContent = "Copied";
          window.setTimeout(() => {
            button.textContent = previous || "Copy";
          }, 1600);
        } catch (_) {
          button.textContent = "Failed";
          window.setTimeout(() => {
            button.textContent = "Copy";
          }, 1600);
        }
      });
    });
  }

  function initContactForm() {
    const form = $("#contactForm");
    const status = $("#formStatus");
    const submitBtn = $("#submitBtn");
    if (!form || !status || !submitBtn) return;

    const setStatus = (message, type) => {
      status.textContent = message;
      status.classList.remove("is-success", "is-error");
      if (type) status.classList.add(type);
    };

    const validate = () => {
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !email || !subject || !message) {
        setStatus("Please complete all fields before sending.", "is-error");
        return false;
      }
      if (!emailOk) {
        setStatus("Enter a valid email address.", "is-error");
        return false;
      }
      if (form._gotcha && form._gotcha.value) {
        setStatus("Unable to send message.", "is-error");
        return false;
      }
      return true;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!validate()) return;

      submitBtn.classList.add("is-loading");
      submitBtn.disabled = true;
      const label = $(".btn-label", submitBtn);
      const previous = label?.textContent;
      if (label) label.textContent = "Sending...";
      setStatus("Sending your message...", null);

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });

        if (response.ok) {
          form.reset();
          setStatus("Message sent. I will get back to you soon.", "is-success");
        } else {
          setStatus("Something went wrong. Please email me directly instead.", "is-error");
        }
      } catch (_) {
        setStatus("Network error. Please email minushanimsara37@gmail.com.", "is-error");
      } finally {
        submitBtn.classList.remove("is-loading");
        submitBtn.disabled = false;
        if (label) label.textContent = previous || "Send Message";
      }
    });
  }

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.timestamp || !Array.isArray(parsed.data)) return null;
      if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
      return parsed.data;
    } catch (_) {
      return null;
    }
  }

  function writeCache(data) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data }));
    } catch (_) {}
  }

  function prioritizeRepos(repos) {
    const priority = [
      "stock-tracker",
      "LifeMate_ai",
      "MegaCityCabSystem",
      "The-Safari-Beyond-Website",
      "TechFix",
      "Emplloyee-management-system",
      "The-Gallery-Cafe-Website",
      "AeroFit"
    ];

    return [...repos].sort((a, b) => {
      const ai = priority.indexOf(a.name);
      const bi = priority.indexOf(b.name);
      const av = ai === -1 ? 999 : ai;
      const bv = bi === -1 ? 999 : bi;
      if (av !== bv) return av - bv;
      return new Date(b.updated_at) - new Date(a.updated_at);
    });
  }

  function renderRepos(repos, note) {
    const grid = $("#githubGrid");
    const status = $("#githubStatus");
    if (!grid) return;

    const filtered = prioritizeRepos(
      repos.filter((repo) => !repo.fork && repo.name !== GITHUB_USER)
    ).slice(0, 6);

    if (!filtered.length) {
      grid.innerHTML = "";
      if (status) {
        status.hidden = false;
        status.textContent = "No public repositories available right now.";
      }
      return;
    }

    grid.innerHTML = filtered
      .map((repo) => {
        const language = repo.language || "Other";
        const color = LANGUAGE_COLORS[language] || "#8b949e";
        const updated = repo.updated_at
          ? new Date(repo.updated_at).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric"
            })
          : "Unknown";

        return `
          <article class="github-card">
            <h3>${escapeHtml(repo.name)}</h3>
            <p>${escapeHtml(repo.description || "No description available.")}</p>
            <div class="github-meta">
              <span><i class="lang-dot" style="background:${color}"></i>${escapeHtml(language)}</span>
              <span>★ ${Number(repo.stargazers_count || 0)}</span>
              <span>⑂ ${Number(repo.forks_count || 0)}</span>
              <span>${escapeHtml(updated)}</span>
            </div>
            <a class="text-link" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">View Repo</a>
          </article>
        `;
      })
      .join("");

    if (status) {
      if (note) {
        status.hidden = false;
        status.textContent = note;
      } else {
        status.hidden = true;
        status.textContent = "";
      }
    }
  }

  async function initGitHub() {
    const cached = readCache();
    if (cached) {
      renderRepos(cached);
    }

    try {
      const response = await fetch(GITHUB_API, {
        headers: { Accept: "application/vnd.github+json" }
      });

      if (!response.ok) {
        throw new Error(`GitHub API ${response.status}`);
      }

      const data = await response.json();
      writeCache(data);
      renderRepos(data);
    } catch (_) {
      if (cached) {
        renderRepos(cached, "Showing recently saved repositories. Live GitHub data is temporarily unavailable.");
      } else {
        renderRepos(FALLBACK_REPOS, "Showing selected repositories. Live GitHub data is temporarily unavailable.");
      }
    }
  }

  async function boot() {
    setYear();
    initCvSlots();
    initTheme();
    initNavigation();
    initFilters();
    initModal();
    initCopyEmail();
    initContactForm();
    initGitHub();

    if (window.MNAnimations?.init) {
      await window.MNAnimations.init();
    } else {
      document.documentElement.classList.add("motion-fallback");
    }

    // Refresh ScrollTrigger after GitHub cards render
    window.setTimeout(() => window.MNAnimations?.refresh?.(), 600);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
