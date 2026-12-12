# ClassicGameZone

Tienda demo de videojuegos retro potenciados con IA, VR/AR, Web3 y re-escalado neural 4K.
HTML5 + CSS3 + JavaScript vanilla (ES6+). Sin dependencias ni compilación.

## Cómo abrirla
- **Doble clic en `index.html`** (funciona con `file://`), o
- Con servidor local: `python -m http.server 8770` dentro de esta carpeta → http://localhost:8770

## Estructura
```
ClassicGameZone/
├── index.html
├── css/styles.css
├── images/juegos/        ← portadas de los juegos
└── js/
    ├── data.js           ← CATÁLOGO (edita aquí juegos, precios e imágenes)
    ├── storage.js        ← helper de localStorage
    ├── ui.js             ← utilidades: modales, toasts, portada con fallback
    ├── auth.js           ← registro / login / sesión simulados
    ├── cart.js           ← estado del carrito
    ├── catalog.js        ← búsqueda, filtros y modal de detalle
    ├── checkout.js       ← carrito lateral, pago simulado y recibo
    ├── library.js        ← Mi Biblioteca + historial de compras
    └── app.js            ← arranque y navbar
```

## Imágenes
Cada juego en `js/data.js` tiene `imagen: IMAGE_BASE + 'nombre-limpio.ext'`.
Para añadir una portada, guarda el archivo en `images/juegos/` con ese nombre exacto.
Si falta, se muestra automáticamente una portada retro generada por CSS ("NO SIGNAL").

Portadas pendientes (ahora usan el fallback):
- `super-mario-world-vr.jpg`
- `street-fighter-ai.png`
- `doom-raytracing.jpg`
- `sonic-neural-4k.jpg`
- `mega-man-nft.png`

## Datos de prueba para el pago
- Tarjeta: `4242 4242 4242 4242`, cualquier fecha futura (MM/AA), CVV de 3 dígitos.
- Wallet EVM: `0x` + 40 caracteres hexadecimales.

> Todo es simulado: la sesión, las compras y la biblioteca viven en el `localStorage` de tu navegador.
> No hay backend; no uses contraseñas reales.
