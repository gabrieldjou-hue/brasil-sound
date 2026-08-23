// ============================================
//  BRASIL SOUND — Service Cards 3D (refinado)
//  Alto contraste, composição preenchida, movimento
//  definido. Verde #AEC836 + ciano, sem giro infinito.
// ============================================

const SCENE_GREEN = 0xAEC836;
const SCENE_CYAN = 0x00E5FF;

function createCardScene(canvas, camZ = 5.5) {
  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(canvas.clientWidth || 300, canvas.clientHeight || 380, false);
  renderer.setClearColor(0x000000, 0);

  const camera = new THREE.PerspectiveCamera(
    50,
    (canvas.clientWidth || 300) / (canvas.clientHeight || 380),
    0.1, 100
  );
  camera.position.set(0, 0, camZ);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const keyLight = new THREE.PointLight(SCENE_GREEN, 4, 20);
  keyLight.position.set(3, 4, 6);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(SCENE_CYAN, 1.6, 14);
  rimLight.position.set(-4, -1, 3);
  scene.add(rimLight);

  return { scene, renderer, camera };
}

function eqMat(color, intensity = 0.7) {
  return new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: intensity,
    metalness: 0.4, roughness: 0.3
  });
}

// Linha de base fina: ancora a composição sem virar piso
function makeBaseline(width, y) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.07, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x1e1e2e, metalness: 0.55, roughness: 0.5 })
  );
  base.position.y = y;
  g.add(base);
  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.02, 0.44),
    eqMat(SCENE_GREEN, 0.5)
  );
  edge.position.y = y + 0.045;
  g.add(edge);
  return g;
}

// 1. SONORIZAÇÃO — espectro real: saltos discretos entre níveis
function buildEQWall(scene) {
  const COUNT = 10, SPACING = 0.42, BASE_Y = -1.55;
  const g = new THREE.Group();
  const bars = [];

  for (let i = 0; i < COUNT; i++) {
    const isAccent = i % 4 === 2;
    const mat = eqMat(isAccent ? SCENE_CYAN : SCENE_GREEN, isAccent ? 0.95 : 0.75);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1, 0.3), mat);
    bar.position.x = (i - (COUNT - 1) / 2) * SPACING;

    // Topo destacado: linha mais brilhante na crista da barra
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.32),
      eqMat(isAccent ? SCENE_CYAN : SCENE_GREEN, 1.4));
    g.add(bar, tip);

    bars.push({
      bar, tip, x: bar.position.x, accent: isAccent,
      target: Math.random(), current: Math.random(),
      nextStep: Math.random() * 0.3
    });
  }

  g.add(makeBaseline(COUNT * SPACING + 0.3, BASE_Y - 0.06));
  scene.add(g);

  return {
    root: g,
    update(t, boost) {
      for (const b of bars) {
        // Random walk em degraus: leitura instantânea de áudio
        if (t >= b.nextStep) {
          b.target = Math.min(1, Math.max(0.12, b.target + (Math.random() - 0.48) * 0.55));
          b.nextStep = t + (0.14 + Math.random() * 0.16) / (1 + boost * 0.9);
        }
        b.current += (b.target - b.current) * 0.35;

        const h = 0.35 + b.current * 2.9 * (1 + boost * 0.22);
        b.bar.scale.y = h;
        b.bar.position.set(b.x, BASE_Y + h * 0.5, 0);
        b.tip.position.set(b.x, BASE_Y + h, 0);
        b.bar.material.emissiveIntensity =
          (b.accent ? 0.85 : 0.6) + b.current * 0.7 + boost * 0.35;
      }
    }
  };
}

// 2. ILUMINAÇÃO — feixes volumétricos nítidos sob treliça
function buildBeams(scene) {
  const g = new THREE.Group();
  const beams = [];

  const trussMat = new THREE.MeshStandardMaterial({ color: 0x9aa3b5, metalness: 0.85, roughness: 0.25 });
  const truss = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 0.16), trussMat);
  truss.position.y = 1.72;
  g.add(truss);

  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.92;
    const isCyan = i % 2 === 1;

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.26, 0.26),
      eqMat(isCyan ? SCENE_CYAN : SCENE_GREEN, 1.1)
    );
    head.position.set(x, 1.56, 0);
    g.add(head);

    const pivot = new THREE.Group();
    pivot.position.set(x, 1.46, 0);

    // Cone com ápice NO cabeçote e abertura para baixo (orientação padrão)
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.38, 3.1, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: isCyan ? SCENE_CYAN : SCENE_GREEN,
        transparent: true, opacity: 0.3,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide, depthWrite: false
      })
    );
    beam.position.y = -1.55;
    pivot.add(beam);
    g.add(pivot);

    beams.push({ pivot, beam, phase: i * 0.8, baseOpacity: isCyan ? 0.24 : 0.34 });
  }

  g.add(makeBaseline(4.2, -1.86));
  scene.add(g);

  return {
    root: g,
    update(t, boost) {
      const speed = 1 + boost * 0.9;
      beams.forEach(({ pivot, beam, phase, baseOpacity }) => {
        pivot.rotation.z = Math.sin(t * 0.7 * speed + phase) * 0.3;
        beam.material.opacity = baseOpacity + Math.sin(t * 2 + phase) * 0.06 + boost * 0.08;
      });
    }
  };
}

// 3. PAINEL LED — tela com moldura emissiva e matriz densa
function buildLEDMatrix(scene) {
  const g = new THREE.Group();
  const COLS = 10, ROWS = 6, PITCH = 0.27, PX = 0.215;
  const W = 3.0, H = 2.0;

  // Moldura emissiva: silhueta definida
  const frameMat = eqMat(SCENE_GREEN, 0.55);
  const mk = (w, h, x, yy) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), frameMat);
    m.position.set(x, yy, 0);
    g.add(m);
  };
  mk(W + 0.12, 0.07, 0, H / 2 + 0.03);
  mk(W + 0.12, 0.07, 0, -H / 2 - 0.03);
  mk(0.07, H + 0.12, -W / 2 - 0.03, 0);
  mk(0.07, H + 0.12, W / 2 + 0.03, 0);

  // Fundo da tela levemente mais claro que o card: contraste dos pixels
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.MeshBasicMaterial({ color: 0x15151f })
  );
  screen.position.z = -0.02;
  g.add(screen);

  const pixels = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const mix = (col + row) / (COLS + ROWS);
      const color = new THREE.Color(SCENE_GREEN).lerp(new THREE.Color(SCENE_CYAN), mix);
      const px = new THREE.Mesh(
        new THREE.PlaneGeometry(PX, PX),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 })
      );
      px.position.set(
        -W / 2 + 0.18 + col * PITCH,
        H / 2 - 0.18 - row * PITCH,
        0.01
      );
      px.userData = { col, row };
      g.add(px);
      pixels.push(px);
    }
  }
  scene.add(g);
  g.scale.setScalar(1.18);

  return {
    root: g,
    update(t, boost) {
      g.rotation.y = Math.sin(t * 0.35) * 0.06;
      const speed = 1 + boost * 0.8;
      pixels.forEach((px) => {
        const { col, row } = px.userData;
        px.material.opacity =
          0.45 + (Math.sin(t * 2.4 * speed - col * 0.5 - row * 0.4) * 0.5 + 0.5) * 0.55;
      });
    }
  };
}

// 4. ESTRUTURAS — montagem em degraus discretos (pop por camada)
function buildRisingColumns(scene) {
  const COLS = 7, LAYERS = 4, SPACING = 0.5, BASE_Y = -1.5;
  const g = new THREE.Group();

  const blockMat = new THREE.MeshStandardMaterial({ color: 0x9aa3b5, metalness: 0.8, roughness: 0.25 });
  const columns = [];

  for (let c = 0; c < COLS; c++) {
    const col = new THREE.Group();
    col.position.x = (c - (COLS - 1) / 2) * SPACING;

    const blocks = [];
    for (let l = 0; l < LAYERS; l++) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), blockMat);
      block.position.y = BASE_Y + 0.19 + l * 0.4;
      col.add(block);
      blocks.push(block);
    }
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.38), eqMat(SCENE_GREEN, 1.2));
    col.add(tip);

    g.add(col);
    columns.push({ blocks, tip, phase: c * 0.5, lastN: LAYERS });
  }

  g.add(makeBaseline(COLS * SPACING + 0.2, BASE_Y - 0.08));
  scene.add(g);

  return {
    root: g,
    update(t, boost) {
      const speed = 1 + boost * 0.9;
      columns.forEach(({ blocks, tip, phase, ...rest }) => {
        const cycle = 4.4 / speed;
        const pos = ((t * 1.1 - phase) % cycle + cycle) % cycle;
        const n = Math.min(LAYERS, Math.floor((pos / cycle) * (LAYERS + 1)) + 1);

        blocks.forEach((block, l) => { block.visible = l < n; });

        const topBlock = blocks[Math.max(0, n - 1)];
        tip.visible = n > 0;
        tip.position.y = topBlock.position.y + 0.23;

        // Flash quando uma nova camada "encaixa"
        if (n !== rest.lastN) {
          rest.lastN = n;
          tip.material.emissiveIntensity = 2.2;
        }
        tip.material.emissiveIntensity = Math.max(0.7, tip.material.emissiveIntensity * 0.92);
      });
    }
  };
}

// --- Init ---
function initServiceCards() {
  const configs = [
    { id: 'canvas-sonorizacao', build: buildEQWall },
    { id: 'canvas-iluminacao',  build: buildBeams },
    { id: 'canvas-led',         build: buildLEDMatrix },
    { id: 'canvas-estruturas',  build: buildRisingColumns },
  ];

  configs.forEach(({ id, build }) => {
    const canvas = document.getElementById(id);
    if (!canvas) return;

    const { scene, renderer, camera } = createCardScene(canvas);
    const { root, update } = build(scene);

    let isHovering = false;
    let boost = 0;
    let targetTiltX = 0;
    let visible = true;

    const wrapper = canvas.closest('.service-card-wrapper');
    if (wrapper) {
      wrapper.addEventListener('mouseenter', () => { isHovering = true; });
      wrapper.addEventListener('mouseleave', () => { isHovering = false; targetTiltX = 0; });
      wrapper.addEventListener('mousemove', (e) => {
        const rect = wrapper.getBoundingClientRect();
        targetTiltX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5;
      });
      wrapper.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        wrapper.classList.toggle('flipped');
      });
    }

    const resizeObs = new ResizeObserver(() => {
      if (!canvas.clientWidth || !canvas.clientHeight) return;
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
    });
    resizeObs.observe(canvas);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting && !document.hidden;
      }, { threshold: 0.05 }).observe(canvas);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) visible = true;
    });

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      if (!visible) return;

      const t = clock.getElapsedTime();
      boost = lerp(boost, isHovering ? 1 : 0, 0.06);

      root.rotation.y = lerp(root.rotation.y, targetTiltX, 0.06);
      root.rotation.x = Math.sin(t * 0.5) * 0.03;

      update(t, boost);
      renderer.render(scene, camera);
    }
    animate();
  });
}
