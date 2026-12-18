import * as THREE from 'three';

function mulberry32(a) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz), b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1), d = hash2D(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2D(x, z, octaves = 4) {
  let val = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise2D(x * freq, z * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

export function getRoadCenterX(z) {
  return Math.sin(z * 0.018) * 14 + Math.cos(z * 0.007) * 8;
}

export function getTerrainHeight(x, z) {
  const dist = Math.hypot(x, z);
  const n1 = fbm2D(x * 0.008 + 11.3, z * 0.008 + 5.7, 4);
  const n2 = fbm2D(x * 0.025 + 3.1, z * 0.025 + 9.4, 3);
  const ridge = 1 - Math.abs(n1 * 2 - 1);
  const valleyMask = THREE.MathUtils.smoothstep(dist, 24, 95);
  const mountainMask = THREE.MathUtils.smoothstep(dist, 95, 290);
  let h = (n2 * 2.2) * (1 - valleyMask * 0.5)
        + valleyMask * (n1 * 24 + ridge * 14)
        + mountainMask * (ridge * ridge * 78 + n1 * 22);
  const roadDist = Math.abs(x - getRoadCenterX(z));
  if (roadDist < 8 && dist < 160) {
    const roadBlend = THREE.MathUtils.smoothstep(roadDist, 3.2, 8);
    const roadBase = 0.6 + fbm2D(0, z * 0.005, 2) * 2.0;
    h = THREE.MathUtils.lerp(roadBase, h, roadBlend);
  }
  return h;
}

function facetizeGeometry(geo, baseHex, jitter = 0, shadeVar = 0.06, seed = 101) {
  const rng = mulberry32(seed);
  if (jitter > 0) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      p.setXYZ(i,
        p.getX(i) + (rng() - 0.5) * jitter,
        p.getY(i) + (rng() - 0.5) * jitter,
        p.getZ(i) + (rng() - 0.5) * jitter
      );
    }
  }
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  const count = g.attributes.position.count;
  const cols = new Float32Array(count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < count; i += 3) {
    col.setHex(baseHex).multiplyScalar(1 - shadeVar + rng() * shadeVar * 2);
    for (let v = 0; v < 3; v++) {
      cols[(i + v) * 3] = col.r;
      cols[(i + v) * 3 + 1] = col.g;
      cols[(i + v) * 3 + 2] = col.b;
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return g;
}

export function createWorld1to1(scene, camera, renderer, opts = {}) {
  const isRenderMode = Boolean(opts.renderMode);
  const rng = mulberry32(998877);

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  scene.fog = new THREE.Fog(0xD8ECFA, 70, 350);

  // 1. Sky Dome Gradasi
  const skyGeo = new THREE.SphereGeometry(460, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { topColor: { value: new THREE.Color(0x3B82F6) }, botColor: { value: new THREE.Color(0xD8ECFA) } },
    vertexShader: `varying float vH; void main(){ vH = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 topColor; uniform vec3 botColor; varying float vH; void main(){ gl_FragColor = vec4(mix(botColor, topColor, pow(clamp(vH,0.0,1.0), 0.65)), 1.0); }`
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // 2. Pencahayaan 1:1 & Tight Shadow Frustum
  const hemi = new THREE.HemisphereLight(0xBFE0FF, 0x6B5E4C, 1.05);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFF4DC, 2.6);
  sun.position.set(45, 75, 35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 10; sun.shadow.camera.far = 180;
  const d = 28;
  sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
  sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
  scene.add(sun); scene.add(sun.target);

  // 3. Medan Tanah Faceted 800x800m (Elevasi 0m - 115m)
  const tGeo = new THREE.PlaneGeometry(800, 800, 128, 128);
  tGeo.rotateX(-Math.PI / 2);
  const tp = tGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setY(i, getTerrainHeight(tp.getX(i), tp.getZ(i)));
  const terrain = tGeo.toNonIndexed();
  terrain.computeVertexNormals();
  const np = terrain.attributes.position;
  const tCols = new Float32Array(np.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < np.count; i += 3) {
    const cx = (np.getX(i) + np.getX(i + 1) + np.getX(i + 2)) / 3;
    const cy = (np.getY(i) + np.getY(i + 1) + np.getY(i + 2)) / 3;
    const cz = (np.getZ(i) + np.getZ(i + 1) + np.getZ(i + 2)) / 3;
    const rDist = Math.abs(cx - getRoadCenterX(cz));
    if (rDist < 3.4 && Math.hypot(cx, cz) < 170) c.setHex(0x7C6A53);
    else if (cy > 76) c.setHex(0xE2E8F0);
    else if (cy > 34) c.setHex(0x646B73);
    else if (cy > 14) c.setHex(0x526B36);
    else c.setHex(0x67823E);
    c.multiplyScalar(0.94 + rng() * 0.12);
    for (let v = 0; v < 3; v++) { tCols[(i + v) * 3] = c.r; tCols[(i + v) * 3 + 1] = c.g; tCols[(i + v) * 3 + 2] = c.b; }
  }
  terrain.setAttribute('color', new THREE.BufferAttribute(tCols, 3));
  const terrainMesh = new THREE.Mesh(terrain, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.88, metalness: 0.02 }));
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // 4. Hutan Pinus 1:1 (Tinggi 11-16m) & Batu Berfaset via InstancedMesh
  const trunkGeo = facetizeGeometry(new THREE.CylinderGeometry(0.28, 0.45, 4.5, 6), 0x5C4033, 0.08, 0.06, 12);
  trunkGeo.translate(0, 2.25, 0);
  const crownGeo = facetizeGeometry(new THREE.ConeGeometry(2.6, 8.5, 7, 2), 0x3A5A28, 0.35, 0.07, 34);
  crownGeo.translate(0, 7.8, 0);
  const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 });
  const trunks = new THREE.InstancedMesh(trunkGeo, treeMat, 260);
  const crowns = new THREE.InstancedMesh(crownGeo, treeMat, 260);
  const dummy = new THREE.Object3D();
  let ti = 0;
  for (let i = 0; i < 600 && ti < 260; i++) {
    const x = (rng() - 0.5) * 440, z = (rng() - 0.5) * 440;
    const y = getTerrainHeight(x, z);
    if (Math.hypot(x, z) < 22 || Math.abs(x - getRoadCenterX(z)) < 7 || y > 36) continue;
    const s = 0.95 + rng() * 0.55;
    dummy.position.set(x, y - 0.2, z);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(ti, dummy.matrix);
    crowns.setMatrixAt(ti, dummy.matrix);
    ti++;
  }
  trunks.count = crowns.count = ti;
  scene.add(trunks, crowns);

  const rockGeo = facetizeGeometry(new THREE.IcosahedronGeometry(1.6, 1), 0x6B7280, 0.45, 0.08, 55);
  const rocks = new THREE.InstancedMesh(rockGeo, treeMat, 120);
  let ri = 0;
  for (let i = 0; i < 300 && ri < 120; i++) {
    const x = (rng() - 0.5) * 380, z = (rng() - 0.5) * 380;
    const y = getTerrainHeight(x, z);
    if (Math.hypot(x, z) < 16 || Math.abs(x - getRoadCenterX(z)) < 6 || y > 65) continue;
    dummy.position.set(x, y + 0.3, z);
    dummy.rotation.set(rng() * 3, rng() * 3, rng() * 3);
    dummy.scale.set(0.7 + rng() * 1.8, 0.5 + rng() * 1.2, 0.7 + rng() * 1.8);
    dummy.updateMatrix();
    rocks.setMatrixAt(ri++, dummy.matrix);
  }
  rocks.count = ri;
  scene.add(rocks);

  // 5. Awan Low-Poly Faceted & HUD Kontrol 1:1
  const cloudGeo = facetizeGeometry(new THREE.IcosahedronGeometry(9, 1), 0xF8FAFC, 2.5, 0.04, 77);
  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(cloudGeo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }));
    m.position.set((rng() - 0.5) * 500, 95 + rng() * 35, (rng() - 0.5) * 500);
    m.scale.set(1.8 + rng() * 1.5, 0.65, 1.2 + rng());
    scene.add(m); clouds.push(m);
  }

  let flyMode = false, yaw = 0, pitch = -0.05;
  const keys = {}, touchMove = { x: 0, z: 0 };
  let hudEl = null;
  if (!isRenderMode && typeof document !== 'undefined') {
    camera.fov = 50; camera.updateProjectionMatrix();
    camera.position.set(0, getTerrainHeight(0, 37) + 1.75, 37);
    hudEl = document.createElement('div');
    hudEl.style.cssText = 'position:fixed;top:12px;left:12px;z-index:99;background:rgba(15,23,42,0.72);color:#F8FAFC;font:12px/1.45 system-ui,sans-serif;padding:8px 12px;border-radius:8px;pointer-events:none;backdrop-filter:blur(4px);';
    document.body.appendChild(hudEl);
    window.addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'KeyF') flyMode = !flyMode; });
    window.addEventListener('keyup', e => { keys[e.code] = false; });
    let leftId = null, rightId = null, lx = 0, ly = 0, rx = 0, ry = 0;
    window.addEventListener('touchstart', e => {
      for (const t of e.changedTouches) {
        if (t.clientX < window.innerWidth * 0.5 && leftId === null) { leftId = t.identifier; lx = t.clientX; ly = t.clientY; }
        else if (rightId === null) { rightId = t.identifier; rx = t.clientX; ry = t.clientY; }
      }
    }, { passive: true });
    window.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) {
        if (t.identifier === leftId) { touchMove.x = THREE.MathUtils.clamp((t.clientX - lx) / 45, -1, 1); touchMove.z = THREE.MathUtils.clamp((t.clientY - ly) / 45, -1, 1); }
        if (t.identifier === rightId) { yaw -= (t.clientX - rx) * 0.004; pitch = THREE.MathUtils.clamp(pitch - (t.clientY - ry) * 0.004, -1.3, 1.3); rx = t.clientX; ry = t.clientY; }
      }
    }, { passive: true });
    window.addEventListener('touchend', e => {
      for (const t of e.changedTouches) {
        if (t.identifier === leftId) { leftId = null; touchMove.x = 0; touchMove.z = 0; }
        if (t.identifier === rightId) rightId = null;
      }
    });
  }

  return {
    getTerrainHeight,
    getRoadCenterX,
    update(t, dt = 0.016, focusPos = null) {
      clouds.forEach((cl, idx) => { cl.position.x = ((cl.position.x + dt * (1.2 + (idx % 3) * 0.4) + 260) % 520) - 260; });
      if (!isRenderMode && hudEl) {
        const speed = (keys['ShiftLeft'] || keys['ShiftRight'] ? 22 : 8) * dt;
        const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw);
        const rgtX = Math.cos(yaw), rgtZ = -Math.sin(yaw);
        const moveF = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0) - touchMove.z;
        const moveR = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0) + touchMove.x;
        camera.position.x += (fwdX * moveF + rgtX * moveR) * speed;
        camera.position.z += (fwdZ * moveF + rgtZ * moveR) * speed;
        const groundY = getTerrainHeight(camera.position.x, camera.position.z) + 1.75;
        if (flyMode) {
          if (keys['Space']) camera.position.y += speed;
          if (keys['KeyC']) camera.position.y -= speed;
          if (camera.position.y < groundY) camera.position.y = groundY;
        } else {
          camera.position.y = groundY;
        }
        camera.rotation.order = 'YXZ';
        camera.rotation.y = yaw;
        camera.rotation.x = pitch;
        hudEl.innerHTML = `<b>Skala 1:1</b> Timur ${Math.round(camera.position.x)} m, selatan ${Math.round(camera.position.z)} m, tinggi ${Math.round(camera.position.y)} m<br>WASD / geser kiri: jalan. Geser kanan: lihat.<br>Shift lari, F terbang (${flyMode ? 'ON' : 'OFF'}), Spasi/C naik turun.`;
      }
      const target = focusPos || camera.position;
      sun.position.set(target.x + 45, target.y + 75, target.z + 35);
      sun.target.position.set(target.x, target.y, target.z);
      sun.target.updateMatrixWorld();
    }
  };
}
