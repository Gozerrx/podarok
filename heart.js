// ===== 3D-СЕРДЦЕ-ТУМАННОСТЬ ИЗ ФРАЗ «Я ТЕБЯ ЛЮБЛЮ» + ПАСХАЛКА =====
(() => {
  // Старая надпись поверх экрана больше не нужна: теперь она внутри 3D-сердца
  const oldLove = document.getElementById("love");
  if (oldLove) oldLove.remove();

  // Шрифты Google Fonts для разных письменностей
  const N = (name) => "Noto Sans " + name;
  const L = "Nunito";

  // Фразы на обычном шрифте (латиница и кириллица)
  const simple = [
    "Я тебя люблю", "Я тебе кохаю", "Я цябе кахаю", "Обичам те", "Волим те", "Те сакам",
    "Kocham cię", "Miluji tě", "Ľúbim ťa", "Ljubim te", "Volim te", "I love you",
    "Ich liebe dich", "Ik hou van je", "Jag älskar dig", "Jeg elsker deg", "Jeg elsker dig",
    "Ég elska þig", "Rakastan sinua", "Ma armastan sind", "Es tevi mīlu", "Aš tave myliu",
    "Je t’aime", "Te quiero", "Ti amo", "Eu te amo", "Te iubesc", "T’estimo", "Szeretlek",
    "Të dua", "Seni seviyorum", "Mən səni sevirəm", "Мен сені сүйемін", "Men seni sevaman",
    "Мен сени сүйөм", "Мин сине яратам", "Би чамд хайртай", "Anh yêu em", "Aku cinta kamu",
    "Saya sayang awak", "Mahal kita", "Nakupenda", "Ek is lief vir jou", "Mo ghrá thú",
    "Rwy’n dy garu di", "Mi amas vin", "Aloha wau iā ʻoe", "Inħobbok", "Maite zaitut",
    "Ngiyakuthanda"
  ].map((t) => [t, L]);

  // Фразы с особыми алфавитами
  const special = [
    ["Σ’ αγαπώ", "Noto Sans"], ["Ես քեզ սիրում եմ", N("Armenian")], ["მიყვარხარ", N("Georgian")],
    ["أحبك", N("Arabic")], ["אני אוהב אותך", N("Hebrew")], ["دوستت دارم", N("Arabic")],
    ["مجھے تم سے محبت ہے", N("Arabic")], ["मैं तुमसे प्यार करता हूँ", N("Devanagari")],
    ["আমি তোমাকে ভালোবাসি", N("Bengali")], ["ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ", N("Gurmukhi")],
    ["હું તને પ્રેમ કરું છું", N("Gujarati")], ["நான் உன்னை காதலிக்கிறேன்", N("Tamil")],
    ["నేను నిన్ను ప్రేమిస్తున్నాను", N("Telugu")], ["ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ", N("Kannada")],
    ["ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു", N("Malayalam")], ["මම ඔයාට ආදරෙයි", N("Sinhala")],
    ["ฉันรักคุณ", N("Thai")], ["ຂ້ອຍຮັກເຈົ້າ", N("Lao")], ["ខ្ញុំស្រលាញ់អ្នក", N("Khmer")],
    ["ချစ်တယ်", N("Myanmar")], ["我爱你", N("SC")], ["愛してる", N("JP")], ["사랑해", N("KR")],
    ["እወድሻለሁ", N("Ethiopic")]
  ];
  const PHRASES = simple.concat(special);
  const fontCss = (font) => `600 48px "${font}", "Noto Sans", sans-serif`;

  // Начинаем загружать шрифты заранее, пока читают письмо
  const fontsReady = Promise.all(PHRASES.map(([t, f]) => document.fonts.load(fontCss(f), t).catch(() => {})));

  // Картинка с одной фразой
  function textTexture([text, font], color) {
    const c = document.createElement("canvas");
    let g = c.getContext("2d");
    g.font = fontCss(font);
    c.width = Math.ceil(g.measureText(text).width) + 32;
    c.height = 88;
    g = c.getContext("2d");
    g.font = fontCss(font);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = "#ff6fa8";
    g.shadowBlur = 9;
    g.lineWidth = 5;
    g.lineJoin = "round";
    g.strokeStyle = "rgba(20,0,12,0.75)";
    g.strokeText(text, c.width / 2, 46);
    g.fillStyle = color;
    g.fillText(text, c.width / 2, 46);
    const tex = new THREE.CanvasTexture(c);
    tex.userData.aspect = c.width / c.height;
    return tex;
  }

  const labelFont = document.fonts.load("800 180px Nunito", "I love you Я тебя люблю").catch(() => {});
  const random = Math.random;
  const clamp = (v) => Math.max(0, Math.min(1, v));

  // ----- Контур сердца -----
  const curve = [];
  const lengths = [0];
  for (let i = 0; i <= 600; i++) {
    const a = (i / 600) * Math.PI * 2;
    curve.push([
      16 * Math.pow(Math.sin(a), 3),
      13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5
    ]);
    if (i) lengths.push(lengths[i - 1] + Math.hypot(curve[i][0] - curve[i - 1][0], curve[i][1] - curve[i - 1][1]));
  }

  // u: место на контуре (0..1), r: удаление от середины толстого края (1 = край)
  function rim(u, r) {
    const target = (((u % 1) + 1) % 1) * lengths[600];
    let i = 1;
    while (i < 600 && lengths[i] < target) i++;
    const [x0, y0] = curve[i - 1], [x1, y1] = curve[i];
    const f = (target - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const angle = random() * Math.PI * 2;
    const side = Math.cos(angle) * r * 2.9;   // толщина края
    const depth = Math.sin(angle) * r * 3.4;  // объём в глубину
    return new THREE.Vector3(
      x0 + (x1 - x0) * f - ((y1 - y0) / len) * side,
      y0 + (y1 - y0) * f + ((x1 - x0) / len) * side,
      depth
    );
  }

  // Чем выше точка, тем позже она появляется: сердце строится снизу вверх
  const delayFor = (y) => clamp((y + 17) / 34) * 0.7 + random() * 0.05;

  const vertexShader = `
    attribute vec3 aStart; attribute vec3 aColor;
    attribute float aSize; attribute float aDelay; attribute float aAlpha;
    attribute float aKind; attribute float aSeed; varying float vKind; varying float vSeed;
    uniform float uT; uniform float uScale; uniform float uTime;
    varying vec3 vColor; varying float vAlpha;
    void main() {
      float p = clamp((uT - aDelay) / 0.25, 0.0, 1.0);
      p = 1.0 - pow(1.0 - p, 3.0);
      vec4 mv = modelViewMatrix * vec4(mix(aStart, position, p), 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = aSize * uScale / -mv.z;
      vColor = aColor;
      vKind = aKind;
      vSeed = aSeed;
      vAlpha = aAlpha * p * (0.8 + 0.2 * sin(uTime * 1.5 + aDelay * 90.0));
    }`;
  const fragmentShader = `
    varying vec3 vColor; varying float vAlpha; varying float vKind; varying float vSeed;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
    }
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv) * 2.0;
      float a = smoothstep(1.0, 0.0, d);
      if (vKind > 1.5) {          // яркая звезда с лучами
        float rays = max(0.0, 1.0 - abs(uv.x) * 22.0) + max(0.0, 1.0 - abs(uv.y) * 22.0);
        a = smoothstep(0.4, 0.0, d) + rays * a * 0.6;
      } else if (vKind > 0.5) {   // клочковатое облако
        vec2 q = uv * 4.0 + vSeed * 40.0;
        float n = noise(q) * 0.55 + noise(q * 2.3) * 0.3 + noise(q * 5.1) * 0.15;
        a *= smoothstep(0.3, 0.8, n) * 1.6;
      } else {
        a *= a;
      }
      gl_FragColor = vec4(vColor, a * vAlpha);
    }`;

  // Плавный «шум»: по нему туманность собирается в сгустки и прожилки
  function wave(x, y, z) {
    return 0.5 + 0.25 * (Math.sin(x * 1.7 + Math.sin(y * 1.3) * 2) + Math.sin(y * 1.1 + z * 1.9 + Math.sin(x * 0.7) * 2)) *
      (0.7 + 0.3 * Math.sin(z * 2.3 + x));
  }

  // Один слой надписи: fill = цвет букв, stroke = обводка, glow = свечение
  function loveLayer(fill, stroke, glow) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 280;
    const g = c.getContext("2d");
    g.font = "800 180px Nunito, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    if (glow) { g.shadowColor = "#ff5f9e"; g.shadowBlur = 45; }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 9; g.strokeText("I love you", 512, 140); }
    g.shadowBlur = 0;
    if (fill) {
      if (fill === "face") {
        fill = g.createLinearGradient(0, 60, 0, 220);
        fill.addColorStop(0, "#ffffff");
        fill.addColorStop(0.5, "#ffc4da");
        fill.addColorStop(1, "#ff86b5");
      }
      g.fillStyle = fill;
      g.fillText("I love you", 512, 140);
    }
    return new THREE.CanvasTexture(c);
  }

  // Объёмные буквы: много слоёв друг за другом, задние темнее
  function makeLove() {
    const group = new THREE.Group();
    const plane = new THREE.PlaneGeometry(17, 17 * 280 / 1024);
    const layers = 22;
    const dark = new THREE.Color("#7a1f4a"), light = new THREE.Color("#f0699f");
    const body = loveLayer("#ffffff");
    for (let i = 0; i < layers; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: body, alphaTest: 0.5, side: THREE.DoubleSide });
      mat.color.copy(dark).lerp(light, i / (layers - 1));
      const mesh = new THREE.Mesh(plane, mat);
      mesh.position.z = (i - layers / 2) * 0.09;
      group.add(mesh);
    }
    const face = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({
      map: loveLayer("face", "#fff", true), alphaTest: 0.25
    }));
    face.position.z = layers * 0.045 + 0.02;
    group.add(face);
    return group;
  }

  // Крупная заметная русская фраза
  function russianTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const g = c.getContext("2d");
    g.font = "800 64px Nunito, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.shadowColor = "#ff4f95";
    g.shadowBlur = 22;
    g.lineWidth = 10;
    g.strokeStyle = "#8c1f52";
    g.strokeText("Я тебя люблю", 256, 64);
    g.shadowBlur = 0;
    g.fillStyle = "#fff";
    g.fillText("Я тебя люблю", 256, 64);
    return new THREE.CanvasTexture(c);
  }

  let started = false;

  window.startHeart = async function () {
    if (started) return;
    started = true;

    let seen = false;
    try {
      seen = localStorage.getItem("heartSeen") === "1";
      localStorage.setItem("heartSeen", "1");
    } catch (e) {}
    const duration = seen ? 6 : 2.2;

    await Promise.race([Promise.all([fontsReady, labelFont]), new Promise((r) => setTimeout(r, 2500))]);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    const el = renderer.domElement;
    document.getElementById("heart3d").appendChild(el);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 500);
    const heart = new THREE.Group();
    scene.add(heart);

    const controls = new THREE.OrbitControls(camera, el);
    controls.enableRotate = false;
    controls.enablePan = false;
    controls.minDistance = 16;

    const uniforms = { uT: { value: 0 }, uScale: { value: 1 }, uTime: { value: 0 } };
    const half = Math.tan(THREE.MathUtils.degToRad(25));
    let fit = 80;
    function resize() {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      fit = Math.max(20 / (half * camera.aspect), 19 / half);
      controls.maxDistance = fit * 1.7;
      uniforms.uScale.value = (h * dpr) / (2 * half);
    }
    resize();
    camera.position.set(0, 0, fit);
    window.addEventListener("resize", resize);

    // ----- Туманность: все частицы в одном наборе, поэтому телефон не тормозит -----
    const data = { position: [], aStart: [], aColor: [], aSize: [], aDelay: [], aAlpha: [], aKind: [], aSeed: [] };
    const palette = ["#8e2f7a", "#d9468f", "#ff7fb2", "#ffaacb", "#ffe3ee", "#b47ad9"].map((c) => new THREE.Color(c));
    function add(count, size, alpha, place, kind = 0) {
      for (let i = 0; i < count; i++) {
        const p = place();
        if (kind < 2) { // лёгкие завихрения
          p.x += Math.sin(p.y * 0.9 + p.z * 0.6) * 0.5;
          p.y += Math.sin(p.x * 0.8 + p.z * 0.9) * 0.45;
          p.z += Math.sin(p.x * 0.7 + p.y * 0.6) * 0.6;
        }
        const clump = clamp(wave(p.x * 0.45, p.y * 0.45, p.z * 0.45));
        const tone = clamp(wave(p.y * 0.2 + 3, p.z * 0.3, p.x * 0.2) + (random() - 0.5) * 0.3);
        const c = kind === 2 ? palette[4] : palette[Math.min(5, Math.floor(tone * 6))];
        data.position.push(p.x, p.y, p.z);
        data.aStart.push(p.x + (random() - 0.5) * 8, p.y - 6 - random() * 6, p.z + (random() - 0.5) * 8);
        data.aColor.push(c.r, c.g, c.b);
        data.aSize.push(size * (0.5 + random()));
        data.aDelay.push(delayFor(p.y));
        data.aAlpha.push(alpha * (0.35 + 1.4 * clump * clump));
        data.aKind.push(kind);
        data.aSeed.push(random());
      }
    }
    add(9500, 0.24, 0.55, () => rim(random(), Math.sqrt(random()) * 1.1)); // звёздная пыль
    add(2200, 0.85, 0.1, () => rim(random(), random() * random() * 0.8));  // свечение внутри края
    add(420, 5.5, 0.13, () => rim(random(), random() * 0.85), 1);          // клубы газа
    add(90, 9, 0.06, () => rim(random(), 0.6 + random() * 0.6), 1);        // дальняя дымка
    add(4200, 0.22, 0.5, () => {                                           // волокна туманности
      const u = random();
      const p = rim(u, 0);
      const strand = Math.floor(random() * 6);
      const angle = strand * 1.047 + u * 24;
      const dir = new THREE.Vector3(p.x, p.y, 0).normalize();
      p.addScaledVector(dir, Math.cos(angle) * 2.5 + (random() - 0.5) * 0.4);
      p.z += Math.sin(angle) * 3 + (random() - 0.5) * 0.4;
      return p;
    });
    add(800, 0.26, 0.4, () => rim(random(), 1 + random() * 0.9));          // искры вокруг
    add(90, 1.5, 0.75, () => rim(random(), random() * 1.3), 2);            // яркие звёзды
    add(350, 0.45, 0.16, () => rim((random() - 0.5) * 0.04, random() * 0.8));       // блик в ямке
    add(350, 0.45, 0.16, () => rim(0.5 + (random() - 0.5) * 0.04, random() * 0.8)); // блик внизу
    const geo = new THREE.BufferGeometry();
    Object.entries(data).forEach(([name, list]) => {
      const size = name === "position" || name === "aStart" || name === "aColor" ? 3 : 1;
      geo.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
    });
    const dust = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms, vertexShader, fragmentShader,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    dust.frustumCulled = false;
    heart.add(dust);

    // ----- Фразы в толстом крае сердца -----
    const colors = ["#ffffff", "#ffc2d9", "#ffe4ee"];
    const textures = PHRASES.map((p, i) => textTexture(p, colors[i % 3]));
    const sprites = [];
    const total = PHRASES.length * 6;
    for (let i = 0; i < total; i++) {
      const tex = textures[(i * 29) % textures.length];
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
      const h = 0.6 + random() * 0.4;
      sprite.scale.set(h * tex.userData.aspect, h, 1);
      const end = rim((i + 0.5) / total, Math.sqrt(random()) * 0.85);
      sprite.userData = { end, delay: delayFor(end.y), base: 0.45 + random() * 0.55 };
      heart.add(sprite);
      sprites.push(sprite);
    }

    // ----- Русские фразы: крупнее и ярче остальных -----
    const russian = russianTexture();
    for (let i = 0; i < 9; i++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: russian, transparent: true, depthWrite: false, opacity: 0 }));
      sprite.scale.set(6.8, 1.7, 1);
      sprite.renderOrder = 3;
      const end = rim((i + 0.25) / 9, 0.15);
      end.z = i % 2 ? 2.4 : -2.4;
      sprite.userData = { end, delay: delayFor(end.y), base: 1, main: true };
      heart.add(sprite);
      sprites.push(sprite);
    }

    // ----- Объёмная надпись внутри сердца -----
    const label = makeLove();
    label.position.set(0, 2, 0);
    heart.add(label);
    const front = new THREE.Vector3();

    // ----- Вращение по всем осям -----
    const fingers = new Map();
    const axisX = new THREE.Vector3(1, 0, 0), axisY = new THREE.Vector3(0, 1, 0);
    let vx = 0, vy = 0, downX = 0, downY = 0;
    function turn(x, y) {
      heart.rotateOnWorldAxis(axisY, x);
      heart.rotateOnWorldAxis(axisX, y);
    }
    el.addEventListener("pointerdown", (e) => {
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      downX = e.clientX;
      downY = e.clientY;
      vx = vy = 0;
    });
    el.addEventListener("pointermove", (e) => {
      const last = fingers.get(e.pointerId);
      if (!last) return;
      if (fingers.size === 1) {
        vx = (e.clientX - last[0]) * 0.006;
        vy = (e.clientY - last[1]) * 0.006;
        turn(vx, vy);
      }
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
    });
    const release = (e) => fingers.delete(e.pointerId);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);

    // ----- Тап по «I love you» открывает пасхалку -----
    const world = new THREE.Vector3();
    el.addEventListener("click", (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 12) return;
      label.getWorldPosition(world);
      const unit = window.innerHeight / (2 * half * world.distanceTo(camera.position));
      world.project(camera);
      const x = (world.x + 1) / 2 * window.innerWidth;
      const y = (1 - world.y) / 2 * window.innerHeight;
      if (Math.abs(e.clientX - x) < Math.max(8 * unit, 90) &&
          Math.abs(e.clientY - y) < Math.max(3 * unit, 40)) {
        document.body.classList.add("egg-open");
      }
    });

    // ----- Анимация -----
    const start = performance.now();
    let previous = start;
    function frame(now) {
      requestAnimationFrame(frame);
      const k = Math.min((now - previous) / 16.7, 3);
      previous = now;
      if (document.body.classList.contains("egg-open")) return;

      const t = clamp((now - start) / 1000 / duration);
      uniforms.uT.value = t;
      uniforms.uTime.value = now / 1000;

      if (fingers.size === 0) {
        vx *= Math.pow(0.94, k);
        vy *= Math.pow(0.94, k);
        turn(vx * k, vy * k);
        heart.rotateY(0.0025 * k);
      }
      controls.update();
      heart.scale.setScalar(1 + 0.018 * Math.pow(Math.max(0, Math.sin(now / 450)), 8));

      const camDist = camera.position.length();
      const zoom = clamp((fit - camDist) / (fit * 0.6));
      heart.updateMatrixWorld();
      sprites.forEach((s) => {
        const d = s.userData;
        const p = 1 - Math.pow(1 - clamp((t - d.delay) / 0.25), 3);
        s.position.set(d.end.x, d.end.y - (1 - p) * 7, d.end.z);
        s.getWorldPosition(world);
        const dist = world.distanceTo(camera.position);
        const far = clamp((dist - camDist + 5) / 12);
        let o = d.base * (1 - far * (0.55 + 0.35 * zoom)) + (1 - far) * zoom * 0.45;
        o *= clamp((dist - 3) / 5);
        if (d.main) o = 1 - far * 0.65;
        s.material.opacity = clamp(o) * p;
      });
      // Надпись закреплена в сердце и крутится вместе с ним.
      // Когда сердце повёрнуто спиной, разворачиваем буквы (в момент «ребром»), чтобы не было зеркала
      front.set(0, 0, 1).applyQuaternion(heart.quaternion);
      if (Math.abs(front.z) > 0.04) label.rotation.y = front.z < 0 ? Math.PI : 0;
      const grow = clamp((t - 0.45) * 2.5);
      label.visible = grow > 0;
      label.scale.setScalar(0.3 + 0.7 * (1 - Math.pow(1 - grow, 3)));

      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  };

  // Тап в любое место возвращает к сердцу
  document.getElementById("egg").addEventListener("click", () => document.body.classList.remove("egg-open"));
})();
