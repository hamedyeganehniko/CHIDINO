/* ============================================================
   CHIDINO — SECTION 05: BRAND & STORE CUSTOMIZATION
   Vanilla JS · GSAP · Lucide
   ============================================================ */
(() => {
  'use strict';

  const root = document.querySelector('.chidino-customization');
  if (!root) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = !!window.gsap;

  /* ---------- DOM ---------- */
  const preview       = root.querySelector('[data-customization-preview]');
  const paletteBtns   = [...root.querySelectorAll('[data-palette-btn]')];
  const themeBtns     = [...root.querySelectorAll('[data-theme-btn]')];
  const logoPreview   = root.querySelector('[data-customization-logo-preview]');
  const logoMarks     = [...root.querySelectorAll('[data-customization-logo]')];
  const brandNameEls  = [...root.querySelectorAll('[data-customization-brand],[data-customization-brand-2]')];
  const tagEl         = root.querySelector('[data-customization-tag]');
  const headlineEl    = root.querySelector('[data-customization-headline]');
  const descEl        = root.querySelector('[data-customization-desc]');

  /* ---------- STATE ---------- */
  const state = {
    palette: 'orange',
    theme: 'modern',
    brand: 'رستوران نارنج',
    logoChar: 'ن',
  };

  const PALETTES = {
    orange: {
      accent: '#EA431C',
      soft: 'rgba(234,67,28,.10)',
      line: 'rgba(234,67,28,.26)',
    },
    green: {
      accent: '#2F6B4F',
      soft: 'rgba(47,107,79,.10)',
      line: 'rgba(47,107,79,.26)',
    },
    black: {
      accent: '#1F2937',
      soft: 'rgba(31,41,55,.10)',
      line: 'rgba(31,41,55,.26)',
    },
    rose: {
      accent: '#C86B85',
      soft: 'rgba(200,107,133,.10)',
      line: 'rgba(200,107,133,.26)',
    },
  };

  /* ---------- APPLY PALETTE ---------- */
  function applyPalette(name, animate = true) {
    if (!PALETTES[name]) return;
    state.palette = name;

    const p = PALETTES[name];
    root.setAttribute('data-palette', name);
    preview.setAttribute('data-palette', name);

    root.style.setProperty('--cc5-accent', p.accent);
    root.style.setProperty('--cc5-accent-soft', p.soft);
    root.style.setProperty('--cc5-accent-line', p.line);

    paletteBtns.forEach((btn) => {
      const active = btn.dataset.paletteBtn === name;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    if (animate && !reduceMotion && hasGSAP) {
      const swatch = root.querySelector(
        `[data-palette-btn="${name}"] .chidino-customization-palette-swatch`
      );
      if (swatch) {
        gsap.fromTo(swatch,
          { scale: 0.82, rotate: -8 },
          { scale: 1, rotate: 0, duration: 0.45, ease: 'back.out(2.2)', overwrite: true }
        );
      }
      if (preview) {
        gsap.fromTo(preview,
          { boxShadow: '0 24px 70px rgba(89,48,20,.12)' },
          {
            boxShadow: `0 24px 70px ${p.soft.replace(/[\d.]+\)$/, '0.42)')}`,
            duration: 0.6,
            ease: 'power2.out',
            clearProps: 'boxShadow',
          }
        );
      }
    }
  }

  /* ---------- APPLY THEME ---------- */
  function applyTheme(name, animate = true) {
    state.theme = name;
    preview.setAttribute('data-theme', name);

    themeBtns.forEach((btn) => {
      const active = btn.dataset.themeBtn === name;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    if (animate && !reduceMotion && hasGSAP) {
      const headline = preview.querySelector('.chidino-customization-store-headline');
      if (headline) {
        gsap.fromTo(headline,
          { opacity: 0.35, y: 6 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', overwrite: true }
        );
      }
      const brand = preview.querySelector('.chidino-customization-store-brand b');
      if (brand) {
        gsap.fromTo(brand,
          { letterSpacing: '1.5px' },
          { letterSpacing: '0px', duration: 0.5, ease: 'power2.out', overwrite: true }
        );
      }
    }
  }

  /* ---------- APPLY BRAND ---------- */
  function applyBrand(name, logoChar) {
    state.brand = name;
    state.logoChar = logoChar;

    brandNameEls.forEach((el) => { el.textContent = name; });
    logoMarks.forEach((el) => { el.textContent = logoChar; });
    if (logoPreview) logoPreview.textContent = logoChar;
  }

  /* ---------- EVENTS ---------- */
  paletteBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyPalette(btn.dataset.paletteBtn));
  });

  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeBtn));
  });

  /* keyboard support on palettes/themes */
  [...paletteBtns, ...themeBtns].forEach((btn) => {
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        btn.click();
      }
    });
  });

  /* ---------- REVEAL ANIMATION ---------- */
  function playReveal() {
    if (reduceMotion || !hasGSAP) {
      root.classList.remove('is-reveal-ready');
      return;
    }

    const eyebrow = root.querySelector('.chidino-customization-eyebrow');
    const titleLines = root.querySelectorAll('.chidino-customization-title-line');
    const desc = root.querySelector('.chidino-customization-desc');
    const cards = root.querySelectorAll('.chidino-customization-card');
    const points = root.querySelectorAll('.chidino-customization-point');
    const final = root.querySelector('.chidino-customization-final');

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => root.classList.remove('is-reveal-ready'),
    });

    // headline
    if (eyebrow) tl.to(eyebrow, { opacity: 1, y: 0, duration: 0.5 }, 0);
    if (titleLines.length) {
      tl.to(titleLines, { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 }, 0.08);
    }
    if (desc) tl.to(desc, { opacity: 1, y: 0, duration: 0.6 }, 0.28);

    // storefront reveal — clip-path mask
    if (preview) {
      tl.fromTo(preview,
        { opacity: 0, clipPath: 'inset(0 0 100% 0)', y: 24 },
        { opacity: 1, clipPath: 'inset(0 0 0% 0)', y: 0, duration: 0.95 },
        0.35
      );
    }

    // floating controls
    if (cards.length) {
      tl.to(cards,
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.08 },
        0.55
      );
    }

    // supporting points
    if (points.length) {
      tl.to(points,
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.09 },
        0.8
      );
    }

    // final statement
    if (final) {
      tl.to(final, { opacity: 1, y: 0, duration: 0.55 }, 0.95);
    }

    // subtle storefront hover detail — parallax on scroll
    if (hasGSAP && window.ScrollTrigger) {
      gsap.to(preview, {
        y: -18,
        scrollTrigger: {
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }
  }

  function initReveal() {
    if (reduceMotion || !hasGSAP) return;
    root.classList.add('is-reveal-ready');

    const play = () => {
      if (root.__revealed) return;
      root.__revealed = true;
      playReveal();
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            play();
            io.disconnect();
          }
        });
      }, { threshold: 0.15 });
      io.observe(root);
    } else {
      play();
    }
  }

  /* ---------- INIT ---------- */
  function init() {
    applyBrand(state.brand, state.logoChar);
    applyPalette(state.palette, false);
    applyTheme(state.theme, false);

    if (window.lucide) {
      try { lucide.createIcons(); } catch (_) {}
    }

    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ---------- debug handle ---------- */
  window.__chidinoCustomization = {
    setPalette: (n) => applyPalette(n),
    setTheme: (n) => applyTheme(n),
    setBrand: (name, ch) => applyBrand(name, ch),
    getState: () => ({ ...state }),
  };
})();