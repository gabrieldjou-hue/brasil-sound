// ============================================
//  BRASIL SOUND — 3D Speaker (Sobre Section)
//  Padrão de refinamento dos service cards:
//  alto contraste, ancoragem, paleta verde/ciano,
//  pausa fora da tela, interação por parallax.
// ============================================

function initSpeaker(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(canvas.clientWidth || 400, canvas.clientHeight || 480);
  renderer.setClearColor(0x000000, 0);

  const camera = new THREE.PerspectiveCamera(45, (canvas.clientWidth || 400) / (canvas.clientHeight || 480), 0.1, 100);
  camera.position.set(0, 0.15, 6.8);

  // --- Lighting ---
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const greenLight = new THREE.PointLight(0xAEC836, 5, 24);
  greenLight.position.set(4, 4, 6);
  scene.add(greenLight);

  const cyanLight = new THREE.PointLight(0x00E5FF, 2.4, 16);
  cyanLight.position.set(-4, -2, 4);
  scene.add(cyanLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.9);
  rimLight.position.set(0, 5, -5);
  scene.add(rimLight);

  // --- Materials (contraste elevado) ---
  const darkMetal = new THREE.MeshPhysicalMaterial({
    color: 0x1d1d30,
    metalness: 0.85,
    roughness: 0.25
  });
  const frontPanelMat = new THREE.MeshPhysicalMaterial({
    color: 0x26263e,
    metalness: 0.7,
    roughness: 0.35
  });
  const greenMetal = new THREE.MeshPhysicalMaterial({
    color: 0xAEC836,
    metalness: 0.7,
    roughness: 0.25,
    emissive: 0xAEC836,
    emissiveIntensity: 0.55
  });
  const grayMetal = new THREE.MeshStandardMaterial({
    color: 0x3a3a52,
    metalness: 0.75,
    roughness: 0.3
  });
  const coneMat = new THREE.MeshPhysicalMaterial({
    color: 0x20203a,
    metalness: 0.25,
    roughness: 0.65,
    side: THREE.DoubleSide
  });

  // --- Speaker Group ---
  const speakerGroup = new THREE.Group();
  scene.add(speakerGroup);

  // Cabinet
  const cabinetGeo = new THREE.BoxGeometry(3.2, 4.2, 1.2);
  const cabinet = new THREE.Mesh(cabinetGeo, darkMetal);
  speakerGroup.add(cabinet);

  // Painel frontal levemente mais claro: silhueta legível contra o fundo
  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(2.95, 3.95, 0.06), frontPanelMat);
  frontPanel.position.z = 0.62;
  speakerGroup.add(frontPanel);

  // Arestas verdes em alta definição
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(cabinetGeo),
    new THREE.LineBasicMaterial({ color: 0xAEC836, transparent: true, opacity: 0.85 })
  );
  speakerGroup.add(edges);

  // Woofer
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.08, 16, 64), greenMetal);
  outerRing.position.z = 0.68;
  speakerGroup.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 16, 64), grayMetal);
  innerRing.position.z = 0.68;
  speakerGroup.add(innerRing);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.4, 64, 8, true), coneMat);
  cone.rotation.x = Math.PI / 2;
  cone.position.z = 0.68;
  speakerGroup.add(cone);

  const dustCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2),
    greenMetal
  );
  dustCap.rotation.x = -Math.PI / 2;
  dustCap.position.z = 0.91;
  speakerGroup.add(dustCap);

  // Tweeter
  const tweeterRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 12, 32), greenMetal);
  tweeterRing.position.set(0, 1.6, 0.68);
  speakerGroup.add(tweeterRing);

  const tweeterCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.12, 32, 4, true), coneMat);
  tweeterCone.rotation.x = Math.PI / 2;
  tweeterCone.position.set(0, 1.6, 0.68);
  speakerGroup.add(tweeterCone);

  // Badge inferior
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 32), greenMetal);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(0, -1.6, 0.72);
  speakerGroup.add(badge);

  // Grille dots
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 12), grayMetal);
    dot.rotation.x = Math.PI / 2;
    dot.position.set(Math.cos(angle) * 1.1, Math.sin(angle) * 1.1, 0.66);
    speakerGroup.add(dot);
  }

  // --- Linha de base (ancoragem, sem piso) ---
  const baseY = -2.42;
  const baseline = new THREE.Group();
  const baseBar = new THREE.Mesh(
    new THREE.BoxGeometry(3.9, 0.07, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x1e1e2e, metalness: 0.55, roughness: 0.5 })
  );
  baseBar.position.y = baseY;
  baseline.add(baseBar);
  const baseEdge = new THREE.Mesh(
    new THREE.BoxGeometry(3.9, 0.02, 0.62),
    new THREE.MeshBasicMaterial({ color: 0xAEC836, transparent: true, opacity: 0.5 })
  );
  baseEdge.position.y = baseY + 0.045;
  baseline.add(baseEdge);
  scene.add(baseline);

  // --- Ondas sonoras (hover): verde/ciano alternados ---
  const waveRings = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.5 + i * 0.5, 0.025, 8, 64),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xAEC836 : 0x00E5FF,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    ring.position.z = 0.68;
    ring.userData = { delay: i * 0.3 };
    speakerGroup.add(ring);
    waveRings.push(ring);
  }

  // --- Mouse interaction (parallax) ---
  let targetRotX = 0, targetRotY = 0;
  let isHovering = false;

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const my = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
    targetRotY = mx * 0.4;
    targetRotX = my * 0.3;
  });

  canvas.addEventListener('mouseenter', () => { isHovering = true; });
  canvas.addEventListener('mouseleave', () => {
    isHovering = false;
    targetRotX = 0;
    targetRotY = 0;
  });

  // --- Resize ---
  const resizeObs = new ResizeObserver(() => {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  });
  resizeObs.observe(canvas);

  // --- Pausa fora de vista / aba oculta ---
  let visible = true;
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

    // Parallax suave com respiração idle reduzida
    speakerGroup.rotation.y = lerp(speakerGroup.rotation.y, targetRotY + Math.sin(t * 0.3) * 0.06, 0.05);
    speakerGroup.rotation.x = lerp(speakerGroup.rotation.x, targetRotX + Math.cos(t * 0.2) * 0.03, 0.05);

    // Vibração do cone
    cone.position.z = 0.68 + Math.sin(t * 8) * 0.015;
    dustCap.position.z = 0.91 + Math.sin(t * 8) * 0.015;

    // Ondas sonoras no hover
    waveRings.forEach((ring) => {
      if (isHovering) {
        const phase = (t * 1.5 - ring.userData.delay) % 3;
        if (phase > 0 && phase < 2.5) {
          const progress = phase / 2.5;
          ring.scale.setScalar(1 + progress * 0.85);
          ring.material.opacity = (1 - progress) * 0.9;
        } else {
          ring.material.opacity = 0;
        }
      } else {
        ring.material.opacity = lerp(ring.material.opacity, 0, 0.06);
        ring.scale.setScalar(lerp(ring.scale.x, 1, 0.05));
      }
    });

    // Luz verde orbitando lentamente
    greenLight.position.x = Math.sin(t * 0.4) * 4.5;
    greenLight.position.y = Math.cos(t * 0.3) * 2.5 + 2;

    renderer.render(scene, camera);
  }
  animate();

  return { scene, renderer };
}
