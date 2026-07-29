(() => {
const API_BASE = 'http://localhost:8080/api/v1';
const AUTH_TOKEN_KEY = 'token';
const AUTH_USER_KEY = 'user';

/* ---------- API Client ---------- */
async function apiFetch(path, options = {}) {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = data?.message || data?.error || data?.details || `Request failed with status ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.response = { status: res.status, data };
    throw err;
  }
  return { status: res.status, data };
}

/* ---------- Auth ---------- */
function parseUser(payload, fallbackEmail = '') {
  const src = payload?.user || payload || {};
  return {
    id: src.id || src.userId || null,
    email: src.email || fallbackEmail,
    username: src.name || src.username || (fallbackEmail || '').split('@')[0] || 'user'
  };
}

function getUser() {
  try { return JSON.parse(localStorage.getItem(AUTH_USER_KEY) || 'null'); } catch { return null; }
}
function isAuthenticated() {
  return Boolean(localStorage.getItem(AUTH_TOKEN_KEY) && getUser());
}

async function login(email, password) {
  if (!email || !password) throw new Error('Please fill in all fields');
  const { data } = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  const token = data?.token || data?.jwt || data?.accessToken || (typeof data === 'string' ? data : null);
  if (!token) throw new Error('Login succeeded but no token was returned by the backend.');
  const session = { token, user: parseUser(data, email) };
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(session.user));
  return session;
}

async function register(username, email, password) {
  if (!username || !email || !password) throw new Error('Please fill in all fields');
  if (password.length < 6) throw new Error('Password must be at least 6 characters');
  const { data } = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: username, email, password, contact: null })
  });
  const user = parseUser(data, email);
  return { registeredUser: user };
}

function logout() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

/* ---------- Items ---------- */
function normalizeType(v) { return String(v || '').toLowerCase() === 'found' ? 'found' : 'lost'; }
function normalizeStatus(v) {
  const n = String(v || '').toLowerCase();
  if (n === 'matched') return 'matched';
  if (n === 'claimed' || n === 'closed') return 'resolved';
  return 'active';
}
function normalizeItem(item, fallbackType) {
  const type = normalizeType(item?.type || item?.status || fallbackType);
  return {
    id: item?.id || item?.itemId || Date.now(),
    type,
    title: item?.title || 'Untitled item',
    description: item?.description || '',
    category: item?.category || 'General',
    location: item?.location || 'Unknown location',
    date: item?.date || item?.lostAt?.slice?.(0, 10) || item?.foundAt?.slice?.(0, 10) || 'Not provided',
    status: normalizeStatus(item?.status),
    reportedBy: item?.reportedBy || 'Unknown'
  };
}

async function getItems() {
  const { data } = await apiFetch('/items/mine');
  const list = Array.isArray(data) ? data : data?.items || data?.content || [];
  return list.map(i => normalizeItem(i));
}

async function reportItem(item) {
  const endpoint = item.type === 'found' ? '/items/found' : '/items/report';
  const { data } = await apiFetch(endpoint, {
    method: 'POST',
    body: JSON.stringify({
      title: item.title,
      description: item.description,
      category: item.category,
      location: item.location
    })
  });
  const createdItem = normalizeItem(data, item.type);
  const matches = (Array.isArray(data?.matches) ? data.matches : []).map(m => ({
    itemId: m?.itemId || null,
    title: m?.title || 'Untitled item',
    description: m?.description || '',
    location: m?.location || 'Unknown location',
    category: m?.category || 'General',
    type: normalizeType(m?.type),
    score: typeof m?.score === 'number' ? m.score : 0
  }));
  return { createdItem, matches, message: data?.message || 'Item reported successfully.' };
}

/* ---------- Query params ---------- */
function getQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const obj = {};
  params.forEach((v, k) => obj[k] = v);
  return obj;
}

/* ---------- Router ---------- */
const routes = {};
let currentPage = null;

function registerPage(path, init) {
  routes[path] = init;
}

function registerRoutes(map) {
  Object.entries(map).forEach(([path, init]) => registerPage(path, init));
}

function resolveRoute(path) {
  if (routes[path]) return path;
  return '404';
}

function navigateTo(path, skipPush) {
  if (!skipPush) {
    history.pushState(null, '', path);
  } else {
    history.replaceState(null, '', path);
  }
  handleRoute();
  window.scrollTo(0, 0);
}

function handleRoute() {
  const path = window.location.pathname;
  const handler = routes[resolveRoute(path)];
  if (!handler) {
    navigateTo('/404');
    return;
  }
  if (currentPage && currentPage().cleanup) currentPage().cleanup();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById(handler.pageId);
  if (el) {
    el.classList.add('active');
    handler.init();
    currentPage = () => handler;
  }
}

window.addEventListener('popstate', handleRoute);
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-nav]');
  if (a) {
    e.preventDefault();
    navigateTo(a.getAttribute('data-nav'));
  }
});

/* ---------- Modal helpers ---------- */
function openModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.remove('open');
  document.body.style.overflow = '';
}
function closeModalOnOverlay(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.addEventListener('click', e => { if (e.target === m) closeModal(id); });
}

/* ---------- Toast ---------- */
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = 'position:fixed;top:1rem;right:1rem;z-index:60;display:flex;flex-direction:column;gap:.5rem;width:calc(100% - 2rem);max-width:24rem;';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  const colors = { info: 'background:#fffbeb;border:1px solid #fde68a;color:#92400e;', error: 'background:#fee2e2;border:1px solid #fecaca;color:#991b1b;', success: 'background:#d1fae5;border:1px solid #a7f3d0;color:#065f46;' };
  el.style.cssText = `${colors[type] || colors.info}padding:.75rem 1rem;border-radius:.75rem;font-size:.875rem;box-shadow:0 4px 12px rgba(0,0,0,.08);animation:fadeIn .3s ease-out;`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 300); }, 3000);
}

window.LostFound = { apiFetch, login, register, logout, getItems, reportItem, getUser, isAuthenticated, navigateTo, openModal, closeModal, closeModalOnOverlay, showToast, registerPage: register, API_BASE };
})();