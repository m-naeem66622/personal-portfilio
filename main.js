/* Global state */
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);
let smootherInstance = null;

/* Split text into character spans for animations */
function splitByChar(el) {
  if (!el) return;
  const text = el.textContent.trim();
  el.textContent = "";
  const frag = document.createDocumentFragment();
  for (const ch of text.split("")) {
    const span = document.createElement("span");
    span.className = "char";
    span.textContent = ch === " " ? "\u00A0" : ch;
    frag.appendChild(span);
  }
  el.appendChild(frag);
}

/* Theme handling */
function getStoredTheme() {
  try {
    return localStorage.getItem("theme") || "";
  } catch {
    return "";
  }
}
function setStoredTheme(value) {
  try {
    localStorage.setItem("theme", value);
  } catch {}
}
function applyThemeFromStorage() {
  const theme = getStoredTheme();
  const isDark = theme
    ? theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", isDark);
  const btn = document.getElementById("theme-toggle");
  if (btn) {
    btn.setAttribute("aria-pressed", String(isDark));
    const sun = btn.querySelector(".sun");
    const moon = btn.querySelector(".moon");
    if (sun && moon) {
      sun.classList.toggle("hidden", isDark);
      moon.classList.toggle("hidden", !isDark);
    }
  }
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle("dark");
  setStoredTheme(isDark ? "dark" : "light");
  const btn = document.getElementById("theme-toggle");
  if (btn) {
    btn.setAttribute("aria-pressed", String(isDark));
    const sun = btn.querySelector(".sun");
    const moon = btn.querySelector(".moon");
    if (sun && moon) {
      sun.classList.toggle("hidden", isDark);
      moon.classList.toggle("hidden", !isDark);
    }
  }
}

/* Initialize GSAP & plugins */
function initGSAP() {
  if (typeof gsap === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, ScrollSmoother, Flip);

  const reduced = prefersReducedMotion.matches;

  // Create ScrollSmoother if motion is allowed
  if (!reduced) {
    smootherInstance = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 1.2,
      effects: true,
    });
  }

  // Hero: play intro on load, then enable scroll sequence
  initHeroIntro(reduced);
  initHeroSequence(reduced);

  // About and Work sections
  initAboutSequence(reduced);
  initWorkSection(reduced);
  initExperienceTimeline(reduced);
  initTechOrbit(reduced);
  initCasesFLIP(reduced);
  initHeroParticles(reduced);
  initSkillsSection(reduced);
  initSkillsField(reduced);

  // Header background state on scroll
  const header = document.getElementById("site-header");
  if (header) {
    ScrollTrigger.create({
      start: 10,
      onUpdate: (self) => {
        const scrolled = self.scroll() > 10;
        header.style.boxShadow = scrolled
          ? "0 10px 30px -12px rgba(2,6,23,0.12)"
          : "none";
      },
    });
  }

  // Old section reveals/other interactions kept for future sections

  // Reveal-up animation for sections
  const revealEls = gsap.utils.toArray(".reveal-up");
  revealEls.forEach((el) => {
    gsap.from(el, {
      y: 28,
      opacity: 0,
      duration: reduced ? 0.01 : 0.8,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
    });
  });

  // Floating chips gentle bob
  if (!reduced) {
    gsap.to(".floating", {
      y: 12,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      duration: 2.4,
      stagger: 0.2,
    });
  }

  // Project card tilt interaction
  const cards = document.querySelectorAll(".project-card");
  cards.forEach((card) => {
    let bounds = null;
    const reset = () =>
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.4,
        ease: "power3.out",
      });
    card.addEventListener("mouseenter", () => {
      bounds = card.getBoundingClientRect();
      gsap.to(card, { scale: 1.02, duration: 0.3, ease: "power2.out" });
    });
    card.addEventListener("mousemove", (e) => {
      if (!bounds) bounds = card.getBoundingClientRect();
      const cx = bounds.left + bounds.width / 2;
      const cy = bounds.top + bounds.height / 2;
      const dx = (e.clientX - cx) / (bounds.width / 2);
      const dy = (e.clientY - cy) / (bounds.height / 2);
      const rotX = dy * -8;
      const rotY = dx * 8;
      gsap.to(card, {
        rotateX: rotX,
        rotateY: rotY,
        transformPerspective: 800,
        duration: 0.2,
      });
    });
    card.addEventListener("mouseleave", reset);
    card.addEventListener("click", () => {
      gsap.fromTo(
        card,
        { scale: 1.02 },
        { scale: 1.0, duration: 0.2, ease: "power1.inOut" }
      );
    });
  });
}

/* Skills grid animations + hover tilt */
function initSkillsSection(reduced) {
  const section = document.getElementById("skills");
  if (!section || typeof gsap === "undefined") return;
  const cards = section.querySelectorAll(".skill-card");
  if (!cards.length) return; // legacy grid support only

  // reveal
  gsap.from(cards, {
    opacity: 0,
    scale: reduced ? 1 : 0.8,
    y: reduced ? 0 : 16,
    duration: reduced ? 0.01 : 0.7,
    ease: "power2.out",
    stagger: 0.05,
    scrollTrigger: { trigger: section, start: "top 75%" },
  });

  // tilt hover
  cards.forEach((card) => {
    let bounds = null;
    const reset = () =>
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.3,
        ease: "power2.out",
      });
    card.addEventListener("mouseenter", () => {
      bounds = card.getBoundingClientRect();
    });
    card.addEventListener("mousemove", (e) => {
      if (!bounds) bounds = card.getBoundingClientRect();
      const cx = bounds.left + bounds.width / 2;
      const cy = bounds.top + bounds.height / 2;
      const dx = (e.clientX - cx) / (bounds.width / 2);
      const dy = (e.clientY - cy) / (bounds.height / 2);
      gsap.to(card, {
        rotateX: dy * -6,
        rotateY: dx * 6,
        transformPerspective: 600,
        duration: 0.2,
      });
    });
    card.addEventListener("mouseleave", reset);
  });
}

/* Interactive Skills Field (physics + mouse repel) */
let skillsFieldCtx = null;
function initSkillsField(reduced) {
  const field = document.getElementById("skills-field");
  if (!field) return;
  if (reduced) return; // keep static

  // Configurable parameters (override via window.SKILLS_CONFIG)
  const wc = (typeof window !== "undefined" && window.SKILLS_CONFIG) || {};
  const cfg = {
    baseSpeed: wc.baseSpeed ?? 0.55,
    scrollBoost: wc.scrollBoost ?? 0.5,
    damping: wc.damping ?? 0.968,
    maxSpeed: wc.maxSpeed ?? 5,
    separationStrength: wc.separationStrength ?? 0.0025,
    sepGap: wc.sepGap ?? 8,
    pointerRadius: wc.pointerRadius ?? 180,
    pointerForce: wc.pointerForce ?? -0.00022,
    restitution: wc.restitution ?? 0.92,
    wallRestitution: wc.wallRestitution ?? 0.9,
    inertiaGain: wc.inertiaGain ?? 0.002,
    inertiaDamping: wc.inertiaDamping ?? 0.9,
    inertiaAlign: wc.inertiaAlign ?? 0.65,
  };

  const tokens = Array.from(field.querySelectorAll(".skill-token"));
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  // lines canvas behind tokens
  const linesCanvas = document.createElement("canvas");
  linesCanvas.style.position = "absolute";
  linesCanvas.style.inset = "0";
  linesCanvas.style.pointerEvents = "none";
  field.insertBefore(linesCanvas, field.firstChild);
  const linesCtx = linesCanvas.getContext("2d");
  const bounds = () => field.getBoundingClientRect();
  let w = 0,
    h = 0;
  const pointer = { x: 0, y: 0, active: false };
  let rafId = null;
  let speedMul = cfg.baseSpeed;

  const nodes = tokens.map((el) => ({
    el,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rad: 36,
  }));

  const resize = () => {
    const r = bounds();
    w = r.width;
    h = r.height;
    nodes.forEach((n) => {
      if (!n.inited) {
        n.x = Math.random() * w;
        n.y = Math.random() * h;
        n.vx = (Math.random() - 0.5) * 0.18;
        n.vy = (Math.random() - 0.5) * 0.18;
        n.inited = true;
      }
      const bw = n.el.offsetWidth || 70;
      const bh = n.el.offsetHeight || 28;
      n.rad = Math.max(bw, bh) * 0.5;
    });
    const cw = Math.max(1, Math.floor(w * DPR));
    const ch = Math.max(1, Math.floor(h * DPR));
    if (linesCanvas.width !== cw || linesCanvas.height !== ch) {
      linesCanvas.width = cw;
      linesCanvas.height = ch;
      linesCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
  };
  resize();
  window.addEventListener("resize", resize);

  let inertiaVy = 0;

  const update = () => {
    tokens.forEach((el) => {
      el.style.willChange = "transform";
    });

    for (const n of nodes) {
      // scroll inertia impulse: blend vertical impulse with current direction
      const imp = inertiaVy;
      if (imp !== 0) {
        const sp = Math.hypot(n.vx, n.vy);
        const ux = sp > 1e-4 ? n.vx / sp : 0;
        const uy = sp > 1e-4 ? n.vy / sp : imp > 0 ? 1 : -1;
        const align = cfg.inertiaAlign;
        const mixX = align * ux * Math.abs(imp) * Math.sign(imp);
        const mixY =
          (1 - align) * imp + align * uy * Math.abs(imp) * Math.sign(imp);
        n.vx += mixX;
        n.vy += mixY;
      }

      // repulsion from pointer
      if (pointer.active) {
        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const d2 = dx * dx + dy * dy;
        const R = cfg.pointerRadius * DPR;
        if (d2 < R * R) {
          const f = cfg.pointerForce * (R * R - d2);
          n.vx += f * dx;
          n.vy += f * dy;
        }
      }

      // integrate
      n.vx *= cfg.damping;
      n.vy *= cfg.damping;

      // cap maximum speed
      const maxSpeed = cfg.maxSpeed;
      const sp2 = n.vx * n.vx + n.vy * n.vy;
      if (sp2 > maxSpeed * maxSpeed) {
        const s = Math.sqrt(sp2);
        n.vx = (n.vx / s) * maxSpeed;
        n.vy = (n.vy / s) * maxSpeed;
      }
      n.x += n.vx * speedMul;
      n.y += n.vy * speedMul;

      // wall bounce (elastic)
      const e = cfg.wallRestitution;
      if (n.x < n.rad) {
        n.x = n.rad;
        n.vx = Math.abs(n.vx) * e;
      }
      if (n.x > w - n.rad) {
        n.x = w - n.rad;
        n.vx = -Math.abs(n.vx) * e;
      }
      if (n.y < n.rad) {
        n.y = n.rad;
        n.vy = Math.abs(n.vy) * e;
      }
      if (n.y > h - n.rad) {
        n.y = h - n.rad;
        n.vy = -Math.abs(n.vy) * e;
      }

      n.el.style.transform = `translate3d(${n.x}px, ${n.y}px, 0)`;
    }
    // draw connection lines after positions/collisions
    linesCtx.clearRect(0, 0, w, h);
    const maxD = wc.linkDist ?? 180;
    const baseOpacity = wc.linkOpacity ?? 0.35;
    const baseWidth = wc.linkWidth ?? 1;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i],
          b = nodes[j];
        const ax = a.x + (a.hw || a.rad);
        const ay = a.y + (a.hh || a.rad);
        const bx = b.x + (b.hw || b.rad);
        const by = b.y + (b.hh || b.rad);
        const dx = bx - ax,
          dy = by - ay;
        const d2 = dx * dx + dy * dy;
        if (d2 < maxD * maxD) {
          const d = Math.sqrt(d2);
          const t = 1 - d / maxD;
          const alpha = Math.max(0, Math.min(1, t)) * baseOpacity;
          if (alpha > 0.01) {
            linesCtx.strokeStyle = `rgba(148,163,184,${alpha})`;
            linesCtx.lineWidth = Math.max(0.5, baseWidth * (0.5 + 0.5 * t));
            linesCtx.beginPath();
            linesCtx.moveTo(ax, ay);
            linesCtx.lineTo(bx, by);
            linesCtx.stroke();
          }
        }
      }
    }

    // decay inertia
    inertiaVy *= cfg.inertiaDamping;
    // elastic collisions between tokens (equal mass)
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i],
          b = nodes[j];
        const dx = b.x - a.x,
          dy = b.y - a.y;
        const d2 = dx * dx + dy * dy;
        const minDist = a.rad + b.rad + cfg.sepGap;
        if (d2 > 0 && d2 < minDist * minDist) {
          const d = Math.sqrt(d2) || 1;
          const nx = dx / d,
            ny = dy / d;
          // position correction (resolve penetration)
          const overlap = (minDist - d) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
          // relative velocity along normal
          const rvx = a.vx - b.vx;
          const rvy = a.vy - b.vy;
          const velN = rvx * nx + rvy * ny;
          if (velN < 0) {
            const jImp = (-(1 + cfg.restitution) * velN) / 2; // equal mass
            const jx = jImp * nx,
              jy = jImp * ny;
            a.vx -= jx;
            a.vy -= jy;
            b.vx += jx;
            b.vy += jy;
          }
        }
      }
    }

    rafId = requestAnimationFrame(update);
  };
  rafId = requestAnimationFrame(update);

  const onMove = (e) => {
    const r = bounds();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  };
  const host = document.getElementById("skills") || field;
  host.addEventListener("mousemove", onMove);
  host.addEventListener("mouseleave", () => (pointer.active = false));

  // Speed up when section is scrolled
  const st = ScrollTrigger.create({
    trigger: host,
    start: "top 80%",
    end: "bottom 20%",
    onUpdate: (self) => {
      const v = typeof self.getVelocity === "function" ? self.getVelocity() : 0;
      inertiaVy += (cfg.inertiaGain ?? 0.002) * v;
    },
  });

  skillsFieldCtx = {
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      host.removeEventListener("mousemove", onMove);
      st.kill();
    },
  };

  if (typeof window !== "undefined") {
    window.SKILLS_API = window.SKILLS_API || {
      getConfig: () => ({ ...cfg }),
      setConfig: (partial) => {
        window.SKILLS_CONFIG = { ...(window.SKILLS_CONFIG || {}), ...partial };
      },
    };
  }
}

/* Navigation smooth scroll */
function initNavigation() {
  const headerHeight =
    document.getElementById("site-header")?.offsetHeight || 0;
  const links = document.querySelectorAll('a[href^="#"]');
  links.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      if (smootherInstance) {
        smootherInstance.scrollTo(target, true, "top top");
      } else if (typeof gsap !== "undefined") {
        gsap.to(window, {
          duration: 1.0,
          ease: "power2.out",
          scrollTo: { y: target, offsetY: headerHeight + 8 },
        });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      const mobileNav = document.getElementById("mobile-nav");
      const menuBtn = document.getElementById("menu-btn");
      if (mobileNav && menuBtn && !mobileNav.classList.contains("hidden")) {
        mobileNav.classList.add("hidden");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  });
}

/* Mobile menu */
function initMobileMenu() {
  const btn = document.getElementById("menu-btn");
  const panel = document.getElementById("mobile-nav");
  if (!btn || !panel) return;
  btn.addEventListener("click", () => {
    const expanded = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!expanded));
    panel.classList.toggle("hidden", expanded);
  });
}

/* Contact form basic validation */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (!form || !status) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name || !email || !message) {
      status.textContent = "Please complete all fields.";
      status.style.color = "rgb(239, 68, 68)";
      return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      status.textContent = "Please enter a valid email address.";
      status.style.color = "rgb(239, 68, 68)";
      return;
    }
    status.textContent = "Thanks! I will get back to you soon.";
    status.style.color = "rgb(34, 197, 94)";
    form.reset();
  });
}

/* Init on DOM ready */
document.addEventListener("DOMContentLoaded", () => {
  applyThemeFromStorage();
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

  const y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  initMobileMenu();
  initNavigation();
  initGSAP();
});

// React to prefers-reduced-motion changes
prefersReducedMotion.addEventListener("change", () => {
  // Reload animations to respect new preference
  ScrollTrigger?.getAll().forEach((st) => st.kill());
  smootherInstance?.kill();
  smootherInstance = null;
  initGSAP();
});

/* Build and run the pinned hero sequence */
function initHeroSequence(reduced) {
  const hero = document.querySelector("#hero");
  if (!hero || typeof gsap === "undefined") return;

  // Reduced motion fallback: quick fades, no pinning
  if (reduced) {
    gsap.set(".hero-visual", { clipPath: "inset(0% 0% 0% 0%)" });
    gsap.from(hero, { opacity: 0, duration: 0.6, ease: "power2.out" });
    gsap.from(".hero-sub", {
      opacity: 0,
      y: 10,
      duration: 0.5,
      ease: "power2.out",
      delay: 0.1,
    });
    return;
  }

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      id: "hero-scroll",
      trigger: hero,
      start: "top top",
      end: "bottom top",
      scrub: 0.6,
      pin: false,
      anticipatePin: 0,
    },
  });

  // Layered parallax for blobs (data-speed)
  const layers = hero.querySelectorAll("[data-speed]");
  layers.forEach((el) => {
    const speed = parseFloat(el.getAttribute("data-speed") || "1");
    tl.to(el, { y: -120 * speed, ease: "none" }, 0);
  });

  // Scroll cue fades out
  tl.to(
    ".scroll-indicator",
    { opacity: 0, y: 10, duration: 0.2, ease: "power1.out" },
    0.1
  );
}

/* Non-scrub intro for hero at page load */
function initHeroIntro(reduced) {
  const hero = document.querySelector("#hero");
  if (!hero || typeof gsap === "undefined") return;
  if (reduced) {
    gsap.set(".hero-visual", { clipPath: "inset(0% 0% 0% 0%)" });
    gsap.set([".hero-title", ".hero-sub"], {
      clearProps: "all",
      opacity: 1,
      y: 0,
    });
    return;
  }
  // Ensure split once
  hero.querySelectorAll("[data-split]").forEach((el) => {
    if (!el.querySelector(".char")) splitByChar(el);
  });
  // Hard set initial states to avoid flicker before first frame
  const chars = hero.querySelectorAll(".hero-title .char");
  gsap.set([".hero-title", ".hero-sub"], { opacity: 0, y: 20 });
  gsap.set(chars, {
    yPercent: 120,
    rotateX: -25,
    opacity: 0,
    transformOrigin: "50% 100%",
  });
  gsap.set(".hero-visual", { clipPath: "inset(0% 100% 0% 0%)" });
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.from("header", { y: -30, opacity: 0, duration: 0.5 })
    .to(".hero-title", { opacity: 1, y: 0, duration: 0.6 }, "-=0.2")
    .to(
      chars,
      {
        yPercent: 0,
        rotateX: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.015,
      },
      "-=0.3"
    )
    .to(".hero-sub", { opacity: 1, y: 0, duration: 0.5 }, "-=0.4")
    .to(
      ".hero-visual",
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.0, ease: "power3.out" },
      "-=0.6"
    );
}

/* Hero particles */
let heroParticles = null;
function initHeroParticles(reduced) {
  const canvas = document.getElementById("hero-particles");
  if (!canvas) return;
  if (reduced) {
    canvas.remove();
    return;
  }

  const ctx = canvas.getContext("2d");
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0,
    height = 0,
    rafId = null;
  const particles = [];
  const NUM = 120;
  const pointer = { x: 0, y: 0, active: false };
  let speedMul = 1;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.floor(rect.width * DPR);
    height = Math.floor(rect.height * DPR);
    canvas.width = width;
    canvas.height = height;
  };
  resize();
  window.addEventListener("resize", resize);

  // init
  particles.length = 0;
  for (let i = 0; i < NUM; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: 1 + Math.random() * 2.5,
      h: Math.floor(180 + Math.random() * 120),
    });
  }

  const render = () => {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.x += p.vx * speedMul;
      p.y += p.vy * speedMul;
      if (pointer.active) {
        const dx = pointer.x - p.x,
          dy = pointer.y - p.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 120 * DPR * (120 * DPR)) {
          const f = -0.0008 * d2;
          p.vx += f * dx;
          p.vy += f * dy;
        }
      }
      if (p.x < 0) p.x = width;
      else if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      else if (p.y > height) p.y = 0;
      ctx.fillStyle = `hsla(${p.h},75%,65%,0.65)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    rafId = requestAnimationFrame(render);
  };
  rafId = requestAnimationFrame(render);

  // mouse
  const onMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - rect.left) * DPR;
    pointer.y = (e.clientY - rect.top) * DPR;
    pointer.active = true;
  };
  canvas.addEventListener("mousemove", onMove);
  canvas.addEventListener("mouseleave", () => (pointer.active = false));

  // tie speed to hero scroll progress
  const st = ScrollTrigger.getById("hero-pin");
  if (st) {
    st.animation?.eventCallback("onUpdate", () => {
      const p = st.progress || 0;
      speedMul = 1 + p * 1.5;
    });
  }

  heroParticles = {
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onMove);
    },
  };
}

/* About: pinned scrollytelling, split text, counters, FLIP tags */
function initAboutSequence(reduced) {
  const about = document.querySelector("#about");
  if (!about || typeof gsap === "undefined") return;

  // split heading lines
  about.querySelectorAll("[data-split]").forEach((el) => splitByChar(el));

  // counters setup
  const nums = about.querySelectorAll(".about-stats .num");
  const countTweens = [];

  if (reduced) {
    gsap.from(about, { opacity: 0, duration: 0.5 });
    nums.forEach((el) => {
      el.textContent = el.getAttribute("data-count") || "0";
    });
  } else {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: about,
        start: "top top",
        end: "+=1400",
        scrub: 1,
        pin: true,
      },
    });

    const chars = about.querySelectorAll(".about-title .char");
    if (chars.length) {
      tl.from(
        chars,
        {
          yPercent: 120,
          opacity: 0,
          rotateX: -25,
          transformOrigin: "50% 100%",
          stagger: { each: 0.015, from: "start" },
          duration: 0.8,
          ease: "power3.out",
        },
        0
      );
    }

    // copy reveal
    tl.from(
      ".about-copy",
      { opacity: 0, y: 20, duration: 0.6, ease: "power2.out" },
      0.15
    );

    // counters animate
    nums.forEach((el, i) => {
      const target = parseFloat(el.getAttribute("data-count") || "0");
      const obj = { val: 0 };
      countTweens.push(
        gsap.to(obj, {
          val: target,
          duration: 1,
          ease: "power1.out",
          onUpdate: () => {
            el.textContent = Math.round(obj.val);
          },
          scrollTrigger: { trigger: el, start: "top 80%" },
        })
      );
    });

    // tags pop in
    tl.from(
      "#tag-grid .tag",
      {
        opacity: 0,
        scale: 0.6,
        y: 16,
        stagger: 0.05,
        duration: 0.5,
        ease: "back.out(1.7)",
      },
      0.25
    );
  }

  // FLIP filters
  const grid = document.getElementById("tag-grid");
  const filters = about.querySelectorAll(".tag-filter");
  if (grid && filters.length) {
    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        filters.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const state = Flip.getState("#tag-grid .tag");
        const f = btn.getAttribute("data-filter") || "all";
        grid.querySelectorAll(".tag").forEach((tag) => {
          const group = tag.getAttribute("data-group") || "";
          const show = f === "all" || group === f;
          tag.style.display = show ? "inline-flex" : "none";
        });
        Flip.from(state, {
          duration: 0.5,
          ease: "power2.out",
          absolute: true,
          stagger: 0.02,
        });
      });
    });
  }
}

/* Work: horizontal pinned gallery */
function initWorkSection(reduced) {
  const section = document.getElementById("work");
  const track = document.getElementById("work-track");
  if (!section || !track || typeof gsap === "undefined") return;

  if (reduced) return; // no special treatment for reduced motion

  const setup = () => {
    const totalWidth = track.scrollWidth;
    const vw = window.innerWidth;
    const scrollDist = Math.max(0, totalWidth - vw);

    // reset any prior ScrollTrigger
    ScrollTrigger.getById("work-pin")?.kill();
    gsap.set(track, { x: 0 });

    gsap.to(track, {
      x: -scrollDist,
      ease: "none",
      scrollTrigger: {
        id: "work-pin",
        trigger: section,
        start: "top top",
        end: `+=${scrollDist}`,
        scrub: 1,
        pin: true,
        invalidateOnRefresh: true,
      },
    });
  };

  setup();
  ScrollTrigger.addEventListener("refreshInit", setup);
}

/* Experience timeline */
function initExperienceTimeline(reduced) {
  const section = document.getElementById("experience");
  if (!section || typeof gsap === "undefined") return;
  const steps = section.querySelectorAll(".exp-step");
  const line = section.querySelector(".exp-line-progress");
  if (reduced) {
    steps.forEach((s) => s.classList.add("active"));
    if (line) line.style.height = "100%";
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: `+=${steps.length * 600}`,
      scrub: 1,
      pin: true,
    },
  });

  // Progress line grows
  if (line) tl.to(line, { height: "100%", ease: "none" }, 0);
  // Steps reveal
  steps.forEach((step, i) => {
    tl.from(
      step,
      { opacity: 0, y: 24, duration: 0.6, ease: "power2.out" },
      i * 0.3 + 0.05
    );
    tl.call(
      () => {
        steps.forEach((s) => s.classList.remove("active"));
        step.classList.add("active");
      },
      [],
      i * 0.3 + 0.05
    );
  });
}

/* Tech Orbit */
let orbitTL = null;
function initTechOrbit(reduced) {
  const section = document.getElementById("orbit");
  if (!section || typeof gsap === "undefined") return;
  const r1 = section.querySelector(".orbit-ring.r1");
  const r2 = section.querySelector(".orbit-ring.r2");
  if (reduced) return;

  orbitTL?.kill();
  orbitTL = gsap.timeline({ repeat: -1, defaults: { ease: "none" } });
  if (r1) orbitTL.to(r1, { rotate: 360, duration: 60 }, 0);
  if (r2) orbitTL.to(r2, { rotate: -360, duration: 90 }, 0);

  // pause on hover
  section.addEventListener("mouseenter", () => orbitTL?.pause());
  section.addEventListener("mouseleave", () => orbitTL?.resume());
}

/* Cases FLIP overlays */
let caseOverlay = null;
function ensureCaseOverlay() {
  if (caseOverlay) return caseOverlay;
  const el = document.createElement("div");
  el.className = "case-overlay";
  el.innerHTML =
    '<div class="case-content"><button class="case-close">Close</button><div class="case-body"></div></div>';
  document.body.appendChild(el);
  caseOverlay = el;
  return el;
}

function initCasesFLIP(reduced) {
  const grid = document.querySelector(".cases-grid");
  if (!grid || typeof gsap === "undefined") return;
  if (reduced) return; // simple click-through could be added

  grid.querySelectorAll(".case-card").forEach((card) => {
    card.addEventListener("click", () => {
      const overlay = ensureCaseOverlay();
      const body = overlay.querySelector(".case-body");
      const close = overlay.querySelector(".case-close");
      const state = Flip.getState(card);
      overlay.classList.add("active");
      body.innerHTML = "";
      body.appendChild(card);
      Flip.from(state, {
        duration: 0.6,
        ease: "power2.inOut",
        absolute: true,
        nested: true,
      });
      close.onclick = () => {
        const backState = Flip.getState(card);
        grid.appendChild(card);
        overlay.classList.remove("active");
        Flip.from(backState, {
          duration: 0.5,
          ease: "power2.out",
          absolute: true,
          nested: true,
        });
      };
    });
  });
}
