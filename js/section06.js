/* ============================================================
   SECTION 06 — CHIDINO ONBOARDING
   Isolated, namespaced, GSAP-enhanced with graceful fallback
   ============================================================ */
(function () {
  'use strict';

  const root = document.querySelector('.chidino-onboarding');
  if (!root) return;

  const stepsWrap = root.querySelector('[data-onboarding-steps]');
  const steps     = Array.from(root.querySelectorAll('.chidino-onboarding-step'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hover / focus emphasis ---------- */
  function setActive(step) {
    steps.forEach((s) => s.classList.toggle('is-active', s === step));
  }
  steps.forEach((step) => {
    step.addEventListener('pointerenter', () => setActive(step));
    step.addEventListener('pointerleave', () => setActive(null));
    step.addEventListener('focusin',    () => setActive(step));
    step.addEventListener('focusout',   () => setActive(null));
  });

  /* ---------- progress rail ---------- */
  function activateProgress() {
    if (!stepsWrap) return;
    stepsWrap.classList.add('is-progress');
  }

  /* ---------- reveal (GSAP if available, else IO) ---------- */
  const hasGSAP = typeof window.gsap !== 'undefined';

  if (reduceMotion) {
    root.classList.remove('is-reveal-ready');
    activateProgress();
    return;
  }

  if (hasGSAP) {
    root.classList.add('is-reveal-ready');

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: ScrollTrigger
        ? { trigger: root, start: 'top 78%', once: true }
        : undefined
    });

    tl.to('.chidino-onboarding-eyebrow', { opacity: 1, y: 0, duration: .6 })
      .to('.chidino-onboarding-title-inner', {
        yPercent: 0, duration: .9, stagger: .08
      }, '-=.35')
      .to('.chidino-onboarding-desc', { opacity: 1, y: 0, duration: .7 }, '-=.5')
      .to('.chidino-onboarding-step', {
        opacity: 1, y: 0, duration: .8, stagger: .14,
        onStart: activateProgress
      }, '-=.4')
      .to('.chidino-onboarding-note', { opacity: 1, y: 0, duration: .6 }, '-=.3');

    // subtle parallax on decorative elements
    if (ScrollTrigger) {
      gsap.to('.chidino-onboarding-blob', {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gsap.to('.chidino-onboarding-dots', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
  } else {
    // Fallback: IntersectionObserver + CSS transitions
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        root.classList.add('is-revealed');
        activateProgress();
        // clear initial states
        root.querySelectorAll(
          '.chidino-onboarding-eyebrow, .chidino-onboarding-desc, .chidino-onboarding-step, .chidino-onboarding-note'
        ).forEach((el) => {
          el.style.opacity = '1';
          el.style.transform = 'none';
        });
        root.querySelectorAll('.chidino-onboarding-title-inner').forEach((el) => {
          el.style.transform = 'none';
        });
        io.disconnect();
      });
    }, { threshold: 0.2 });
    io.observe(root);
  }

  /* ---------- lucide (optional, only if already loaded) ---------- */
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
})();