// ============================================
//  BRASIL SOUND — Halftone Background (#AEC836)
//  Grade de pontos animada (onda + pulso radial)
//  com interação do mouse. Canvas 2D puro.
// ============================================

class HalftonePattern {
  constructor(canvasId, settings = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.settings = Object.assign({
      color: '#AEC836',          // verde da marca
      animationEffect: 'wave',   // 'wave' | 'pulse'
      dotShape: 'circle',        // 'circle' | 'square'
      spacing: 28,               // px entre pontos
      maxDotSize: 2.4,           // raio máximo do ponto
      fitParent: false           // dimensiona pelo elemento pai (uso local/seção)
    }, settings);

    this.rgb = this.parseColor(this.settings.color);
    this.fillStyle = `rgb(${this.rgb.r},${this.rgb.g},${this.rgb.b})`;

    this.t = 0;
    this.lastTs = 0;
    this.running = false;
    this.rafId = null;

    // Performance adaptativa
    this.spacing = this.settings.spacing;
    this.baseSpacing = this.settings.spacing;
    this.slowDevice = false;
    this.frameTimes = [];
    this.framesDrawn = 0;

    // Ponteiro (alvo + posição suavizada)
    this.pointer = { x: -99999, y: -99999, sx: -99999, sy: -99999 };

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.frameBound = this.frame.bind(this);
    this.resize();
    this.bindEvents();

    if (this.reducedMotion) {
      this.drawFrame(0); // quadro estático, sem loop
    } else {
      this.start();
    }
  }

  parseColor(hex) {
    const h = hex.replace('#', '');
    return {
      r: parseInt(h.substring(0, 2), 16),
      g: parseInt(h.substring(2, 4), 16),
      b: parseInt(h.substring(4, 6), 16)
    };
  }

  updateSettings(newSettings) {
    Object.assign(this.settings, newSettings);
    if (newSettings.color) {
      this.rgb = this.parseColor(this.settings.color);
      this.fillStyle = `rgb(${this.rgb.r},${this.rgb.g},${this.rgb.b})`;
    }
    if (!this.slowDevice) this.spacing = this.settings.spacing;
    this.buildGrid();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (this.settings.fitParent && this.canvas.parentElement) {
      const parent = this.canvas.parentElement;
      this.wCss = parent.clientWidth;
      this.hCss = parent.clientHeight;
    } else {
      this.wCss = window.innerWidth;
      this.hCss = window.innerHeight;
    }
    this.canvas.width = Math.round(this.wCss * dpr);
    this.canvas.height = Math.round(this.hCss * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.buildGrid();
  }

  buildGrid() {
    const pts = [];
    const s = this.spacing;
    const cx = this.wCss / 2;
    const cy = this.hCss / 2;
    for (let y = s / 2; y < this.hCss; y += s) {
      for (let x = s / 2; x < this.wCss; x += s) {
        const dx = x - cx;
        const dy = y - cy;
        pts.push({ x, y, dist: Math.sqrt(dx * dx + dy * dy) });
      }
    }
    this.points = pts;
  }

  bindEvents() {
    window.addEventListener('pointermove', (e) => {
      if (this.settings.fitParent) {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = e.clientX - rect.left;
        this.pointer.y = e.clientY - rect.top;
      } else {
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
      }
      if (this.pointer.sx < -999) { this.pointer.sx = this.pointer.x; this.pointer.sy = this.pointer.y; }
    }, { passive: true });

    window.addEventListener('resize', () => this.resize());

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.stop();
      else if (!this.reducedMotion && (!this.settings.fitParent || this.inView)) this.start();
    });

    // Modo local: pausa quando a seção sai da tela
    if (this.settings.fitParent && 'IntersectionObserver' in window) {
      this.inView = true;
      new IntersectionObserver((entries) => {
        this.inView = entries[0].isIntersecting && !document.hidden;
        if (this.reducedMotion) return;
        if (this.inView) this.start();
        else this.stop();
      }, { threshold: 0.02 }).observe(this.canvas);
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.frameBound);
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  frame(ts) {
    if (!this.running) return;
    const dt = Math.min((ts - this.lastTs) / 1000, 0.05);
    this.lastTs = ts;
    this.t += dt;
    this.drawFrame(this.t);
    this.checkPerf(ts);
    this.rafId = requestAnimationFrame(this.frameBound);
  }

  drawFrame(t) {
    const ctx = this.ctx;
    const w = this.wCss;
    const h = this.hCss;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = this.fillStyle;

    const p = this.pointer;
    p.sx += (p.x - p.sx) * 0.12;
    p.sy += (p.y - p.sy) * 0.12;

    const maxR = this.settings.maxDotSize;
    const effect = this.settings.animationEffect;
    const R = 170;
    const R2 = R * R;
    const isCircle = this.settings.dotShape === 'circle';
    const TAU = Math.PI * 2;

    for (let i = 0; i < this.points.length; i++) {
      const pt = this.points[i];

      let n;
      if (effect === 'pulse') {
        n = 0.5 + 0.5 * Math.sin(pt.dist * 0.011 - t * 1.6);
      } else {
        const v = Math.sin(pt.x * 0.0065 - t * 1.05) * Math.cos(pt.y * 0.0058 + t * 0.85);
        n = (v + 1) * 0.5;
        n += Math.sin(pt.dist * 0.004 - t * 0.7) * 0.22;
      }

      // Realce perto do cursor
      const mdx = pt.x - p.sx;
      const mdy = pt.y - p.sy;
      const md2 = mdx * mdx + mdy * mdy;
      if (md2 < R2) {
        const f = 1 - Math.sqrt(md2) / R;
        n += f * f * 1.15;
      }

      if (n <= 0.04) continue;
      if (n > 1) n = 1;

      const rad = maxR * Math.pow(n, 1.35);
      if (rad < 0.18) continue;

      ctx.globalAlpha = 0.07 + n * 0.3;

      if (isCircle) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rad, 0, TAU);
        ctx.fill();
      } else {
        const s = rad * 1.8;
        ctx.fillRect(pt.x - s / 2, pt.y - s / 2, s, s);
      }
    }

    ctx.globalAlpha = 1;
  }

  checkPerf(ts) {
    this.framesDrawn++;
    if (this.framesDrawn < 60 || this.slowDevice) return;

    const dt = ts - this.lastTs;
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 40) return;

    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes.length = 0;

    if (avg > 26 && this.spacing < 40) {
      this.spacing += 6;
      this.buildGrid();
    }
  }
}

function initHalftone(canvasId) {
  window._halftone = new HalftonePattern(canvasId);
  return window._halftone;
}
