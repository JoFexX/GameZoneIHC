/**
 * cart.js — Estado del carrito (persistido en localStorage: cgz_cart).
 * Guarda solo { id, qty }; precios y datos se leen siempre del catálogo.
 * Emite `cgz:cart` en document cada vez que cambia.
 */
window.CGZ = window.CGZ || {};

(function (CGZ) {
  'use strict';

  const { storage, data } = CGZ;
  const MAX_QTY = 10;

  // Limpia ítems que ya no existan en el catálogo.
  let items = storage.get('cart', []).filter((it) => data.getGame(it.id));

  function save() {
    storage.set('cart', items);
    document.dispatchEvent(new CustomEvent('cgz:cart'));
  }

  const clamp = (n) => Math.max(1, Math.min(MAX_QTY, Math.floor(n) || 1));

  CGZ.cart = {
    MAX_QTY,
    /** Ítems enriquecidos con datos del juego. */
    items: () => items.map((it) => ({ ...it, game: data.getGame(it.id) })),
    count: () => items.reduce((sum, it) => sum + it.qty, 0),
    has: (id) => items.some((it) => it.id === id),

    add(id, qty = 1) {
      const found = items.find((it) => it.id === id);
      if (found) found.qty = clamp(found.qty + qty);
      else items.push({ id, qty: clamp(qty) });
      save();
    },
    setQty(id, qty) {
      const found = items.find((it) => it.id === id);
      if (!found) return;
      found.qty = clamp(qty);
      save();
    },
    remove(id) {
      items = items.filter((it) => it.id !== id);
      save();
    },
    clear() {
      items = [];
      save();
    },

    /** Subtotal, impuestos simulados y total (redondeados a centavos). */
    totals() {
      const subtotal = items.reduce((sum, it) => sum + data.getGame(it.id).precio * it.qty, 0);
      const tax = Math.round(subtotal * data.TAX_RATE * 100) / 100;
      const sub = Math.round(subtotal * 100) / 100;
      return { subtotal: sub, tax, total: Math.round((sub + tax) * 100) / 100 };
    },
  };
})(window.CGZ);
