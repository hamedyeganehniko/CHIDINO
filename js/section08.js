/* ============================================================
   SECTION 10 — CHIDINO SIGNATURE FOOTER
   Isolated, namespaced, GSAP-enhanced with graceful fallback
   ============================================================ */

/* ============================================================
   FOOTER CONFIGURATION — EDIT THIS OBJECT ONLY
   ============================================================
   Every external URL and contact field lives here. Anything
   left null is hidden from the rendered footer — never linked
   to a fabricated destination.
   ============================================================ */
const CHIDINO_FOOTER_CONFIG = {

  /* Quick navigation — real anchors that exist on the page.
     If a selector does not exist at runtime, the item is hidden. */
  quickNav: [
    { label: 'خانه',           href: '#hero' },
    { label: 'منوی دیجیتال',   href: '#section-02' },
    { label: 'تجربه سفارش',    href: '#section-03' },
    { label: 'امکانات',        href: '#section-04' },
    { label: 'شخصی‌سازی',      href: '#section-05' },
    { label: 'شروع کار',       href: '#section-06' }
  ],

  /* Product links — same rule: hidden if target doesn't exist. */
  productNav: [
    { label: 'منوی دیجیتال',       href: '#section-02' },
    { label: 'مدیریت سفارش‌ها',    href: '#section-04' },
    { label: 'مدیریت میزها',       href: '#section-04' },
    { label: 'شخصی‌سازی فروشگاه',  href: '#section-05' },
    { label: 'تعرفه‌ها',           href: '#section-07' }
  ],

  /* Business links — configurable URLs. Null = hidden. */
  businessNav: [
    { label: 'ساخت فروشگاه',       href: null },   // e.g. 'https://app.chidino.ir/signup'
    { label: 'ورود به پنل مدیریت', href: null },   // e.g. 'https://app.chidino.ir/login'
    { label: 'شروع همکاری',        href: null },   // e.g. 'https://chidino.ir/partners'
    { label: 'ارتباط با ما',       href: '#section-09' } // anchor to final CTA as a valid contact point
  ],

  /* Social — null = hidden. */
  social: {
    instagram: null,   // e.g. 'https://instagram.com/chidino'
    telegram:  null,   // e.g. 'https://t.me/chidino'
    linkedin:  null    // e.g. 'https://linkedin.com/company/chidino'
  },

  /* Contact — null = hidden. */
  contact: {
    email: null,       // e.g. 'hello@chidino.ir'
    phone: null        // e.g. '+982112345678'
  },

  /* Legal — null = hidden. */
  legal: {
    privacy: null,     // e.g. 'https://chidino.ir/privacy'
    terms:   null      // e.g. 'https://chidino.ir/terms'
  }
};

(function () {
  'use strict';

  const root = document.querySelector('.chidino-footer');
  if (!root) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     HELPERS
     ============================================================ */
  function selectorExists(sel) {
    if (!sel || typeof sel !== 'string') return false;
    try {
      return !!document.querySelector(sel);
    } catch (e) {
      return false;
    }
  }

  function isExternal(href) {
    return /^(https?:)?\/\//.test(href) || href.startsWith('mailto:') || href.startsWith('tel:');
  }

  function createLink({ label, href, external }) {
    const li = document.createElement('li');
    const a  = document.createElement('a');
    a.className = 'chidino-footer-link';
    a.href = href;
    a.textContent = label;

    // arrow icon
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M19 12H5M12 19l-7-7 7-7');
    svg.appendChild(path);
    a.appendChild(svg);

    if (external || isExternal(href)) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    } else {
      a.addEventListener('click', (e) => {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      });
    }

    li.appendChild(a);
    return li;
  }

  /* ============================================================
     RENDER — QUICK / PRODUCT / BUSINESS NAV
     ============================================================ */
  function renderNav(containerSel, items) {
    const container = root.querySelector(containerSel);
    if (!container) return;

    items.forEach((item) => {
      if (!item.href) return;

      // For internal anchors, only render if the target actually exists.
      const external = isExternal(item.href);
      if (!external && !selectorExists(item.href)) return;

      container.appendChild(createLink({
        label: item.label,
        href: item.href,
        external
      }));
    });

    // If nothing rendered, hide the whole column gracefully.
    if (container.children.length === 0) {
      const col = container.closest('.chidino-footer-col');
      if (col) col.style.display = 'none';
    }
  }

  renderNav('[data-footer-quick]',    CHIDINO_FOOTER_CONFIG.quickNav);
  renderNav('[data-footer-product]',  CHIDINO_FOOTER_CONFIG.productNav);
  renderNav('[data-footer-business]', CHIDINO_FOOTER_CONFIG.businessNav);

  /* ============================================================
     RENDER — SOCIAL
     ============================================================ */
  const SOCIAL_ICONS = {
    instagram: {
      label: 'Instagram',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
            </svg>`
    },
    telegram: {
      label: 'Telegram',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M22 2L11 13"/>
              <path d="M22 2l-7 20-4-9-9-4 20-7z"/>
            </svg>`
    },
    linkedin: {
      label: 'LinkedIn',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
              <rect x="2" y="9" width="4" height="12"/>
              <circle cx="4" cy="4" r="2"/>
            </svg>`
    }
  };

  function renderSocial() {
    const container = root.querySelector('[data-footer-social]');
    if (!container) return;

    Object.keys(SOCIAL_ICONS).forEach((key) => {
      const url = CHIDINO_FOOTER_CONFIG.social[key];
      if (!url) return;

      const a = document.createElement('a');
      a.className = 'chidino-footer-social-link';
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', SOCIAL_ICONS[key].label);
      a.innerHTML = SOCIAL_ICONS[key].svg;
      container.appendChild(a);
    });

    if (container.children.length === 0) {
      container.style.display = 'none';
    }
  }

  renderSocial();

  /* ============================================================
     RENDER — CONTACT
     ============================================================ */
  function renderContact() {
    const container = root.querySelector('[data-footer-contact]');
    if (!container) return;

    const { email, phone } = CHIDINO_FOOTER_CONFIG.contact;

    if (email) {
      const li = document.createElement('li');
      const a  = document.createElement('a');
      a.className = 'chidino-footer-contact-item';
      a.href = `mailto:${email}`;
      a.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                       <rect x="2" y="4" width="20" height="16" rx="2"/>
                       <path d="M22 6l-10 7L2 6"/>
                     </svg>
                     <span>${email}</span>`;
      li.appendChild(a);
      container.appendChild(li);
    }

    if (phone) {
      const li = document.createElement('li');
      const a  = document.createElement('a');
      a.className = 'chidino-footer-contact-item';
      a.href = `tel:${phone.replace(/\s+/g, '')}`;
      a.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                       <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                     </svg>
                     <span>${phone}</span>`;
      li.appendChild(a);
      container.appendChild(li);
    }

    if (container.children.length === 0) {
      container.style.display = 'none';
    }
  }

  renderContact();

  /* ============================================================
     RENDER — LEGAL
     ============================================================ */
  function renderLegal() {
    const container = root.querySelector('[data-footer-legal]');
    if (!container) return;

    const { privacy, terms } = CHIDINO_FOOTER_CONFIG.legal;
    const links = [];

    if (privacy) links.push({ label: 'حریم خصوصی', href: privacy });
    if (terms)   links.push({ label: 'قوانین و مقررات', href: terms });

    links.forEach(({ label, href }) => {
      const li = document.createElement('li');
      const a  = document.createElement('a');
      a.href = href;
      a.textContent = label;
      if (isExternal(href)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      li.appendChild(a);
      container.appendChild(li);
    });

    if (container.children.length === 0) {
      container.style.display = 'none';
    }
  }

  renderLegal();

  /* ============================================================
     DYNAMIC YEAR
     ============================================================ */
  const yearEl = root.querySelector('[data-footer-year]');
  if (yearEl) {
    yearEl.textContent = `© ${new Date().getFullYear()}`;
  }

  /* ============================================================
     MOTION
     ============================================================ */
  function activateProgress() {
    root.classList.add('is-progress');
  }

  if (reduceMotion) {
    root.classList.remove('is-reveal-ready');
    activateProgress();
  } else if (typeof window.gsap !== 'undefined') {
    root.classList.add('is-reveal-ready');
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: ScrollTrigger
        ? { trigger: root, start: 'top 82%', once: true }
        : undefined
    });

    tl.to('.chidino-footer-logo', { opacity: 1, y: 0, duration: .7 })
      .to('.chidino-footer-tagline', { opacity: 1, y: 0, duration: .6 }, '-=.4')
      .to('.chidino-footer-about', { opacity: 1, y: 0, duration: .6 }, '-=.45')
      .to('.chidino-footer-brand-meta', { opacity: 1, y: 0, duration: .5 }, '-=.4')
      .to('.chidino-footer-col-title', { opacity: 1, y: 0, duration: .5, stagger: .08 }, '-=.35')
      .to('.chidino-footer-link', { opacity: 1, y: 0, duration: .5, stagger: .03 }, '-=.4')
      .to('.chidino-footer-social-link, .chidino-footer-contact-item', {
        opacity: 1, y: 0, duration: .5, stagger: .06
      }, '-=.35')
      .to('.chidino-footer-wordmark', {
        opacity: 1, y: 0, duration: .9,
        onStart: activateProgress
      }, '-=.3')
      .to('.chidino-footer-signature', { opacity: 1, y: 0, duration: .6 }, '-=.7')
      .to('.chidino-footer-bottom', { opacity: 1, y: 0, duration: .6 }, '-=.4');

    if (ScrollTrigger) {
      gsap.to('.chidino-footer-ring-1', {
        yPercent: -6, ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gsap.to('.chidino-footer-dots', {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gsap.to('.chidino-footer-blob', {
        yPercent: -4, ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
  } else {
    // CSS fallback
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        activateProgress();

        root.querySelectorAll(
          '.chidino-footer-logo, .chidino-footer-tagline, .chidino-footer-about, ' +
          '.chidino-footer-brand-meta, .chidino-footer-col-title, .chidino-footer-link, ' +
          '.chidino-footer-social-link, .chidino-footer-contact-item, ' +
          '.chidino-footer-signature, .chidino-footer-wordmark, .chidino-footer-bottom'
        ).forEach((el) => {
          el.style.transition = 'opacity .8s ease, transform .8s ease';
          el.style.opacity = '1';
          el.style.transform = 'none';
        });

        io.disconnect();
      });
    }, { threshold: 0.12 });
    io.observe(root);
  }

  /* ---------- optional Lucide re-init ---------- */
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
})();