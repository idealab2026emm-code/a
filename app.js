/* ============================================================
   STUDENT LEAVE APPLICATION SYSTEM — SHARED APP LOGIC
   ============================================================ */

'use strict';

/* ---- Constants ---- */
const STORAGE_KEYS = {
  user:   'slas_user',
  leaves: 'slas_leaves',
  theme:  'slas_theme',
  profile:'slas_profile',
};

const DEMO_CREDENTIALS = [
  { id: 'STU001', password: 'password123', name: 'Aarav Sharma',      regNo: '2024CS001', dept: 'Computer Science', year: '3rd Year', email: 'aarav.sharma@college.edu',   phone: '+91 98765 43210' },
  { id: 'STU002', password: 'student456',  name: 'Priya Nair',        regNo: '2024EC002', dept: 'Electronics & Communication', year: '2nd Year', email: 'priya.nair@college.edu',     phone: '+91 91234 56789' },
  { id: 'STU003', password: 'mypass789',   name: 'Rahul Verma', regNo: '2024ME003', dept: 'Mechanical Engineering', year: '4th Year', email: 'rahul.verma@college.edu',   phone: '+91 87654 32109' },
];

const SEED_LEAVES = [
  { id: 'LV001', type: 'Sick Leave',      fromDate: '2025-03-05', toDate: '2025-03-07', reason: 'High fever and flu symptoms', status: 'approved',  appliedOn: '2025-03-04' },
  { id: 'LV002', type: 'Casual Leave',    fromDate: '2025-02-14', toDate: '2025-02-14', reason: 'Family function attendance',  status: 'approved',  appliedOn: '2025-02-12' },
  { id: 'LV003', type: 'Emergency Leave', fromDate: '2025-04-01', toDate: '2025-04-03', reason: 'Medical emergency at home',  status: 'pending',   appliedOn: '2025-03-31' },
  { id: 'LV004', type: 'Casual Leave',    fromDate: '2025-01-20', toDate: '2025-01-20', reason: 'Personal work',              status: 'rejected',  appliedOn: '2025-01-19' },
  { id: 'LV005', type: 'Sick Leave',      fromDate: '2025-04-08', toDate: '2025-04-09', reason: 'Throat infection',           status: 'pending',   appliedOn: '2025-04-07' },
];

/* ============================
   AUTH
   ============================ */
function getUser() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.user)); } catch { return null; }
}

function requireAuth() {
  if (!getUser()) {
    window.location.href = 'index.html';
    return false;
  }
  return true;
}

function login(studentId, password) {
  const cred = DEMO_CREDENTIALS.find(c => c.id === studentId && c.password === password);
  if (!cred) return false;
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(cred));
  // Seed profile if not exists
  if (!localStorage.getItem(STORAGE_KEYS.profile + '_' + cred.id)) {
    localStorage.setItem(STORAGE_KEYS.profile + '_' + cred.id, JSON.stringify(cred));
  }
  // Seed leaves if not exists
  if (!localStorage.getItem(STORAGE_KEYS.leaves + '_' + cred.id)) {
    localStorage.setItem(STORAGE_KEYS.leaves + '_' + cred.id, JSON.stringify(SEED_LEAVES));
  }
  return true;
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.user);
  window.location.href = 'index.html';
}

/* ============================
   PROFILE
   ============================ */
function getProfile() {
  const user = getUser();
  if (!user) return null;
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.profile + '_' + user.id)) || user;
  } catch { return user; }
}

function saveProfile(data) {
  const user = getUser();
  if (!user) return;
  const merged = { ...user, ...data };
  localStorage.setItem(STORAGE_KEYS.profile + '_' + user.id, JSON.stringify(merged));
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(merged));
}

/* ============================
   LEAVES
   ============================ */
function getLeaves() {
  const user = getUser();
  if (!user) return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.leaves + '_' + user.id)) || [];
  } catch { return []; }
}

function addLeave(leave) {
  const user = getUser();
  if (!user) return;
  const leaves = getLeaves();
  const newLeave = {
    id: 'LV' + Date.now(),
    ...leave,
    status: 'pending',
    appliedOn: new Date().toISOString().split('T')[0],
  };
  leaves.unshift(newLeave);
  localStorage.setItem(STORAGE_KEYS.leaves + '_' + user.id, JSON.stringify(leaves));
  return newLeave;
}

function getLeaveStats() {
  const leaves = getLeaves();
  return {
    total:    leaves.length,
    approved: leaves.filter(l => l.status === 'approved').length,
    pending:  leaves.filter(l => l.status === 'pending').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
  };
}

/* ============================
   THEME
   ============================ */
function getTheme() {
  return localStorage.getItem(STORAGE_KEYS.theme) || 'light';
}
function applyTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}
function toggleTheme() {
  const current = getTheme();
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

/* ============================
   SIDEBAR / NAV
   ============================ */
function initSidebar(activePage) {
  const hamburger = document.getElementById('hamburger');
  const sidebar   = document.getElementById('sidebar');
  const overlay   = document.getElementById('sidebar-overlay');

  if (hamburger && sidebar && overlay) {
    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('show');
    });
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
    });
  }

  // Highlight active nav item
  if (activePage) {
    document.querySelectorAll('.nav-item').forEach(item => {
      if (item.dataset.page === activePage) item.classList.add('active');
    });
  }

  // Logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);

  // Update user info in sidebar
  const profile = getProfile();
  if (profile) {
    const nameEls = document.querySelectorAll('.sb-user-name');
    const initEls = document.querySelectorAll('.sb-user-init');
    nameEls.forEach(el => el.textContent = profile.name);
    initEls.forEach(el => el.textContent = profile.name.charAt(0).toUpperCase());
  }
}

/* ============================
   THEME TOGGLE BUTTON
   ============================ */
function initThemeToggle() {
  applyTheme(getTheme());
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.addEventListener('click', toggleTheme);
}

/* ============================
   TOAST NOTIFICATIONS
   ============================ */
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => toast.remove(), 3800);
}

/* ============================
   FORM VALIDATION
   ============================ */
function validateField(input) {
  const group = input.closest('.form-group');
  const errorEl = group?.querySelector('.field-error');
  let valid = true;
  let msg = '';

  if (input.hasAttribute('required') && !input.value.trim()) {
    valid = false;
    msg = 'This field is required.';
  } else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
    valid = false;
    msg = 'Enter a valid email address.';
  } else if (input.dataset.min && input.value.trim().length < parseInt(input.dataset.min)) {
    valid = false;
    msg = `Minimum ${input.dataset.min} characters required.`;
  }

  if (group) group.classList.toggle('has-error', !valid);
  if (errorEl) { errorEl.textContent = msg; errorEl.classList.toggle('show', !valid); }
  return valid;
}

function validateForm(form) {
  let isValid = true;
  form.querySelectorAll('input[required], select[required], textarea[required]').forEach(field => {
    if (!validateField(field)) isValid = false;
  });
  // Extra: check fromDate <= toDate
  const from = form.querySelector('[name="fromDate"]');
  const to   = form.querySelector('[name="toDate"]');
  if (from && to && from.value && to.value && from.value > to.value) {
    const group = to.closest('.form-group');
    const err = group?.querySelector('.field-error');
    if (group) group.classList.add('has-error');
    if (err) { err.textContent = '"To Date" cannot be before "From Date".'; err.classList.add('show'); }
    isValid = false;
  }
  return isValid;
}

/* ============================
   COUNTING ANIMATION
   ============================ */
function animateCount(el, target, duration = 700) {
  let start = 0;
  const step = Math.ceil(target / (duration / 16));
  const timer = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = start;
    if (start >= target) clearInterval(timer);
  }, 16);
}

/* ============================
   DATE HELPERS
   ============================ */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function daysBetween(from, to) {
  const a = new Date(from), b = new Date(to);
  return Math.max(1, Math.round((b - a) / 86400000) + 1);
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}
