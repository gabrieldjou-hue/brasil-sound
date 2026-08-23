// ============================================
//  BRASIL SOUND — Shared Utilities
// ============================================

// Configurações centrais (edite aqui e atualiza em todo o site)
const WHATSAPP = '5521968133247';
const WHATSAPP_DISPLAY = '(21) 96813-3247';
const EMAIL = 'contato@brasilsound.com.br';
const DOMAIN = 'https://www.brasilsound.com.br';

/**
 * Linear interpolation
 * @param {number} a - start value
 * @param {number} b - end value
 * @param {number} t - factor [0..1]
 */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Map value from one range to another
 */
function mapRange(value, inMin, inMax, outMin, outMax) {
  return ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;
}

/**
 * Clamp value between min and max
 */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Returns {x, y} normalized mouse coordinates in range [-1, 1]
 * relative to the center of the viewport.
 */
function getNormalizedMouse(event) {
  return {
    x: (event.clientX / window.innerWidth) * 2 - 1,
    y: -(event.clientY / window.innerHeight) * 2 + 1,
  };
}

/**
 * Animated counter — counts up from 0 to target
 * @param {HTMLElement} el - element to update
 * @param {number} target - final number
 * @param {number} duration - ms
 * @param {string} suffix - e.g. '+', '%'
 */
function animateCounter(el, target, duration = 1800, suffix = '+') {
  const start = performance.now();
  const step = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target) + (progress >= 1 ? suffix : '');
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Observe an element with IntersectionObserver
 * and call onEnter when it enters the viewport.
 */
function onEnterViewport(el, onEnter, options = {}) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onEnter(entry.target);
          if (!options.persistent) observer.unobserve(entry.target);
        }
      });
    },
    { threshold: options.threshold || 0.15, ...options }
  );
  observer.observe(el);
  return observer;
}

/**
 * Debounce function
 */
function debounce(fn, delay = 100) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Random float in range
 */
function rand(min, max) {
  return Math.random() * (max - min) + min;
}

/**
 * Random integer in range
 */
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Returns current mouse position as an object { x, y }
 * that auto-updates on mousemove.
 */
function trackMouse() {
  const mouse = { x: 0, y: 0, normalized: { x: 0, y: 0 } };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.normalized.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.normalized.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });
  return mouse;
}