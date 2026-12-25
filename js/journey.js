/* ============================================================
   CHIDINO — SECTION 03: INTERACTIVE ORDERING JOURNEY
   Vanilla JS · GSAP · Lucide · Decorative QR (SVG)
   ============================================================ */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.querySelector('.chidino-journey');
  if (!root) return;

  /* ---------- DOM REFERENCES ---------- */
  const stages         = [...root.querySelectorAll('.cj-stage')];
  const progressSteps  = [...root.querySelectorAll('.cj-progress-step')];
  const stageMap       = new Map(stages.map(s => [Number(s.dataset.stage), s]));

  /* ---------- SINGLE SOURCE OF TRUTH ---------- */
  const state = {
    stage: 1,
    isAnimating: false,
    qrReady: false,
    orderPlaced: false,
  };

  /* ============================================================
     1. QR CODE GENERATION — DECORATIVE SVG
     ============================================================ */
  function initQR() {
    const container = root.querySelector('#cj-qr-code');
    if (!container) return;

    const SIZE = 25;   // modules per side (Version 2 QR look)
    const CELL = 10;   // px per module in SVG units

    // Deterministic pseudo-random generator (seeded) → same pattern every load
    function seededRandom(seed) {
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    }
    const rand = seededRandom(42);

    // Build grid: 0 = light, 1 = dark
    const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));

    // --- Finder patterns (7x7) in 3 corners ---
    function placeFinder(row, col) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = (r === 0 || r === 6 || c === 0 || c === 6);
          const isInner  = (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          grid[row + r][col + c] = (isBorder || isInner) ? 1 : 0;
        }
      }
    }
    placeFinder(0, 0);
    placeFinder(0, SIZE - 7);
    placeFinder(SIZE - 7, 0);

    // --- Light separators around finders ---
    function clearAroundFinder(row, col) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = row + r, cc = col + c;
          if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) continue;
          if (r >= 0 && r <= 6 && c >= 0 && c <= 6) continue; // skip finder itself
          grid[rr][cc] = 0;
        }
      }
    }
    clearAroundFinder(0, 0);
    clearAroundFinder(0, SIZE - 7);
    clearAroundFinder(SIZE - 7, 0);

    // --- Timing patterns (alternating row 6 & col 6) ---
    for (let i = 8; i < SIZE - 8; i++) {
      grid[6][i] = i % 2 === 0 ? 1 : 0;
      grid[i][6] = i % 2 === 0 ? 1 : 0;
    }

    // --- Alignment pattern (5x5) near bottom-right ---
    const alignR = SIZE - 9;
    const alignC = SIZE - 9;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const isBorder = (r === 0 || r === 4 || c === 0 || c === 4);
        const isCenter = (r === 2 && c === 2);
        grid[alignR + r][alignC + c] = (isBorder || isCenter) ? 1 : 0;
      }
    }

    // --- Fill data area with pseudo-random modules ---
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const inTopLeft    = r < 9 && c < 9;
        const inTopRight   = r < 9 && c > SIZE - 10;
        const inBottomLeft = r > SIZE - 10 && c < 9;
        const inTimingRow  = r === 6;
        const inTimingCol  = c === 6;
        const inAlign      = r >= alignR - 1 && r <= alignR + 5 &&
                             c >= alignC - 1 && c <= alignC + 5;

        if (inTopLeft || inTopRight || inBottomLeft ||
            inTimingRow || inTimingCol || inAlign) continue;

        grid[r][c] = rand() > 0.52 ? 1 : 0;
      }
    }

    // --- Build SVG ---
    const W   = SIZE * CELL;
    const pad = 1; // quiet zone in modules
    const total = W + pad * 2 * CELL;

    let rects = '';
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (grid[r][c] === 1) {
          rects += `<rect x="${(c + pad) * CELL}" y="${(r + pad) * CELL}" width="${CELL}" height="${CELL}"/>`;
        }
      }
    }

    container.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg"
           viewBox="0 0 ${total} ${total}"
           width="100%" height="100%"
           role="img" aria-label="QR code نمایشی چیدینو"
           preserveAspectRatio="xMidYMid meet">
        <rect width="100%" height="100%" fill="#FFFFFF"/>
        <g fill="#2B180C">${rects}</g>
      </svg>
    `;

    state.qrReady = true;
  }

  /* ============================================================
     2. PROGRESS INDICATOR
     ============================================================ */
  function updateProgress(activeStage) {
    progressSteps.forEach((step) => {
      const n = Number(step.dataset.stage);
      step.classList.toggle('is-active', n === activeStage);
      step.classList.toggle('is-done',   n < activeStage);
      step.setAttribute('aria-selected', String(n === activeStage));
    });
  }

  /* ============================================================
     3. STAGE TRANSITIONS (GSAP)
     ============================================================ */
  function goToStage(targetStage, opts = {}) {
    const { direction = 'forward' } = opts;
    if (state.isAnimating) return;
    if (targetStage === state.stage) return;
    if (!stageMap.has(targetStage)) return;

    const from = stageMap.get(state.stage);
    const to   = stageMap.get(targetStage);

    state.isAnimating = true;

    const finish = () => {
      from.classList.remove('is-active');
      from.setAttribute('aria-hidden', 'true');

      to.classList.add('is-active');
      to.setAttribute('aria-hidden', 'false');

      state.stage = targetStage;
      updateProgress(targetStage);
      animateStageIn(to, targetStage);

      state.isAnimating = false;
    };

    // Reduced-motion / no-GSAP path
    if (reduceMotion || !window.gsap) {
      from.style.display = 'none';
      to.style.display = 'block';
      finish();
      return;
    }

    const fromInner = from.querySelector('.cj-stage-inner');
    if (!fromInner) { finish(); return; }

    gsap.to(fromInner, {
      opacity: 0,
      y: direction === 'forward' ? -18 : 18,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: () => {
        from.style.display = 'none';
        gsap.set(fromInner, { opacity: 1, y: 0 });
        finish();
      }
    });
  }

  function animateStageIn(stageEl, stageNum) {
    const inner = stageEl.querySelector('.cj-stage-inner');
    if (!inner) return;

    stageEl.style.display = 'block';

    if (reduceMotion || !window.gsap) {
      gsap.set && gsap.set(inner, { opacity: 1, y: 0, clipPath: 'none' });
      return;
    }

    gsap.set(inner, { opacity: 0, y: 24, clipPath: 'inset(0 0 100% 0)' });

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.to(inner, {
      opacity: 1,
      y: 0,
      clipPath: 'inset(0 0 0% 0)',
      duration: 0.7
    });

    const micro   = stageEl.querySelector('.cj-stage-micro');
    const title   = stageEl.querySelector('.cj-stage-title');
    const desc    = stageEl.querySelector('.cj-stage-desc');
    const actions = stageEl.querySelector('.cj-stage-actions');
    const textEls = [micro, title, desc, actions].filter(Boolean);

    if (textEls.length) {
      tl.fromTo(textEls,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.08 },
        0.15
      );
    }

    if (stageNum === 1) {
      const qrCard = stageEl.querySelector('.cj-qr-card');
      if (qrCard) {
        tl.fromTo(qrCard,
          { opacity: 0, scale: 0.92, y: 20 },
          { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: 'power3.out' },
          0.1
        );
      }
      const corners = stageEl.querySelectorAll('.cj-qr-corner');
      if (corners.length) {
        tl.fromTo(corners,
          { opacity: 0, scale: 0.5 },
          { opacity: 0.85, scale: 1, duration: 0.5, stagger: 0.06 },
          0.45
        );
      }
    }

    if (stageNum === 2) {
      const card = stageEl.querySelector('.cj-product-card');
      if (card) {
        tl.fromTo(card,
          { opacity: 0, y: 30, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power3.out' },
          0.1
        );
      }
      const imgWrap = stageEl.querySelector('.cj-product-image-wrap');
      if (imgWrap) {
        tl.fromTo(imgWrap,
          { clipPath: 'inset(0 0 100% 0)' },
          { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'power3.out' },
          0.25
        );
      }
      const badge = stageEl.querySelector('.cj-product-badge');
      if (badge) {
        tl.fromTo(badge,
          { opacity: 0, x: 20 },
          { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out' },
          0.6
        );
      }
    }

    if (stageNum === 3) {
      const ring = stageEl.querySelector('.cj-success-ring');
      if (ring) {
        tl.fromTo(ring,
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.4)' },
          0.2
        );
      }
      const receipt = stageEl.querySelector('.cj-receipt');
      if (receipt) {
        tl.fromTo(receipt,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          0.35
        );
        const rows = receipt.querySelectorAll(
          '.cj-receipt-item, .cj-receipt-total, .cj-receipt-status'
        );
        tl.fromTo(rows,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, stagger: 0.08 },
          0.55
        );
      }
    }
  }

  /* ============================================================
     4. ADD-TO-ORDER FLOW
     ============================================================ */
  function handleAddOrder(btn) {
    if (state.isAnimating || state.orderPlaced) return;

    btn.classList.add('is-loading');
    btn.disabled = true;

    const finish = () => {
      btn.classList.remove('is-loading');
      btn.disabled = false;
      state.orderPlaced = true;
      goToStage(3, { direction: 'forward' });
    };

    if (reduceMotion || !window.gsap) {
      setTimeout(finish, 300);
      return;
    }

    // Subtle press feedback
    gsap.to(btn, {
      scale: 0.97,
      duration: 0.12,
      ease: 'power2.out',
      onComplete: () => {
        gsap.to(btn, { scale: 1, duration: 0.25, ease: 'back.out(2)' });
      }
    });

    // Simulated processing time
    setTimeout(finish, 1100);
  }

  /* ============================================================
     5. EVENT DELEGATION
     ============================================================ */
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cj-action]');
    if (!btn) return;

    const action = btn.dataset.cjAction;
    const target = Number(btn.dataset.cjTarget);

    switch (action) {
      case 'next-stage':
        goToStage(target, { direction: 'forward' });
        break;

      case 'prev-stage':
        // Reset order flag when leaving stage 3 → allow re-ordering later
        if (state.stage === 3) state.orderPlaced = false;
        goToStage(target, { direction: 'backward' });
        break;

      case 'add-order':
        handleAddOrder(btn);
        break;
    }
  });

  /* ============================================================
     6. KEYBOARD NAVIGATION (progress steps)
     ============================================================ */
  progressSteps.forEach((step) => {
    step.setAttribute('tabindex', '0');
    step.setAttribute('role', 'tab');
    step.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const n = Number(step.dataset.stage);
        if (n !== state.stage) {
          goToStage(n, { direction: n > state.stage ? 'forward' : 'backward' });
        }
      }
    });
  });

  /* ============================================================
     7. INITIALIZATION
     ============================================================ */
  function init() {
    // Ensure only stage 1 visible initially
    stages.forEach((s) => {
      const n = Number(s.dataset.stage);
      if (n === 1) {
        s.classList.add('is-active');
        s.setAttribute('aria-hidden', 'false');
        s.style.display = 'block';
      } else {
        s.classList.remove('is-active');
        s.setAttribute('aria-hidden', 'true');
        s.style.display = 'none';
      }
    });

    state.stage = 1;
    updateProgress(1);
    initQR();

    if (window.lucide) {
      try { lucide.createIcons(); } catch (_) {}
    }

    // Gentle entrance for stage 1 on first load
    if (!reduceMotion && window.gsap) {
      const first = stageMap.get(1);
      if (first) requestAnimationFrame(() => animateStageIn(first, 1));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ---------- OPTIONAL DEBUG HANDLE ---------- */
  window.__chidinoJourney = {
    getStage: () => state.stage,
    goToStage: (n) => goToStage(n, { direction: n > state.stage ? 'forward' : 'backward' }),
  };
})();