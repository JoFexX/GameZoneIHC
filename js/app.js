/**
 * app.js — Punto de entrada: conecta módulos, barra de navegación y eventos globales.
 */
(function (CGZ) {
  'use strict';

  const { ui, auth, cart, catalog, checkout, library, data } = CGZ;
  const userArea = document.getElementById('userArea');
  const cartCount = document.getElementById('cartCount');

  /** Pinta la zona de usuario de la navbar según haya sesión o no. */
  function renderUserArea() {
    const user = auth.currentUser();
    if (!user) {
      userArea.innerHTML = `
        <button class="btn btn--ghost btn--small" data-auth="login">Iniciar sesión</button>
        <button class="btn btn--primary btn--small hide-sm" data-auth="register">Registrarse</button>`;
      return;
    }
    userArea.innerHTML = `
      <span class="gamertag" title="Sesión iniciada"><span class="gamertag__dot"></span><span class="gamertag__name">${ui.escapeHtml(user.gamertag)}</span></span>
      <button class="btn btn--ghost btn--small" data-action="library" aria-label="Mis compras y biblioteca">📚 <span class="hide-sm">Mi Biblioteca</span></button>
      <button class="icon-btn" data-action="logout" aria-label="Cerrar sesión" title="Cerrar sesión">⏻</button>`;
  }

  function renderCartBadge() {
    const n = cart.count();
    cartCount.textContent = n;
    cartCount.hidden = n === 0;
    cartCount.classList.remove('pop');
    void cartCount.offsetWidth; // reinicia la animación
    cartCount.classList.add('pop');
  }

  userArea.addEventListener('click', (e) => {
    const authBtn = e.target.closest('[data-auth]');
    if (authBtn) return auth.openAuth(authBtn.dataset.auth);
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'library') library.open();
    if (action === 'logout') {
      auth.logout();
      ui.toast('Sesión cerrada. ¡Vuelve pronto, player!', 'info');
    }
  });

  document.getElementById('cartBtn').addEventListener('click', checkout.openDrawer);

  // Reacciones a cambios de estado
  document.addEventListener('cgz:auth', () => {
    renderUserArea();
    catalog.render(); // actualiza las etiquetas "EN BIBLIOTECA"
  });
  document.addEventListener('cgz:cart', () => {
    renderCartBadge();
    checkout.renderDrawer();
  });
  document.addEventListener('cgz:library', () => catalog.render());

  // Arranque
  ui.setupModals();
  document.getElementById('heroCount').textContent = data.GAMES.length;
  renderUserArea();
  catalog.init();
  checkout.renderDrawer();
  renderCartBadge();
})(window.CGZ);
