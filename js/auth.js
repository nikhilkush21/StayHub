/**
 * auth.js — sign up, login, logout and role guards.
 * Roles: customer (traveller), partner (hotel owner), admin.
 *
 * SECURITY NOTE: frontend-only demo. Passwords are stored in plain text
 * and role checks run in the browser. A real platform needs a server.
 */
const Auth = (() => {
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const isPhone = (v) => /^[6-9]\d{9}$/.test(v);
  const isStrongPassword = (v) => v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v);

  function ensureDemoAccounts() {
    const users = Storage.getUsers();
    let changed = false;
    Storage.DEMO_USERS.forEach((d) => {
      if (!users.some((u) => u.email === d.email)) { users.push(d); changed = true; }
    });
    if (changed) Storage.saveUsers(users);
  }

  function register(d) {
    const errors = {};
    if (d.name.trim().length < 3) errors.name = 'Enter your full name (at least 3 characters).';
    if (!isEmail(d.email)) errors.email = 'Enter a valid email address.';
    if (!isPhone(d.phone)) errors.phone = 'Enter a valid 10-digit mobile number starting with 6–9.';
    if (!isStrongPassword(d.password)) errors.password = 'Use at least 8 characters with letters and numbers.';
    if (d.confirm !== d.password) errors.confirm = 'Passwords do not match.';
    if (Object.keys(errors).length) return { ok: false, errors };

    const users = Storage.getUsers();
    if (users.some((u) => u.email.toLowerCase() === d.email.trim().toLowerCase())) {
      return { ok: false, errors: { email: 'An account with this email already exists.' } };
    }
    const user = {
      id: Storage.uid('U'), name: d.name.trim(), email: d.email.trim(), phone: d.phone.trim(),
      password: d.password, role: d.role === 'partner' ? 'partner' : 'customer',
      createdAt: new Date().toISOString()
    };
    users.push(user);
    Storage.saveUsers(users);
    return { ok: true, user };
  }

  function login(email, password) {
    const user = Storage.getUsers().find((u) =>
      u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password);
    if (!user) return { ok: false, message: 'Invalid email or password.' };
    const session = { id: user.id, name: user.name, email: user.email, role: user.role };
    Storage.setCurrentUser(session);
    return { ok: true, user: session };
  }

  const logout = () => Storage.clearCurrentUser();
  const current = () => Storage.getCurrentUser();
  const hasRole = (...roles) => { const u = current(); return !!u && roles.includes(u.role); };

  /** Sends visitors to login and returns to this page afterwards. */
  function requireLogin() {
    if (current()) return true;
    const page = location.pathname.split('/').pop() || 'index.html';
    location.href = 'login.html?redirect=' + encodeURIComponent(page + location.search);
    return false;
  }

  /** Blocks pages that need a specific role (demo check, not secure). */
  function requireRole(...roles) {
    if (hasRole(...roles)) return true;
    // If not logged in at all, redirect to login without reason=role
    if (!current()) {
      const page = location.pathname.split('/').pop() || 'index.html';
      location.href = 'login.html?redirect=' + encodeURIComponent(page);
    } else {
      // Logged in but wrong role — go to home
      location.href = 'index.html';
    }
    return false;
  }

  function setError(id, msg) {
    const e = document.getElementById('err-' + id);
    if (e) e.textContent = msg || '';
    const input = document.getElementById(id);
    if (input) input.classList.toggle('invalid', !!msg);
  }

  const safeRedirect = (r) => (/^[\w-]+\.html(\?.*)?$/.test(r) ? r : null);

  function initLogin() {
    const form = document.getElementById('login-form');
    if (!form) return;
    // Only show role-error toast when user is NOT already logged in
    if (Utils.getParam('reason') === 'role' && !current()) {
      Utils.toast('Please log in with an account that has access to that page.', 'error');
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      setError('email'); setError('password');
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      let ok = true;
      if (!isEmail(email)) { setError('email', 'Enter a valid email address.'); ok = false; }
      if (!password) { setError('password', 'Password is required.'); ok = false; }
      if (!ok) return;

      const res = login(email, password);
      if (!res.ok) { Utils.toast(res.message, 'error'); return; }
      Utils.toast(`Welcome, ${res.user.name}!`);
      const fallback = { admin: 'admin.html', partner: 'partner.html' }[res.user.role] || 'index.html';
      const redirect = safeRedirect(Utils.getParam('redirect') || '');
      setTimeout(() => { location.href = redirect || fallback; }, 700);
    });
  }

  function initRegister() {
    const form = document.getElementById('register-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = ['name', 'email', 'phone', 'password', 'confirm'];
      fields.forEach((f) => setError(f));
      const res = register({
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        password: document.getElementById('password').value,
        confirm: document.getElementById('confirm').value,
        role: document.getElementById('role').value
      });
      if (!res.ok) {
        Object.entries(res.errors).forEach(([k, v]) => setError(k, v));
        Utils.toast('Please fix the highlighted fields.', 'error');
        return;
      }
      Utils.toast('Account created. Please log in.');
      setTimeout(() => { location.href = 'login.html'; }, 900);
    });
  }

  ensureDemoAccounts();
  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'login') initLogin();
    if (page === 'register') initRegister();
  });

  return { isEmail, isPhone, register, login, logout, current, hasRole, requireLogin, requireRole, setError, ensureDemoAccounts };
})();
