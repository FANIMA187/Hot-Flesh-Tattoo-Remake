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
     Ranken-Hintergrund (dekorativ, site-weit) – per JS erzeugt.
     Mehrere Instanzen des Curling-Vines-Motivs, über die ganze Seitenhöhe
     verteilt, bewusst zu den Rändern (Mitte/Lesebereich bleibt frei). Die
     gefüllte SVG-Form wird per CSS-Maske zu Gold recolort (.vine__shape).
     Rein dekorativ/aria-hidden → ohne JS einfach statisch sichtbar.
     ---------------------------------------------------------------- */
  // top: vertikale Position (% der Dokumenthöhe). side: an welchem Rand.
  // edge: Überhang über den Rand (negativ = ragt hinaus). size: Kantenlänge (px).
  // rot: Basis-Drehung. flip: horizontal spiegeln. op: Ziel-Deckkraft (Tiefenstaffel).
  // depth: Parallax-Stärke (±). reveal: 'scale' (aufskalieren) oder 'wipe' (clip-path).
  // Bewusst breit gestreut (Drehung/Größe/Deckkraft/Crop), damit das ~symmetrische
  // Motiv an keiner Stelle gleich wirkt.
  const vineConfigs = [
    { top: 2,  side: 'left',  edge: -10, size: 300, rot: -22, flip: false, op: 0.16, depth: 120, reveal: 'scale' },
    { top: 16, side: 'right', edge: -12, size: 480, rot: 40,  flip: true,  op: 0.10, depth: -160, reveal: 'wipe'  },
    { top: 34, side: 'left',  edge: -6,  size: 240, rot: 12,  flip: false, op: 0.18, depth: 150, reveal: 'wipe'  },
    { top: 52, side: 'right', edge: -9,  size: 360, rot: -50, flip: true,  op: 0.12, depth: -110, reveal: 'scale' },
    { top: 70, side: 'left',  edge: -13, size: 520, rot: 68,  flip: false, op: 0.09, depth: 170, reveal: 'scale' },
    { top: 86, side: 'right', edge: -7,  size: 300, rot: -16, flip: true,  op: 0.15, depth: -130, reveal: 'wipe'  }
  ];

  const vinesLayer = document.createElement('div');
  vinesLayer.className = 'site-vines';
  vinesLayer.setAttribute('aria-hidden', 'true');

  const vineShapes = []; // { shape, cfg } – später für GSAP
  vineConfigs.forEach((cfg) => {
    const vine = document.createElement('div');
    vine.className = 'vine' + (cfg.flip ? ' vine--flip' : '');
    vine.style.top = cfg.top + '%';
    // Größe responsiv begrenzen → auf schmalen Screens bleiben die Ranken am Rand,
    // die Mitte/der Lesebereich bleibt frei.
    vine.style.width = `min(${cfg.size}px, 46vw)`;
    vine.style.height = `min(${cfg.size}px, 46vw)`;
    vine.style[cfg.side] = cfg.edge + '%';

    const shape = document.createElement('div');
    shape.className = 'vine__shape';
    // Deckkraft je Ranke (Tiefenstaffel) – inline, damit die Varianz auch ohne
    // JS/Reduced-Motion statisch greift; GSAP nutzt denselben Wert als Reveal-Ziel.
    shape.style.opacity = String(cfg.op);
    vine.appendChild(shape);
    vinesLayer.appendChild(vine);
    vineShapes.push({ shape, cfg });
  });

  document.body.appendChild(vinesLayer);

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
  const heroShimmer = document.querySelector('.hero__shimmer');
  const heroItems = gsap.utils.toArray('[data-hero-item]');
  if (heroItems.length) {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (heroLettering) {
      // sanft einblenden + leicht von 95 % auf 100 % skalieren
      gsap.set(heroLettering, { opacity: 0, scale: 0.95, y: 10 });
      tl.to(heroLettering, { opacity: 1, scale: 1, y: 0, duration: 1.1 });
    }
    gsap.set(heroItems, { opacity: 0, y: 26 });
    tl.to(heroItems, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, '-=0.55');

    // einmaliger Gold-Schimmer, der über das Logo wandert (nach dem Einblenden)
    if (heroShimmer) {
      tl.set(heroShimmer, { opacity: 1, backgroundPosition: '200% 0' }, '-=0.4')
        .to(heroShimmer,
          { backgroundPosition: '-120% 0', duration: 1.6, ease: 'power2.inOut' }, '<')
        .to(heroShimmer, { opacity: 0, duration: 0.35 }, '-=0.25');
    }
  }

  /* Ranken: je Stelle eigene Reveal-Art + sehr dezente, unterschiedlich starke
     Parallax-Bewegung beim Scrollen. Basis-Drehung einmal setzen. */
  if (vineShapes.length) {
    vineShapes.forEach(({ shape, cfg }) => {
      gsap.set(shape, { rotation: cfg.rot });

      if (cfg.reveal === 'wipe') {
        // „Entfalten": vom Rand her aufdecken (Richtung passend zur Seite)
        const from = cfg.side === 'left' ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
        gsap.set(shape, { opacity: 0, clipPath: from });
        gsap.to(shape, {
          opacity: cfg.op,
          clipPath: 'inset(0 0% 0 0%)',
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: { trigger: shape, start: 'top 88%' }
        });
      } else {
        // sanftes Aufskalieren
        gsap.set(shape, { opacity: 0, scale: 0.7 });
        gsap.to(shape, {
          opacity: cfg.op,
          scale: 1,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: shape, start: 'top 88%' }
        });
      }

      // Parallax-Drift: deutlich spürbar, je Stelle unterschiedlich stark/Richtung,
      // reversibel beim Hochscrollen. Bleibt hinter dem Inhalt → Text lesbar.
      gsap.fromTo(shape,
        { yPercent: cfg.depth * 0.6 },
        {
          yPercent: cfg.depth * -0.6,
          ease: 'none',
          scrollTrigger: { trigger: shape, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
        }
      );
    });
  }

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
