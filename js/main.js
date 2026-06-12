/* =====================================================================
   Hot Flesh Tattoo – main.js
   Smooth Scroll (Lenis), orchestrierte Reveals (GSAP/ScrollTrigger),
   mobile Navigation, Galerie-Lightbox.
   Wichtig: Initial-States werden per JS gesetzt (nicht im CSS) – ohne
   JavaScript bleibt jeder Inhalt voll sichtbar (SEO & Barrierefreiheit).
   ===================================================================== */
(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap  = typeof window.gsap !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';

  /* ------------------------------------------------------------------
     Footer-Jahr
     ---------------------------------------------------------------- */
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     Header: Hintergrund ab kleinem Scroll-Offset einblenden
     ---------------------------------------------------------------- */
  const header = document.querySelector('.site-header');
  const setHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  /* ------------------------------------------------------------------
     Mobile-Navigation
     ---------------------------------------------------------------- */
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  let lenis = null; // wird ggf. unten gesetzt

  const lockScroll = (locked) => {
    document.body.style.overflow = locked ? 'hidden' : '';
    if (lenis) locked ? lenis.stop() : lenis.start();
  };

  const closeNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    lockScroll(false);
  };

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      lockScroll(open);
    });
    nav.querySelectorAll('a').forEach((link) =>
      link.addEventListener('click', closeNav)
    );
  }

  /* ------------------------------------------------------------------
     Galerie-Lightbox (vanilla, ohne Library)
     ---------------------------------------------------------------- */
  const galleryItems = Array.from(document.querySelectorAll('[data-lightbox]'));
  if (galleryItems.length) {
    const sources = galleryItems.map((btn) => {
      const img = btn.querySelector('img');
      return { src: img.currentSrc || img.src, alt: img.alt || '' };
    });

    // Lightbox-DOM einmalig erzeugen
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Galerie-Großansicht');
    box.innerHTML = `
      <button class="lightbox__btn lightbox__close" type="button" aria-label="Schließen">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
      <button class="lightbox__btn lightbox__prev" type="button" aria-label="Vorheriges Bild">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>
      </button>
      <button class="lightbox__btn lightbox__next" type="button" aria-label="Nächstes Bild">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>
      </button>
      <img class="lightbox__img" alt="">
      <p class="lightbox__count" aria-live="polite"></p>
    `;
    document.body.appendChild(box);

    const imgEl   = box.querySelector('.lightbox__img');
    const countEl = box.querySelector('.lightbox__count');
    let current = 0;
    let lastFocus = null;

    const render = () => {
      const item = sources[current];
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      countEl.textContent = `${current + 1} / ${sources.length}`;
    };
    const openAt = (i) => {
      current = i;
      lastFocus = document.activeElement;
      render();
      box.classList.add('is-open');
      lockScroll(true);
      box.querySelector('.lightbox__close').focus();
    };
    const close = () => {
      box.classList.remove('is-open');
      lockScroll(false);
      if (lastFocus) lastFocus.focus();
    };
    const step = (dir) => {
      current = (current + dir + sources.length) % sources.length;
      render();
    };

    galleryItems.forEach((btn, i) =>
      btn.addEventListener('click', () => openAt(i))
    );
    box.querySelector('.lightbox__close').addEventListener('click', close);
    box.querySelector('.lightbox__prev').addEventListener('click', () => step(-1));
    box.querySelector('.lightbox__next').addEventListener('click', () => step(1));
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    document.addEventListener('keydown', (e) => {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
  }

  /* ------------------------------------------------------------------
     Tribal-Hintergrund (dekorativ, site-weit) – per JS erzeugt.
     Asymmetrisch (links ≠ rechts), variable Strichstärken + gefüllte „Klingen"
     (dick→dünn). Läuft über die Ränder hinaus, liegt fixiert hinter allen
     Inhalten (CSS .site-tribal). Rein dekorativ/aria-hidden → ohne JS einfach weg.
     ---------------------------------------------------------------- */
  const SVGNS = 'http://www.w3.org/2000/svg';
  // Mittellinien (asymmetrisch, links ≠ rechts, über die Ränder laufend).
  // w = max. Banddicke, c = Anzahl Dick/Dünn-Wellen, ph = Phasenversatz.
  const tribalCenterlines = [
    { d: 'M-80,120 C 140,60 320,140 430,90 C 520,50 560,120 540,210', w: 26, c: 1.5, ph: 0.4 },
    { d: 'M-60,240 C 160,200 300,270 440,230 C 520,206 560,250 545,330', w: 16, c: 2.0, ph: 1.2 },
    { d: 'M-40,360 C 120,330 260,392 380,360 C 470,336 520,360 520,420', w: 11, c: 1.7, ph: 2.1 },
    { d: 'M-80,760 C 120,700 300,802 430,742 C 520,702 560,772 520,860', w: 24, c: 1.3, ph: 3.0 },
    { d: 'M-40,640 C 140,620 280,682 420,650 C 500,632 540,656 540,712', w: 12, c: 2.2, ph: 0.8 },
    { d: 'M500,205 C 452,248 452,318 500,350 C 528,368 548,356 540,328', w: 14, c: 1.4, ph: 4.0 },
    { d: 'M120,-40 C 60,160 110,300 90,440 C 70,580 120,720 80,940', w: 15, c: 2.5, ph: 1.7 },
    { d: 'M300,40 C 440,2 600,70 720,44', w: 12, c: 1.6, ph: 2.6 },
    { d: 'M1520,100 C 1300,40 1140,130 1020,80 C 940,46 900,120 930,205', w: 28, c: 1.4, ph: 0.2 },
    { d: 'M1500,250 C 1320,210 1180,282 1040,242 C 950,214 905,266 945,344', w: 17, c: 1.9, ph: 3.4 },
    { d: 'M1480,380 C 1320,350 1200,412 1080,378 C 990,354 940,378 940,438', w: 11, c: 1.6, ph: 5.0 },
    { d: 'M1520,780 C 1320,720 1160,822 1030,756 C 945,714 905,792 950,880', w: 23, c: 1.3, ph: 2.2 },
    { d: 'M1490,650 C 1320,630 1200,692 1060,658 C 980,640 940,664 945,720', w: 12, c: 2.1, ph: 1.0 },
    { d: 'M945,205 C 995,248 997,318 947,350 C 917,368 902,356 905,328', w: 14, c: 1.5, ph: 3.8 },
    { d: 'M1320,-40 C 1380,160 1330,300 1350,440 C 1370,580 1320,720 1360,940', w: 15, c: 2.4, ph: 0.6 },
    { d: 'M1140,40 C 1000,2 840,70 700,50', w: 12, c: 1.7, ph: 4.5 },
    { d: 'M260,880 C 470,922 740,860 1000,892', w: 13, c: 1.8, ph: 2.9 }
  ];

  // Halbbreiten-Profil: spitz zulaufende Enden + im Körper rippelnd (dick→dünn→dick).
  const tribalHalfWidth = (t, wMax, cycles, phase) =>
    (wMax / 2) * (0.35 + 0.65 * Math.sin(Math.PI * t)) * (0.7 + 0.3 * Math.sin(Math.PI * 2 * cycles * t + phase));

  const tribalLayer = document.createElement('div');
  tribalLayer.className = 'site-tribal';
  tribalLayer.setAttribute('aria-hidden', 'true');
  const tribalSvg = document.createElementNS(SVGNS, 'svg');
  tribalSvg.setAttribute('viewBox', '0 0 1440 900');
  tribalSvg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  tribalSvg.setAttribute('focusable', 'false');
  const tribalDefs = document.createElementNS(SVGNS, 'defs');
  tribalSvg.appendChild(tribalDefs);

  // Pro Mittellinie ein gefülltes Band mit variabler Breite bauen; das „Zeichnen"
  // läuft über eine Maske (dick gestrichelte Mittellinie), nicht über Strokes.
  const tribalMaskPaths = [];
  tribalCenterlines.forEach(({ d, w, c, ph }, idx) => {
    const cl = document.createElementNS(SVGNS, 'path');
    cl.setAttribute('d', d);
    tribalSvg.appendChild(cl); // kurz rendern, um zu messen
    const len = cl.getTotalLength();
    const N = Math.max(20, Math.min(80, Math.round(len / 10)));
    const left = [], right = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const at = cl.getPointAtLength(t * len);
      const a = cl.getPointAtLength(Math.min(len, t * len + 1));
      const b = cl.getPointAtLength(Math.max(0, t * len - 1));
      const tx = a.x - b.x, ty = a.y - b.y;
      const m = Math.hypot(tx, ty) || 1;
      const nx = -ty / m, ny = tx / m; // Normale
      const hw = tribalHalfWidth(t, w, c, ph);
      left.push([at.x + nx * hw, at.y + ny * hw]);
      right.push([at.x - nx * hw, at.y - ny * hw]);
    }
    let rd = 'M' + left[0][0].toFixed(1) + ',' + left[0][1].toFixed(1);
    for (let i = 1; i <= N; i++) rd += ' L' + left[i][0].toFixed(1) + ',' + left[i][1].toFixed(1);
    for (let i = N; i >= 0; i--) rd += ' L' + right[i][0].toFixed(1) + ',' + right[i][1].toFixed(1);
    rd += ' Z';

    // Abstand der Linienmitte zur viewBox-Mitte (für „innen→außen") – jetzt messen,
    // solange cl noch im SVG gerendert ist (nicht erst in der <mask>).
    const mid = cl.getPointAtLength(len * 0.5);
    const dist = Math.hypot(mid.x - 720, mid.y - 450);

    const ribbon = document.createElementNS(SVGNS, 'path');
    ribbon.setAttribute('d', rd);
    ribbon.setAttribute('class', 'tribal-ribbon');
    ribbon.setAttribute('mask', `url(#tribalMask${idx})`);

    const mask = document.createElementNS(SVGNS, 'mask');
    mask.setAttribute('id', `tribalMask${idx}`);
    mask.setAttribute('maskUnits', 'userSpaceOnUse');
    mask.setAttribute('x', '-300'); mask.setAttribute('y', '-300');
    mask.setAttribute('width', '2040'); mask.setAttribute('height', '1500');
    cl.setAttribute('fill', 'none');
    cl.setAttribute('stroke', '#fff');
    cl.setAttribute('stroke-width', String(w + 6));
    cl.setAttribute('stroke-linecap', 'round');
    cl.setAttribute('stroke-linejoin', 'round');
    mask.appendChild(cl); // Mittellinie aus dem SVG in die Maske umhängen
    tribalDefs.appendChild(mask);
    tribalSvg.appendChild(ribbon);

    tribalMaskPaths.push({ p: cl, len, dist });
  });

  tribalLayer.appendChild(tribalSvg);
  document.body.appendChild(tribalLayer);

  /* ------------------------------------------------------------------
     Smooth-Scroll + Animationen
     Nur wenn GSAP vorhanden UND keine Reduced-Motion-Präferenz.
     ---------------------------------------------------------------- */
  if (prefersReduced || !hasGsap) return;

  gsap.registerPlugin(ScrollTrigger);

  // Lenis Smooth-Scroll, an ScrollTrigger gekoppelt
  if (hasLenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // interne Anker-Links sanft scrollen
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      link.addEventListener('click', (e) => {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -90 });
      });
    });
  }

  /* Hero: ein orchestrierter Moment (Lettering → Text → CTA) */
  const heroLettering = document.querySelector('[data-hero-lettering]');
  const heroItems = gsap.utils.toArray('[data-hero-item]');
  if (heroItems.length) {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (heroLettering) {
      gsap.set(heroLettering, { opacity: 0, scale: 0.92, y: 10 });
      tl.to(heroLettering, { opacity: 1, scale: 1, y: 0, duration: 1.1 });
    }
    gsap.set(heroItems, { opacity: 0, y: 26 });
    tl.to(heroItems, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, '-=0.55');
  }

  /* Tribal: Bänder zeichnen sich beim Laden ~82 % (innen→außen, über die Masken-
     Mittellinie). Der Rest wächst beim Runterscrollen subtil weiter (reversibel). */
  if (tribalMaskPaths.length) {
    const REST = 0.18; // verbleibender Anteil für die Scroll-Entfaltung
    const ordered = tribalMaskPaths
      .slice()
      .sort((a, b) => a.dist - b.dist);

    ordered.forEach(({ p, len }) =>
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
    );

    let drawn = false;
    gsap.to(ordered.map((o) => o.p), {
      strokeDashoffset: (i) => ordered[i].len * REST,
      duration: 2,
      ease: 'power1.inOut',
      stagger: 0.05,
      delay: 0.2,
      onComplete: () => { drawn = true; }
    });

    // Scroll deckt die restlichen ~18 % auf (erst nach dem Load-Draw aktiv)
    ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: '70% bottom',
      onUpdate: (self) => {
        if (!drawn) return;
        const grow = self.progress; // 0..1, beim Hochscrollen wieder zurück
        ordered.forEach(({ p, len }) => {
          p.style.strokeDashoffset = String(len * REST * (1 - grow));
        });
      }
    });
  }

  /* sehr dezente Parallax-Mitbewegung des Hintergrunds */
  gsap.to(tribalLayer, {
    yPercent: -4,
    ease: 'none',
    scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.8 }
  });

  /* Einzel-Reveals beim Scrollen */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.set(el, { opacity: 0, y: 32 });
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%' }
    });
  });

  /* Gruppen mit feinem Stagger (Karten, Galerie, Team) */
  gsap.utils.toArray('[data-reveal-group]').forEach((group) => {
    const items = group.querySelectorAll('[data-reveal-item]');
    if (!items.length) return;
    gsap.set(items, { opacity: 0, y: 34 });
    gsap.to(items, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.09,
      scrollTrigger: { trigger: group, start: 'top 82%' }
    });
  });

  /* Nach vollständigem Laden (Bilder) Positionen neu berechnen */
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
