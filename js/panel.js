/* ============================================================
   CHIDINO — SECTION 04: RESTAURANT CONTROL PANEL
   Vanilla JS · GSAP · Lucide
   ============================================================ */
(() => {
  'use strict';

  const root = document.querySelector('.chidino-control');
  if (!root) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = !!window.gsap;

  /* ---------- STATE ---------- */
  const state = {
    activeTab: 'orders',
    orders: [
      { id: 128, table: '08', product: 'پاستا آلفردو', qty: 2, time: '۱۲:۴۲', status: 'preparing' },
      { id: 129, table: '03', product: 'برگر مخصوص', qty: 1, time: '۱۲:۴۵', status: 'new' },
      { id: 130, table: '05', product: 'پیتزا پپرونی', qty: 1, time: '۱۲:۴۸', status: 'ready' },
      { id: 131, table: '02', product: 'قهوه لاته', qty: 2, time: '۱۲:۵۱', status: 'new' },
    ],
    tables: [
      { number: '01', status: 'free', guests: 0, order: null },
      { number: '02', status: 'occupied', guests: 4, order: 'قهوه لاته × ۲' },
      { number: '03', status: 'new', guests: 2, order: 'برگر مخصوص × ۱' },
      { number: '04', status: 'free', guests: 0, order: null },
      { number: '05', status: 'occupied', guests: 3, order: 'پیتزا پپرونی × ۱' },
      { number: '06', status: 'free', guests: 0, order: null },
      { number: '07', status: 'occupied', guests: 2, order: 'پاستا آلفردو × ۱' },
      { number: '08', status: 'occupied', guests: 5, order: 'پاستا آلفردو × ۲' },
    ],
    menu: [
      { id: 1, name: 'پاستا آلفردو', category: 'غذای اصلی', price: '۳۲۵,۰۰۰', available: true },
      { id: 2, name: 'برگر مخصوص', category: 'غذای اصلی', price: '۲۸۰,۰۰۰', available: true },
      { id: 3, name: 'پیتزا پپرونی', category: 'غذای اصلی', price: '۳۱۰,۰۰۰', available: true },
      { id: 4, name: 'قهوه لاته', category: 'نوشیدنی', price: '۹۵,۰۰۰', available: true },
    ],
    selectedTable: null,
    summaryBase: { new: 3, preparing: 5, ready: 2 },
  };

  const STATUS_LABELS = {
    new: 'سفارش جدید',
    preparing: 'در حال آماده‌سازی',
    ready: 'آماده تحویل',
    delivered: 'تحویل شد',
  };

  const STATUS_ACTIONS = {
    new: { label: 'شروع آماده‌سازی', next: 'preparing' },
    preparing: { label: 'آماده تحویل', next: 'ready' },
    ready: { label: 'تحویل شد', next: 'delivered' },
    delivered: null,
  };

  const TABLE_LABELS = { free: 'آزاد', occupied: 'مشغول', new: 'دارای سفارش جدید' };

  const toFa = (n) => Number(n).toLocaleString('fa-IR', { useGrouping: false });

  /* ---------- ELEMENTS ---------- */
  const tabs = [...root.querySelectorAll('.cc-nav-item')];
  const panels = [...root.querySelectorAll('.cc-panel')];
  const ordersEl = root.querySelector('[data-cc-orders]');
  const summaryEl = root.querySelector('[data-cc-summary]');
  const tablesEl = root.querySelector('[data-cc-tables]');
  const tableDetailEl = root.querySelector('[data-cc-table-detail]');
  const tableDetailBody = root.querySelector('[data-cc-table-detail-body]');
  const tableDetailClose = root.querySelector('[data-cc-table-close]');
  const menuListEl = root.querySelector('[data-cc-menu-list]');
  const toastsEl = root.querySelector('[data-cc-toasts]');
  const clockEl = root.querySelector('[data-cc-clock]');
  const miniBarsEl = root.querySelector('[data-cc-mini-bars]');
  const weeklyBarsEl = root.querySelector('[data-cc-weekly-bars]');
  const topProductsEl = root.querySelector('[data-cc-top-products]');

  /* ============================================================
     TABS
     ============================================================ */
  function activateTab(name, animate = true) {
    if (!name || name === state.activeTab) {
      if (!name) return;
    }
    const prev = state.activeTab;
    state.activeTab = name;

    tabs.forEach((t) => {
      const active = t.dataset.ccTab === name;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });

    panels.forEach((p) => {
      const active = p.dataset.ccPanel === name;
      p.classList.toggle('is-active', active);
      p.hidden = !active;
    });

    const panel = panels.find((p) => p.dataset.ccPanel === name);
    if (!panel) return;

    if (animate && !reduceMotion && hasGSAP && prev !== name) {
      const inner = panel.children;
      gsap.fromTo(panel, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
      if (inner.length) {
        gsap.fromTo(inner,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, delay: 0.08, ease: 'power2.out' }
        );
      }
    }

    // Per-panel entry animations
    if (name === 'overview') animateMiniChart();
    if (name === 'reports') animateReportChart();
    if (name === 'menu') renderMenu();
    if (name === 'tables') renderTables();
    if (name === 'orders') renderOrders();
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.ccTab));
  });

  /* ============================================================
     ORDERS
     ============================================================ */
  function renderOrders() {
    if (!ordersEl) return;
    ordersEl.innerHTML = '';

    state.orders.forEach((order) => {
      const row = document.createElement('article');
      row.className = `cc-order${order.status === 'delivered' ? ' is-delivered' : ''}`;
      row.dataset.orderId = order.id;

      const action = STATUS_ACTIONS[order.status];
      const isDone = !action;

      row.innerHTML = `
        <div class="cc-order-id">
          <b>#${toFa(order.id)}</b>
          <small>میز ${order.table}</small>
        </div>
        <div class="cc-order-main">
          <div class="cc-order-product">
            <span>${order.product}</span>
            <span class="cc-order-qty">× ${toFa(order.qty)}</span>
          </div>
          <div class="cc-order-time">${order.time}</div>
        </div>
        <div class="cc-order-side">
          <span class="cc-status is-${order.status}">${STATUS_LABELS[order.status]}</span>
          <button class="cc-action${isDone ? ' is-done' : ''}" data-order-action="${order.id}" ${isDone ? 'disabled' : ''}>
            ${isDone ? 'تحویل شد' : action.label}
          </button>
        </div>
      `;

      ordersEl.appendChild(row);
    });

    updateSummary();
  }

  function updateSummary() {
    if (!summaryEl) return;
    const counts = state.orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, { new: 0, preparing: 0, ready: 0, delivered: 0 });

    const map = {
      new: counts.new,
      preparing: counts.preparing,
      ready: counts.ready,
    };

    Object.entries(map).forEach(([key, val]) => {
      const el = summaryEl.querySelector(`[data-count="${key}"]`);
      if (!el) return;
      const prev = Number(el.dataset.prev || el.textContent.replace(/[^\d۰-۹]/g, '') || 0);
      el.textContent = toFa(val);
      el.dataset.prev = val;
      if (prev !== val && !reduceMotion && hasGSAP) {
        gsap.fromTo(el, { scale: 1.25, color: '#EA431C' },
          { scale: 1, color: '#2B180C', duration: 0.45, ease: 'back.out(1.8)' });
      }
    });
  }

  function advanceOrder(id) {
    const order = state.orders.find((o) => o.id === id);
    if (!order) return;
    const action = STATUS_ACTIONS[order.status];
    if (!action) return;

    order.status = action.next;
    renderOrders();

    const labels = {
      preparing: `سفارش #${toFa(id)} به آماده‌سازی رفت`,
      ready: `سفارش #${toFa(id)} آماده تحویل شد`,
      delivered: `سفارش #${toFa(id)} تحویل داده شد`,
    };
    showToast(labels[order.status] || 'وضعیت سفارش به‌روز شد');
  }

  if (ordersEl) {
    ordersEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-order-action]');
      if (!btn || btn.disabled) return;
      advanceOrder(Number(btn.dataset.orderAction));
    });
  }

  /* ============================================================
     TABLES
     ============================================================ */
  function renderTables() {
    if (!tablesEl) return;
    tablesEl.innerHTML = '';

    state.tables.forEach((table) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cc-table is-${table.status}${state.selectedTable === table.number ? ' is-selected' : ''}`;
      btn.dataset.table = table.number;
      btn.innerHTML = `
        <b>${table.number}</b>
        <small>${TABLE_LABELS[table.status]}</small>
      `;
      tablesEl.appendChild(btn);
    });
  }

  function openTableDetail(number) {
    const table = state.tables.find((t) => t.number === number);
    if (!table || !tableDetailEl || !tableDetailBody) return;

    state.selectedTable = number;
    renderTables();

    tableDetailBody.innerHTML = `
      <div class="cc-td-head">
        <span class="cc-td-num">میز ${table.number}</span>
        <span class="cc-td-status is-${table.status}">${TABLE_LABELS[table.status]}</span>
      </div>
      <div class="cc-td-grid">
        <div class="cc-td-cell"><small>تعداد مهمان</small><b>${toFa(table.guests)} نفر</b></div>
        <div class="cc-td-cell"><small>سفارش فعال</small><b>${table.order || '—'}</b></div>
      </div>
      <div class="cc-td-actions">
        <button class="cc-td-btn" data-table-set="free" data-table="${table.number}">آزادسازی میز</button>
        <button class="cc-td-btn is-ghost" data-table-set="occupied" data-table="${table.number}">میزبانی مشتری</button>
        <button class="cc-td-btn is-ghost" data-table-set="new" data-table="${table.number}">ثبت سفارش جدید</button>
      </div>
    `;

    tableDetailEl.hidden = false;
    tableDetailEl.classList.add('is-visible');

    if (!reduceMotion && hasGSAP) {
      gsap.fromTo(tableDetailEl, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
    }
  }

  function closeTableDetail() {
    state.selectedTable = null;
    if (tableDetailEl) {
      tableDetailEl.hidden = true;
      tableDetailEl.classList.remove('is-visible');
    }
    renderTables();
  }

  if (tablesEl) {
    tablesEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.cc-table');
      if (!btn) return;
      openTableDetail(btn.dataset.table);
    });
  }

  if (tableDetailBody) {
    tableDetailBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-table-set]');
      if (!btn) return;
      const table = state.tables.find((t) => t.number === btn.dataset.table);
      if (!table) return;

      const next = btn.dataset.tableSet;
      table.status = next;
      if (next === 'free') { table.guests = 0; table.order = null; }
      if (next === 'occupied' && !table.guests) { table.guests = 2; }
      if (next === 'new') { table.order = table.order || 'سفارش جدید در انتظار'; }

      openTableDetail(table.number);
      showToast(`وضعیت میز ${table.number} به «${TABLE_LABELS[next]}» تغییر کرد`);
    });
  }

  if (tableDetailClose) {
    tableDetailClose.addEventListener('click', closeTableDetail);
  }

  /* ============================================================
     MENU MANAGEMENT
     ============================================================ */
  function renderMenu() {
    if (!menuListEl) return;
    menuListEl.innerHTML = '';

    state.menu.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'cc-menu-item';
      row.innerHTML = `
        <span class="cc-menu-thumb" aria-hidden="true"></span>
        <div class="cc-menu-info">
          <b>${item.name}</b>
          <small>${item.category}</small>
        </div>
        <span class="cc-menu-price">${item.price} تومان</span>
        <div class="cc-toggle-wrap">
          <button class="cc-toggle" role="switch" aria-checked="${item.available}" data-menu-toggle="${item.id}" aria-label="وضعیت نمایش ${item.name}"></button>
          <span class="cc-toggle-label">${item.available ? 'فعال' : 'غیرفعال'}</span>
        </div>
      `;
      menuListEl.appendChild(row);
    });
  }

  if (menuListEl) {
    menuListEl.addEventListener('click', (e) => {
      const toggle = e.target.closest('[data-menu-toggle]');
      if (!toggle) return;
      const id = Number(toggle.dataset.menuToggle);
      const item = state.menu.find((m) => m.id === id);
      if (!item) return;

      item.available = !item.available;
      toggle.setAttribute('aria-checked', String(item.available));
      const label = toggle.parentElement.querySelector('.cc-toggle-label');
      if (label) label.textContent = item.available ? 'فعال' : 'غیرفعال';

      showToast(`${item.name} ${item.available ? 'در منو فعال شد' : 'از منو غیرفعال شد'}`);
    });
  }

  /* ============================================================
     CHARTS
     ============================================================ */
  function animateMiniChart() {
    if (!miniBarsEl || miniBarsEl.dataset.built === '1') return;
    miniBarsEl.dataset.built = '1';

    const data = [28, 44, 36, 58, 72, 64, 80, 52, 40];
    const hours = ['۱۰', '۱۱', '۱۲', '۱۳', '۱۴', '۱۵', '۱۶', '۱۷', '۱۸'];
    const max = Math.max(...data);

    miniBarsEl.innerHTML = data.map((v, i) => `
      <div class="cc-mini-bar">
        <span style="height:0%" data-h="${Math.round((v / max) * 100)}%"></span>
        <small>${hours[i]}</small>
      </div>
    `).join('');

    const bars = [...miniBarsEl.querySelectorAll('span')];
    requestAnimationFrame(() => {
      bars.forEach((bar, i) => {
        setTimeout(() => { bar.style.height = bar.dataset.h; }, reduceMotion ? 0 : i * 45);
      });
    });
  }

  function animateReportChart() {
    if (!weeklyBarsEl) return;
    if (weeklyBarsEl.dataset.built !== '1') {
      weeklyBarsEl.dataset.built = '1';
      const data = [42, 58, 46, 72, 66, 88, 54];
      const days = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
      const max = Math.max(...data);

      weeklyBarsEl.innerHTML = data.map((v, i) => `
        <div class="cc-weekly-bar">
          <i style="height:0%" data-h="${Math.round((v / max) * 100)}%"></i>
          <small>${days[i]}</small>
        </div>
      `).join('');
    }

    const bars = [...weeklyBarsEl.querySelectorAll('i')];
    requestAnimationFrame(() => {
      bars.forEach((bar, i) => {
        bar.style.height = '0%';
        setTimeout(() => { bar.style.height = bar.dataset.h; }, reduceMotion ? 0 : 60 + i * 50);
      });
    });

    // Animate top product progress bars
    if (topProductsEl) {
      const fills = [...topProductsEl.querySelectorAll('i b')];
      fills.forEach((fill, i) => {
        const target = fill.style.width;
        fill.style.width = '0%';
        setTimeout(() => { fill.style.width = target; }, reduceMotion ? 0 : 150 + i * 70);
      });
    }
  }

  /* ============================================================
     TOASTS
     ============================================================ */
  function showToast(message) {
    if (!toastsEl) return;
    const toast = document.createElement('div');
    toast.className = 'cc-toast';
    toast.innerHTML = `<i data-lucide="check-circle-2"></i><span>${message}</span>`;
    toastsEl.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();

    setTimeout(() => {
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 300);
    }, 2200);
  }

  /* ============================================================
     CLOCK
     ============================================================ */
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    clockEl.textContent = `${toFa(hh)}:${toFa(mm)}`;
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    // Replace Persian digits for order IDs used in JS lookups (keep data as numbers)
    renderOrders();
    renderTables();
    renderMenu();
    updateClock();
    setInterval(updateClock, 30000);

    if (window.lucide) window.lucide.createIcons();

    // Ensure default tab is orders
    activateTab('orders', false);
  }

  // Safe init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();