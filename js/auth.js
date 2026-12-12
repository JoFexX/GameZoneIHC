/**
 * auth.js — Autenticación SIMULADA con localStorage.
 *
 * ⚠ Esto es una demo de front-end: no hay servidor. Las contraseñas se guardan como
 * hash SHA-256 (nunca en texto plano), pero localStorage NO es un almacenamiento seguro.
 * En producción esto debe reemplazarse por un backend real.
 *
 * Estructura en localStorage:
 *   cgz_users   -> { [email]: { gamertag, email, passHash, createdAt, library[], orders[] } }
 *   cgz_session -> email del usuario con sesión activa
 *
 * Emite el evento `cgz:auth` en document cada vez que cambia la sesión.
 */
window.CGZ = window.CGZ || {};

(function (CGZ) {
  'use strict';

  const { storage, ui } = CGZ;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const TAG_RE = /^[A-Za-z0-9_\-]{3,16}$/;

  /** Acción pendiente a ejecutar tras iniciar sesión (ej. continuar al checkout). */
  let pendingAction = null;

  /* ---------- Utilidades ---------- */
  async function hashPassword(password, email) {
    const input = `cgz::${email}::${password}`;
    if (window.crypto?.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Respaldo (contextos sin crypto.subtle): hash no criptográfico, solo para la demo.
    let h = 5381;
    for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) | 0;
    return 'djb2-' + (h >>> 0).toString(16);
  }

  const getUsers = () => storage.get('users', {});
  const saveUsers = (users) => storage.set('users', users);
  const emit = () => document.dispatchEvent(new CustomEvent('cgz:auth', { detail: currentUser() }));

  /** Usuario con sesión activa (o null). */
  function currentUser() {
    const email = storage.get('session');
    if (!email) return null;
    return getUsers()[email] || null;
  }

  /** Actualiza los datos del usuario actual con una función mutadora. */
  function updateCurrentUser(mutator) {
    const email = storage.get('session');
    const users = getUsers();
    if (!email || !users[email]) return null;
    mutator(users[email]);
    saveUsers(users);
    return users[email];
  }

  /* ---------- API pública ---------- */
  async function register({ gamertag, email, password }) {
    email = email.trim().toLowerCase();
    gamertag = gamertag.trim();
    const users = getUsers();
    if (users[email]) throw { field: 'email', message: 'Ese correo ya está registrado.' };
    if (Object.values(users).some((u) => u.gamertag.toLowerCase() === gamertag.toLowerCase())) {
      throw { field: 'gamertag', message: 'Ese GamerTag ya está en uso.' };
    }
    users[email] = {
      gamertag,
      email,
      passHash: await hashPassword(password, email),
      createdAt: new Date().toISOString(),
      library: [],
      orders: [],
    };
    saveUsers(users);
    storage.set('session', email);
    emit();
    return users[email];
  }

  async function login({ email, password }) {
    email = email.trim().toLowerCase();
    const user = getUsers()[email];
    if (!user || user.passHash !== (await hashPassword(password, email))) {
      throw { message: 'Correo o contraseña incorrectos.' };
    }
    storage.set('session', email);
    emit();
    return user;
  }

  function logout() {
    storage.remove('session');
    emit();
  }

  /**
   * Ejecuta `action` si hay sesión; si no, abre el modal de login con un aviso
   * y ejecuta la acción automáticamente cuando el usuario inicie sesión.
   */
  function requireLogin(action, notice = 'Inicia sesión para continuar.') {
    if (currentUser()) return action();
    pendingAction = action;
    openAuth('login', notice);
  }

  /* ---------- Modal de autenticación ---------- */
  const modal = document.getElementById('authModal');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const noticeEl = document.getElementById('authNotice');

  function switchTab(tab) {
    modal.querySelectorAll('[data-auth-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.authTab === tab));
    loginForm.hidden = tab !== 'login';
    registerForm.hidden = tab !== 'register';
    ui.clearFormErrors(loginForm);
    ui.clearFormErrors(registerForm);
    (tab === 'login' ? loginForm : registerForm).querySelector('input')?.focus();
  }

  function openAuth(tab = 'login', notice = '') {
    noticeEl.hidden = !notice;
    noticeEl.textContent = notice;
    ui.openModal('authModal');
    switchTab(tab);
  }

  modal.querySelectorAll('[data-auth-tab]').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.authTab)));

  // Si el usuario cierra el modal sin iniciar sesión, se descarta la acción pendiente.
  modal.addEventListener('cgz:closed', () => {
    if (!currentUser()) pendingAction = null;
  });

  function afterAuthSuccess(msg) {
    ui.closeModal('authModal');
    loginForm.reset();
    registerForm.reset();
    ui.toast(msg, 'success');
    const action = pendingAction;
    pendingAction = null;
    if (action) setTimeout(action, 150);
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    ui.clearFormErrors(loginForm);
    const { email, password } = Object.fromEntries(new FormData(loginForm));
    let ok = true;
    if (!EMAIL_RE.test(email.trim())) { ui.setFieldError(loginForm.email, 'Correo no válido.'); ok = false; }
    if (!password) { ui.setFieldError(loginForm.password, 'Escribe tu contraseña.'); ok = false; }
    if (!ok) return;
    try {
      const user = await login({ email, password });
      afterAuthSuccess(`¡Bienvenido de vuelta, ${user.gamertag}!`);
    } catch (err) {
      loginForm.querySelector('.form__error').textContent = err.message;
    }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    ui.clearFormErrors(registerForm);
    const data = Object.fromEntries(new FormData(registerForm));
    let ok = true;
    if (!TAG_RE.test(data.gamertag.trim())) { ui.setFieldError(registerForm.gamertag, '3–16 caracteres: letras, números, _ o -'); ok = false; }
    if (!EMAIL_RE.test(data.email.trim())) { ui.setFieldError(registerForm.email, 'Correo no válido.'); ok = false; }
    if (data.password.length < 6) { ui.setFieldError(registerForm.password, 'Mínimo 6 caracteres.'); ok = false; }
    if (!ok) return;
    try {
      const user = await register(data);
      afterAuthSuccess(`¡Cuenta creada! Player ${user.gamertag} listo.`);
    } catch (err) {
      const input = err.field && registerForm[err.field];
      if (input) ui.setFieldError(input, err.message);
      else registerForm.querySelector('.form__error').textContent = err.message;
    }
  });

  CGZ.auth = { currentUser, updateCurrentUser, register, login, logout, requireLogin, openAuth };
})(window.CGZ);
