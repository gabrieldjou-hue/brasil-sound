// ============================================
//  BRASIL SOUND — Background Particle Field
//  Three.js: 2000 particles, mouse turbulence
// ============================================

function initParticles(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 0);

  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.z = 50;

  // --- Particles ---
  const COUNT = 2000;
  const positions = new Float32Array(COUNT * 3);
  const velocities = [];
  const colors = new Float32Array(COUNT * 3);

  const colorPalette = [
    new THREE.Color(0xAEC836), // gold
    new THREE.Color(0x00E5FF), // cyan
    new THREE.Color(0x7C3AED), // purple
    new THREE.Color(0xFFFFFF), // white
  ];

  for (let i = 0; i < COUNT; i++) {
    positions[i * 3]     = rand(-80, 80);
    positions[i * 3 + 1] = rand(-50, 50);
    positions[i * 3 + 2] = rand(-30, 30);

    velocities.push({
      x: rand(-0.01, 0.01),
      y: rand(-0.008, 0.008),
      z: rand(-0.005, 0.005),
    });

    const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    colors[i * 3]     = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.3,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  // --- Mouse ---
  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  // --- Scroll parallax ---
  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; });

  // --- Resize ---
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const pos = geo.attributes.position.array;

    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      // Drift
      pos[ix]     += velocities[i].x + Math.sin(t * 0.3 + i * 0.01) * 0.005;
      pos[ix + 1] += velocities[i].y + Math.cos(t * 0.2 + i * 0.01) * 0.004;
      pos[ix + 2] += velocities[i].z;

      // Bounds wrap
      if (pos[ix] > 80)  pos[ix] = -80;
      if (pos[ix] < -80) pos[ix] = 80;
      if (pos[ix + 1] > 50)  pos[ix + 1] = -50;
      if (pos[ix + 1] < -50) pos[ix + 1] = 50;
      if (pos[ix + 2] > 30)  pos[ix + 2] = -30;
      if (pos[ix + 2] < -30) pos[ix + 2] = 30;
    }
    geo.attributes.position.needsUpdate = true;

    // Camera follows mouse slightly
    camera.position.x = lerp(camera.position.x, mouseX * 3, 0.02);
    camera.position.y = lerp(camera.position.y, mouseY * 2 + scrollY * -0.005, 0.02);

    // Slow rotation
    particles.rotation.y = t * 0.02;

    renderer.render(scene, camera);
  }

  animate();
  return { scene, renderer };
}