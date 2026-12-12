/**
 * data.js — Catálogo de productos de ClassicGameZone.
 *
 * CÓMO AGREGAR / CAMBIAR IMÁGENES
 * -------------------------------
 * Todas las portadas viven en la carpeta local `images/juegos/` (junto a index.html).
 * El nombre del archivo es el nombre limpio del juego: minúsculas, sin acentos,
 * palabras separadas por guiones. Ej: `images/juegos/super-mario-world-vr.jpg`.
 *
 * Si un archivo aún no existe, la tarjeta muestra automáticamente una portada
 * retro generada por CSS (ver `.cover-fallback` en styles.css), así la UI nunca se rompe.
 *
 * Nota: la ruta es RELATIVA (`images/juegos/...`, sin la barra inicial) para que funcione
 * tanto abriendo index.html con doble clic como desde un servidor. Si publicas el sitio en la
 * raíz de un dominio, puedes cambiar IMAGE_BASE a '/images/juegos/'.
 */
window.CGZ = window.CGZ || {};

(function (CGZ) {
  'use strict';

  const IMAGE_BASE = 'images/juegos/';

  /** Categorías de tecnología emergente (usadas por los filtros). */
  const TECH_CATEGORIES = [
    { key: 'all', label: 'Todos' },
    { key: 'ia', label: 'IA' },
    { key: 'vr', label: 'VR/AR' },
    { key: '4k', label: '4K Neural' },
    { key: 'nft', label: 'Blockchain/NFT' },
  ];

  /** Consolas retro (el orden define el orden de los chips de filtro). */
  const CONSOLES = ['NES', 'SNES', 'N64', 'Game Boy Advance', 'Arcade', 'PS1', 'Sega', 'PC'];

  /** Tasa de impuestos simulada. */
  const TAX_RATE = 0.16;

  /**
   * Catálogo. Campos:
   *  id, titulo, consola, categoria (ia|vr|4k|nft), tecnologia, precio, precioAnterior?,
   *  anio, descripcion, imagen, specs{...}, destacado?
   */
  const GAMES = [
    {
      id: 'cgz-001',
      titulo: 'Counter-Strike 1.6: Neural Bots',
      consola: 'PC',
      categoria: 'ia',
      tecnologia: 'IA Generativa NPCs',
      precio: 14.99,
      precioAnterior: 19.99,
      anio: 2003,
      descripcion:
        'El clásico táctico con bots entrenados por aprendizaje por refuerzo: estudian tus rutas en de_dust2, se comunican por voz sintética y adaptan su estrategia ronda a ronda.',
      imagen: IMAGE_BASE + 'counter-strike-16-ai.png',
      specs: { resolucion: '1440p nativo', fps: '240 FPS', jugadores: '1–32 (online)', motor: 'GoldSrc + NeuralBot v3', almacenamiento: '1.2 GB' },
      destacado: true,
    },
    {
      id: 'cgz-002',
      titulo: 'Half-Life: VR Resonance',
      consola: 'PC',
      categoria: 'vr',
      tecnologia: 'Modo VR completo',
      precio: 24.99,
      anio: 1998,
      descripcion:
        'Recorre Black Mesa a escala real. Manipula objetos con tus manos, recarga de forma física y vive la cascada de resonancia con audio espacial 3D.',
      imagen: IMAGE_BASE + 'half-life-vr.png',
      specs: { resolucion: '2K por ojo', fps: '90 / 120 Hz', jugadores: '1', motor: 'GoldSrc VR Bridge', almacenamiento: '3.8 GB' },
      destacado: true,
    },
    {
      id: 'cgz-003',
      titulo: 'MapleStory Classic: Chain Edition',
      consola: 'PC',
      categoria: 'nft',
      tecnologia: 'Coleccionables Web3',
      precio: 9.99,
      anio: 2003,
      descripcion:
        'Victoria Island como la recuerdas, ahora con equipamiento coleccionable verificable on-chain. Tus ítems raros son tuyos de verdad: intercámbialos o exhíbelos en tu galería.',
      imagen: IMAGE_BASE + 'maplestory-classic-nft.png',
      specs: { resolucion: '1080p pixel-perfect', fps: '60 FPS', jugadores: 'MMO', motor: 'Classic + Ledger Sync', almacenamiento: '2.1 GB' },
    },
    {
      id: 'cgz-004',
      titulo: 'Metal Slug: Neural 4K',
      consola: 'Arcade',
      categoria: '4k',
      tecnologia: 'Remasterización Neural 4K',
      precio: 12.99,
      precioAnterior: 16.99,
      anio: 1996,
      descripcion:
        'Cada sprite dibujado a mano re-escalado con una red neuronal entrenada en el arte original de Nazca. 4K nítido, sin perder el alma del pixel art.',
      imagen: IMAGE_BASE + 'metal-slug-neural-4k.png',
      specs: { resolucion: '4K (2160p)', fps: '60 FPS', jugadores: '1–2 cooperativo', motor: 'NeoUpscale ESRGAN-X', almacenamiento: '850 MB' },
      destacado: true,
    },
    {
      id: 'cgz-005',
      titulo: 'Pokémon Tag Team Trials AI',
      consola: 'Game Boy Advance',
      categoria: 'ia',
      tecnologia: 'Compañero IA adaptativo',
      precio: 19.99,
      anio: 2004,
      descripcion:
        'Combates dobles junto a un compañero controlado por IA que aprende tu estilo, sugiere sinergias de equipo y dialoga contigo con diálogos generados en tiempo real.',
      imagen: IMAGE_BASE + 'pokemon-tag-team-trials-ai.png',
      specs: { resolucion: '1080p (x4.5 integer)', fps: '60 FPS', jugadores: '1–2', motor: 'GBA Core + LLM Companion', almacenamiento: '640 MB' },
    },
    {
      id: 'cgz-006',
      titulo: 'Pokémon Esmeralda AR',
      consola: 'Game Boy Advance',
      categoria: 'vr',
      tecnologia: 'Realidad Aumentada',
      precio: 22.99,
      anio: 2004,
      descripcion:
        'Hoenn se proyecta sobre tu escritorio. Encuentros salvajes en tu habitación, combates en AR sobre la mesa y la Torre Batalla en tu sala.',
      imagen: IMAGE_BASE + 'pokemon-esmeralda-ar.png',
      specs: { resolucion: 'AR Passthrough', fps: '72 FPS', jugadores: '1–4 (local)', motor: 'GBA Core + ARKit/ARCore', almacenamiento: '1.4 GB' },
      destacado: true,
    },
    {
      id: 'cgz-007',
      titulo: 'WolfTeam: Genesis Tokens',
      consola: 'PC',
      categoria: 'nft',
      tecnologia: 'Skins NFT coleccionables',
      precio: 7.99,
      anio: 2007,
      descripcion:
        'El shooter de transformación licántropa vuelve con skins coleccionables de edición limitada, temporadas con pase on-chain y torneos con trofeos digitales verificables.',
      imagen: IMAGE_BASE + 'wolfteam-nft.png',
      specs: { resolucion: '1440p', fps: '144 FPS', jugadores: '1–16 (online)', motor: 'WT Engine + Token Hub', almacenamiento: '4.5 GB' },
    },
    {
      id: 'cgz-008',
      titulo: 'Zelda: Ocarina of Time VR',
      consola: 'N64',
      categoria: 'vr',
      tecnologia: 'Modo VR inmersivo',
      precio: 29.99,
      precioAnterior: 34.99,
      anio: 1998,
      descripcion:
        'Toca la ocarina con tus propios dedos, empuña la Espada Maestra y explora Hyrule en primera persona. Z-targeting reinventado para controles de movimiento.',
      imagen: IMAGE_BASE + 'zelda-ocarina-of-time-vr.png',
      specs: { resolucion: '2K por ojo', fps: '90 Hz', jugadores: '1', motor: 'N64 Recomp + VR Layer', almacenamiento: '2.6 GB' },
      destacado: true,
    },

    /* ---- Juegos sin imagen todavía: demuestran el sistema de fallback ---- */
    {
      id: 'cgz-009',
      titulo: 'Super Mario World VR',
      consola: 'SNES',
      categoria: 'vr',
      tecnologia: 'Modo VR 3D estereoscópico',
      precio: 26.99,
      anio: 1990,
      descripcion:
        'Dinosaur Land en profundidad estereoscópica: las capas de parallax se convierten en un diorama 3D que puedes observar desde cualquier ángulo.',
      imagen: IMAGE_BASE + 'super-mario-world-vr.jpg',
      specs: { resolucion: '2K por ojo', fps: '90 Hz', jugadores: '1–2', motor: 'SNES Core + Depth Layer', almacenamiento: '480 MB' },
    },
    {
      id: 'cgz-010',
      titulo: 'Street Fighter II: AI Rivals',
      consola: 'Arcade',
      categoria: 'ia',
      tecnologia: 'IA Generativa NPCs',
      precio: 17.99,
      anio: 1991,
      descripcion:
        'Rivales controlados por IA que imitan estilos de jugadores reales de torneo, con comentarista generativo que narra cada combo en vivo.',
      imagen: IMAGE_BASE + 'street-fighter-ai.png',
      specs: { resolucion: '4K CRT-shader', fps: '60 FPS', jugadores: '1–2', motor: 'CPS-1 Core + RivalNet', almacenamiento: '720 MB' },
    },
    {
      id: 'cgz-011',
      titulo: 'DOOM: Ray Traced',
      consola: 'PS1',
      categoria: '4k',
      tecnologia: 'Ray Tracing + Re-escalado Neural 4K',
      precio: 15.99,
      anio: 1995,
      descripcion:
        'La versión de PlayStation con iluminación global por trazado de rayos, reflejos en tiempo real y texturas re-escaladas a 4K por IA.',
      imagen: IMAGE_BASE + 'doom-raytracing.jpg',
      specs: { resolucion: '4K (2160p)', fps: '120 FPS', jugadores: '1–4', motor: 'PSX Core + RTX Path', almacenamiento: '1.9 GB' },
    },
    {
      id: 'cgz-012',
      titulo: 'Sonic the Hedgehog: Neural 4K',
      consola: 'Sega',
      categoria: '4k',
      tecnologia: 'Remasterización Neural 4K',
      precio: 11.99,
      anio: 1991,
      descripcion:
        'Green Hill Zone a 4K y 120 FPS con interpolación neuronal de animaciones: más velocidad, misma esencia de Mega Drive.',
      imagen: IMAGE_BASE + 'sonic-neural-4k.jpg',
      specs: { resolucion: '4K (2160p)', fps: '120 FPS', jugadores: '1', motor: 'MD Core + FrameGen', almacenamiento: '380 MB' },
    },
    {
      id: 'cgz-013',
      titulo: 'Mega Man: Pixel Chain',
      consola: 'NES',
      categoria: 'nft',
      tecnologia: 'Coleccionables Web3',
      precio: 8.99,
      anio: 1987,
      descripcion:
        'Cada Robot Master derrotado otorga un coleccionable digital único de su arma. Completa la colección para desbloquear un nivel secreto.',
      imagen: IMAGE_BASE + 'mega-man-nft.png',
      specs: { resolucion: '1080p pixel-perfect', fps: '60 FPS', jugadores: '1', motor: 'NES Core + Ledger Sync', almacenamiento: '120 MB' },
    },
  ];

  CGZ.data = {
    IMAGE_BASE,
    TECH_CATEGORIES,
    CONSOLES,
    TAX_RATE,
    GAMES,
    /** Busca un juego por id. */
    getGame: (id) => GAMES.find((g) => g.id === id),
    /** Etiqueta legible de una categoría. */
    techLabel: (key) => (TECH_CATEGORIES.find((t) => t.key === key) || {}).label || key,
  };
})(window.CGZ);
