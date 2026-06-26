/* ODDIE NATURE - real-time 3D hero bottle (Three.js r128)
   Amber glass bottle with brushed-copper domed cap and a printed taupe label,
   matched to the brand product shot. Studio lighting + environment reflections,
   soft contact shadow, idle rotation + pointer parallax + scroll coupling.
   Falls back to the CSS bottle when WebGL/THREE is unavailable or reduced motion. */
(function () {
  'use strict';

  var mount = document.getElementById('bottle3d');
  var wrap = document.getElementById('heroBottle');
  if (!mount || !wrap) { return; }

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof THREE === 'undefined' || prefersReduced) { return; }

  try {
    var test = document.createElement('canvas');
    if (!(test.getContext('webgl') || test.getContext('experimental-webgl'))) { return; }
  } catch (err) { return; }

  var renderer, scene, camera, group, raf = null, running = false;
  var pointerX = 0, pointerY = 0, curX = 0, curY = 0;
  var clock = new THREE.Clock();

  function size() { return { w: mount.clientWidth || 360, h: mount.clientHeight || 560 }; }

  /* ---- printed label (canvas texture) ---- */
  function makeLabelTexture() {
    var c = document.createElement('canvas');
    c.width = 1200; c.height = 760;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 760);
    g.addColorStop(0, '#8c7d60'); g.addColorStop(0.5, '#6f6248'); g.addColorStop(1, '#5a4e38');
    x.fillStyle = g; x.fillRect(0, 0, 1200, 760);
    /* subtle vignette */
    var v = x.createRadialGradient(600, 380, 120, 600, 380, 620);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.22)');
    x.fillStyle = v; x.fillRect(0, 0, 1200, 760);

    var cream = '#f1e9d6', dim = '#cdbf9f', gold = '#e7d2a3';
    x.textAlign = 'center';
    x.fillStyle = cream;
    x.font = '800 86px "Inter Tight", Arial, sans-serif';
    x.fillText('ODDIE', 600, 120);
    x.fillStyle = dim;
    x.font = '500 26px "JetBrains Mono", monospace';
    x.fillText('N A T U R E', 600, 158);

    x.strokeStyle = 'rgba(231,210,163,.45)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(470, 196); x.lineTo(730, 196); x.stroke();

    x.fillStyle = cream;
    x.font = '800 180px "Inter Tight", Arial, sans-serif';
    x.fillText('BC30', 600, 340);
    x.fillStyle = gold;
    x.font = '600 44px "Inter Tight", Arial, sans-serif';
    x.fillText('PROTEÍNA AVANZADA', 600, 398);

    /* molecule glyph */
    drawMolecule(x, 600, 500, gold);

    x.fillStyle = dim;
    x.font = '500 25px "JetBrains Mono", monospace';
    x.fillText('POTENCIA MUSCULAR', 600, 600);
    x.fillText('FÓRMULA EXCLUSIVA BC30', 600, 634);
    x.fillText('SOPORTE HOLÍSTICO PARA PERROS', 600, 668);
    x.fillStyle = 'rgba(231,210,163,.7)';
    x.font = '500 21px "JetBrains Mono", monospace';
    x.fillText('SUPLEMENTO PREMIUM', 600, 720);

    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = renderer ? renderer.capabilities.getMaxAnisotropy() : 1;
    if ('encoding' in tex) { tex.encoding = THREE.sRGBEncoding; }
    return tex;
  }

  function drawMolecule(x, cx, cy, color) {
    var r = 46;
    var nodes = [];
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 6 + i * Math.PI / 3;
      nodes.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    nodes.push([cx, cy]);
    nodes.push([cx + r * 1.7, cy - r * 0.4]);
    nodes.push([cx - r * 1.7, cy + r * 0.5]);
    x.strokeStyle = color; x.lineWidth = 3; x.globalAlpha = 0.85;
    var links = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[2,6],[4,6],[1,7],[3,8]];
    for (var k = 0; k < links.length; k++) {
      x.beginPath(); x.moveTo(nodes[links[k][0]][0], nodes[links[k][0]][1]);
      x.lineTo(nodes[links[k][1]][0], nodes[links[k][1]][1]); x.stroke();
    }
    x.fillStyle = color;
    for (var n = 0; n < nodes.length; n++) {
      x.beginPath(); x.arc(nodes[n][0], nodes[n][1], 7, 0, Math.PI * 2); x.fill();
    }
    x.globalAlpha = 1;
  }

  function makeEnvironment() {
    try {
      var c = document.createElement('canvas'); c.width = 512; c.height = 256;
      var x = c.getContext('2d');
      var g = x.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#efe7d8');
      g.addColorStop(0.55, '#c9c0b0'); g.addColorStop(1, '#2c271f');
      x.fillStyle = g; x.fillRect(0, 0, 512, 256);
      x.fillStyle = 'rgba(255,255,255,0.92)';
      x.fillRect(60, 36, 120, 96); x.fillRect(330, 28, 92, 74);
      var tex = new THREE.CanvasTexture(c);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      var pmrem = new THREE.PMREMGenerator(renderer);
      var env = pmrem.fromEquirectangular(tex).texture;
      pmrem.dispose(); tex.dispose();
      return env;
    } catch (e) { return null; }
  }

  function bottlePoints() {
    return [
      new THREE.Vector2(0.00, -1.45),
      new THREE.Vector2(0.46, -1.45),
      new THREE.Vector2(0.62, -1.39),
      new THREE.Vector2(0.68, -1.28),
      new THREE.Vector2(0.69, -1.12),
      new THREE.Vector2(0.69, 0.80),
      new THREE.Vector2(0.67, 0.96),
      new THREE.Vector2(0.58, 1.10),
      new THREE.Vector2(0.42, 1.22),
      new THREE.Vector2(0.31, 1.34),
      new THREE.Vector2(0.285, 1.50),
      new THREE.Vector2(0.285, 1.66),
      new THREE.Vector2(0.31, 1.70)
    ];
  }

  function build() {
    var dim = size();
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(dim.w, dim.h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    if ('outputEncoding' in renderer) { renderer.outputEncoding = THREE.sRGBEncoding; }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(32, dim.w / dim.h, 0.1, 100);
    camera.position.set(0, 0.15, 6.6);
    camera.lookAt(0, 0.05, 0);

    var env = makeEnvironment();
    if (env) { scene.environment = env; }

    scene.add(new THREE.HemisphereLight(0xfff6e8, 0x3b342a, 0.5));
    var key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(3.4, 5.6, 4.2); key.castShadow = true;
    key.shadow.mapSize.width = 1024; key.shadow.mapSize.height = 1024;
    key.shadow.camera.near = 1; key.shadow.camera.far = 20;
    key.shadow.camera.left = -3; key.shadow.camera.right = 3;
    key.shadow.camera.top = 4; key.shadow.camera.bottom = -3;
    key.shadow.bias = -0.0006; key.shadow.radius = 4;
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xffe7c0, 1.5);
    rim.position.set(-4.2, 2.6, -3.2); scene.add(rim);
    var fill = new THREE.DirectionalLight(0xffffff, 0.45);
    fill.position.set(-2, 1, 5); scene.add(fill);

    group = new THREE.Group();
    group.position.y = -0.10;
    scene.add(group);

    /* amber glass body */
    var bodyGeo = new THREE.LatheGeometry(bottlePoints(), 80);
    bodyGeo.computeVertexNormals();
    var bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x713f1f, metalness: 0.0, roughness: 0.15,
      clearcoat: 1.0, clearcoatRoughness: 0.12, envMapIntensity: 1.2, reflectivity: 0.6
    });
    var body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true; body.receiveShadow = true; group.add(body);

    /* capsules fill (dark) */
    var inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.64, 2.0, 48),
      new THREE.MeshStandardMaterial({ color: 0x21130a, metalness: 0, roughness: 0.7 })
    );
    inner.position.y = -0.30; group.add(inner);

    /* brushed copper cap */
    var copper = new THREE.MeshStandardMaterial({ color: 0xb27a4b, metalness: 0.95, roughness: 0.34, envMapIntensity: 1.5 });
    var capBody = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.40, 0.40, 64), copper);
    capBody.position.y = 1.86; capBody.castShadow = true; group.add(capBody);
    var dome = new THREE.Mesh(new THREE.SphereGeometry(0.41, 64, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), copper);
    dome.scale.y = 0.42; dome.position.y = 2.06; dome.castShadow = true; group.add(dome);
    var lip = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.08, 64), copper);
    lip.position.y = 1.66; lip.castShadow = true; group.add(lip);

    /* label */
    var arc = Math.PI * 1.42;
    var labelGeo = new THREE.CylinderGeometry(0.705, 0.705, 1.84, 90, 1, true, -arc / 2, arc);
    var labelMat = new THREE.MeshStandardMaterial({
      map: makeLabelTexture(), roughness: 0.62, metalness: 0.0, side: THREE.DoubleSide, envMapIntensity: 0.4
    });
    var label = new THREE.Mesh(labelGeo, labelMat);
    label.position.y = -0.05; label.castShadow = true; group.add(label);

    /* contact shadow */
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.26 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -1.48; ground.receiveShadow = true; scene.add(ground);

    group.rotation.y = -0.32;

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('resize', onResize);
    observe();
    wrap.classList.add('is-3d');
  }

  function onPointer(e) {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  }
  function onResize() {
    if (!renderer) { return; }
    var dim = size();
    renderer.setSize(dim.w, dim.h);
    camera.aspect = dim.w / dim.h; camera.updateProjectionMatrix();
  }
  function render() {
    raf = requestAnimationFrame(render);
    var t = clock.getElapsedTime();
    var scrollSpin = (window.__heroProgress || 0) * Math.PI * 0.9;
    curX += (pointerX - curX) * 0.05;
    curY += (pointerY - curY) * 0.05;
    if (group) {
      group.rotation.y = -0.32 + t * 0.2 + scrollSpin + curX * 0.5;
      group.rotation.x = curY * 0.16;
      group.position.y = -0.10 + Math.sin(t * 1.1) * 0.03;
    }
    renderer.render(scene, camera);
  }
  function start() { if (!running) { running = true; clock.start(); render(); } }
  function stop() { if (running) { running = false; if (raf) { cancelAnimationFrame(raf); raf = null; } } }
  function observe() {
    if (!('IntersectionObserver' in window)) { start(); return; }
    var io = new IntersectionObserver(function (ents) {
      for (var i = 0; i < ents.length; i++) { if (ents[i].isIntersecting) { start(); } else { stop(); } }
    }, { threshold: 0.01 });
    io.observe(mount);
  }

  try { build(); }
  catch (e) {
    if (renderer && renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
    wrap.classList.remove('is-3d');
  }
})();
