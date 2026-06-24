/* ════════════════════════════════════════════════════════════
   JIVA Technologies — interactions
   ════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ---- Nav: shrink/blur on scroll ---- */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile menu ---- */
  const menuBtn = document.getElementById("navMenu");
  const links = document.querySelector(".nav__links");
  menuBtn.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    })
  );

  /* ---- Reveal on scroll ---- */
  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => entry.target.classList.add("is-visible"), delay);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => io.observe(el));

  /* ---- Count-up stats ---- */
  const countEls = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const dur = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      const val = (target * eased).toFixed(decimals);
      el.textContent = prefix + val + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  countEls.forEach((el) => countIO.observe(el));

  /* ---- Health Index ring + number ---- */
  const bar = document.getElementById("hindexBar");
  const numEl = document.getElementById("hindexNum");
  const SCORE = 87;
  const CIRC = 2 * Math.PI * 84; // r = 84
  if (bar) {
    bar.style.strokeDasharray = CIRC;
    bar.style.strokeDashoffset = CIRC;
  }
  const ringIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (bar) bar.style.strokeDashoffset = CIRC * (1 - SCORE / 100);
        if (numEl) {
          const start = performance.now();
          const tick = (now) => {
            const p = Math.min((now - start) / 1800, 1);
            numEl.textContent = Math.round(SCORE * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
        ringIO.disconnect();
      });
    },
    { threshold: 0.4 }
  );
  const ringWrap = document.querySelector(".device-card__ring");
  if (ringWrap) ringIO.observe(ringWrap);

  /* ---- Hardware tabs ---- */
  const tabs = document.querySelectorAll(".hw-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      document.querySelectorAll(".hw-panel").forEach((panel) => {
        panel.classList.toggle("is-active", panel.id === "tab-" + target);
      });
    });
  });

  /* Respect reduced-motion for all the heavy interactive bits */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ════════ Data-viz reveal — fills bars / triggers markers on scroll ════════ */
  const vizIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-viz");
          vizIO.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.45 }
  );
  document.querySelectorAll("[data-viz]").forEach((el) => vizIO.observe(el));

  /* ════════ 3D tilt — device card + hardware, with depth parallax ════════ */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    const MAX = 9; // degrees
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const depthEls = el.querySelectorAll("[data-depth]");
      let raf = null,
        tx = 0,
        ty = 0;
      const apply = () => {
        raf = null;
        el.style.transform = `rotateX(${(-ty * MAX).toFixed(2)}deg) rotateY(${(tx * MAX).toFixed(2)}deg)`;
        depthEls.forEach((d) => {
          const z = parseFloat(d.dataset.depth) || 0;
          d.style.transform = `translateZ(${z}px) translate(${(tx * z * 0.6).toFixed(1)}px, ${(ty * z * 0.6).toFixed(1)}px)`;
        });
      };
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5;
        ty = (e.clientY - r.top) / r.height - 0.5;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      el.addEventListener("pointerleave", () => {
        tx = ty = 0;
        el.style.transform = "rotateX(0) rotateY(0)";
        depthEls.forEach((d) => {
          const z = parseFloat(d.dataset.depth) || 0;
          d.style.transform = `translateZ(${z}px)`;
        });
      });
    });
  }

  /* ════════ Living hero canvas — biometric node field ════════ */
  (function heroField() {
    const canvas = document.getElementById("heroCanvas");
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d");
    const hero = document.getElementById("hero");
    let w = 0,
      h = 0,
      dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];
    let mouse = { x: -9999, y: -9999 };
    let running = true;
    const CYAN = "190, 215, 235";
    const GLOW = "120, 220, 235";

    function size() {
      const r = hero.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(90, Math.round((w * h) / 16000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.6 + 0.7,
      }));
    }

    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        // gentle pull toward cursor
        const dxm = mouse.x - p.x,
          dym = mouse.y - p.y,
          dm = Math.hypot(dxm, dym);
        if (dm < 150) {
          p.x += (dxm / dm) * 0.4;
          p.y += (dym / dm) * 0.4;
        }
        // links
        for (let j = i + 1; j < nodes.length; j++) {
          const q = nodes[j];
          const dx = p.x - q.x,
            dy = p.y - q.y,
            d = Math.hypot(dx, dy);
          if (d < 124) {
            ctx.strokeStyle = `rgba(${CYAN}, ${0.16 * (1 - d / 124)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        // node
        const lit = dm < 150;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + (lit ? 0.8 : 0), 0, Math.PI * 2);
        ctx.fillStyle = lit ? `rgba(${GLOW}, .95)` : `rgba(${CYAN}, .5)`;
        if (lit) {
          ctx.shadowColor = `rgba(${GLOW}, .8)`;
          ctx.shadowBlur = 8;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      requestAnimationFrame(frame);
    }

    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("pointerleave", () => {
      mouse.x = mouse.y = -9999;
    });
    window.addEventListener("resize", size, { passive: true });

    // pause when hero scrolled out of view (saves CPU)
    new IntersectionObserver((es) => {
      es.forEach((e) => {
        const wasRunning = running;
        running = e.isIntersecting;
        if (running && !wasRunning) frame();
      });
    }).observe(hero);

    size();
    frame();
  })();
})();
