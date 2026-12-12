/**
 * library.js — "Mi Biblioteca": juegos adquiridos e historial de compras del usuario.
 */
window.CGZ = window.CGZ || {};

(function (CGZ) {
  'use strict';

  const { data, ui, auth } = CGZ;
  const { escapeHtml, money } = ui;
  const box = document.getElementById('libraryContent');

  function render() {
    const user = auth.currentUser();
    if (!user) return;

    const games = user.library
      .map((l) => ({ ...l, game: data.getGame(l.id) }))
      .filter((l) => l.game)
      .sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt));
    const spent = user.orders.reduce((s, o) => s + o.total, 0);

    box.innerHTML = `
      <div class="library">
        <header class="library__head">
          <div class="avatar" aria-hidden="true">${escapeHtml(user.gamertag.slice(0, 2).toUpperCase())}</div>
          <div>
            <p class="library__kicker">PLAYER PROFILE</p>
            <h2 class="library__title">${escapeHtml(user.gamertag)}</h2>
            <p class="library__stats">
              <span><strong>${games.length}</strong> juegos</span>
              <span><strong>${user.orders.length}</strong> compras</span>
              <span><strong>${money(spent)}</strong> invertidos</span>
            </p>
          </div>
        </header>

        <h3 class="subhead">Mi Biblioteca</h3>
        ${
          games.length
            ? `<div class="library__grid">
                ${games
                  .map(
                    ({ game: g, purchasedAt }) => `
                  <div class="lib-card">
                    ${ui.coverHtml(g)}
                    <div class="lib-card__body">
                      <h4>${escapeHtml(g.titulo)}</h4>
                      <span class="tech-badge tech-badge--${g.categoria}">${escapeHtml(g.tecnologia)}</span>
                      <small>Adquirido el ${new Date(purchasedAt).toLocaleDateString('es')}</small>
                      <button class="btn btn--small btn--green" data-play="${g.id}">▶ Jugar</button>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>`
            : `<div class="cart-empty"><p class="pixel">NO GAMES</p><p>Aún no tienes juegos. ¡Tu primera partida te espera!</p></div>`
        }

        <h3 class="subhead">Mis compras</h3>
        ${
          user.orders.length
            ? `<div class="orders">
                ${user.orders
                  .map(
                    (o) => `
                  <details class="order">
                    <summary>
                      <span class="order__id">${escapeHtml(o.id)}</span>
                      <span>${new Date(o.date).toLocaleDateString('es')}</span>
                      <span>${escapeHtml(o.method)}</span>
                      <span class="price">${money(o.total)}</span>
                    </summary>
                    <ul>${o.items.map((it) => `<li>${it.qty}× ${escapeHtml(it.titulo)} — ${money(it.precio * it.qty)}</li>`).join('')}</ul>
                  </details>`
                  )
                  .join('')}
              </div>`
            : `<p class="muted">Sin compras registradas.</p>`
        }
      </div>`;
  }

  box.addEventListener('click', (e) => {
    const play = e.target.closest('[data-play]');
    if (play) ui.toast(`Cargando ${data.getGame(play.dataset.play).titulo}… (lanzador simulado)`, 'success');
  });

  function open() {
    auth.requireLogin(() => {
      render();
      ui.openModal('libraryModal');
    }, 'Inicia sesión para ver tu biblioteca.');
  }

  document.addEventListener('cgz:library', render);

  CGZ.library = { open, render };
})(window.CGZ);
