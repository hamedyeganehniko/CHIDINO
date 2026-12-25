/* ============================================================
   SECTION 07 — CHIDINO SUBSCRIPTION PLANS & PRICING
   Isolated, namespaced, GSAP-enhanced with graceful fallback
   ============================================================ */
(function () {
  'use strict';

  /* ============================================================
     PRICING CONFIGURATION — EDIT THIS OBJECT ONLY
     ============================================================
     All commercial values live here. Replace the null values
     with confirmed business data. Anything left as null renders
     an elegant neutral label ("به‌زودی اعلام می‌شود") — never
     a placeholder string.
     ============================================================ */
  const CONFIG = {
    currency: 'تومان',

    /* Trial — leave null until confirmed */
    trial: {
      duration: null,       // e.g. '۱۴ روز'
      terms: null,          // e.g. 'بدون نیاز به کارت بانکی'
      signupUrl: null       // e.g. 'https://app.chidino.ir/trial'
    },

    /* Annual discount — leave null if not verified */
    annualDiscountLabel: null,   // e.g. '۲ ماه هدیه'

    /* Plan recommendation — only shown if business intends it */
    recommendedPlan: 'professional',

    /* Plans */
    plans: [
      {
        id: 'starter',
        name: 'شروع',
        en: 'STARTER',
        audience: 'برای کافه‌ها و رستوران‌های کوچک که تازه مسیر دیجیتال رو شروع می‌کنن.',
        price: {
          monthly: null,     // [STARTER_MONTHLY_PRICE]
          annual:  null      // [STARTER_ANNUAL_PRICE]
        },
        features: [
          { text: 'فروشگاه دیجیتال رستوران' },
          { text: 'منوی اختصاصی با QR' },
          { text: 'مدیریت محصولات و دسته‌بندی‌ها' },
          { text: 'مدیریت اطلاعات رستوران' },
          { text: 'گزینه‌های سفارشی‌سازی پایه' }
        ],
        checkoutUrl: null
      },
      {
        id: 'professional',
        name: 'حرفه‌ای',
        en: 'PROFESSIONAL',
        audience: 'برای رستوران‌هایی که مدیریت روزانه و ابزارهای پیشرفته‌تر می‌خوان.',
        price: {
          monthly: null,     // [PROFESSIONAL_MONTHLY_PRICE]
          annual:  null      // [PROFESSIONAL_ANNUAL_PRICE]
        },
        features: [
          { text: 'همه امکانات پلن شروع' },
          { text: 'مدیریت سفارش‌ها' },
          { text: 'مدیریت میزها' },
          { text: 'ابزارهای پیشرفته مدیریت رستوران' },
          { text: 'نمای کلی فروش و گزارش‌ها', note: 'در صورت پشتیبانی محصول' }
        ],
        checkoutUrl: null
      },
      {
        id: 'business',
        name: 'سازمانی',
        en: 'BUSINESS',
        audience: 'برای کسب‌وکارهای بزرگ‌تر و سازمان‌هایی با نیازهای مدیریتی گسترده‌تر.',
        price: {
          monthly: null,     // [BUSINESS_MONTHLY_PRICE]
          annual:  null      // [BUSINESS_ANNUAL_PRICE]
        },
        features: [
          { text: 'همه امکانات پلن حرفه‌ای' },
          { text: 'مدیریت پیشرفته کسب‌وکار' },
          { text: 'قابلیت‌های مدیریتی بیشتر', note: 'در صورت پشتیبانی محصول' },
          { text: 'توافق‌های تجاری اختصاصی', note: 'در صورت وجود' }
        ],
        checkoutUrl: null
      }
    ]
  };

  /* ============================================================
     HELPERS
     ============================================================ */
  const SOON_LABEL = 'به‌زودی اعلام می‌شود';

  const root = document.querySelector('.chidino-pricing');
  if (!root) return;

  const grid        = root.querySelector('[data-plans-grid]');
  const switchEl    = root.querySelector('[data-billing-switch]');
  const switchBtns  = Array.from(root.querySelectorAll('[data-billing]'));
  const modalEl     = root.querySelector('[data-pricing-modal]');
  const modalClose  = root.querySelector('[data-modal-close]');
  const trialCta    = root.querySelector('[data-trial-cta]');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let billing = 'monthly'; // default
  let selectedPlanId = null;

  /* Format a price. Returns { html, isSoon } */
  function formatPrice(value) {
    if (value === null || value === undefined || value === '') {
      return { html: SOON_LABEL, isSoon: true };
    }
    const num = Number(value);
    if (Number.isNaN(num)) return { html: SOON_LABEL, isSoon: true };
    return { html: num.toLocaleString('fa-IR'), isSoon: false };
  }

  /* ============================================================
     RENDER — build plan cards from CONFIG
     ============================================================ */
  function featureHTML(f) {
    const note = f.note ? `<small>${f.note}</small>` : '';
    return `
      <li>
        <span class="chidino-pricing-feature-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </span>
        <span class="chidino-pricing-feature-text">${f.text}${note}</span>
      </li>`;
  }

  function renderPlans() {
    if (!grid) return;
    grid.innerHTML = '';

    CONFIG.plans.forEach((plan) => {
      const isFeatured = plan.id === CONFIG.recommendedPlan;
      const card = document.createElement('article');
      card.className = 'chidino-pricing-card' + (isFeatured ? ' is-featured' : '');
      card.dataset.planId = plan.id;

      const badge = isFeatured
        ? `<span class="chidino-pricing-badge">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
               <path d="M12 2l2.4 7.4H22l-6 4.6 2.3 7.4L12 16.8 5.7 21.4 8 14 2 9.4h7.6L12 2z"/>
             </svg>
             انتخاب پیشنهادی CHIDINO
           </span>`
        : '';

      card.innerHTML = `
        ${badge}
        <div class="chidino-pricing-card-head">
          <h3 class="chidino-pricing-card-name">${plan.name}</h3>
          <span class="chidino-pricing-card-en">${plan.en}</span>
        </div>
        <p class="chidino-pricing-card-aud">${plan.audience}</p>

        <div class="chidino-pricing-price-block">
          <div class="chidino-pricing-price-row">
            <span class="chidino-pricing-price-value" data-price-value></span>
            <span class="chidino-pricing-price-unit" data-price-unit></span>
            <span class="chidino-pricing-price-period" data-price-period></span>
          </div>
          <div class="chidino-pricing-price-meta" data-price-meta></div>
        </div>

        <ul class="chidino-pricing-features">
          ${plan.features.map(featureHTML).join('')}
        </ul>

        <button type="button" class="chidino-pricing-cta" data-plan-cta>
          انتخاب پلن
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
      `;

      grid.appendChild(card);
    });

    updateAllPrices(false);
    bindPlanEvents();
  }

  /* ============================================================
     PRICE UPDATES
     ============================================================ */
  function updateAllPrices(animate) {
    CONFIG.plans.forEach((plan) => {
      const card = grid.querySelector(`[data-plan-id="${plan.id}"]`);
      if (!card) return;

      const priceValue  = card.querySelector('[data-price-value]');
      const priceUnit   = card.querySelector('[data-price-unit]');
      const pricePeriod = card.querySelector('[data-price-period]');
      const priceMeta   = card.querySelector('[data-price-meta]');

      const raw = billing === 'monthly' ? plan.price.monthly : plan.price.annual;
      const formatted = formatPrice(raw);

      const apply = () => {
        priceValue.textContent = formatted.html;
        priceValue.classList.toggle('is-soon', formatted.isSoon);

        if (formatted.isSoon) {
          priceUnit.textContent = '';
          pricePeriod.textContent = '';
          priceMeta.innerHTML = '';
          return;
        }

        priceUnit.textContent = CONFIG.currency;
        pricePeriod.textContent = billing === 'monthly' ? ' / ماهانه' : ' / سالانه';

        // meta line
        let metaHTML = '';
        if (billing === 'annual') {
          metaHTML = `پرداخت یک‌ساله`;
          if (CONFIG.annualDiscountLabel) {
            metaHTML += ` <span class="chidino-pricing-price-discount">${CONFIG.annualDiscountLabel}</span>`;
          }
        } else {
          metaHTML = `پرداخت ماهانه`;
        }
        priceMeta.innerHTML = metaHTML;
      };

      if (animate && !reduceMotion) {
        priceValue.classList.add('is-updating');
        setTimeout(() => {
          apply();
          priceValue.classList.remove('is-updating');
        }, 220);
      } else {
        apply();
      }
    });
  }

  /* ============================================================
     BILLING SWITCH
     ============================================================ */
  function setBilling(next) {
    if (next === billing) return;
    billing = next;

    switchEl.classList.toggle('is-annual', billing === 'annual');
    switchBtns.forEach((btn) => {
      const isActive = btn.dataset.billing === billing;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    updateAllPrices(true);
  }

  if (switchEl) {
    switchBtns.forEach((btn) => {
      btn.addEventListener('click', () => setBilling(btn.dataset.billing));
    });
  }

  /* ============================================================
     PLAN SELECTION
     ============================================================ */
  function bindPlanEvents() {
    grid.querySelectorAll('[data-plan-cta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('[data-plan-id]');
        if (!card) return;
        selectPlan(card.dataset.planId);
      });
    });
  }

  function selectPlan(planId) {
    selectedPlanId = planId;

    grid.querySelectorAll('.chidino-pricing-card').forEach((card) => {
      card.classList.toggle('is-selected', card.dataset.planId === planId);
    });

    const plan = CONFIG.plans.find((p) => p.id === planId);
    if (!plan) return;

    const raw = billing === 'monthly' ? plan.price.monthly : plan.price.annual;
    const formatted = formatPrice(raw);
    const periodText = billing === 'monthly' ? 'ماهانه' : 'سالانه';

    const priceText = formatted.isSoon
      ? SOON_LABEL
      : `${formatted.html} ${CONFIG.currency} / ${periodText}`;

    openModal({
      type: 'plan',
      title: 'پلن انتخابی شما',
      desc: plan.checkoutUrl
        ? 'برای ادامه، به صفحه پرداخت منتقل می‌شوید.'
        : 'ثبت‌نام اشتراک به‌زودی در دسترس قرار می‌گیرد. می‌تونید از دوره آزمایشی رایگان شروع کنید.',
      summary: [
        { label: 'پلن', value: `${plan.name} (${plan.en})` },
        { label: 'دوره پرداخت', value: periodText },
        { label: 'هزینه', value: priceText }
      ],
      actions: plan.checkoutUrl
        ? [
            { label: 'ادامه به پرداخت', href: plan.checkoutUrl, primary: true },
            { label: 'بستن', action: 'close' }
          ]
        : [
            { label: 'شروع دوره آزمایشی رایگان', action: 'trial', primary: true },
            { label: 'بستن', action: 'close' }
          ]
    });
  }

  /* ============================================================
     FREE TRIAL
     ============================================================ */
  function renderTrialMeta() {
    const durationEl = root.querySelector('[data-trial-duration]');
    const metaEl     = root.querySelector('[data-trial-meta]');
    const noteEl     = root.querySelector('[data-trial-note]');

    if (durationEl) {
      durationEl.textContent = CONFIG.trial.duration
        ? `(${CONFIG.trial.duration})`
        : 'رایگان';
    }

    if (metaEl) {
      if (CONFIG.trial.duration) {
        metaEl.innerHTML = `<span>مدت دوره آزمایشی:</span> <b>${CONFIG.trial.duration}</b>`;
      } else {
        metaEl.innerHTML = `<span>جزئیات دوره آزمایشی به‌زودی اعلام می‌شود.</span>`;
      }
    }

    if (noteEl) {
      noteEl.textContent = CONFIG.trial.terms || '';
      if (!CONFIG.trial.terms) noteEl.style.display = 'none';
    }
  }

  function handleTrialCta() {
    if (CONFIG.trial.signupUrl) {
      window.location.href = CONFIG.trial.signupUrl;
      return;
    }

    openModal({
      type: 'trial',
      title: 'دوره آزمایشی رایگان',
      desc: 'ثبت‌نام دوره آزمایشی رایگان CHIDINO به‌زودی در دسترس قرار می‌گیرد. جزئیات دقیق دوره به‌زودی اعلام می‌شود.',
      summary: CONFIG.trial.duration
        ? [{ label: 'مدت دوره', value: CONFIG.trial.duration }]
        : [{ label: 'مدت دوره', value: SOON_LABEL }],
      actions: [
        { label: 'باشه، متوجه شدم', action: 'close', primary: true }
      ]
    });
  }

  if (trialCta) {
    trialCta.addEventListener('click', handleTrialCta);
  }

  /* ============================================================
     MODAL
     ============================================================ */
  let lastFocused = null;

  function openModal({ title, desc, summary, actions }) {
    if (!modalEl) return;

    lastFocused = document.activeElement;

    modalEl.querySelector('[data-modal-title]').textContent = title;
    modalEl.querySelector('[data-modal-desc]').textContent = desc || '';

    const summaryEl = modalEl.querySelector('[data-modal-summary]');
    if (summary && summary.length) {
      summaryEl.style.display = '';
      summaryEl.innerHTML = summary.map((row) => `
        <div class="chidino-pricing-modal-summary-row">
          <span>${row.label}</span>
          <b>${row.value}</b>
        </div>
      `).join('');
    } else {
      summaryEl.style.display = 'none';
    }

    const actionsEl = modalEl.querySelector('[data-modal-actions]');
    actionsEl.innerHTML = '';
    actions.forEach((a) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chidino-pricing-modal-btn' + (a.primary ? '' : ' is-ghost');
      btn.textContent = a.label;

      if (a.href) {
        btn.addEventListener('click', () => {
          window.location.href = a.href;
        });
      } else if (a.action === 'close') {
        btn.addEventListener('click', closeModal);
      } else if (a.action === 'trial') {
        btn.addEventListener('click', () => {
          closeModal();
          handleTrialCta();
        });
      }
      actionsEl.appendChild(btn);
    });

    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // focus first button
    const firstBtn = actionsEl.querySelector('button');
    if (firstBtn) setTimeout(() => firstBtn.focus(), 50);
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalEl) {
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl.classList.contains('is-open')) closeModal();
    });
  }

  /* ============================================================
     REVEAL / MOTION
     ============================================================ */
  const hasGSAP = typeof window.gsap !== 'undefined';

  function runReveal() {
    if (reduceMotion) return;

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

      tl.to('.chidino-pricing-eyebrow', { opacity: 1, y: 0, duration: .6 })
        .to('.chidino-pricing-title-inner', { yPercent: 0, duration: .9, stagger: .08 }, '-=.35')
        .to('.chidino-pricing-desc', { opacity: 1, y: 0, duration: .7 }, '-=.5')
        .to('.chidino-pricing-toolbar', { opacity: 1, y: 0, duration: .7 }, '-=.4')
        .to('.chidino-pricing-card', { opacity: 1, y: 0, duration: .8, stagger: .12 }, '-=.35')
        .to('.chidino-pricing-trial', { opacity: 1, y: 0, duration: .7 }, '-=.3');

      if (ScrollTrigger) {
        gsap.to('.chidino-pricing-ring-1', {
          yPercent: -6, ease: 'none',
          scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }
    } else {
      // CSS fallback via IntersectionObserver
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          root.querySelectorAll(
            '.chidino-pricing-eyebrow, .chidino-pricing-desc, .chidino-pricing-toolbar, .chidino-pricing-card, .chidino-pricing-trial'
          ).forEach((el) => {
            el.style.opacity = '1';
            el.style.transform = 'none';
            el.style.transition = 'opacity .7s ease, transform .7s ease';
          });
          root.querySelectorAll('.chidino-pricing-title-inner').forEach((el) => {
            el.style.transform = 'none';
            el.style.transition = 'transform .9s ease';
          });
          io.disconnect();
        });
      }, { threshold: 0.2 });
      io.observe(root);
    }
  }

  /* ============================================================
     INIT
     ============================================================ */
  renderPlans();
  renderTrialMeta();
  runReveal();

  // optional Lucide re-init
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
})();