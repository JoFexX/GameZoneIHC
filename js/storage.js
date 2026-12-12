/**
 * storage.js — Envoltorio seguro sobre localStorage (JSON + manejo de errores).
 * Todas las claves llevan el prefijo "cgz_" para no chocar con otras apps.
 */
window.CGZ = window.CGZ || {};

(function (CGZ) {
  'use strict';

  const PREFIX = 'cgz_';

  CGZ.storage = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        console.warn('[CGZ] No se pudo leer', key, err);
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
      } catch (err) {
        console.warn('[CGZ] No se pudo guardar', key, err);
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(PREFIX + key);
      } catch (_) {
        /* ignorar */
      }
    },
  };
})(window.CGZ);
