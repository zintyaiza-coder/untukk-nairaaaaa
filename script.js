const bgMusic = document.getElementById("bg-music");
const musicToggle = document.getElementById("music-toggle");
const musicIcon = document.getElementById("music-icon");
const musicLabel = document.getElementById("music-label");

const introScreen = document.getElementById("intro-screen");
const introHeart = document.getElementById("intro-heart");
const flyingArrow = document.getElementById("flying-arrow");
const releaseBtn = document.getElementById("release-btn");
const bannerScreen = document.getElementById("banner-screen");
const mainPage = document.getElementById("main-page");
const treeCard = document.getElementById("tree-card");
const bloomGroup = document.getElementById("bloom-group");

const giftModal = document.getElementById("gift-modal");
const openGiftBtn = document.getElementById("open-gift-btn");
const closeGiftBtn = document.getElementById("close-gift-btn");

const ambientCanvas = document.getElementById("ambient-canvas");
const ctx = ambientCanvas.getContext("2d");

let isPlaying = false;
let hasStartedSequence = false;

/* ==================== MUSIK (lagu1.mp3 DARI AWAL SAMPAI AKHIR) ==================== */
function updateMusicUI(playing) {
  isPlaying = playing;
  if (playing) {
    musicToggle.classList.add("playing");
    musicIcon.textContent = "🎶";
    musicLabel.textContent = "Musik Aktif";
  } else {
    musicToggle.classList.remove("playing");
    musicIcon.textContent = "🎵";
    musicLabel.textContent = "Putar Musik";
  }
}

async function startMusicFromBeginning() {
  try {
    if (!isPlaying) {
      if (bgMusic.currentTime > 0 && bgMusic.paused) {
        bgMusic.currentTime = 0;
      }
      await bgMusic.play();
      updateMusicUI(true);
    }
  } catch (err) {
    updateMusicUI(false);
  }
}

musicToggle.addEventListener("click", async () => {
  if (!isPlaying) {
    try {
      await bgMusic.play();
      updateMusicUI(true);
    } catch {
      updateMusicUI(false);
    }
  } else {
    bgMusic.pause();
    updateMusicUI(false);
  }
});

document.addEventListener(
  "pointerdown",
  () => {
    if (!isPlaying) {
      startMusicFromBeginning();
    }
  },
  { once: true }
);

/* ==================== PARTIKEL & BALON WARNA-WARNI (PROPORSIONAL HP) ==================== */
let particles = [];
let balloons = [];

const balloonPalettes = [
  { fill: "rgba(255, 133, 161, 0.68)", shine: "rgba(255, 235, 240, 0.72)", knot: "#e05a7a" },
  { fill: "rgba(255, 190, 118, 0.68)", shine: "rgba(255, 247, 230, 0.72)", knot: "#e09545" },
  { fill: "rgba(162, 155, 254, 0.66)", shine: "rgba(240, 238, 255, 0.72)", knot: "#7b72d6" },
  { fill: "rgba(116, 185, 255, 0.66)", shine: "rgba(232, 245, 255, 0.72)", knot: "#4d94db" },
  { fill: "rgba(120, 224, 182, 0.66)", shine: "rgba(235, 255, 247, 0.72)", knot: "#4ab58a" },
  { fill: "rgba(253, 121, 168, 0.68)", shine: "rgba(255, 235, 244, 0.72)", knot: "#d95284" }
];

function createBalloon(startRandomY = false) {
  const palette = balloonPalettes[Math.floor(Math.random() * balloonPalettes.length)];
  const isMobile = ambientCanvas.width <= 480;
  const rx = isMobile ? 10 + Math.random() * 6 : 13 + Math.random() * 9;
  const ry = rx * 1.24;

  return {
    x: 16 + Math.random() * Math.max(40, ambientCanvas.width - 32),
    y: startRandomY
      ? Math.random() * ambientCanvas.height
      : ambientCanvas.height + ry + 25 + Math.random() * 100,
    rx,
    ry,
    vy: 0.42 + Math.random() * 0.55,
    swayAmp: 0.25 + Math.random() * 0.35,
    swayFreq: 0.012 + Math.random() * 0.01,
    phase: Math.random() * Math.PI * 2,
    tilt: -0.07 + Math.random() * 0.14,
    palette
  };
}

function resizeCanvas() {
  ambientCanvas.width = window.innerWidth;
  ambientCanvas.height = window.innerHeight;
}

function initAmbientElements() {
  const isMobile = ambientCanvas.width <= 480;
  const particleCount = isMobile ? 14 : 26;

  particles = Array.from({ length: particleCount }, () => ({
    x: Math.random() * ambientCanvas.width,
    y: Math.random() * ambientCanvas.height,
    r: 1.4 + Math.random() * 2.2,
    dx: -0.2 + Math.random() * 0.4,
    dy: -0.3 - Math.random() * 0.45,
    alpha: 0.25 + Math.random() * 0.38,
    hue: Math.random() > 0.5 ? "244, 114, 142" : "251, 191, 146"
  }));

  const balloonCount = isMobile ? 9 : 15;
  balloons = Array.from({ length: balloonCount }, () => createBalloon(true));
}

function drawBalloon(b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.tilt + Math.sin(b.phase) * 0.05);

  // Tali balon
  ctx.beginPath();
  ctx.moveTo(0, b.ry + 2.5);
  ctx.quadraticCurveTo(
    Math.sin(b.phase * 1.4) * 6,
    b.ry + 16,
    Math.cos(b.phase) * 4,
    b.ry + 32
  );
  ctx.strokeStyle = "rgba(150, 115, 115, 0.32)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Simpul balon
  ctx.beginPath();
  ctx.moveTo(-3, b.ry + 3);
  ctx.lineTo(3, b.ry + 3);
  ctx.lineTo(0, b.ry - 1);
  ctx.closePath();
  ctx.fillStyle = b.palette.knot;
  ctx.fill();

  // Badan balon
  ctx.beginPath();
  ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = b.palette.fill;
  ctx.fill();

  // Kilau cahaya
  ctx.beginPath();
  ctx.ellipse(-b.rx * 0.34, -b.ry * 0.32, b.rx * 0.2, b.ry * 0.34, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = b.palette.shine;
  ctx.fill();

  ctx.restore();
}

function animateAmbient() {
  ctx.clearRect(0, 0, ambientCanvas.width, ambientCanvas.height);

  for (const p of particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
    ctx.fill();

    p.x += p.dx;
    p.y += p.dy;

    if (p.y < -12) {
      p.y = ambientCanvas.height + 12;
      p.x = Math.random() * ambientCanvas.width;
    }
    if (p.x < -12) p.x = ambientCanvas.width + 12;
    if (p.x > ambientCanvas.width + 12) p.x = -12;
  }

  for (let i = 0; i < balloons.length; i++) {
    const b = balloons[i];
    drawBalloon(b);

    b.phase += b.swayFreq;
    b.y -= b.vy;
    b.x += Math.sin(b.phase) * b.swayAmp;

    if (b.y < -b.ry - 45) {
      balloons[i] = createBalloon(false);
    }
  }

  requestAnimationFrame(animateAmbient);
}

resizeCanvas();
initAmbientElements();
animateAmbient();

window.addEventListener("resize", () => {
  resizeCanvas();
  initAmbientElements();
});

/* ==================== POHON BUNGA HATI ==================== */
const colors = ["#ff8fa3", "#ffb3c1", "#ff758f", "#f4978e", "#fbc4ab", "#e56b6f"];
const blossomCoords = [];

for (let i = 0; i < 44; i++) {
  const t = (i / 44) * Math.PI * 2;
  const hx = 16 * Math.pow(Math.sin(t), 3);
  const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
  blossomCoords.push({
    x: 200 + hx * 4.4,
    y: 96 + hy * 4.2,
    color: colors[i % colors.length]
  });
}

for (const r of [0.36, 0.72]) {
  for (let i = 0; i < 14; i++) {
    const t = (i / 14) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3) * r;
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * r;
    blossomCoords.push({
      x: 200 + hx * 4.4,
      y: 96 + hy * 4.2,
      color: colors[(i + 2) % colors.length]
    });
  }
}

blossomCoords.forEach((pt, idx) => {
  const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  circle.setAttribute("cx", pt.x.toFixed(1));
  circle.setAttribute("cy", pt.y.toFixed(1));
  circle.setAttribute("r", (idx % 3 === 0 ? 8.6 : 6.6).toString());
  circle.setAttribute("fill", pt.color);
  circle.classList.add("blossom");
  circle.dataset.delay = (1150 + idx * 32).toString();
  bloomGroup.appendChild(circle);
});

/* ==================== KELOPAK & CONFETTI ==================== */
function spawnPetals(count = 18, customIcons = ["🌸", "💖", "✨", "🎉", "🩷"]) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "petal";
    el.textContent = customIcons[i % customIcons.length];
    el.style.left = Math.random() * 92 + "vw";
    el.style.fontSize = (0.85 + Math.random() * 0.45).toFixed(2) + "rem";
    el.style.animationDuration = (3.4 + Math.random() * 2.5).toFixed(2) + "s";
    el.style.animationDelay = (Math.random() * 0.8).toFixed(2) + "s";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 6800);
  }
}

/* ==================== SCROLL REVEAL ==================== */
function revealSections() {
  const items = document.querySelectorAll(".reveal-item");
  items.forEach((item, index) => {
    setTimeout(() => {
      item.classList.add("in-view");
    }, index * 200);
  });
}

/* ==================== ALUR UTAMA INTRO -> BANNER -> MAIN ==================== */
releaseBtn.addEventListener("click", async () => {
  if (hasStartedSequence) return;
  hasStartedSequence = true;

  bgMusic.currentTime = 0;
  await startMusicFromBeginning();

  flyingArrow.classList.add("shoot");

  setTimeout(() => {
    introHeart.classList.add("hit");
  }, 320);

  setTimeout(() => {
    introScreen.classList.add("hide");
    bannerScreen.classList.add("show");
    spawnPetals(18);
  }, 620);

  setTimeout(() => {
    bannerScreen.classList.remove("show");
    mainPage.classList.add("visible");
    treeCard.classList.add("grown");
    revealSections();

    document.querySelectorAll(".blossom").forEach((b) => {
      const delay = Number(b.dataset.delay || 1200);
      setTimeout(() => b.classList.add("bloom"), delay);
    });
  }, 2550);
});

/* ==================== MODAL KADO ==================== */
openGiftBtn.addEventListener("click", () => {
  giftModal.classList.add("open");
  spawnPetals(26, ["🎂", "💖", "✨", "🎊", "🥂", "🎈"]);
});

closeGiftBtn.addEventListener("click", () => {
  giftModal.classList.remove("open");
});

giftModal.addEventListener("click", (e) => {
  if (e.target === giftModal) {
    giftModal.classList.remove("open");
  }
});
