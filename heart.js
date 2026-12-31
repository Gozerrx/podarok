// ===== 3D-СЕРДЦЕ: прорисовка по контуру с огнём, фразы на разных языках, пасхалка =====
(() => {
  const BUILD = 6; // сколько секунд строится сердце
  document.getElementById("love")?.remove();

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

  const labelFont = document.fonts.load("800 180px Nunito", "I love you").catch(() => {});
  const R = Math.random;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ----- Контур сердца: u = 0 верхняя ямка, u = 0.5 нижний кончик -----
  const curve = [], lengths = [0];
  for (let i = 0; i <= 600; i++) {
    const a = (i / 600) * Math.PI * 2;
    curve.push([16 * Math.sin(a) ** 3, 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5]);
    if (i) lengths.push(lengths[i - 1] + Math.hypot(curve[i][0] - curve[i - 1][0], curve[i][1] - curve[i - 1][1]));
  }
  function at(u) {
    const target = (((u % 1) + 1) % 1) * lengths[600];
    let i = 1;
    while (i < 600 && lengths[i] < target) i++;
    const [x0, y0] = curve[i - 1], [x1, y1] = curve[i];
    const d = lengths[i] - lengths[i - 1] || 1, f = (target - lengths[i - 1]) / d;
    return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, nx: -(y1 - y0) / d, ny: (x1 - x0) / d };
  }
  // Точка в толстом объёмном крае и время её появления
  function rim(spread = 1) {
    const u = R(), c = at(u), a = R() * 6.283, r = Math.sqrt(R()) * spread;
    const side = Math.cos(a) * r * 1.8;
    return { p: V(c.x + c.nx * side, c.y + c.ny * side, Math.sin(a) * r * 2.6), t: 0.5 + 2.5 * (0.5 - Math.sin(Math.asin(1 - 4 * Math.min(u, 1 - u)) / 3)) };
  }
  // Точка внутри сердца: заполняется от края к центру, строчками
  function fill() {
    const c = at(R()), s = Math.sqrt(R()) * 0.93;
    const x = c.x * s, y = Math.round((c.y * s) / 0.5) * 0.5;
    let z = (R() < 0.5 ? -1 : 1) * Math.sqrt(1 - s * s) * 2.6 * R() ** 0.3;
    if (Math.abs(x) < 10 && Math.abs(y - 2) < 3.5) z *= 0.3; // не заслоняем «I love you»
    return { p: V(x, y, z), t: 2.8 + (1 - s) * 2.1 + R() * 0.25 };
  }

  // ----- Все фразы на одной картинке: тысячи фраз рисуются за один проход -----
  function makeAtlas() {
    const c = document.createElement("canvas");
    c.width = c.height = 2048;
    const g = c.getContext("2d");
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    const cells = PHRASES.map(([text, font], i) => {
      let size = 46;
      g.font = `800 ${size}px "${font}", "Noto Sans", sans-serif`;
      const wide = g.measureText(text).width;
      if (wide > 488) {
        size = Math.floor((size * 488) / wide);
        g.font = `800 ${size}px "${font}", "Noto Sans", sans-serif`;
      }
      const w = Math.ceil(g.measureText(text).width) + 20;
      const x = (i % 4) * 512 + 256, y = Math.floor(i / 4) * 80;
      g.lineWidth = 6;
      g.strokeStyle = "rgba(60,0,30,0.7)";
      g.strokeText(text, x, y + 40);
      g.fillStyle = "#fff";
      g.fillText(text, x, y + 40);
      return { uv: [(x - w / 2) / 2048, 1 - (y + 80) / 2048, w / 2048, 80 / 2048], aspect: w / 80 };
    });
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return { tex, cells };
  }

  // ----- Шейдеры (маленькие программы для видеокарты) -----
  const burst = `vec3(sin(c.y * 3.1 + c.z), cos(c.x * 2.7), sin(c.x + c.y * 1.9)) * uBurst * 4.0`;
  const textVS = `
    attribute vec3 aPos; attribute vec3 aColor; attribute vec4 aUv; attribute vec4 aInfo;
    uniform float uAge; uniform float uBurst; uniform float uCam; uniform float uZoom;
    varying vec2 vUv; varying vec4 vColor;
    void main() {
      float p = smoothstep(aInfo.z, aInfo.z + 0.9, uAge);
      vec3 c = aPos * (1.0 + (1.0 - p) * 0.06);
      c.y -= (1.0 - p) * 0.7;
      c += ${burst};
      vec4 mv = modelViewMatrix * vec4(c, 1.0);
      float far = clamp((-mv.z - uCam + 2.0) / 8.0, 0.0, 1.0);
      float a = aInfo.w * p * (1.0 - far * (0.55 + 0.3 * uZoom)) * smoothstep(2.0, 7.0, -mv.z);
      mv.xy += position.xy * vec2(aInfo.x * aInfo.y, aInfo.x);
      vUv = aUv.xy + uv * aUv.zw;
      vColor = vec4(aColor, a);
      gl_Position = projectionMatrix * mv;
    }`;
  const textFS = `
    uniform sampler2D uMap; varying vec2 vUv; varying vec4 vColor;
    void main() {
      vec4 t = texture2D(uMap, vUv) * vColor;
      if (t.a < 0.02) discard;
      gl_FragColor = t;
    }`;
  const dustVS = `
    attribute vec3 aColor; attribute float aSize; attribute float aBirth; attribute float aAlpha;
    uniform float uAge; uniform float uBurst; uniform float uScale;
    varying vec4 vColor;
    void main() {
      vec3 c = position;
      c += ${burst};
      vec4 mv = modelViewMatrix * vec4(c, 1.0);
      gl_PointSize = aSize * uScale / -mv.z;
      vColor = vec4(aColor, aAlpha * smoothstep(aBirth, aBirth + 1.0, uAge) * (0.8 + 0.2 * sin(uAge * 2.0 + aBirth * 40.0 + position.x)));
      gl_Position = projectionMatrix * mv;
    }`;
  const dustFS = `
    varying vec4 vColor;
    void main() {
      float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
      gl_FragColor = vec4(vColor.rgb, vColor.a * a * a);
    }`;
  const fireVS = `
    attribute float aSeed; attribute float aBirth;
    uniform float uAge; uniform float uScale; uniform float uFade; uniform float uRise; uniform float uSize;
    varying float vLife; varying float vSeed; varying float vAlpha;
    void main() {
      float life = fract(uAge * (0.6 + aSeed * 0.8) + aSeed * 7.0);
      float since = uAge - aBirth;
      float boost = 1.0 + 0.8 * (1.0 - smoothstep(0.0, 0.9, since)); // свежий огонь выше и ярче
      vec3 c = position;
      c.y += (life * life * 0.6 + life * 0.4) * uRise * boost;
      c.x += (sin(uAge * 6.0 + aSeed * 40.0 + life * 7.0) + 0.5 * sin(uAge * 11.0 + aSeed * 90.0)) * life * uRise * 0.14;
      vec4 mv = modelViewMatrix * vec4(c, 1.0);
      gl_PointSize = uSize * (0.6 + aSeed * 0.8) * (1.0 - life * 0.55) * boost * uScale / -mv.z;
      vLife = life;
      vSeed = aSeed;
      vAlpha = uFade * boost * smoothstep(0.0, 0.35, since) * smoothstep(0.0, 0.12, life) * (1.0 - life);
      gl_Position = projectionMatrix * mv;
    }`;
  const fireFS = `
    uniform float uAge; uniform float uEmber;
    varying float vLife; varying float vSeed; varying float vAlpha;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
    }
    void main() {
      vec2 q = vec2(gl_PointCoord.x - 0.5, 0.5 - gl_PointCoord.y);
      float t = mod(uAge, 30.0);
      float n = noise(vec2(q.x * 6.0 + vSeed * 30.0, q.y * 5.0 - t * 6.0)) * 0.65 + noise(q * 13.0 + vec2(vSeed * 9.0, -t * 9.0)) * 0.35;
      float h = q.y + 0.5;
      q.x += (n - 0.5) * 0.5 * h;
      float width = mix(0.34, 0.02, h);
      float a = smoothstep(width, 0.0, abs(q.x)) * smoothstep(0.0, 0.25, h) * smoothstep(1.0, 0.45, h) * (0.35 + 1.3 * n);
      float core = smoothstep(width * 0.55, 0.0, abs(q.x)) * smoothstep(0.65, 0.15, h) * (1.0 - vLife);
      vec3 color = mix(vec3(1.0, 0.62, 0.45), vec3(1.0, 0.28, 0.55), smoothstep(0.0, 0.4, vLife));
      color = mix(color, vec3(0.55, 0.05, 0.45), smoothstep(0.45, 1.0, vLife));
      color = mix(color, vec3(1.0, 0.95, 0.82), core);
      if (uEmber > 0.5) {
        a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5)) * (0.7 + 0.6 * sin(t * 20.0 + vSeed * 60.0));
        color = vec3(1.0, 0.8, 0.7);
      }
      gl_FragColor = vec4(color, a * vAlpha);
    }`;

  function shader(uniforms, vertexShader, fragmentShader, additive = true) {
    return new THREE.ShaderMaterial({
      uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
    });
  }
  function points(attrs, material) {
    const geo = new THREE.BufferGeometry();
    Object.entries(attrs).forEach(([name, [list, size]]) => geo.setAttribute(name, new THREE.Float32BufferAttribute(list, size)));
    const obj = new THREE.Points(geo, material);
    obj.frustumCulled = false;
    return obj;
  }
  // Огонь: список источников [точка, время зажигания]
  function fire(sources, uniforms) {
    const position = [], aSeed = [], aBirth = [];
    sources.forEach(({ p, t }) => { position.push(p.x, p.y, p.z); aSeed.push(R()); aBirth.push(t); });
    return points({ position: [position, 3], aSeed: [aSeed, 1], aBirth: [aBirth, 1] }, shader(uniforms, fireVS, fireFS));
  }

  // ----- Объёмная надпись «I love you», буквы печатаются по одной -----
  function makeLove() {
    const word = "I love you";
    const canvas = () => Object.assign(document.createElement("canvas"), { width: 1024, height: 280 });
    const body = canvas(), face = canvas();
    const bodyTex = new THREE.CanvasTexture(body), faceTex = new THREE.CanvasTexture(face);
    let left = 80, shown = -1;
    function draw(n) {
      if (n === shown) return;
      shown = n;
      [body, face].forEach((c) => {
        const g = c.getContext("2d");
        g.clearRect(0, 0, 1024, 280);
        g.font = "800 180px Nunito, sans-serif";
        g.textBaseline = "middle";
        g.lineJoin = "round";
        left = 512 - g.measureText(word).width / 2;
        const text = word;
        g.save();
        g.beginPath();
        g.rect(0, 0, n >= 60 ? 1024 : left + ((1024 - 2 * left) * n) / 60, 280);
        g.clip();
        if (c === face) {
          g.shadowColor = "#ff5f9e";
          g.shadowBlur = 45;
          g.strokeStyle = "#fff";
          g.lineWidth = 9;
          g.strokeText(text, left, 140);
          g.shadowBlur = 0;
          const grad = g.createLinearGradient(0, 60, 0, 220);
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.5, "#ffc4da");
          grad.addColorStop(1, "#ff86b5");
          g.fillStyle = grad;
        } else g.fillStyle = "#fff";
        g.fillText(text, left, 140);
        g.restore();
      });
      bodyTex.needsUpdate = faceTex.needsUpdate = true;
    }
    draw(60);
    // Точки букв, из которых поднимается маленький огонь
    const pixels = body.getContext("2d").getImageData(0, 0, 1024, 280).data;
    const flames = [];
    while (flames.length < 500) {
      const x = Math.floor(R() * 1024), y = Math.floor(R() * 280);
      if (pixels[(y * 1024 + x) * 4 + 3] > 200) {
        flames.push({ p: V((x / 1024 - 0.5) * 17, (0.5 - y / 280) * 4.65, 0.15 + R() * 0.2), t: 4.4 + (x / 1024) * 1.6 });
      }
    }
    const group = new THREE.Group();
    const plane = new THREE.PlaneGeometry(17, 17 * 280 / 1024);
    const dark = new THREE.Color("#7a1f4a"), light = new THREE.Color("#f0699f");
    for (let i = 0; i <= 20; i++) {
      const top = i === 20;
      const mat = new THREE.MeshBasicMaterial({ map: top ? faceTex : bodyTex, alphaTest: top ? 0.25 : 0.5, side: THREE.DoubleSide });
      if (!top) mat.color.copy(dark).lerp(light, i / 19);
      const mesh = new THREE.Mesh(plane, mat);
      mesh.position.z = (i - 10) * 0.08;
      group.add(mesh);
    }
    draw(0);
    return { group, draw, flames };
  }

  let started = false;

  window.startHeart = async function () {
    if (started) return;
    started = true;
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
    controls.enableRotate = controls.enablePan = false;
    controls.minDistance = 16;

    const u = { uAge: { value: 0 }, uScale: { value: 1 }, uBurst: { value: 0 }, uCam: { value: 80 }, uZoom: { value: 0 } };
    const half = Math.tan(THREE.MathUtils.degToRad(25));
    let fit = 80;
    function resize() {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      fit = Math.max(20 / (half * camera.aspect), 19 / half);
      controls.maxDistance = fit * 1.7;
      u.uScale.value = (h * dpr) / (2 * half);
    }
    resize();
    camera.position.set(0, 0, fit);
    window.addEventListener("resize", resize);

    // ----- Свечение и звёздная пыль -----
    const d = { position: [[], 3], aColor: [[], 3], aSize: [[], 1], aBirth: [[], 1], aAlpha: [[], 1] };
    function dust(count, size, alpha, color, place) {
      const c = new THREE.Color(color);
      for (let i = 0; i < count; i++) {
        const { p, t } = place();
        d.position[0].push(p.x, p.y, p.z);
        d.aColor[0].push(c.r, c.g, c.b);
        d.aSize[0].push(size * (0.6 + R() * 0.8));
        d.aBirth[0].push(t);
        d.aAlpha[0].push(alpha);
      }
    }
    dust(600, 6.5, 0.055, "#ff4f95", () => rim(0.7));    // ореол по контуру
    dust(700, 3.5, 0.045, "#c0336f", fill);               // мягкий свет внутри
    dust(4200, 0.24, 0.75, "#ffb3d0", () => rim(1.1));
    dust(1500, 0.3, 0.8, "#ffffff", () => rim(0.45));    // яркая сердцевина края
    dust(1200, 0.18, 0.45, "#ff8fbb", fill);
    dust(600, 0.3, 0.5, "#ffd3e4", () => rim(2.2));      // искры вокруг
    heart.add(points(d, shader(u, dustVS, dustFS)));

    // ----- Фразы -----
    const atlas = makeAtlas();
    const at2 = { aPos: [[], 3], aColor: [[], 3], aUv: [[], 4], aInfo: [[], 4] };
    let count = 0;
    function phrases(n, height, alpha, colors, place, only) {
      for (let i = 0; i < n; i++) {
        const cell = atlas.cells[only ?? (count * 29) % PHRASES.length];
        const { p, t } = place();
        const c = new THREE.Color(colors[Math.floor(R() * colors.length)]);
        at2.aPos[0].push(p.x, p.y, p.z);
        at2.aColor[0].push(c.r, c.g, c.b);
        at2.aUv[0].push(...cell.uv);
        at2.aInfo[0].push(height * (0.8 + R() * 0.4), cell.aspect, t, alpha * (0.6 + R() * 0.4) * (only === undefined && R() < 0.4 ? 0.45 : 1));
        count++;
      }
    }
    phrases(1600, 0.58, 0.55, ["#ff8fbb", "#f26fa6", "#ffb3d0"], fill);
    phrases(1400, 0.62, 0.95, ["#ffffff", "#ffc2d9", "#ff9ec4"], () => rim(0.85));
    phrases(100, 1.3, 1, ["#ffffff", "#ffe4ee"], () => rim(0.6));
    phrases(10, 1.85, 1.3, ["#ffffff"], () => rim(0.3), 0); // крупное «Я тебя люблю»
    const base = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index;
    geo.setAttribute("position", base.attributes.position);
    geo.setAttribute("uv", base.attributes.uv);
    Object.entries(at2).forEach(([name, [list, size]]) =>
      geo.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(list), size)));
    geo.instanceCount = count;
    const text = new THREE.Mesh(geo, shader({ ...u, uMap: { value: atlas.tex } }, textVS, textFS, false));
    text.frustumCulled = false;
    heart.add(text);

    // ----- Огонь по периметру: языки пламени, горячая сердцевина и искры -----
    const flameLayers = [
      [1700, 2.6, 2.4, 0.75, 0, 0.7],   // большие языки
      [1100, 1.3, 1.0, 0.8, 0, 0.4],    // раскалённая сердцевина
      [500, 0.32, 6.5, 1.0, 1, 1.0]     // искры
    ].map(([n, size, rise, fade, ember, spread]) => {
      const uniforms = { uAge: u.uAge, uScale: u.uScale, uFade: { value: fade }, uRise: { value: rise }, uSize: { value: size }, uEmber: { value: ember } };
      heart.add(fire(Array.from({ length: n }, () => rim(spread)), uniforms));
      return { uniforms, fade };
    });

    // ----- Надпись и огонь в ней -----
    const love = makeLove();
    const label = love.group;
    label.add(fire(love.flames, { uAge: u.uAge, uScale: u.uScale, uFade: { value: 0.6 }, uRise: { value: 1.3 }, uSize: { value: 0.75 }, uEmber: { value: 0 } }));
    label.position.set(0, 2, 2.2);
    heart.add(label);

    // ----- Яркие огоньки, которые рисуют контур -----
    const dot = document.createElement("canvas");
    dot.width = dot.height = 128;
    const dg = dot.getContext("2d");
    const grad = dg.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(255,150,195,0.85)");
    grad.addColorStop(1, "rgba(255,60,140,0)");
    dg.fillStyle = grad;
    dg.fillRect(0, 0, 128, 128);
    const dotTex = new THREE.CanvasTexture(dot);
    const heads = [0, 1].map(() => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
      heart.add(s);
      return s;
    });
    function moveHeads(age) {
      const x = clamp((age - 0.5) / 2.5);
      const s = x * x * (3 - 2 * x) * 0.5;
      let size = age < 0.5 ? 2 + age * 6 : 4.5 + Math.sin(age * 25) * 0.6;
      if (age > 2.7) size = 4.5 + Math.sin(clamp((age - 2.7) / 1.3) * Math.PI) * 8; // вспышка внизу
      heads.forEach((head, i) => {
        const c = at(i ? 1 - s : s);
        head.position.set(c.x, c.y, 0);
        head.scale.set(size, size, 1);
        head.material.opacity = 1 - clamp((age - 3.2) / 1.0);
      });
    }

    // ----- Вращение пальцем по всем осям -----
    const fingers = new Map();
    const axisX = V(1, 0, 0), axisY = V(0, 1, 0);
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

    // ----- Тап по «I love you» -----
    const world = V(0, 0, 0), front = V(0, 0, 1);
    el.addEventListener("click", (e) => {
      if (u.uAge.value < 5 || Math.hypot(e.clientX - downX, e.clientY - downY) > 12) return;
      label.getWorldPosition(world);
      const unit = window.innerHeight / (2 * half * world.distanceTo(camera.position));
      world.project(camera);
      const x = (world.x + 1) / 2 * window.innerWidth, y = (1 - world.y) / 2 * window.innerHeight;
      if (Math.abs(e.clientX - x) < Math.max(8.5 * unit, 90) && Math.abs(e.clientY - y) < Math.max(3 * unit, 44)) {
        document.body.classList.add("egg-open");
      }
    });

    // ----- Анимация -----
    let previous = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      const passed = Math.min((now - previous) / 1000, 0.05);
      const k = passed * 60;
      previous = now;
      const egg = document.body.classList.contains("egg-open");
      if (egg && u.uBurst.value > 0.97) return; // сердце рассыпалось и размыто: бережём батарею
      u.uBurst.value += ((egg ? 1 : 0) - u.uBurst.value) * 0.06 * k;

      u.uAge.value += passed * (6 / BUILD);
      const age = u.uAge.value;
      u.uCam.value = camera.position.length();
      u.uZoom.value = clamp((fit - u.uCam.value) / (fit * 0.6));

      if (fingers.size === 0) {
        vx *= Math.pow(0.94, k);
        vy *= Math.pow(0.94, k);
        turn(vx * k, vy * k);
        heart.rotateY(0.0025 * k * clamp((age - 6) / 2.5));
      }
      controls.update();
      heart.scale.setScalar(1 + 0.018 * Math.pow(Math.max(0, Math.sin(now / 450)), 8));

      const out = clamp((age - 5.6) / 2);
      flameLayers.forEach((f) => { f.uniforms.uFade.value = f.fade * (1 - out * out * (3 - 2 * out)); });
      moveHeads(age);
      love.draw(Math.floor(clamp((age - 4.4) / 1.6) * 60));
      front.set(0, 0, 1).applyQuaternion(heart.quaternion);
      if (Math.abs(front.z) > 0.04) {
        label.rotation.y = front.z < 0 ? Math.PI : 0;
        label.position.z = front.z < 0 ? -2.2 : 2.2;
      }
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  };

  // Тап в любое место возвращает к сердцу
  document.getElementById("egg").addEventListener("click", () => document.body.classList.remove("egg-open"));
})();
