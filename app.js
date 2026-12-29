// ===== НАСТРОЙКА МУЗЫКИ =====
// Хочешь свою песню? Положи файл music.mp3 в ту же папку, что и index.html,
// и напиши: const MP3_FILE = "music.mp3";
// Пока кавычки пустые, играет мелодия, которую создаёт сам браузер.
const MP3_FILE = "";

const $ = (id) => document.getElementById(id);

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
}

// ===== КОНВЕРТ =====
$("envelope").addEventListener("click", () => {
  $("envelope").classList.add("open");
  setTimeout(() => showScreen("letter-screen"), 1700);
}, { once: true });

// ===== КНОПКА «ОТКРЫТЬ ПОДАРОК» =====
$("open-gift").addEventListener("click", () => {
  startMusic();
  showScreen("heart-screen");
  if (window.startHeart) window.startHeart(); // эта функция появится в heart.js
}, { once: true });

// ===== МУЗЫКА =====
function startMusic() {
  if (MP3_FILE) {
    const audio = new Audio(MP3_FILE);
    audio.loop = true;
    audio.volume = 0.3;
    audio.play();
    document.addEventListener("visibilitychange", () => document.hidden ? audio.pause() : audio.play());
    return;
  }
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  const master = ctx.createGain();
  master.gain.value = 0.22;
  master.connect(ctx.destination);

  // Одна нота: частота, время начала, длительность, громкость
  function note(freq, start, length, volume) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(1, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + length);
  }

  // Четыре мягких аккорда по кругу
  const chords = [
    [261.6, 329.6, 392.0, 493.9],
    [220.0, 261.6, 329.6, 392.0],
    [174.6, 220.0, 261.6, 329.6],
    [196.0, 246.9, 293.7, 392.0]
  ];
  let step = 0;
  function playChord() {
    const t = ctx.currentTime + 0.05;
    const c = chords[step++ % chords.length];
    c.forEach((f) => note(f, t, 6, 0.09));
    [0, 2, 1, 3, 2, 3].forEach((n, i) => note(c[n] * 2, t + i * 0.85, 1.8, 0.12));
  }
  playChord();
  setInterval(() => { if (ctx.state === "running") playChord(); }, 5200);
  document.addEventListener("visibilitychange", () => document.hidden ? ctx.suspend() : ctx.resume());
}

// ===== ГИРЛЯНДА =====
const COLORS = ["#ff9ec4", "#ffffff", "#ffd27f", "#9fd8ff", "#c9a7ff", "#a8f0c0"];
const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

function buildGarland() {
  const box = $("garland");
  box.innerHTML = "";
  const w = box.clientWidth, h = box.clientHeight, gap = 34, m = 8;
  const points = [];
  for (let x = m; x <= w - m; x += gap) points.push([x, m], [x, h - m]);
  for (let y = m + gap; y <= h - m - gap; y += gap) points.push([m, y], [w - m, y]);
  points.forEach(([x, y]) => {
    const b = document.createElement("i");
    b.className = "bulb";
    b.style.cssText = `left:${x}px;top:${y}px;color:${randomColor()};animation-delay:-${Math.random() * 5}s`;
    box.appendChild(b);
  });
}
buildGarland();
// Редко и плавно меняем цвет нескольких лампочек
setInterval(() => {
  const bulbs = document.querySelectorAll(".bulb");
  for (let i = 0; i < 5 && bulbs.length; i++) {
    bulbs[Math.floor(Math.random() * bulbs.length)].style.color = randomColor();
  }
}, 4000);

// ===== ЛЕТАЮЩИЕ СЕРДЕЧКИ И ИСКРЫ =====
const canvas = $("fx");
const g = canvas.getContext("2d");
let W, H;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
window.addEventListener("resize", () => { resize(); buildGarland(); });

const parts = Array.from({ length: 55 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  size: 2 + Math.random() * 4,
  speed: 0.1 + Math.random() * 0.35,
  phase: Math.random() * 6.28,
  heart: Math.random() < 0.45
}));

function drawParticles(time) {
  g.clearRect(0, 0, W, H);
  g.fillStyle = "#fff";
  parts.forEach((p) => {
    p.y -= p.speed;
    if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
    const x = p.x + Math.sin(time / 2000 + p.phase) * 12;
    const y = p.y, s = p.size;
    g.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(time / 1500 + p.phase));
    g.beginPath();
    if (p.heart) {
      g.moveTo(x, y + s);
      g.bezierCurveTo(x - s * 2, y - s * 0.3, x - s * 0.7, y - s * 1.6, x, y - s * 0.4);
      g.bezierCurveTo(x + s * 0.7, y - s * 1.6, x + s * 2, y - s * 0.3, x, y + s);
    } else {
      g.moveTo(x, y - s);
      g.quadraticCurveTo(x, y, x + s, y);
      g.quadraticCurveTo(x, y, x, y + s);
      g.quadraticCurveTo(x, y, x - s, y);
      g.quadraticCurveTo(x, y, x, y - s);
    }
    g.fill();
  });
  requestAnimationFrame(drawParticles);
}
requestAnimationFrame(drawParticles);
