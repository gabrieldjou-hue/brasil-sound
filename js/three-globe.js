// ============================================
//  BRASIL SOUND — 3D Globe (Onde Atuamos)
//  Globo com textura de mapa + checkpoints no RJ
//  Fallback: se a textura não carregar, mantém esfera escura com wireframe
// ============================================

// Cities with approximate lat/lon (Rio de Janeiro region)
const CITIES = [
  { name: 'Rio de Janeiro', lat: -22.90, lon: -43.20, events: 380 },
  { name: 'Niterói',        lat: -22.88, lon: -43.10, events: 90  },
  { name: 'São Gonçalo',    lat: -22.82, lon: -43.05, events: 70  },
  { name: 'Duque de Caxias', lat: -22.79, lon: -43.31, events: 75 },
  { name: 'Nova Iguaçu',    lat: -22.76, lon: -43.45, events: 65  },
  { name: 'Petrópolis',     lat: -22.51, lon: -43.18, events: 45  },
  { name: 'Campos dos Goytacazes', lat: -21.75, lon: -41.32, events: 40 },
  { name: 'Macaé',          lat: -22.37, lon: -41.79, events: 55  },
];

const DEG = Math.PI / 180;

// Texturas de mapa (CDN público, CORS liberado). Tentadas em ordem.
const GLOBE_TEXTURES = [
  'https://unpkg.com/three-globe/example/img/earth-night.jpg',
  'https://unpkg.com/three-globe/example/img/earth-dark.jpg'
];

function latLonToVec3(lat, lon, radius) {
  const phi   = (90 - lat) * DEG;
  const theta = (lon + 180) * DEG;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
     radius * Math.cos(phi),
     radius * Math.sin(phi) * Math.sin(theta)
  );
}

// Rótulo em sprite (canvas) para destacar o Rio de Janeiro
function makeTextSprite(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.font = '700 58px Outfit, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // contorno escuro para legibilidade
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(6,6,16,0.9)';
  ctx.strokeText(text, c.width / 2, c.height / 2);
  // preenchimento dourado com brilho
  ctx.shadowColor = 'rgba(174, 200, 54,0.9)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#AEC836';
  ctx.fillText(text, c.width / 2, c.height / 2);

  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const spr = new THREE.Sprite(mat);
  spr.scale.set(2.6, 0.65, 1);
  return spr;
}

function initGlobe(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.setClearColor(0x000000, 0);

  const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 200);
  camera.position.z = 7;

  // --- Lighting ---
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const sunLight = new THREE.DirectionalLight(0xfff2d0, 1.15);
  sunLight.position.set(6, 4, 8);
  scene.add(sunLight);
  const fillLight = new THREE.DirectionalLight(0x00E5FF, 0.35);
  fillLight.position.set(-6, -2, -4);
  scene.add(fillLight);

  // tiltGroup: inclinação fixa (mostra hemisfério sul / RJ centrado)
  // globeGroup: rotação Y (drag + balanço automático)
  const tiltGroup = new THREE.Group();
  tiltGroup.rotation.x = -16 * DEG;
  scene.add(tiltGroup);

  const globeGroup = new THREE.Group();
  tiltGroup.add(globeGroup);

  const RADIUS = 3;

  // --- Esfera base (escura até a textura carregar) ---
  const sphereMat = new THREE.MeshPhongMaterial({
    color: 0x0D0D1A,
    shininess: 12,
    specular: 0x111122
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 48, 48), sphereMat);
  globeGroup.add(sphere);

  // --- Textura do mapa da Terra (com fallbacks e fallback final wireframe) ---
  const loader = new THREE.TextureLoader();
  if ('setCrossOrigin' in loader) loader.setCrossOrigin('anonymous');
  let texIndex = 0;

  const applyEncoding = (tex) => {
    try {
      if (THREE.sRGBEncoding !== undefined && 'encoding' in tex && 'outputEncoding' in renderer) {
        tex.encoding = THREE.sRGBEncoding;
        renderer.outputEncoding = THREE.sRGBEncoding;
      } else if (THREE.SRGBColorSpace !== undefined && 'colorSpace' in tex) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
    } catch (e) { /* versões antigas: segue sem ajuste */ }
  };

  const tryLoadTexture = () => {
    if (texIndex >= GLOBE_TEXTURES.length) return; // offline: mantém wireframe bonito
    const url = GLOBE_TEXTURES[texIndex++];
    loader.load(url, (tex) => {
      applyEncoding(tex);
      sphereMat.map = tex;
      sphereMat.color.set(0xffffff);
      sphereMat.shininess = 6;
      sphereMat.needsUpdate = true;
      wireLines.material.opacity = 0.06;
      wireLines.material.needsUpdate = true;
    }, undefined, tryLoadTexture);
  };
  tryLoadTexture();

  // Wireframe sutil por cima do mapa
  const wireLines = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.SphereGeometry(RADIUS + 0.01, 36, 36)),
    new THREE.LineBasicMaterial({ color: 0x2a2a55, transparent: true, opacity: 0.14 })
  );
  globeGroup.add(wireLines);

  // --- Atmosfera (glow azulado atrás da esfera) ---
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS * 1.09, 48, 48),
    new THREE.MeshBasicMaterial({
      color: 0x00E5FF,
      transparent: true,
      opacity: 0.05,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  tiltGroup.add(atmosphere);

  // --- Anel orbital decorativo ---
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(RADIUS + 0.9, 0.008, 8, 128),
    new THREE.MeshBasicMaterial({ color: 0xAEC836, transparent: true, opacity: 0.25 })
  );
  orbitRing.rotation.x = Math.PI / 2.4;
  tiltGroup.add(orbitRing);

  // --- City Points (checkpoints) ---
  const cityMeshes = [];
  const cityPositions = [];

  CITIES.forEach((city) => {
    const pos = latLonToVec3(city.lat, city.lon, RADIUS + 0.02);
    cityPositions.push(pos);

    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xAEC836 })
    );
    dot.position.copy(pos);
    dot.userData = { city };
    globeGroup.add(dot);

    const pulse = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.015, 8, 32),
      new THREE.MeshBasicMaterial({
        color: 0xAEC836,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    pulse.position.copy(pos);
    pulse.lookAt(new THREE.Vector3(0, 0, 0));
    pulse.userData = { phase: Math.random() * Math.PI * 2 };
    globeGroup.add(pulse);

    cityMeshes.push({ dot, pulse, city });
  });

  // --- Rótulo "Rio de Janeiro" preso ao ponto da capital ---
  const rioPos = cityPositions[0].clone();
  const labelDir = rioPos.clone().normalize();
  const label = makeTextSprite('Rio de Janeiro');
  label.position.copy(labelDir.multiplyScalar(RADIUS + 0.4));
  label.position.y += 0.28;
  globeGroup.add(label);

  // --- Conexões entre cidades ---
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x00E5FF,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  for (let i = 0; i < CITIES.length - 1; i++) {
    const curve = new THREE.QuadraticBezierCurve3(
      cityPositions[i],
      cityPositions[i].clone().multiplyScalar(1.25).add(new THREE.Vector3(0, RADIUS * 0.18, 0)),
      cityPositions[i + 1]
    );
    const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(24));
    globeGroup.add(new THREE.Line(lineGeo, lineMat.clone()));
  }

  // --- Rotação inicial: Rio de Janeiro de frente para a câmera ---
  // Ângulo que leva o ponto (lat/lon do RJ) para z+ (frente): γ = 90° − (lon + 180°)
  const BASE_YAW = (90 - (CITIES[0].lon + 180)) * DEG;
  globeGroup.rotation.y = BASE_YAW;

  // --- Drag rotation ---
  let isDragging = false;
  let prevMouseX = 0, prevMouseY = 0;
  let rotVelX = 0, rotVelY = 0;

  canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    rotVelX = 0; rotVelY = 0;
    prevMouseX = e.clientX;
    prevMouseY = e.clientY;
  });
  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevMouseX;
    const dy = e.clientY - prevMouseY;
    rotVelY = dx * 0.004;
    rotVelX = dy * 0.004;
    prevMouseX = e.clientX;
    prevMouseY = e.clientY;
  });

  // Touch support
  canvas.addEventListener('touchstart', (e) => {
    isDragging = true;
    rotVelX = 0; rotVelY = 0;
    prevMouseX = e.touches[0].clientX;
    prevMouseY = e.touches[0].clientY;
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - prevMouseX;
    const dy = e.touches[0].clientY - prevMouseY;
    rotVelY = dx * 0.004;
    rotVelX = dy * 0.003;
    prevMouseX = e.touches[0].clientX;
    prevMouseY = e.touches[0].clientY;
  }, { passive: true });
  canvas.addEventListener('touchend', () => { isDragging = false; }, { passive: true });

  // Tooltip
  const tooltip = document.getElementById('globe-tooltip');
  const raycaster = new THREE.Raycaster();
  const mouse2D = new THREE.Vector2();

  canvas.addEventListener('mousemove', (e) => {
    if (isDragging || !tooltip) return;
    const rect = canvas.getBoundingClientRect();
    mouse2D.x =  ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse2D.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse2D, camera);
    const dots = cityMeshes.map(c => c.dot);
    const hits = raycaster.intersectObjects(dots);
    if (hits.length > 0) {
      const city = hits[0].object.userData.city;
      tooltip.style.display = 'block';
      tooltip.style.left = (e.clientX - rect.left + 12) + 'px';
      tooltip.style.top  = (e.clientY - rect.top  - 12) + 'px';
      tooltip.innerHTML = `<strong>${city.name}</strong><br><span>${city.events}+ eventos</span>`;
      canvas.style.cursor = 'pointer';
    } else {
      tooltip.style.display = 'none';
      canvas.style.cursor = isDragging ? 'grabbing' : 'grab';
    }
  });
  canvas.addEventListener('mouseleave', () => {
    if (tooltip) tooltip.style.display = 'none';
  });

  // --- Resize ---
  const resizeObs = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  });
  resizeObs.observe(canvas);

  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (isDragging) {
      globeGroup.rotation.y += rotVelY;
      globeGroup.rotation.x += rotVelX;
      rotVelX *= 0.85;
      rotVelY *= 0.85;
    } else {
      // Balanço suave ao redor do ângulo do RJ (nunca perde o Brasil de vista)
      const sway = Math.sin(t * 0.18) * 0.22;
      const goalY = BASE_YAW + sway;
      globeGroup.rotation.y += (goalY - globeGroup.rotation.y) * 0.03;
      globeGroup.rotation.x += (0 - globeGroup.rotation.x) * 0.03;
    }

    // City pulse animation
    cityMeshes.forEach(({ pulse }) => {
      const phase = (t * 1.2 + pulse.userData.phase) % (Math.PI * 2);
      const scale = 1 + Math.sin(phase) * 0.8;
      pulse.scale.setScalar(scale);
      pulse.material.opacity = Math.max(0, 0.7 - scale * 0.3);
    });

    // Anel orbital girando devagar
    orbitRing.rotation.z += 0.0012;

    renderer.render(scene, camera);
  }

  animate();
  return { scene, renderer };
}
