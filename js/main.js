/**
 * main.js — shared UI helpers used on every page:
 * utilities, toast notifications, confirmation dialog, navbar state,
 * and scroll-reveal animation.
 */
const Utils = (() => {
  // Branding, currency and tax come from config.js
  const TAX_RATE = SITE.taxRate;
  const MAX_NIGHTS = SITE.maxNights;

  const el = (id) => document.getElementById(id);

  const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  const formatMoney = (n) => SITE.currency + Math.round(Number(n) || 0).toLocaleString(SITE.locale);

  const formatDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso.slice(0, 10) + 'T00:00:00').toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  /** Today's date as YYYY-MM-DD in the user's local timezone. */
  const todayISO = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };

  /** Number of nights between two YYYY-MM-DD strings. */
  const nightsBetween = (checkin, checkout) =>
    Math.round((new Date(checkout + 'T00:00:00') - new Date(checkin + 'T00:00:00')) / 86400000);

  /** Subtotal, tax and total for a stay. */
  const priceBreakdown = (pricePerNight, nights) => {
    const subtotal = pricePerNight * nights;
    const tax = Math.round(subtotal * TAX_RATE);
    return { subtotal, tax, total: subtotal + tax };
  };

  const getParam = (name) => new URLSearchParams(window.location.search).get(name);

  const badge = (text, tone = 'muted') => `<span class="badge badge-${tone}">${escapeHtml(text)}</span>`;

  const statusBadge = (status) => badge(status, {
    Pending: 'warning', Confirmed: 'success', Cancelled: 'danger'
  }[status] || 'muted');

  const paymentBadge = (status) => badge(status, {
    Paid: 'success', Unpaid: 'muted', 'Pay at Hotel': 'info', 'Refund Initiated': 'warning'
  }[status] || 'muted');

  /** Show a success/error/info notification. */
  function toast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.textContent = message;
    container.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => t.remove(), 350);
    }, 3800);
  }

  /** Promise-based confirmation dialog. Resolves true or false. */
  function confirmDialog(message, { okText = 'Confirm', danger = false } = {}) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.innerHTML = `
        <div class="modal" role="dialog" aria-modal="true">
          <p class="modal-message"></p>
          <div class="modal-actions">
            <button class="btn btn-outline" data-act="no">Cancel</button>
            <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-act="yes"></button>
          </div>
        </div>`;
      overlay.querySelector('.modal-message').textContent = message;
      overlay.querySelector('[data-act="yes"]').textContent = okText;

      const close = (value) => { overlay.remove(); resolve(value); };
      overlay.addEventListener('click', (e) => {
        const act = e.target.dataset.act;
        if (act) close(act === 'yes');
        else if (e.target === overlay) close(false);
      });
      document.body.appendChild(overlay);
    });
  }

  /** Build the navbar auth area and mobile menu toggle. */
  function initNavbar() {
    const page = document.body.dataset.page;
    document.querySelectorAll('[data-page]').forEach((a) => {
      if (a.dataset.page === page) a.classList.add('active');
    });

    const toggle = el('nav-toggle');
    const links = el('nav-links');
    if (toggle && links) toggle.addEventListener('click', () => links.classList.toggle('open'));

    const auth = el('auth-links');
    if (!auth) return;
    const user = Auth.current();
    if (user) {
      auth.innerHTML = `
        ${user.role === 'admin' ? '<a href="admin.html" class="btn btn-outline btn-sm">Admin</a>' : ''}
        ${user.role === 'partner' ? '<a href="partner.html" class="btn btn-outline btn-sm">Partner Dashboard</a>' : ''}
        <span class="user-chip"><i class="fa-solid fa-user"></i> ${escapeHtml(user.name.split(' ')[0])}</span>
        <button class="btn btn-primary btn-sm" id="logout-btn">Logout</button>`;
      el('logout-btn').addEventListener('click', () => {
        Auth.logout();
        Utils.toast('You have been logged out.');
        setTimeout(() => { location.href = 'index.html'; }, 600);
      });
    } else {
      auth.innerHTML = `
        <a href="login.html" class="btn btn-outline btn-sm">Login</a>
        <a href="register.html" class="btn btn-primary btn-sm">Sign up</a>`;
    }
  }

  /** Fade in elements with the .reveal class as they scroll into view. */
  function observeReveal(root = document) {
    if (!('IntersectionObserver' in window)) {
      root.querySelectorAll('.reveal').forEach((n) => n.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    root.querySelectorAll('.reveal:not(.visible)').forEach((n) => io.observe(n));
  }

  /** Fill every [data-cfg] element with the matching value from config.js. */
  function applyConfig() {
    document.querySelectorAll('[data-cfg]').forEach((node) => {
      const value = SITE[node.dataset.cfg];
      if (value !== undefined) node.textContent = value;
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyConfig();
    initNavbar();
    observeReveal();
    const year = el('year');
    if (year) year.textContent = new Date().getFullYear();
  });

  return {
    TAX_RATE, MAX_NIGHTS, el, escapeHtml, formatMoney, formatDate, todayISO,
    nightsBetween, priceBreakdown, getParam, badge, statusBadge, paymentBadge,
    toast, confirmDialog, observeReveal
  };
})();
