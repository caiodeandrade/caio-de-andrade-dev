// ═══════════════════════════════════════════════════════════════════════════
// Caio Andrade · Portfolio — interações e animações
// GSAP + ScrollTrigger + Lenis vêm por <script> (globais). Se algum CDN falhar,
// o site continua funcionando sem as animações.
// ═══════════════════════════════════════════════════════════════════════════

const { gsap, ScrollTrigger, Lenis } = window;
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const HAS_GSAP = Boolean(gsap && ScrollTrigger);

if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger);

const DARK_ZONES = ".section--dark, [data-hero]";

let lenis = null;
let grid = null;

// ── UTIL: dividir texto em palavras/letras (preserva <em>) ─────────────────

function split(el, mode = "words") {
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.append(document.createTextNode(" "));
            return;
          }
          const word = document.createElement("span");
          word.className = "sw";
          if (mode === "chars") {
            [...part].forEach((ch) => {
              const c = document.createElement("span");
              c.className = "sc";
              const inner = document.createElement("span");
              inner.className = "si";
              inner.textContent = ch;
              c.append(inner);
              word.append(c);
            });
          } else {
            const inner = document.createElement("span");
            inner.className = "si";
            inner.textContent = part;
            word.append(inner);
          }
          frag.append(word);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
        walk(child);
      }
    });
  };
  // normaliza espaços/quebras do HTML
  el.innerHTML = el.innerHTML.replace(/\s+/g, " ").trim();
  walk(el);
  return [...el.querySelectorAll(".si")];
}

// ── RELÓGIO SÃO PAULO ──────────────────────────────────────────────────────

function initClock() {
  const el = document.querySelector("[data-clock]");
  if (!el) return;
  const fmt = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
  const update = () => (el.textContent = fmt.format(new Date()));
  update();
  setInterval(update, 15_000);
}

// ── SMOOTH SCROLL ──────────────────────────────────────────────────────────

function initLenis() {
  if (REDUCED || !Lenis || !HAS_GSAP) return;
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

function scrollToTarget(target) {
  if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else (typeof target === "number" ? window.scrollTo({ top: target, behavior: "smooth" }) : target.scrollIntoView({ behavior: "smooth" }));
}

function initAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id === "#top" ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(target);
    });
  });
}

// ── PRELOADER ──────────────────────────────────────────────────────────────

function runLoader() {
  return new Promise((resolve) => {
    const loader = document.querySelector("[data-loader]");
    if (!loader || REDUCED || !HAS_GSAP) {
      loader?.remove();
      resolve();
      return;
    }

    const log = loader.querySelector("[data-loader-log]");
    const fill = loader.querySelector("[data-loader-fill]");
    const pct = loader.querySelector("[data-loader-pct]");
    const term = loader.querySelector(".loader__term");

    const lines = [
      ['<span class="cmd"><b>$</b> flutter run --release</span>', 0],
      ["Resolving dependencies…", 0.35],
      ["Compiling lib/main.dart…", 0.75],
      ["Launching portfolio on Chrome…", 1.15],
      ['<span class="ok">✓</span> Built in 1.6s — bem-vindo.', 1.6],
    ];
    lines.forEach(([html, at]) =>
      gsap.delayedCall(at, () => {
        log.querySelector(".caret")?.remove();
        log.insertAdjacentHTML("beforeend", `<div>${html} <span class="caret"></span></div>`);
      })
    );

    const progress = { v: 0 };
    gsap.timeline()
      .to(progress, {
        v: 1,
        duration: 1.7,
        ease: "power2.inOut",
        onUpdate: () => {
          fill.style.transform = `scaleX(${progress.v})`;
          pct.textContent = `${Math.round(progress.v * 100)}%`;
        },
      })
      .to(term, { scale: 0.96, opacity: 0, duration: 0.45, ease: "power3.in" }, "+=0.25")
      .to(loader, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.9,
        ease: "expo.inOut",
        onComplete: () => loader.remove(),
      }, "-=0.1")
      .add(() => resolve(), "-=0.6"); // começa a intro do hero antes do loader sair por completo
  });
}

// ── HERO INTRO ─────────────────────────────────────────────────────────────

function heroIntro() {
  document.body.classList.remove("is-loading");
  lenis?.start();
  grid?.intro();
  initRotator();

  if (!HAS_GSAP || REDUCED) return;

  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.from("[data-hero-line]", { yPercent: 110, rotate: 2, duration: 1.4, stagger: 0.12 })
    .from("[data-hero-fade]", { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, 0.3)
    .from(".hero__bottom", { borderTopColor: "rgba(241,239,233,0)", duration: 1.2 }, 0.5)
    .from(".nav > *", { y: -16, opacity: 0, duration: 1, stagger: 0.08 }, 0.3);
}

// Palavra que alterna no título do hero
function initRotator() {
  const root = document.querySelector("[data-rotator]");
  if (!root || REDUCED) return;
  const words = [...root.querySelectorAll(".rotator__word")];
  let i = 0;
  setInterval(() => {
    const current = words[i];
    i = (i + 1) % words.length;
    current.classList.remove("is-active");
    current.classList.add("is-leaving");
    words[i].classList.remove("is-leaving");
    words[i].classList.add("is-active");
    setTimeout(() => current.classList.remove("is-leaving"), 700);
  }, 2200);
}

// ── SCROLL ANIMATIONS ──────────────────────────────────────────────────────

function initScrollAnimations() {
  if (!HAS_GSAP || REDUCED) return;

  // Hero: conteúdo afunda e some ao rolar
  gsap.to(".hero__inner", {
    yPercent: 18,
    opacity: 0.2,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });


  // Títulos de seção: palavras sobem de dentro da máscara
  document.querySelectorAll("[data-split-words]").forEach((el) => {
    const words = split(el, "words");
    gsap.from(words, {
      yPercent: 110,
      duration: 1.2,
      stagger: 0.06,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  // Sobre: marca-texto laranja passa sob os trechos destacados
  // (depois do split, que recria os elementos do título)
  document.querySelectorAll("[data-mark]").forEach((mark) => {
    ScrollTrigger.create({
      trigger: mark,
      start: "top 75%",
      once: true,
      onEnter: () => mark.classList.add("is-on"),
    });
  });

  // Reveals genéricos
  gsap.set("[data-reveal]", { opacity: 0, y: 48 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 90%",
    once: true,
    onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1.1, stagger: 0.09, ease: "expo.out", overwrite: true }),
  });

  // Contadores
  document.querySelectorAll("[data-count-to]").forEach((el) => {
    const to = Number(el.dataset.countTo);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: to,
      duration: 1.8,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%" },
      onUpdate: () => (el.textContent = Math.round(obj.v)),
    });
  });

  // Linha de progresso da trajetória
  gsap.to("[data-timeline-progress]", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { trigger: "[data-timeline]", start: "top 75%", end: "bottom 60%", scrub: true },
  });

  // Contato: letras sobem e passam de contorno para preenchidas
  const contactTitle = document.querySelector("[data-contact-title]");
  if (contactTitle) {
    const chars = split(contactTitle, "chars");
    gsap.from(chars, {
      yPercent: 110,
      duration: 1.3,
      stagger: 0.035,
      ease: "expo.out",
      scrollTrigger: { trigger: contactTitle, start: "top 90%" },
    });
    gsap.to(chars, {
      color: (i, el) => (el.closest("em") ? "#ff4f1f" : "#f3f4f6"),
      webkitTextStrokeColor: "rgba(243,244,246,0)",
      stagger: 0.05,
      ease: "none",
      scrollTrigger: { trigger: contactTitle, start: "top 85%", end: "bottom 65%", scrub: true },
    });
  }

  // Nav muda de cor sobre seções escuras
  const nav = document.querySelector("[data-nav]");
  ScrollTrigger.create({
    start: 40,
    end: "max",
    onToggle: (self) => nav.classList.toggle("is-scrolled", self.isActive),
  });
  document.querySelectorAll(DARK_ZONES).forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: "top 44px",
      end: "bottom 44px",
      onToggle: () => nav.classList.toggle("is-on-dark", menuOpen || isNavOverDark()),
    });
  });
  nav.classList.toggle("is-on-dark", isNavOverDark());
}

// ── MARQUEE (reage à velocidade do scroll) ─────────────────────────────────

function initMarquee() {
  const track = document.querySelector("[data-marquee]");
  if (!track || !HAS_GSAP || REDUCED) return;

  const group = track.querySelector(".marquee__group");
  let x = 0;
  let dir = -1;
  let boost = 0;

  ScrollTrigger.create({
    trigger: ".marquee",
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => {
      dir = self.direction === 1 ? -1 : 1;
      boost = Math.min(Math.abs(self.getVelocity()) / 120, 18);
    },
  });

  gsap.ticker.add((_, delta) => {
    const w = group.offsetWidth;
    if (!w) return;
    boost *= 0.94;
    x += dir * (0.6 + boost) * (delta / 16.67);
    if (x <= -w) x += w;
    if (x > 0) x -= w;
    track.style.transform = `translate3d(${x}px,0,0)`;
  });
}

// ── MENU ───────────────────────────────────────────────────────────────────

let menuTl = null;
let menuOpen = false;

function initMenu() {
  const toggle = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  if (!toggle || !menu || !HAS_GSAP) return;

  menuTl = gsap.timeline({ paused: true })
    .set(menu, { visibility: "visible" })
    .fromTo(menu, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.inOut" })
    .from(menu.querySelectorAll(".menu__txt"), { yPercent: 110, duration: 0.9, stagger: 0.06, ease: "expo.out" }, 0.35)
    .from(menu.querySelectorAll(".menu__links a"), { borderColor: "rgba(243,244,246,0)", duration: 0.6, stagger: 0.06 }, 0.35)
    .from(menu.querySelector(".menu__foot"), { opacity: 0, y: 12, duration: 0.6 }, 0.6);

  toggle.addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));
  window.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());
}

function openMenu() {
  if (!menuTl) return;
  menuOpen = true;
  menuTl.timeScale(1).play();
  lenis?.stop();
  syncMenuUi();
}

function closeMenu() {
  if (!menuTl || !menuOpen) return;
  menuOpen = false;
  menuTl.timeScale(1.6).reverse();
  lenis?.start();
  syncMenuUi();
}

function syncMenuUi() {
  const toggle = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  toggle.setAttribute("aria-expanded", String(menuOpen));
  menu.setAttribute("aria-hidden", String(!menuOpen));
  toggle.querySelector("[data-menu-label]").textContent = menuOpen ? "Fechar" : "Menu";
  document.querySelector("[data-nav]").classList.toggle("is-menu-open", menuOpen);
  document.querySelector("[data-nav]").classList.toggle("is-on-dark", menuOpen || isNavOverDark());
}

function isNavOverDark() {
  return [...document.querySelectorAll(DARK_ZONES)].some((s) => {
    const r = s.getBoundingClientRect();
    return r.top <= 44 && r.bottom >= 44;
  });
}

// ── CURSOR + BOTÕES MAGNÉTICOS ─────────────────────────────────────────────

function initCursor() {
  const cursor = document.querySelector("[data-cursor]");
  if (!cursor || !FINE_POINTER || !HAS_GSAP) return;

  const label = cursor.querySelector("[data-cursor-label]");
  const xTo = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
  const yTo = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });

  window.addEventListener("pointermove", (e) => {
    cursor.classList.add("is-visible");
    xTo(e.clientX);
    yTo(e.clientY);
  });
  document.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));

  document.addEventListener("pointerover", (e) => {
    const textTarget = e.target.closest("[data-cursor-text]");
    const hoverTarget = e.target.closest("a, button");
    cursor.classList.toggle("is-text", Boolean(textTarget));
    cursor.classList.toggle("is-hover", Boolean(hoverTarget) && !textTarget);
    label.textContent = textTarget ? textTarget.dataset.cursorText : "";
  });
}

function initMagnetic() {
  if (!FINE_POINTER || !HAS_GSAP || REDUCED) return;
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    const strength = el.classList.contains("contact__email") ? 0.18 : 0.35;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener("pointerleave", () => {
      xTo(0);
      yTo(0);
    });
  });
}

// ── COPIAR E-MAIL ──────────────────────────────────────────────────────────

function initCopyEmail() {
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    const labelEl = btn.querySelector("[data-label]") || btn;
    const defaultText = labelEl.textContent;
    btn.addEventListener("click", () => {
      const email = btn.dataset.copyEmail;
      const copy = navigator.clipboard?.writeText
        ? navigator.clipboard.writeText(email)
        : new Promise((res, rej) => {
            const ta = Object.assign(document.createElement("textarea"), { value: email, style: "position:fixed;opacity:0" });
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy") ? res() : rej();
            ta.remove();
          });

      copy
        .then(() => {
          btn.classList.add("copied");
          labelEl.textContent = "Copiado! ✓";
          setTimeout(() => {
            btn.classList.remove("copied");
            labelEl.textContent = defaultText;
          }, 2000);
        })
        .catch(() => {
          labelEl.textContent = "Erro ao copiar";
          setTimeout(() => (labelEl.textContent = defaultText), 2000);
        });
    });
  });
}

// ── ARTIGOS DO MEDIUM ──────────────────────────────────────────────────────

function formatDate(str) {
  if (!str) return "";
  const d = new Date(str);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("pt-BR", { month: "short", year: "numeric" }).replace(".", "");
}

function createArticleRow(article, i) {
  const a = document.createElement("a");
  a.className = "article-row";
  a.href = article.url;
  a.target = "_blank";
  a.rel = "noreferrer";
  a.dataset.cover = article.coverImage || "";
  a.dataset.cursorText = "Ler";

  const idx = document.createElement("span");
  idx.className = "article-row__idx mono";
  idx.textContent = `(${String(i + 1).padStart(2, "0")})`;

  const thumb = document.createElement("div");
  thumb.className = "article-row__thumb";
  if (article.coverImage) thumb.style.backgroundImage = `url('${article.coverImage}')`;

  const title = document.createElement("h3");
  title.className = "article-row__title";
  title.textContent = article.title;
  const excerpt = document.createElement("span");
  excerpt.className = "article-row__excerpt";
  excerpt.textContent = article.excerpt;
  title.append(excerpt);

  const date = document.createElement("span");
  date.className = "article-row__date mono";
  date.textContent = formatDate(article.publishedAt);

  const arrow = document.createElement("span");
  arrow.className = "article-row__arrow";
  arrow.textContent = "→";

  a.append(idx, thumb, title, date, arrow);
  return a;
}

function initArticlePreview(root) {
  const preview = document.querySelector("[data-preview]");
  const img = document.querySelector("[data-preview-img]");
  if (!preview || !FINE_POINTER || !HAS_GSAP) return;

  const xTo = gsap.quickTo(preview, "x", { duration: 0.6, ease: "power3" });
  const yTo = gsap.quickTo(preview, "y", { duration: 0.6, ease: "power3" });
  const rTo = gsap.quickTo(preview, "rotation", { duration: 0.8, ease: "power3" });
  let lastX = 0;

  root.addEventListener("pointermove", (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
    rTo(gsap.utils.clamp(-10, 10, (e.clientX - lastX) * 0.6));
    lastX = e.clientX;
  });

  let active = null;
  const show = (row) => {
    if (row === active) return;
    active = row;
    if (!row || !row.dataset.cover) {
      gsap.to(preview, { scale: 0, duration: 0.5, ease: "expo.out", overwrite: "auto" });
      return;
    }
    img.style.backgroundImage = `url('${row.dataset.cover}')`;
    gsap.to(preview, { scale: 1, duration: 0.6, ease: "expo.out", overwrite: "auto" });
  };

  let px = -1;
  let py = -1;
  window.addEventListener("pointermove", (e) => {
    px = e.clientX;
    py = e.clientY;
    show(e.target.closest?.(".article-row") || null);
  });
  // com scroll suave o conteúdo passa sob o mouse parado: reavalia o que está embaixo
  const recheck = () => px >= 0 && show(document.elementFromPoint(px, py)?.closest(".article-row") || null);
  if (lenis) lenis.on("scroll", recheck);
  else window.addEventListener("scroll", recheck, { passive: true });
}

function initMedium() {
  const root = document.querySelector("[data-medium-list]");
  if (!root) return;

  fetch("data/medium.json")
    .then((r) => {
      if (!r.ok) throw new Error();
      return r.json();
    })
    .then((articles) => {
      root.innerHTML = "";
      articles.forEach((a, i) => root.appendChild(createArticleRow(a, i)));
      initArticlePreview(root);
      if (HAS_GSAP && !REDUCED) {
        gsap.from(root.querySelectorAll(".article-row"), {
          y: 60,
          opacity: 0,
          duration: 1.1,
          stagger: 0.1,
          ease: "expo.out",
          scrollTrigger: { trigger: root, start: "top 85%" },
        });
        ScrollTrigger.refresh();
      }
    })
    .catch(() => {
      root.innerHTML = '<p class="articles__loading mono">Erro ao carregar artigos.</p>';
    });
}

// ── GRID DE PONTOS DO HERO ─────────────────────────────────────────────────
// Malha de pontos em canvas 2D: uma onda lenta percorre o grid e os pontos
// perto do cursor são empurrados para fora e acendem em laranja.

function initGrid() {
  const canvas = document.querySelector("[data-grid]");
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const hero = canvas.parentElement;
  const ACCENT = [255, 79, 31];
  const BASE = [241, 239, 233];
  const RADIUS = 170;
  const PUSH = 26;

  let w = 0;
  let h = 0;
  let dpr = 1;
  let dots = [];
  let visible = true;
  let reveal = REDUCED ? 1 : 0; // 0 → 1 durante a intro
  const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const gap = w < 760 ? 22 : 28;
    const cols = Math.ceil(w / gap) + 1;
    const rows = Math.ceil(h / gap) + 1;
    const ox = (w - (cols - 1) * gap) / 2;
    const oy = (h - (rows - 1) * gap) / 2;
    dots = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = ox + c * gap;
        const y = oy + r * gap;
        dots.push({ x, y, cx: x, cy: y, heat: 0 });
      }
    }
  }

  build();
  new ResizeObserver(build).observe(hero);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);

  if (FINE_POINTER) {
    hero.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
      if (pointer.x < -9000) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
    });
    hero.addEventListener("pointerleave", () => {
      pointer.tx = -9999;
      pointer.ty = -9999;
    });
  }

  const start = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;

    const t = (now - start) / 1000;
    if (pointer.tx < -9000) {
      pointer.x = -9999;
      pointer.y = -9999;
    } else {
      pointer.x += (pointer.tx - pointer.x) * 0.18;
      pointer.y += (pointer.ty - pointer.y) * 0.18;
    }

    ctx.clearRect(0, 0, w, h);

    // raio da revelação inicial, a partir do canto inferior esquerdo
    const maxDist = Math.hypot(w, h);
    const revealR = reveal * maxDist * 1.1;

    for (const d of dots) {
      const dxR = d.x;
      const dyR = h - d.y;
      const distOrigin = Math.hypot(dxR, dyR);
      if (distOrigin > revealR) continue;
      const fadeIn = Math.min(1, (revealR - distOrigin) / 180);

      // empurrão do cursor
      const dx = d.x - pointer.x;
      const dy = d.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      let tx = d.x;
      let ty = d.y;
      let near = 0;
      if (dist < RADIUS) {
        near = 1 - dist / RADIUS;
        const f = near * near * PUSH;
        tx += (dx / (dist || 1)) * f;
        ty += (dy / (dist || 1)) * f;
      }
      d.cx += (tx - d.cx) * 0.2;
      d.cy += (ty - d.cy) * 0.2;
      d.heat += (near - d.heat) * 0.12;

      // onda diagonal lenta
      const wave = (Math.sin(d.x * 0.008 + d.y * 0.006 - t * 1.1) + 1) / 2;
      const alpha = (0.1 + wave * 0.16 + d.heat * 0.8) * fadeIn;
      const size = 1 + wave * 0.5 + d.heat * 1.8;

      const k = Math.min(1, d.heat * 1.4);
      const r = Math.round(BASE[0] + (ACCENT[0] - BASE[0]) * k);
      const g = Math.round(BASE[1] + (ACCENT[1] - BASE[1]) * k);
      const b = Math.round(BASE[2] + (ACCENT[2] - BASE[2]) * k);

      ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.beginPath();
      ctx.arc(d.cx, d.cy, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  requestAnimationFrame(frame);

  return {
    intro() {
      if (!HAS_GSAP || REDUCED) {
        reveal = 1;
        return;
      }
      const o = { v: 0 };
      gsap.to(o, { v: 1, duration: 2.2, ease: "power2.out", onUpdate: () => (reveal = o.v) });
    },
  };
}

// ── INIT ───────────────────────────────────────────────────────────────────

grid = initGrid();
initClock();
initLenis();
initAnchors();
initMenu();
initCursor();
initMagnetic();
initCopyEmail();
initMedium();
initMarquee();
initScrollAnimations();

runLoader().then(heroIntro);
