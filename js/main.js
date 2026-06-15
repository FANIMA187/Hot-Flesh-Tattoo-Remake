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
     Motion (motion.dev) – eingebunden via Import-Map (siehe <head>).
     Diese Datei läuft als <script type="module">, du kannst für EIGENE
     Animationen also oben im Modul statisch importieren:
         import { animate, inView, scroll, stagger } from 'motion';
     Hier laden wir Motion bewusst DYNAMISCH (import('motion')) mit catch:
     Ein CDN-Ausfall bricht so NICHT die bestehenden GSAP-/Lenis-Effekte.
     Doku & API: https://motion.dev/docs
     ---------------------------------------------------------------- */
  const MOTION_DEMO = true; // → auf true setzen, um die Beispiel-Animation zu sehen
  import('motion')
    .then(({ animate, inView /* , scroll, stagger */ }) => {
      console.info('[Motion] geladen:', typeof animate === 'function');
      if (!MOTION_DEMO || prefersReduced) return;

      // Vorlage: Karten sanft einblenden, sobald sie in den Viewport scrollen.
      inView('.card', (element) => {
        animate(
          element,
          { opacity: [0, 1], transform: ['translateY(24px)', 'translateY(0)'] },
          { duration: 0.6, ease: 'easeOut' }
        );
      });
    })
    .catch(() => console.warn('[Motion] nicht ladbar (CDN?) – restliche Animationen laufen normal.'));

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
     Mehrere Instanzen des Ranken-Motivs, über die ganze Seitenhöhe
     verteilt, bewusst zu den Rändern (Mitte/Lesebereich bleibt frei).
     GEFÜLLTE SVG-Formen (variierende Dicke, spitze Enden) – kein Stroke.
     Reveal beim Scrollen über gerichteten clip-path-Wisch (bidirektional
     via scrub): runterscrollen = Ranke entfaltet sich, hochscrollen = sie
     zieht sich zurück. Das Motiv wird aus images/vines-stroke.svg geladen;
     dort liegen mehrere <g id="vine-N"> als Vorlagen. Jede Instanz wählt
     eine Vorlage + eigene Spiegelung/Drehung/Größe → echte Varianz.
     Rein dekorativ/aria-hidden. Ohne JS bleibt der Layer leer (unkritisch).
     ---------------------------------------------------------------- */

  /* ===== RANKEN – KONTROLLPULT ====================================
     Hier kannst du fast alles anpassen, OHNE die Pfade/SVG anzufassen.
     Wenn du Claude Code bittest, etwas zu ändern, verweise auf diese Werte.
     ----------------------------------------------------------------- */
  const VINE = {
    src: 'images/vines-stroke.svg', // Motiv-Datei (enthält <g id="vine-1..4">)

    // Reveal-Effekt beim Scrollen:
    //   'wipe'  = Ranke deckt sich von unten nach oben auf (entfaltet sich)
    //   'grow'  = sanft einblenden + leicht aufskalieren (ruhiger, gut für runde Motive)
    //   'fade'  = nur einblenden (am dezentesten)
    revealMode: 'grow',

    // Globale Multiplikatoren – wirken auf ALLE Ranken gleichzeitig:
    opacityScale: 0.6,   // Gesamt-Deckkraft (1 = wie eingestellt, 0.5 = halb so kräftig)
    sizeScale:    1.0,   // Gesamt-Größe (1.2 = 20% größer)
    parallax:     0.5,   // Parallax-Stärke (0 = aus, 2 = doppelt so viel Drift)
    revealLength: 1.3,   // Scroll-Weg fürs Aufdecken (größer = langsamer/ruhiger)
    scrub:        1.2,    // Kopplung an den Scroll (kleiner = direkter, größer = träger)

    maxViewport:  42      // max. Breite je Ranke in vw (begrenzt auf schmalen Screens)
  };
  /* ================================================================= */

  // Pro Ranke: top/side/edge = Platzierung. motif = welches der 4 Motive.
  // rot = Drehung, flip = spiegeln, op = Grund-Deckkraft, depth = Parallax (±),
  // dur = relatives Tempo. (Globale Regler oben skalieren diese Werte zusätzlich.)
  const vineConfigs = [
    { top: 5,  side: 'left',  edge: -2, size: 320, motif: 1, rot: -10, flip: false, op: 0.24, depth: 90,   dur: 1.0 },
    { top: 21, side: 'right', edge: -3, size: 420, motif: 2, rot: 18,  flip: true,  op: 0.18, depth: -120, dur: 1.3 },
    { top: 38, side: 'left',  edge: -1, size: 260, motif: 3, rot: 6,   flip: false, op: 0.26, depth: 110,  dur: 0.9 },
    { top: 55, side: 'right', edge: -2, size: 360, motif: 4, rot: -20, flip: true,  op: 0.20, depth: -90,  dur: 1.2 },
    { top: 72, side: 'left',  edge: -3, size: 440, motif: 2, rot: 30,  flip: false, op: 0.16, depth: 130,  dur: 1.4 },
    { top: 88, side: 'right', edge: -1, size: 300, motif: 3, rot: -8,  flip: true,  op: 0.24, depth: -100, dur: 1.0 }
  ];

  const vinesLayer = document.createElement('div');
  vinesLayer.className = 'site-vines';
  vinesLayer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(vinesLayer);

  // Wird nach dem Laden des SVG befüllt: [{ paths:[...], cfg }] für GSAP.
  const vineInstances = [];

  // SVG-Motiv-Bibliothek laden, Instanzen aufbauen, dann Animationen starten.
  fetch(VINE.src)
    .then((res) => res.text())
    .then((markup) => {
      const lib = new DOMParser().parseFromString(markup, 'image/svg+xml');
      const libSvg = lib.querySelector('svg');
      if (!libSvg) return;
      const viewBox = libSvg.getAttribute('viewBox') || '0 0 200 200';

      vineConfigs.forEach((cfg) => {
        const tmpl = lib.querySelector('#vine-' + cfg.motif);
        if (!tmpl) return;

        // Globale Regler einrechnen:
        const size = Math.round(cfg.size * VINE.sizeScale);
        const op   = Math.max(0, Math.min(1, cfg.op * VINE.opacityScale));

        // Wrapper: Position/Größe/Flip (CSS-Transform getrennt von GSAP-Targets).
        const vine = document.createElement('div');
        vine.className = 'vine' + (cfg.flip ? ' vine--flip' : '');
        vine.style.top = cfg.top + '%';
        // Auf schmalen Screens kleiner halten → Ränder bleiben frei.
        vine.style.width = `min(${size}px, ${VINE.maxViewport}vw)`;
        vine.style.height = `min(${size}px, ${VINE.maxViewport}vw)`;
        vine.style[cfg.side] = cfg.edge + '%';
        // Grund-Deckkraft je Ranke (Tiefenstaffel). Greift auch ohne GSAP/bei
        // Reduced-Motion, damit die statisch sichtbaren Formen dezent bleiben.
        vine.style.opacity = String(op);

        // Frisches Inline-SVG je Instanz (currentColor → wird per CSS gold gefärbt).
        // Jetzt GEFÜLLTE Formen (fill) statt Stroke-Linien – ermöglicht variierende
        // Dicke + spitze Enden. Reveal läuft daher über clip-path, nicht dashoffset.
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', viewBox);
        svg.setAttribute('fill', 'currentColor');
        svg.classList.add('vine__svg');
        // Gruppe inkl. Basis-Drehung um die eigene Mitte (100,100 = Mitte der viewBox).
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('transform', `rotate(${cfg.rot} 100 100)`);
        Array.from(tmpl.querySelectorAll('path')).forEach((p) => {
          g.appendChild(p.cloneNode(true));
        });
        svg.appendChild(g);
        vine.appendChild(svg);
        vinesLayer.appendChild(vine);

        vineInstances.push({ group: g, cfg, svg });
      });

      // Pfade existieren jetzt. Falls die Animations-Funktion schon bereit ist,
      // direkt starten – sonst zwischenspeichern (initVineMotion holt es nach).
      // Bei Reduced-Motion / fehlendem GSAP wird __initVineMotion nie gesetzt;
      // dann bleiben die Linien einfach statisch sichtbar (kein Zeichnen nötig).
      if (typeof window.__initVineMotion === 'function') {
        window.__initVineMotion(vineInstances);
      } else {
        window.__vinePending = vineInstances;
      }
    })
    .catch(() => { /* SVG nicht ladbar → Layer bleibt leer, unkritisch */ });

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

  /* Ranken-Reveal beim Scrollen (bidirektional via scrub). Welcher Effekt,
     wie stark/schnell – steuerst du im Kontrollpult VINE oben. Wird erst
     aufgerufen, wenn das SVG geladen und die Formen im DOM sind (fetch oben). */
  window.__initVineMotion = (instances) => {
    if (!instances || !instances.length) return;

    instances.forEach(({ group, cfg, svg }) => {
      const wrap = svg.parentNode;
      const len  = Math.round(440 * cfg.dur * VINE.revealLength);

      // --- Reveal je nach Modus ---
      if (VINE.revealMode === 'wipe') {
        // Von unten nach oben aufdecken (Ranke "entfaltet" sich).
        gsap.set(group, { clipPath: 'inset(0 0 100% 0)' });
        gsap.to(group, {
          clipPath: 'inset(0 0 0% 0)',
          ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top 92%', end: `+=${len}`, scrub: VINE.scrub }
        });
      } else if (VINE.revealMode === 'grow') {
        // Sanft einblenden + leicht aufskalieren (ruhig, gut für runde Motive).
        gsap.set(group, { opacity: 0, scale: 0.7, transformOrigin: '50% 50%' });
        gsap.to(group, {
          opacity: 1, scale: 1, ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top 92%', end: `+=${len}`, scrub: VINE.scrub }
        });
      } else { // 'fade'
        gsap.set(group, { opacity: 0 });
        gsap.to(group, {
          opacity: 1, ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top 90%', end: `+=${len}`, scrub: VINE.scrub }
        });
      }

      // --- Dezente Parallax-Drift (global ab-/zuschaltbar über VINE.parallax) ---
      if (VINE.parallax > 0) {
        const d = cfg.depth * 0.5 * VINE.parallax;
        gsap.fromTo(wrap,
          { yPercent: d },
          {
            yPercent: -d,
            ease: 'none',
            scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
          }
        );
      }
    });

    ScrollTrigger.refresh();
  };

  // Falls das SVG bereits geladen wurde, bevor diese Funktion existierte:
  if (window.__vinePending) {
    window.__initVineMotion(window.__vinePending);
    window.__vinePending = null;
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
