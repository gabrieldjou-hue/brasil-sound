// ============================================
//  BRASIL SOUND — 3D Hero Equalizer (#AEC836)
//  Barras 3D interativas reagindo ao mouse.
//  Robusto: try/catch + guards de tamanho.
// ============================================

function initHeroEqualizer(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  // Largura/altura garantidas (evita aspect Infinity se layout ainda não pronto)
  const getW = () => canvas.clientWidth || window.innerWidth;
  const getH = () => canvas.clientHeight || window.innerHeight;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    console.warn('[BrasilSound] WebGL indisponível para o hero:', err);
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(getW(), getH());
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45, getW() / getH(), 0.1, 100);
  camera.position.set(0, 8, 22);
  // Mira deslocada para baixo => grade renderiza ACIMA do centro,
  // liberando a faixa inferior do hero para as tags
  camera.lookAt(0, -2, 0);

  // --- Lighting (verde da marca como luz principal) ---
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));

  const greenLight = new THREE.PointLight(0xAEC836, 4, 50);
  greenLight.position.set(0, 15, 6);
  scene.add(greenLight);

  const cyanLight = new THREE.PointLight(0x00E5FF, 2, 30);
  cyanLight.position.set(-15, 5, -5);
  scene.add(cyanLight);

  // --- Equalizer Bars Grid ---
  const COLS = 22;
  const ROWS = 12;
  const BAR_W = 0.6;
  const BAR_SPACING = 0.85;
  const GREEN = 0xAEC836;

  // Materiais: maioria verde da marca, detalhes em ciano
  const materials = [
    new THREE.MeshStandardMaterial({ color: GREEN, metalness: 0.35, roughness: 0.35, emissive: GREEN, emissiveIntensity: 0.35 }),
    new THREE.MeshStandardMaterial({ color: GREEN, metalness: 0.35, roughness: 0.35, emissive: GREEN, emissiveIntensity: 0.35 }),
    new THREE.MeshStandardMaterial({ color: 0x00E5FF, metalness: 0.4, roughness: 0.35, emissive: 0x00E5FF, emissiveIntensity: 0.2 })
  ];

  const totalW = COLS * BAR_SPACING;
  const totalD = ROWS * BAR_SPACING;
  const bars = [];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const geo = new THREE.BoxGeometry(BAR_W, 1, BAR_W);
      const mat = materials[Math.floor(Math.random() * materials.length)].clone();
      mat.transparent = true;
      mat.opacity = 0.92;
      const mesh = new THREE.Mesh(geo, mat);

      const x = c * BAR_SPACING - totalW / 2;
      const z = r * BAR_SPACING - totalD / 2;
      mesh.position.set(x, 0, z);

      mesh.userData = {
        baseH: Math.random() * 0.6 + 0.25,
        currentH: Math.random() * 0.6 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 1.5 + 0.5,
        col: c,
        row: r,
        spike: 0,
        spikeH: 0
      };

      scene.add(mesh);
      bars.push(mesh);
    }
  }

  // --- Mouse tracking ---
  let mouseX = 0, mouseY = 0;
  let targetMouseX = 0, targetMouseY = 0;

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  // --- Click Explosion ---
  window.addEventListener('click', () => {
    bars.forEach(bar => {
      if (Math.random() > 0.5) {
        bar.userData.spike = performance.now();
        bar.userData.spikeH = Math.random() * 6 + 2;
      }
    });
  });

  // --- Resize ---
  // Encaixa a grade dentro da margem de conteúdo da página
  // (.hero-content = max-width 1280px centralizado).
  // d = gridW · alturaPx / (2·tan(fov/2) · larguraContainer),
  // com fator 1.28 compensando a fileira da frente (perspectiva).
  const TAN_FOV = Math.tan(Math.PI / 8); // tan(22.5°), fov 45
  function fitToContent() {
    const el = document.querySelector('#hero .hero-content');
    const contW = (el && el.clientWidth > 0)
      ? el.clientWidth
      : Math.min(getW() * 0.92, 1280);
    const h = getH();
    if (!contW || !h) return;
    camera.position.z = clamp((totalW * h) / (2 * TAN_FOV * contW) * 1.28, 16, 46);
  }
  fitToContent();

  function onResize() {
    const w = getW();
    const h = getH();
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fitToContent();
  }
  window.addEventListener('resize', debounce(onResize, 150));

  // Re-medição robusta do enquadramento:
  // - ResizeObserver pega qualquer mudança de layout (scrollbar, zoom, fontes)
  // - load/fonts.ready cobrem medição antes do layout final
  if ('ResizeObserver' in window) {
    new ResizeObserver(debounce(() => { onResize(); }, 150)).observe(canvas);
  }
  window.addEventListener('load', () => { onResize(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { onResize(); }).catch(() => {});
  }

  // Pausa fora de vista / aba oculta (economia de GPU)
  let visible = true;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting && !document.hidden;
    }, { threshold: 0.02 }).observe(canvas);
  }

  // --- Animate ---
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;

    const t = clock.getElapsedTime();

    mouseX = lerp(mouseX, targetMouseX, 0.05);
    mouseY = lerp(mouseY, targetMouseY, 0.05);

    // Camera drift sutil (amplitude reduzida para nunca parecer desalinhado)
    camera.position.x = lerp(camera.position.x, mouseX * 2.2, 0.02);
    camera.position.y = lerp(camera.position.y, 8 + mouseY * 1.2, 0.02);
    camera.lookAt(0, -2, 0);

    const now = performance.now();

    for (let i = 0; i < bars.length; i++) {
      const bar = bars[i];
      const ud = bar.userData;
      const { phase, speed, col, row, baseH } = ud;

      const normalizedCol = (col / COLS) * 2 - 1;
      const normalizedRow = (row / ROWS) * 2 - 1;
      const dx = normalizedCol - mouseX;
      const dy = normalizedRow - mouseY * 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const influence = Math.max(0, 1 - dist * 1.2);

      const spikeAge = (now - ud.spike) / 1000;
      const spikeH = (spikeAge >= 0 && spikeAge < 0.8)
        ? ud.spikeH * (1 - spikeAge / 0.8)
        : 0;

      const wave = Math.sin(t * speed + phase + col * 0.3 + row * 0.2) * 0.5 + 0.5;
      const targetH = baseH + wave * 1.8 + influence * (mouseY + 1) * 3 + spikeH;

      ud.currentH = lerp(ud.currentH, clamp(targetH, 0.15, 8), 0.1);

      const h = ud.currentH;
      bar.scale.y = h;
      bar.position.y = h * 0.5 - 0.5;

      const emissiveBoost = clamp(influence * 0.8 + wave * 0.25, 0, 1);
      bar.material.emissiveIntensity = 0.3 + emissiveBoost * 0.9;
      bar.material.opacity = 0.75 + influence * 0.25;
    }

    // Luz verde orbitando
    greenLight.position.x = Math.sin(t * 0.4) * 12;
    greenLight.position.z = Math.cos(t * 0.4) * 8;
    cyanLight.position.x = Math.cos(t * 0.3) * 15;

    renderer.render(scene, camera);
  }

  animate();

  return { scene, renderer, camera };
}
