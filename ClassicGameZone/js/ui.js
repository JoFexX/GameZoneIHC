/**
 * ui.js — Utilidades de interfaz compartidas:
 *  - formateo de precios y escape de HTML
 *  - portada con fallback retro generado por CSS
 *  - apertura/cierre de modales (<dialog>)
 *  - notificaciones tipo "toast"
 */
window.CGZ = window.CGZ || {};

(function (CGZ) {
  'use strict';

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  /** Escapa texto para insertarlo de forma segura en HTML. */
  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /** Paleta del fallback según la categoría de tecnología. */
  const FALLBACK_HUES = { ia: 'var(--green)', vr: 'var(--magenta)', '4k': 'var(--cyan)', nft: 'var(--yellow)' };

  /**
   * Devuelve el HTML de una portada.
   * Siempre se renderiza la portada de respaldo DEBAJO de la imagen; si la imagen
   * no carga, el listener global de errores añade `.is-missing` y la imagen se oculta.
   */
  function coverHtml(game, { extraClass = '' } = {}) {
    const initials = game.titulo
      .replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9 ]/g, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');
    return `
      <div class="cover ${extraClass}" style="--fb:${FALLBACK_HUES[game.categoria] || 'var(--cyan)'}">
        <div class="cover-fallback" aria-hidden="true">
          <span class="cover-fallback__initials">${escapeHtml(initials)}</span>
          <span class="cover-fallback__title">${escapeHtml(game.titulo)}</span>
          <span class="cover-fallback__note">NO SIGNAL · ${escapeHtml(game.consola)}</span>
        </div>
        <img src="${escapeHtml(game.imagen)}" alt="Portada de ${escapeHtml(game.titulo)}" loading="lazy" data-cover />
      </div>`;
  }

  // Listener global (fase de captura) que detecta imágenes rotas y activa el fallback.
  document.addEventListener(
    'error',
    (e) => {
      const el = e.target;
      if (el && el.tagName === 'IMG' && el.hasAttribute('data-cover')) {
        el.closest('.cover')?.classList.add('is-missing');
      }
    },
    true
  );

  /* ---------- Modales ---------- */
  function openModal(id) {
    const dlg = document.getElementById(id);
    if (!dlg) return;
    if (!dlg.open) dlg.showModal();
    document.body.classList.add('no-scroll');
  }

  function closeModal(id) {
    const dlg = typeof id === 'string' ? document.getElementById(id) : id;
    if (dlg?.open) dlg.close();
  }

  // Configuración común de todos los <dialog>: botón [data-close], clic en el fondo, bloqueo de scroll.
  function setupModals() {
    document.querySelectorAll('dialog.modal').forEach((dlg) => {
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
      });
      dlg.addEventListener('close', () => {
        if (!document.querySelector('dialog[open]')) document.body.classList.remove('no-scroll');
        dlg.dispatchEvent(new CustomEvent('cgz:closed'));
      });
    });
  }

  /* ---------- Toasts ---------- */
  function toast(message, type = 'info') {
    const box = document.getElementById('toasts');
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.textContent = message;
    box.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    setTimeout(() => {
      el.classList.remove('is-visible');
      setTimeout(() => el.remove(), 300);
    }, 2800);
  }

  /* ---------- Validación visual de formularios ---------- */
  function setFieldError(input, message) {
    const field = input.closest('.field');
    if (!field) return;
    field.classList.toggle('has-error', Boolean(message));
    const small = field.querySelector('.field__error');
    if (small) small.textContent = message || '';
  }

  function clearFormErrors(form) {
    form.querySelectorAll('.field').forEach((f) => f.classList.remove('has-error'));
    form.querySelectorAll('.field__error, .form__error').forEach((s) => (s.textContent = ''));
  }

  CGZ.ui = {
    money: (n) => currency.format(n),
    escapeHtml,
    coverHtml,
    openModal,
    closeModal,
    setupModals,
    toast,
    setFieldError,
    clearFormErrors,
  };
})(window.CGZ);
