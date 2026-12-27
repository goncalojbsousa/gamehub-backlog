// tv3d.js — a photo-scanned vintage television on a scanned wooden table, lit by a photographed
// living room (all CC0 from Poly Haven). The cartoon (TVScreen.canvas) plays on the TV's own glass.
(function () {
  const room = document.getElementById('room');
  const glc = document.getElementById('gl');
  const load = document.getElementById('loading');
  const TVS = window.TVScreen;

  function flat(why) {                          // no WebGL or the models failed: show the picture flat
    if (why) console.warn('3D set unavailable:', why);
    glc.remove(); load.hidden = true;
    TVS.canvas.className = 'flat'; room.appendChild(TVS.canvas);
    const loop = (t) => { TVS.compose(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    if (TVS.ready) TVS.ready();
  }
  let gl = null;
  try { gl = window.THREE && THREE.GLTFLoader && (glc.getContext('webgl2') || glc.getContext('webgl')); } catch (e) { gl = null; }
  if (!gl) return flat('no WebGL');

  const T = THREE;
  const renderer = new T.WebGLRenderer({ canvas: glc, context: gl, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.backgroundBlurriness = 0.32;
  scene.backgroundIntensity = 0.9;

  // ------------------------------------------------------------ loading, with progress
  const mgr = new T.LoadingManager();
  mgr.onProgress = (url, n, total) => { load.textContent = `Warming up the set… ${Math.round((n / total) * 100)}%`; };
  const got = {};
  let failed = false;
  const done = (k) => (v) => { got[k] = v; if (got.hdr && got.tv && got.table) build(); };
  const fail = (e) => { if (!failed) { failed = true; flat(e && e.message || 'load failed'); } };
  // the room's light, stored as RGBE split across two lossless PNGs (mantissas + exponent)
  {
    const il = new T.ImageLoader(mgr), parts = {};
    const pixels = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
    const decode = () => {
      if (!parts.rgb || !parts.exp) return;
      const W = parts.rgb.width, H = parts.rgb.height, m = pixels(parts.rgb), e = pixels(parts.exp);
      const out = new Uint16Array(W * H * 4), half = T.DataUtils.toHalfFloat, one = half(1);
      for (let i = 0; i < W * H; i++) {
        const x = e[i * 4], k = x ? Math.pow(2, x - 136) : 0;
        out[i * 4] = half((m[i * 4] + 0.5) * k); out[i * 4 + 1] = half((m[i * 4 + 1] + 0.5) * k); out[i * 4 + 2] = half((m[i * 4 + 2] + 0.5) * k); out[i * 4 + 3] = one;
      }
      const t = new T.DataTexture(out, W, H, T.RGBAFormat, T.HalfFloatType);
      t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.flipY = true; t.needsUpdate = true;
      done('hdr')(t);
    };
    il.load('assets/room-color.png', (img) => { parts.rgb = img; decode(); }, undefined, fail);
    il.load('assets/room-light.png', (img) => { parts.exp = img; decode(); }, undefined, fail);
  }
  const gltf = new T.GLTFLoader(mgr);
  // The artifact sandbox refuses fetches of data: URLs, so the embedded buffers
  // are turned into blob: URLs (which it allows) before three.js sees them.
  const loadModel = (url, cb) => {
    const base = url.slice(0, url.lastIndexOf('/') + 1);
    fetch(url).then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); }).then((j) => {
      for (const b of j.buffers || []) {
        const m = /^data:[^,]*;base64,(.*)$/.exec(b.uri || '');
        if (!m) continue;
        const bin = atob(m[1]), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        b.uri = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
      }
      gltf.parse(JSON.stringify(j), base, cb, fail);
    }).catch(fail);
  };
  loadModel('assets/tv/television.json', done('tv'));
  loadModel('assets/table/table.json', done('table'));

  // ------------------------------------------------------------ the screen
  // The glass is one island of the texture atlas; its triangles become the picture.
  const SCREEN_UV = { u0: 0.037, u1: 0.347, v0: 0.719, v1: 0.948 };
  const ISLAND = { u0: 0.025, u1: 0.365, v0: 0.695, v1: 0.962 };
  function splitScreen(geo) {
    const idx = geo.index.array, uv = geo.attributes.uv;
    const keep = [], glass = [];
    const inIsland = (i) => { const u = uv.getX(i), v = uv.getY(i); return u > ISLAND.u0 && u < ISLAND.u1 && v > ISLAND.v0 && v < ISLAND.v1; };
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t], b = idx[t + 1], c = idx[t + 2];
      (inIsland(a) && inIsland(b) && inIsland(c) ? glass : keep).push(a, b, c);
    }
    const body = geo.clone(); body.setIndex(keep);
    const scr = geo.clone(); scr.setIndex(glass);
    // picture coordinates from the atlas island (canvas textures have flipY, so v runs upward)
    const puv = new Float32Array(uv.count * 2);
    for (let i = 0; i < uv.count; i++) {
      puv[i * 2] = (SCREEN_UV.u1 - uv.getX(i)) / (SCREEN_UV.u1 - SCREEN_UV.u0);   // the island is mirrored in the atlas
      puv[i * 2 + 1] = (uv.getY(i) - SCREEN_UV.v0) / (SCREEN_UV.v1 - SCREEN_UV.v0);
    }
    scr.setAttribute('uv', new T.BufferAttribute(puv, 2));
    return { body, scr, n: glass.length / 3 };
  }

  // The two dials are cut out of the body so they can really turn.
  const KNOBS = { colour: { x: 0.2121, y: 0.345 }, sound: { x: 0.2121, y: 0.265 } }, KNOB_R = 0.036, KNOB_FRONT = 0.2124;
  function splitKnob(body, k) {
    const idx = body.index.array, pos = body.attributes.position, keep = [], cut = [];
    const near = (i) => pos.getZ(i) > 0.19 && Math.hypot(pos.getX(i) - k.x, pos.getY(i) - k.y) < KNOB_R;
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t], b = idx[t + 1], c = idx[t + 2];
      (near(a) && near(b) && near(c) ? cut : keep).push(a, b, c);
    }
    body.setIndex(keep);
    const g = body.clone(); g.setIndex(cut); g.translate(-k.x, -k.y, 0);
    return g;
  }

  // Replace the scanned brand badges with our own name.
  function rebadge(img, flipY, text) {
    if (!img || !img.width) return null;
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const s = img.width / 2048;
    const avg = (x, y, w, h) => { const d = g.getImageData(x * s, y * s, w * s, h * s).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; return `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`; };
    g.fillStyle = avg(762, 1418, 6, 40); g.fillRect(764 * s, 1422 * s, 174 * s, 36 * s);
    if (text) { g.fillStyle = 'rgba(70,62,54,.85)'; g.font = `${26 * s}px Pacifico, cursive`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Doodlevision', 850 * s, 1438 * s); }
    g.fillStyle = avg(1020, 1500, 6, 200); g.fillRect(1026 * s, 1512 * s, 42 * s, 182 * s);
    const t = new T.CanvasTexture(c); if (text) t.encoding = T.sRGBEncoding; t.flipY = flipY; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  // ------------------------------------------------------------ build the scene
  const cam = new T.PerspectiveCamera(30, 1, 0.05, 50);
  const pivot = new T.Group(); scene.add(pivot);
  let tvMesh = null, ready = false;
  const target = new T.Vector3(0, 0.78, 0);
  const view = { yaw: -0.03, pitch: 0.06, ty: -0.03, tp: 0.06, dist: 2 };
  const screenTex = new T.CanvasTexture(TVS.canvas);
  screenTex.encoding = T.sRGBEncoding; screenTex.generateMipmaps = false; screenTex.minFilter = T.LinearFilter;

  function build() {
    const hdr = got.hdr; hdr.mapping = T.EquirectangularReflectionMapping;
    scene.environment = hdr; scene.background = hdr;

    const table = got.table.scene;
    table.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    pivot.add(table);
    const TOP = 0.533;

    const tv = got.tv.scene; tv.position.set(0, TOP, 0); tv.rotation.y = -0.05;
    const meshes = []; tv.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((o) => {
      tvMesh = o;
      const { body, scr } = splitScreen(o.geometry);
      o.geometry = body; o.castShadow = o.receiveShadow = true;
      for (const name in KNOBS) {
        const k = KNOBS[name], m = new T.Mesh(splitKnob(body, k), o.material);
        m.position.set(k.x, k.y, 0); m.castShadow = m.receiveShadow = true; o.add(m); k.mesh = m; k.turn = 0;
      }
      // the letters are embossed in the surface maps too, so smooth those out as well
      const mat = o.material, orig = mat.map;
      const nrm = rebadge(mat.normalMap && mat.normalMap.image, false, false);
      if (nrm) mat.normalMap = nrm;
      const arm = rebadge(mat.roughnessMap && mat.roughnessMap.image, false, false);
      if (arm) { mat.roughnessMap = arm; mat.metalnessMap = arm; }
      const badge = () => { const m = rebadge(orig.image, orig.flipY, true); if (m) { mat.map = m; mat.needsUpdate = true; } };
      badge();
      if (document.fonts) document.fonts.load('26px Pacifico').then(badge).catch(() => {});
      const pic = new T.Mesh(scr, new T.MeshBasicMaterial({ map: screenTex, color: new T.Color(0.9, 0.9, 0.9), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
      o.add(pic);
      // glass: a sharp reflection of the room, added on top of the picture
      const glass = new T.Mesh(scr, new T.MeshBasicMaterial({ color: 0x000000, envMap: hdr, combine: T.AddOperation, reflectivity: 0.04, transparent: true, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      o.add(glass);
    });
    pivot.add(tv);

    // contact shadows on the floor below the table
    const catcher = new T.Mesh(new T.PlaneGeometry(6, 6), new T.ShadowMaterial({ opacity: 0.35 }));
    catcher.rotation.x = -Math.PI / 2; catcher.receiveShadow = true; pivot.add(catcher);

    // a soft key matching the room's warm lamps, for shadows; the HDRI does the rest
    const key = new T.DirectionalLight(new T.Color('#ffd7a8').convertSRGBToLinear(), 1.1);
    key.position.set(-1.2, 2.6, 1.6); key.target.position.set(0, 0.6, 0);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
    Object.assign(key.shadow.camera, { left: -1, right: 1, top: 1.2, bottom: -0.6, near: 0.5, far: 6 });
    pivot.add(key, key.target);
    // the picture tube lights the table a little
    const glow = new T.PointLight(0xcfdcff, 0.25, 1.2, 2); glow.position.set(-0.07, TOP + 0.26, 0.45); pivot.add(glow);
    pivot.userData.glow = glow;

    pivot.rotation.y = ROT;           // which part of the room sits behind the set
    ready = true; load.hidden = true; room.classList.add('ready', 'live'); fit();
    setTimeout(() => TVS.ready && TVS.ready(), 600);
  }
  const ROT = +(new URLSearchParams(location.search).get('rot') || 2.4);

  // ------------------------------------------------------------ camera fit + parallax
  let narrow = false;
  function placeCam(yawOff, pitch) {
    const yaw = yawOff + pivot.rotation.y;
    cam.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * view.dist, target.y + Math.sin(pitch) * view.dist, target.z + Math.cos(yaw) * Math.cos(pitch) * view.dist);
    cam.lookAt(target);
  }
  function fit() {
    const w = room.clientWidth, h = room.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; narrow = w / h < 1;
    const top = narrow ? 1.14 : 1.13, bottom = narrow ? 0.45 : 0.44, wfit = narrow ? 0.74 : 0.9;
    const t = Math.tan(T.MathUtils.degToRad(cam.fov / 2));
    view.dist = Math.max((top - bottom) / 2 / t, wfit / 2 / (t * cam.aspect));
    // sit the top of the set just under the headline, whatever the screen shape
    const h1 = room.querySelector('h1'), clear = h1 ? h1.offsetTop + h1.offsetHeight + 18 : 60;
    const half = view.dist * t, perPx = (2 * half) / h;
    target.set(0, 1.0 + clear * perPx - half, 0);
    cam.updateProjectionMatrix();
    // then measure where the set's top edge really lands and nudge it into place
    if (tvMesh) scene.updateMatrixWorld();
    if (tvMesh) for (let i = 0; i < 3; i++) {
      placeCam(-0.03, 0.06); cam.updateMatrixWorld();
      const p = tvMesh.localToWorld(new T.Vector3(0, 0.457, 0.212)).project(cam), y = (1 - p.y) / 2 * h;
      target.y -= (y - clear) * perPx;   // too low on screen: aim lower so the set rises
    }
  }
  new ResizeObserver(fit).observe(room); fit();
  if (document.fonts) document.fonts.ready.then(fit);
  let px = 0, py = 0;
  addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });

  // The TV's own dials are the controls: real buttons sit over them (so keyboards and
  // screen readers can use them too), with a little label off to the side.
  const btn = { colour: document.getElementById('tint'), sound: document.getElementById('vol') };
  const v3 = new T.Vector3();
  const px2 = (x, y, z) => { v3.set(x, y, z); tvMesh.localToWorld(v3).project(cam); return [(v3.x + 1) / 2 * room.clientWidth, (1 - v3.y) / 2 * room.clientHeight]; };
  function placeKnobs() {
    const W = room.clientWidth;
    let tight = false;
    for (const name in KNOBS) {
      const k = KNOBS[name], [x, y] = px2(k.x, k.y, KNOB_FRONT), [ex] = px2(0.3, k.y, 0.2), [rx] = px2(k.x + 0.03, k.y, KNOB_FRONT);
      const d = Math.max(44, (rx - x) * 2), reach = ex - x + 26;
      if (x + reach + 130 > W) tight = true;
      const b = btn[name]; b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--d', d + 'px'); b.style.setProperty('--reach', reach + 'px');
      const want = -0.24 * (name === 'colour' ? TVS.state.sat : TVS.state.vol);   // one notch per level
      k.turn += (want - k.turn) * 0.18; k.mesh.rotation.z = k.turn;
    }
    room.classList.toggle('tight', tight);
  }

  // ------------------------------------------------------------ render loop (paused when off screen)
  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(room);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || !ready) return;
    TVS.compose(now);
    screenTex.needsUpdate = true;
    const idle = reduce ? 0 : Math.sin(now / 6000) * 0.025;
    view.ty = -0.03 + idle + (reduce ? 0 : px * 0.16);
    view.tp = 0.06 + (reduce ? 0 : py * 0.05);
    view.yaw += (view.ty - view.yaw) * 0.05; view.pitch += (view.tp - view.pitch) * 0.05;
    placeCam(view.yaw, view.pitch);
    const g = pivot.userData.glow; if (g) g.intensity = 0.2 + Math.random() * 0.06;
    placeKnobs();
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
})();
