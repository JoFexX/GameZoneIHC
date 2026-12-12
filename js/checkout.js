/**
 * checkout.js — Carrito lateral (drawer), simulador de pago y recibo arcade.
 *
 * Flujo: carrito → "Finalizar compra" → (login si hace falta) → formulario de pago
 *        → validación → "procesando" → recibo → carrito vacío + juegos en "Mi Biblioteca".
 *
 * ⚠ Pago 100% simulado: ningún dato de tarjeta o wallet se guarda ni se envía.
 *    Solo se conserva una etiqueta enmascarada (ej. "VISA •••• 4242") en el historial.
 */
window.CGZ = window.CGZ || {};

(function (CGZ) {
  'use strict';

  const { data, ui, cart, auth } = CGZ;
  const { escapeHtml, money } = ui;

  /* =====================================================================
   * CARRITO LATERAL
   * ===================================================================== */
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const itemsBox = document.getElementById('cartItems');
  const checkoutBtn = document.getElementById('checkoutBtn');

  function openDrawer() {
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    backdrop.hidden = false;
    document.body.classList.add('no-scroll');
  }

  function closeDrawer() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop.hidden = true;
    if (!document.querySelector('dialog[open]')) document.body.classList.remove('no-scroll');
  }

  function renderDrawer() {
    const items = cart.items();
    if (!items.length) {
      itemsBox.innerHTML = `
        <div class="cart-empty">
          <p class="pixel">CART EMPTY</p>
          <p>Tu carrito está vacío. ¡Inserta una moneda!</p>
        </div>`;
    } else {
      itemsBox.innerHTML = items
        .map(
          ({ id, qty, game: g }) => `
          <div class="cart-item" data-id="${id}">
            ${ui.coverHtml(g, { extraClass: 'cover--thumb' })}
            <div class="cart-item__info">
              <h4>${escapeHtml(g.titulo)}</h4>
              <span class="cart-item__meta">${escapeHtml(g.consola)} · ${escapeHtml(g.tecnologia)}</span>
              <div class="qty">
                <button data-qty="-1" aria-label="Disminuir cantidad" ${qty <= 1 ? 'disabled' : ''}>−</button>
                <input type="number" min="1" max="${cart.MAX_QTY}" value="${qty}" aria-label="Cantidad" />
                <button data-qty="1" aria-label="Aumentar cantidad" ${qty >= cart.MAX_QTY ? 'disabled' : ''}>+</button>
              </div>
            </div>
            <div class="cart-item__side">
              <span class="price">${money(g.precio * qty)}</span>
              <button class="link-btn" data-remove aria-label="Eliminar ${escapeHtml(g.titulo)}">Eliminar</button>
            </div>
          </div>`
        )
        .join('');
    }

    const t = cart.totals();
    document.getElementById('cartSubtotal').textContent = money(t.subtotal);
    document.getElementById('cartTax').textContent = money(t.tax);
    document.getElementById('cartTotal').textContent = money(t.total);
    checkoutBtn.disabled = !items.length;
  }

  itemsBox.addEventListener('click', (e) => {
    const row = e.target.closest('.cart-item');
    if (!row) return;
    const id = row.dataset.id;
    if (e.target.closest('[data-remove]')) {
      cart.remove(id);
      ui.toast('Juego eliminado del carrito', 'info');
    }
    const step = e.target.closest('[data-qty]');
    if (step) {
      const current = cart.items().find((i) => i.id === id).qty;
      cart.setQty(id, current + Number(step.dataset.qty));
    }
  });

  itemsBox.addEventListener('change', (e) => {
    if (e.target.matches('input[type="number"]')) {
      cart.setQty(e.target.closest('.cart-item').dataset.id, Number(e.target.value));
    }
  });

  backdrop.addEventListener('click', closeDrawer);
  drawer.querySelector('[data-close-drawer]').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
  });

  checkoutBtn.addEventListener('click', () => {
    if (!cart.count()) return;
    closeDrawer();
    auth.requireLogin(openCheckout, '🔒 Inicia sesión o regístrate para finalizar tu compra.');
  });

  /* =====================================================================
   * SIMULADOR DE PAGO
   * ===================================================================== */
  const payForm = document.getElementById('paymentForm');
  const cardFields = document.getElementById('cardFields');
  const cryptoFields = document.getElementById('cryptoFields');
  const payBtn = document.getElementById('payBtn');
  let payMethod = 'card';

  function openCheckout() {
    // Si el usuario ya tiene alguno de los juegos, se quitan del carrito.
    const owned = new Set((auth.currentUser()?.library || []).map((l) => l.id));
    const dup = cart.items().filter((i) => owned.has(i.id));
    dup.forEach((i) => cart.remove(i.id));
    if (dup.length) ui.toast('Quitamos del carrito juegos que ya están en tu biblioteca.', 'info');
    if (!cart.count()) return;

    payForm.reset();
    ui.clearFormErrors(payForm);
    updateCardPreview();
    switchPayTab('card');
    document.getElementById('checkoutTotal').textContent = money(cart.totals().total);
    ui.openModal('checkoutModal');
  }

  function switchPayTab(method) {
    payMethod = method;
    document.querySelectorAll('[data-pay-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.payTab === method));
    cardFields.hidden = method !== 'card';
    cryptoFields.hidden = method !== 'crypto';
    ui.clearFormErrors(payForm);
  }

  document.querySelectorAll('[data-pay-tab]').forEach((b) => b.addEventListener('click', () => switchPayTab(b.dataset.payTab)));

  /* ---- Helpers de tarjeta ---- */
  const digits = (s) => s.replace(/\D/g, '');

  function cardBrand(num) {
    if (/^4/.test(num)) return 'VISA';
    if (/^(5[1-5]|2[2-7])/.test(num)) return 'MASTERCARD';
    if (/^3[47]/.test(num)) return 'AMEX';
    return 'CARD';
  }

  /** Algoritmo de Luhn: valida el dígito de control del número de tarjeta. */
  function luhn(num) {
    let sum = 0;
    for (let i = 0; i < num.length; i++) {
      let d = Number(num[num.length - 1 - i]);
      if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
      sum += d;
    }
    return num.length >= 13 && sum % 10 === 0;
  }

  // Formateo automático mientras se escribe + vista previa de la tarjeta.
  payForm.cardNumber.addEventListener('input', (e) => {
    const d = digits(e.target.value).slice(0, 16);
    e.target.value = d.replace(/(.{4})/g, '$1 ').trim();
    updateCardPreview();
  });
  payForm.cardExp.addEventListener('input', (e) => {
    const d = digits(e.target.value).slice(0, 4);
    e.target.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    updateCardPreview();
  });
  payForm.cardCvv.addEventListener('input', (e) => (e.target.value = digits(e.target.value).slice(0, 4)));
  payForm.cardName.addEventListener('input', updateCardPreview);

  function updateCardPreview() {
    const num = digits(payForm.cardNumber.value);
    document.getElementById('cpNumber').textContent = (num + '•'.repeat(Math.max(0, 16 - num.length))).replace(/(.{4})/g, '$1 ').trim();
    document.getElementById('cpName').textContent = payForm.cardName.value.trim().toUpperCase() || 'NOMBRE TITULAR';
    document.getElementById('cpExp').textContent = payForm.cardExp.value || 'MM/AA';
    document.getElementById('cpBrand').textContent = cardBrand(num);
  }

  /** Validación básica. Devuelve la etiqueta enmascarada del método o null si hay errores. */
  function validatePayment() {
    ui.clearFormErrors(payForm);
    let ok = true;
    const fail = (input, msg) => { ui.setFieldError(input, msg); ok = false; };

    if (payMethod === 'card') {
      const name = payForm.cardName.value.trim();
      const num = digits(payForm.cardNumber.value);
      const [mm, yy] = payForm.cardExp.value.split('/').map(Number);
      const cvv = payForm.cardCvv.value;

      if (name.length < 3 || !/^[A-Za-zÁÉÍÓÚÑáéíóúñ .'-]+$/.test(name)) fail(payForm.cardName, 'Escribe el nombre del titular.');
      if (!luhn(num)) fail(payForm.cardNumber, 'Número de tarjeta no válido.');

      const now = new Date();
      const expEnd = new Date(2000 + yy, mm, 1); // primer día del mes siguiente al vencimiento
      if (!mm || mm < 1 || mm > 12 || yy === undefined || isNaN(yy)) fail(payForm.cardExp, 'Usa el formato MM/AA.');
      else if (expEnd <= now) fail(payForm.cardExp, 'La tarjeta está vencida.');

      const cvvLen = cardBrand(num) === 'AMEX' ? 4 : 3;
      if (!new RegExp(`^\\d{${cvvLen}}$`).test(cvv)) fail(payForm.cardCvv, `CVV de ${cvvLen} dígitos.`);

      return ok ? `${cardBrand(num)} •••• ${num.slice(-4)}` : null;
    }

    const network = payForm.network.value;
    const wallet = payForm.wallet.value.trim();
    const valid = network === 'SOL' ? /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(wallet) : /^0x[a-fA-F0-9]{40}$/.test(wallet);
    if (!valid) fail(payForm.wallet, network === 'SOL' ? 'Dirección Solana no válida.' : 'Dirección no válida (0x + 40 hex).');
    return ok ? `${network} ${wallet.slice(0, 6)}…${wallet.slice(-4)}` : null;
  }

  payForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const methodLabel = validatePayment();
    if (!methodLabel) return;

    payBtn.disabled = true;
    payBtn.classList.add('is-loading');
    payBtn.textContent = payMethod === 'card' ? 'Procesando pago…' : 'Confirmando en la blockchain…';

    // Simula la latencia de una pasarela de pago.
    setTimeout(() => {
      const order = completeOrder(methodLabel);
      payBtn.disabled = false;
      payBtn.classList.remove('is-loading');
      payBtn.textContent = 'Pagar ahora';
      ui.closeModal('checkoutModal');
      showReceipt(order);
    }, 1600);
  });

  /** Registra la orden en el usuario, agrega juegos a la biblioteca y vacía el carrito. */
  function completeOrder(methodLabel) {
    const totals = cart.totals();
    const now = new Date();
    const order = {
      id: 'CGZ-' + now.getTime().toString(36).toUpperCase(),
      date: now.toISOString(),
      method: methodLabel,
      items: cart.items().map(({ id, qty, game }) => ({ id, qty, titulo: game.titulo, precio: game.precio })),
      ...totals,
    };

    auth.updateCurrentUser((user) => {
      user.orders.unshift(order);
      order.items.forEach((it) => {
        if (!user.library.some((l) => l.id === it.id)) {
          user.library.push({ id: it.id, purchasedAt: order.date, orderId: order.id });
        }
      });
    });

    cart.clear();
    document.dispatchEvent(new CustomEvent('cgz:library'));
    return order;
  }

  /* =====================================================================
   * RECIBO ARCADE
   * ===================================================================== */
  function showReceipt(order) {
    const user = auth.currentUser();
    const date = new Date(order.date);
    const score = String(Math.round(order.total * 1000)).padStart(8, '0');

    document.getElementById('receiptContent').innerHTML = `
      <div class="receipt">
        <p class="receipt__stars">★ ★ ★ ★ ★</p>
        <h3 class="receipt__brand">CLASSICGAMEZONE</h3>
        <p class="receipt__ok">PAGO APROBADO</p>
        <div class="receipt__meta">
          <span>ORDEN</span><span>${escapeHtml(order.id)}</span>
          <span>PLAYER</span><span>${escapeHtml(user.gamertag)}</span>
          <span>FECHA</span><span>${date.toLocaleDateString('es')} ${date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</span>
          <span>MÉTODO</span><span>${escapeHtml(order.method)}</span>
        </div>
        <hr />
        <ul class="receipt__items">
          ${order.items
            .map((it) => `<li><span>${it.qty}× ${escapeHtml(it.titulo)}</span><span>${money(it.precio * it.qty)}</span></li>`)
            .join('')}
        </ul>
        <hr />
        <ul class="receipt__items">
          <li><span>SUBTOTAL</span><span>${money(order.subtotal)}</span></li>
          <li><span>IMPUESTOS</span><span>${money(order.tax)}</span></li>
          <li class="receipt__total"><span>TOTAL</span><span>${money(order.total)}</span></li>
        </ul>
        <p class="receipt__score">HIGH SCORE<br /><strong>${score}</strong></p>
        <p class="receipt__thanks">GRACIAS POR JUGAR · GAME SAVED</p>
        <div class="receipt__barcode" aria-hidden="true"></div>
        <div class="receipt__actions">
          <button class="btn btn--primary" id="receiptLibrary">Ver mi biblioteca</button>
          <button class="btn btn--ghost" data-close>Seguir comprando</button>
        </div>
      </div>`;

    ui.openModal('receiptModal');
    document.getElementById('receiptLibrary').addEventListener('click', () => {
      ui.closeModal('receiptModal');
      CGZ.library.open();
    });
  }

  CGZ.checkout = { openDrawer, closeDrawer, renderDrawer, openCheckout };
})(window.CGZ);
