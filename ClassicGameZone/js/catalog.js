/**
 * catalog.js — Catálogo interactivo:
 *  - búsqueda en tiempo real por nombre
 *  - filtros por tecnología y consola (combinables)
 *  - modal de detalle con especificaciones y vista previa simulada tipo CRT
 */
window.CGZ = window.CGZ || {};

(function (CGZ) {
  'use strict';

  const { data, ui, cart, auth } = CGZ;
  const { escapeHtml, money } = ui;

  const state = { query: '', tech: 'all', console: 'all' };

  const grid = document.getElementById('gameGrid');
  const techBox = document.getElementById('techFilters');
  const consoleBox = document.getElementById('consoleFilters');
  const searchInput = document.getElementById('searchInput');
  const emptyState = document.getElementById('emptyState');
  const resultCount = document.getElementById('resultCount');

  /** Normaliza texto: minúsculas y sin acentos (para que "pokemon" encuentre "Pokémon"). */
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* ---------- Filtros ---------- */
  function renderFilters() {
    techBox.innerHTML = data.TECH_CATEGORIES.map(
      (t) => `<button class="chip chip--${t.key}" data-tech="${t.key}" aria-pressed="${state.tech === t.key}">${escapeHtml(t.label)}</button>`
    ).join('');

    const consoles = ['all', ...data.CONSOLES];
    consoleBox.innerHTML = consoles
      .map((c) => {
        const n = c === 'all' ? data.GAMES.length : data.GAMES.filter((g) => g.consola === c).length;
        return `<button class="chip" data-console="${escapeHtml(c)}" aria-pressed="${state.console === c}">${c === 'all' ? 'Todas' : escapeHtml(c)} <small>${n}</small></button>`;
      })
      .join('');
  }

  function filteredGames() {
    const q = norm(state.query.trim());
    return data.GAMES.filter(
      (g) =>
        (state.tech === 'all' || g.categoria === state.tech) &&
        (state.console === 'all' || g.consola === state.console) &&
        (!q || norm(g.titulo).includes(q))
    );
  }

  /* ---------- Tarjetas ---------- */
  function cardHtml(g) {
    const owned = auth.currentUser()?.library.some((l) => l.id === g.id);
    return `
      <article class="card" data-id="${g.id}" tabindex="0" aria-label="Ver detalle de ${escapeHtml(g.titulo)}">
        ${ui.coverHtml(g)}
        <span class="card__console">${escapeHtml(g.consola)}</span>
        ${g.precioAnterior ? `<span class="card__sale">-${Math.round((1 - g.precio / g.precioAnterior) * 100)}%</span>` : ''}
        <div class="card__body">
          <span class="tech-badge tech-badge--${g.categoria}">${escapeHtml(g.tecnologia)}</span>
          <h3 class="card__title">${escapeHtml(g.titulo)}</h3>
          <p class="card__desc">${escapeHtml(g.descripcion)}</p>
          <div class="card__foot">
            <div class="price-box">
              ${g.precioAnterior ? `<s>${money(g.precioAnterior)}</s>` : ''}
              <span class="price">${money(g.precio)}</span>
            </div>
            ${
              owned
                ? `<span class="tag tag--green">EN BIBLIOTECA</span>`
                : `<button class="btn btn--small btn--primary" data-add="${g.id}" aria-label="Agregar ${escapeHtml(g.titulo)} al carrito">+ Carrito</button>`
            }
          </div>
        </div>
      </article>`;
  }

  function render() {
    const games = filteredGames();
    grid.innerHTML = games.map(cardHtml).join('');
    emptyState.hidden = games.length > 0;
    resultCount.textContent = `${games.length} de ${data.GAMES.length} juegos`;
    techBox.querySelectorAll('[data-tech]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tech === state.tech));
    consoleBox.querySelectorAll('[data-console]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.console === state.console));
  }

  function reset() {
    Object.assign(state, { query: '', tech: 'all', console: 'all' });
    searchInput.value = '';
    render();
  }

  /** Agrega al carrito con feedback visual. */
  function addToCart(id) {
    const g = data.getGame(id);
    if (auth.currentUser()?.library.some((l) => l.id === id)) {
      ui.toast(`Ya tienes ${g.titulo} en tu biblioteca.`, 'info');
      return;
    }
    cart.add(id);
    ui.toast(`${g.titulo} agregado al carrito`, 'success');
  }

  /* ---------- Modal de detalle ---------- */
  let previewTimer = null;

  function openDetail(id) {
    const g = data.getGame(id);
    if (!g) return;
    const owned = auth.currentUser()?.library.some((l) => l.id === g.id);
    const specs = [
      ['Consola original', g.consola],
      ['Año', g.anio],
      ['Tecnología', g.tecnologia],
      ['Resolución', g.specs.resolucion],
      ['Tasa de refresco', g.specs.fps],
      ['Jugadores', g.specs.jugadores],
      ['Motor', g.specs.motor],
      ['Almacenamiento', g.specs.almacenamiento],
    ];

    document.getElementById('detailContent').innerHTML = `
      <div class="detail">
        <div class="detail__media">
          <div class="crt" id="crt">
            ${ui.coverHtml(g, { extraClass: 'cover--contain' })}
            <div class="crt__scanlines"></div>
            <div class="crt__hud">
              <span class="crt__rec">● PREVIEW</span>
              <span id="crtCaption" class="crt__caption">${escapeHtml(g.tecnologia.toUpperCase())}</span>
            </div>
            <button class="crt__play" id="crtPlay" aria-label="Reproducir vista previa">▶</button>
            <div class="crt__progress"><span id="crtBar"></span></div>
          </div>
          <p class="hint">Vista previa simulada · ${escapeHtml(data.techLabel(g.categoria))}</p>
        </div>
        <div class="detail__info">
          <span class="tech-badge tech-badge--${g.categoria}">${escapeHtml(g.tecnologia)}</span>
          <h2 class="detail__title">${escapeHtml(g.titulo)}</h2>
          <p class="detail__desc">${escapeHtml(g.descripcion)}</p>
          <dl class="specs">
            ${specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}
          </dl>
          <div class="detail__buy">
            <div class="price-box">
              ${g.precioAnterior ? `<s>${money(g.precioAnterior)}</s>` : ''}
              <span class="price price--lg">${money(g.precio)}</span>
            </div>
            ${
              owned
                ? `<span class="tag tag--green">YA ES TUYO</span>`
                : `<button class="btn btn--primary" data-add="${g.id}">Agregar al carrito</button>`
            }
          </div>
        </div>
      </div>`;

    setupPreview(g);
    ui.openModal('detailModal');
  }

  /** Vista previa simulada: animación tipo tráiler con textos de HUD rotativos. */
  function setupPreview(g) {
    clearInterval(previewTimer);
    const crt = document.getElementById('crt');
    const bar = document.getElementById('crtBar');
    const caption = document.getElementById('crtCaption');
    const captions = [
      g.tecnologia.toUpperCase(),
      `${g.specs.resolucion} · ${g.specs.fps}`.toUpperCase(),
      `ORIGINAL ${g.consola} · ${g.anio}`.toUpperCase(),
      'CLASSICGAMEZONE EXCLUSIVE',
    ];
    document.getElementById('crtPlay').addEventListener('click', () => {
      if (crt.classList.contains('is-playing')) return;
      crt.classList.add('is-playing');
      let t = 0;
      previewTimer = setInterval(() => {
        t += 1;
        bar.style.width = `${Math.min(100, t)}%`;
        caption.textContent = captions[Math.floor(t / 25) % captions.length];
        if (t >= 100) {
          clearInterval(previewTimer);
          crt.classList.remove('is-playing');
          bar.style.width = '0%';
          caption.textContent = captions[0];
        }
      }, 80);
    });
  }

  document.getElementById('detailModal').addEventListener('cgz:closed', () => clearInterval(previewTimer));

  /* ---------- Eventos ---------- */
  searchInput.addEventListener('input', () => {
    state.query = searchInput.value;
    render();
  });

  techBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tech]');
    if (!b) return;
    state.tech = b.dataset.tech;
    render();
  });

  consoleBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-console]');
    if (!b) return;
    state.console = b.dataset.console;
    render();
  });

  grid.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) return addToCart(add.dataset.add);
    const card = e.target.closest('.card');
    if (card) openDetail(card.dataset.id);
  });

  grid.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) {
      e.preventDefault();
      openDetail(e.target.dataset.id);
    }
  });

  document.getElementById('detailContent').addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      addToCart(add.dataset.add);
      ui.closeModal('detailModal');
    }
  });

  document.getElementById('resetFilters').addEventListener('click', reset);

  CGZ.catalog = { init: () => { renderFilters(); render(); }, render, openDetail };
})(window.CGZ);
