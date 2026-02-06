/* Physics Collision Game - Main Script */

/* --- MENU & NAVIGATION (with Enter key support) --- */
function goToPage(pageName) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  if (pageName === 'landing') {
    document.getElementById('landing-page').classList.add('active');
    if (typeof running !== 'undefined') running = false;
    if (typeof skateparkRunning !== 'undefined') skateparkRunning = false;
    if (typeof pendulumRunning !== 'undefined') pendulumRunning = false;
  } else if (pageName === 'skatepark') {
    document.getElementById('skatepark-page').classList.add('active');
    setTimeout(() => {
      if (typeof initSkatepark === 'function') initSkatepark();
    }, 100);
  } else if (pageName === 'orbit-simulator') {
    document.getElementById('orbit-page').classList.add('active');
    setTimeout(() => {
      if (typeof initOrbitSimulator === 'function') initOrbitSimulator();
    }, 100);
  } else if (pageName === 'pendulum') {
    document.getElementById('pendulum-page').classList.add('active');
    setTimeout(() => {
      if (typeof initPendulum === 'function') initPendulum();
    }, 100);
  } else if (pageName === 'quiz') {
    document.getElementById('quiz-page').classList.add('active');
    setTimeout(() => {
      if (typeof initQuiz === 'function') initQuiz();
    }, 100);
  } else {
    document.getElementById('simulation-page').classList.add('active');
    setTimeout(() => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
      resetSimulation();
    }, 100);
  }
}

function showPage(pageName) {
  goToPage(pageName);
}

document.addEventListener('DOMContentLoaded', () => {
  const menuItems = document.querySelectorAll('.menu-item[data-page]');
  menuItems.forEach(item => {
    const page = item.getAttribute('data-page');
    if (!page || item.classList.contains('disabled')) return;

    item.addEventListener('click', () => goToPage(page));

    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goToPage(page);
      }
    });
  });

  // --- Theme toggle (light / dark) ---
  const themeToggle = document.getElementById('theme-toggle');

  function updateThemeButtonIcon() {
    if (!themeToggle) return;
    const isLight = document.body.classList.contains('light-theme');
    themeToggle.textContent = isLight ? '☀️' : '🌙';
  }

  // Apply saved theme preference
  const savedTheme = localStorage.getItem('pg-theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }
  updateThemeButtonIcon();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      const isLight = document.body.classList.contains('light-theme');
      localStorage.setItem('pg-theme', isLight ? 'light' : 'dark');
      updateThemeButtonIcon();
    });
  }
});

/* --- NEWTON'S COLLISION LAB --- */
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let animationId;
let running = false;
let boxA, boxB;
const dt = 0.1;
const restitution = 1.0;

function resetSimulation() {
  running = false;
  cancelAnimationFrame(animationId);
  document.getElementById('btn-toggle').innerText = 'Start';

  const mA = parseFloat(document.getElementById('massA').value);
  const vA = parseFloat(document.getElementById('velA').value);
  const mB = parseFloat(document.getElementById('massB').value);
  const vB = parseFloat(document.getElementById('velB').value);
  const centerY = canvas.height / 2 - 25;

  boxA = { x: 50, y: centerY, w: 60, h: 60, m: mA, v: vA, a: 0, color: '#00e5ff' };
  boxB = { x: canvas.width - 110, y: centerY, w: 60, h: 60, m: mB, v: vB, a: 0, color: '#ff4081' };

  generateTheory(mA, vA, mB, vB);
  draw();
}

function toggleSimulation() {
  if (running) {
    running = false;
    document.getElementById('btn-toggle').innerText = 'Resume';
  } else {
    running = true;
    document.getElementById('btn-toggle').innerText = 'Pause';
    loop();
  }
}

function loop() {
  if (!running) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  updatePhysics();
  drawBox(boxA);
  drawBox(boxB);
  updateStats();
  animationId = requestAnimationFrame(loop);
}

function updatePhysics() {
  boxA.a = 0;
  boxB.a = 0;
  boxA.x += boxA.v;
  boxB.x += boxB.v;

  if (boxA.x <= 0) {
    boxA.v *= -1;
    boxA.x = 0;
  }
  if (boxB.x + boxB.w >= canvas.width) {
    boxB.v *= -1;
    boxB.x = canvas.width - boxB.w;
  }

  if (boxA.x + boxA.w >= boxB.x) {
    let overlap = boxA.x + boxA.w - boxB.x;
    boxA.x -= overlap / 2;
    boxB.x += overlap / 2;
    resolveCollision();
  }
}

function resolveCollision() {
  let rv = boxB.v - boxA.v;
  if (rv > 0) return;

  let j = -(1 + restitution) * rv;
  j /= 1 / boxA.m + 1 / boxB.m;

  boxA.v -= j / boxA.m;
  boxB.v += j / boxB.m;
  boxA.a = -j / dt / boxA.m;
  boxB.a = j / dt / boxB.m;
}

function drawBackground() {
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height / 2 + 35);
  ctx.lineTo(canvas.width, canvas.height / 2 + 35);
  ctx.stroke();
  for (let i = 0; i < canvas.width; i += 50) {
    ctx.fillStyle = '#444';
    ctx.fillRect(i, canvas.height / 2 + 35, 2, 10);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  drawBox(boxA);
  drawBox(boxB);
  updateStats();
}

function drawBox(b) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(b.x + 5, b.y + 5, b.w, b.h);
  ctx.fillStyle = b.color;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = 'black';
  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(b.m + 'kg', b.x + b.w / 2, b.y + b.h / 2 + 5);
  drawCollisionArrow(b.x + b.w / 2, b.y - 10, b.v * 15, '#fff');
  if (Math.abs(b.a) > 0.1) {
    drawCollisionArrow(b.x + b.w / 2, b.y + b.h + 20, b.a * 0.5, 'yellow');
    ctx.fillStyle = 'yellow';
    ctx.fillText('FORCE!', b.x + b.w / 2, b.y + b.h + 35);
  }
}

function drawCollisionArrow(x, y, length, color) {
  if (Math.abs(length) < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + length, y);
  ctx.stroke();
  ctx.beginPath();
  let headSize = length < 0 ? -5 : 5;
  ctx.moveTo(x + length, y);
  ctx.lineTo(x + length - headSize, y - 5);
  ctx.lineTo(x + length - headSize, y + 5);
  ctx.fill();
  ctx.restore();
}

function updateStats() {
  const pA = boxA.m * boxA.v;
  const pB = boxB.m * boxB.v;
  const totalP = pA + pB;
  const totalKE = 0.5 * boxA.m * boxA.v * boxA.v + 0.5 * boxB.m * boxB.v * boxB.v;
  document.getElementById('stats-display').innerHTML =
    `<strong>LIVE DATA:</strong><br>
    <span style="color:${boxA.color}">vA: ${boxA.v.toFixed(2)} m/s</span> |
    <span style="color:${boxB.color}">vB: ${boxB.v.toFixed(2)} m/s</span><br>
    <hr style="border-color:#444; margin:5px 0;">
    Total Momentum: ${totalP.toFixed(2)}<br>
    Total Energy: ${totalKE.toFixed(2)}`;
}

function generateTheory(m1, u1, m2, u2) {
  const mathPanel = document.getElementById('theory-math');
  const lawsPanel = document.getElementById('laws-content');
  const v1_final = ((m1 - m2) * u1 + 2 * m2 * u2) / (m1 + m2);
  const v2_final = ((m2 - m1) * u2 + 2 * m1 * u1) / (m1 + m2);
  const p_initial = m1 * u1 + m2 * u2;

  mathPanel.innerHTML = `
    <h3>Collision Calculations</h3>
    <div class="math-step">
      <strong>1. Initial State</strong><br>
      <small>Mass × Velocity = Momentum</small><br>
      Box A: ${m1}kg × ${u1}m/s = ${(m1 * u1).toFixed(1)}<br>
      Box B: ${m2}kg × ${u2}m/s = ${(m2 * u2).toFixed(1)}<br>
      <div style="margin-top:5px; color:var(--success); border-top:1px solid #444;">
        Total Momentum = <strong>${p_initial.toFixed(2)}</strong>
      </div>
    </div>
    <div class="math-step">
      <strong>2. The Formula</strong><br>
      <small>Using Conservation of Momentum & Energy:</small>
      <span class="math-eq">v₁ = [(m₁-m₂)u₁ + 2m₂u₂] / (m₁+m₂)</span>
      <span class="math-eq">v₂ = [(m₂-m₁)u₂ + 2m₁u₁] / (m₁+m₂)</span>
    </div>
    <div class="math-step" style="border-bottom:none;">
      <strong>3. Predicted Outcome</strong>
      <p>After the collision, the new velocities will be:</p>
      <div style="background:#000; padding:10px; border-radius:6px; border:1px solid #333; text-align:center;">
        <span style="color:var(--accent-a); font-weight:bold; font-size:1.1rem;">v₁ = ${v1_final.toFixed(2)} m/s</span><br>
        <span style="color:var(--accent-b); font-weight:bold; font-size:1.1rem;">v₂ = ${v2_final.toFixed(2)} m/s</span>
      </div>
    </div>
  `;

  const lighterBox = m1 < m2 ? 'A (Cyan)' : 'B (Pink)';
  lawsPanel.innerHTML = `
    <div class="law-card law-1"><strong>1. Inertia</strong><p>Both boxes will keep moving at ${u1} and ${u2} m/s forever unless they hit each other.</p></div>
    <div class="law-card law-2"><strong>2. Force (F=ma)</strong><p>When they crash, forces occur. Since Box ${lighterBox} is lighter, it will be knocked back harder.</p></div>
    <div class="law-card law-3"><strong>3. Action / Reaction</strong><p>Total Momentum (${p_initial.toFixed(2)}) stays the same. The force Box A gives B is exactly equal to what B gives A.</p></div>
  `;
}

/* --- SKATE PARK SIMULATION --- */
const skateparkCanvas = document.getElementById('skatepark-canvas');
const skateparkCtx = skateparkCanvas.getContext('2d');
let skateparkAnimationId;
let skateparkRunning = false;
let skater = { x: 0, y: 0, vx: 0, vy: 0, angle: 0, mass: 60 };
let trackPoints = [];
let pathHistory = [];
let currentTrack = 3;
let gravity = 9.8;
let friction = 0;
let referenceHeight = 0;
let totalThermalEnergy = 0;
let lastPosition = { x: 0, y: 0 };
let pixelToMeter = 0.01;

function initSkatepark() {
  skateparkCanvas.width = skateparkCanvas.parentElement.clientWidth;
  skateparkCanvas.height = skateparkCanvas.parentElement.clientHeight;
  generateTrack();
  referenceHeight = Math.max(...trackPoints.map(p => p.y));

  skateparkCanvas.addEventListener('click', (e) => {
    const rect = skateparkCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const trackY = getTrackY(x);
    if (Math.abs(y - trackY) < 30) {
      skater.x = x;
      skater.y = trackY;
      if (e.shiftKey) {
        skater.vx = 0;
        skater.vy = 0;
      }
    }
  });

  setupSkateparkEventListeners();
  initializeSliderDisplays();
  resetSkatepark();
  setTimeout(() => {
    updateEnergyDisplay();
    updateSpeedometer();
    updateDataPanel();
  }, 50);
  startSkatepark();
}

function setupSkateparkEventListeners() {
  const massSlider = document.getElementById('mass-slider');
  if (massSlider) {
    massSlider.addEventListener('input', (e) => {
      skater.mass = parseFloat(e.target.value);
      const massValueEl = document.getElementById('mass-value');
      const dataMassEl = document.getElementById('data-mass');
      if (massValueEl) massValueEl.textContent = skater.mass + ' kg';
      if (dataMassEl) dataMassEl.textContent = skater.mass.toFixed(0) + ' kg';
    });
  }
  const frictionSlider = document.getElementById('friction-slider');
  if (frictionSlider) {
    frictionSlider.addEventListener('input', (e) => {
      friction = parseFloat(e.target.value);
      const frictionValueEl = document.getElementById('friction-value');
      if (frictionValueEl) frictionValueEl.textContent = friction.toFixed(2);
    });
  }
  const gravitySlider = document.getElementById('gravity-slider');
  if (gravitySlider) {
    gravitySlider.addEventListener('input', (e) => {
      const gravityMult = parseFloat(e.target.value);
      const gravityValueEl = document.getElementById('gravity-value');
      const gravityMs2El = document.getElementById('gravity-ms2');
      if (gravityValueEl) gravityValueEl.textContent = gravityMult.toFixed(1) + '×';
      if (gravityMs2El) gravityMs2El.textContent = (gravity * gravityMult).toFixed(1) + ' m/s²';
    });
  }
  const speedControlSlider = document.getElementById('speed-control-slider');
  if (speedControlSlider) {
    speedControlSlider.addEventListener('input', (e) => {
      const speed = parseFloat(e.target.value);
      const speedValueEl = document.getElementById('speed-control-value');
      if (speedValueEl) speedValueEl.textContent = speed.toFixed(1) + ' m/s';
    });
    speedControlSlider.addEventListener('mousedown', () => {});
    speedControlSlider.addEventListener('mouseup', () => applySpeedControl());
    speedControlSlider.addEventListener('change', () => applySpeedControl());
  }
}

function initializeSliderDisplays() {
  const frictionSlider = document.getElementById('friction-slider');
  const frictionValueEl = document.getElementById('friction-value');
  if (frictionSlider && frictionValueEl) frictionValueEl.textContent = parseFloat(frictionSlider.value).toFixed(2);

  const gravitySlider = document.getElementById('gravity-slider');
  const gravityValueEl = document.getElementById('gravity-value');
  const gravityMs2El = document.getElementById('gravity-ms2');
  if (gravitySlider && gravityValueEl && gravityMs2El) {
    const gravityMult = parseFloat(gravitySlider.value);
    gravityValueEl.textContent = gravityMult.toFixed(1) + '×';
    gravityMs2El.textContent = (gravity * gravityMult).toFixed(1) + ' m/s²';
  }

  const speedControlSlider = document.getElementById('speed-control-slider');
  const speedControlValueEl = document.getElementById('speed-control-value');
  if (speedControlSlider && speedControlValueEl) speedControlValueEl.textContent = parseFloat(speedControlSlider.value).toFixed(1) + ' m/s';

  const massValueEl = document.getElementById('mass-value');
  if (massValueEl) massValueEl.textContent = skater.mass + ' kg';
}

function generateTrack() {
  const width = skateparkCanvas.width;
  const height = skateparkCanvas.height;
  trackPoints = [];
  const groundY = height - 50;
  referenceHeight = groundY - 100;

  switch (currentTrack) {
    case 0:
      trackPoints = [{ x: 50, y: groundY - 150 }, { x: width - 50, y: groundY - 150 }];
      break;
    case 1:
      trackPoints = [{ x: 50, y: groundY - 150 }, { x: width / 2, y: groundY - 50 }, { x: width - 50, y: groundY - 150 }];
      break;
    case 2:
      const centerX = width / 2;
      const centerY = groundY - 100;
      const radius = 80;
      for (let i = 0; i <= 360; i += 10) {
        const angle = (i * Math.PI) / 180;
        trackPoints.push({ x: centerX + radius * Math.cos(angle), y: centerY + radius * Math.sin(angle) });
      }
      break;
    case 3:
      trackPoints = [
        { x: 50, y: groundY - 200 },
        { x: width * 0.25, y: groundY - 50 },
        { x: width * 0.5, y: groundY - 150 },
        { x: width * 0.75, y: groundY - 50 },
        { x: width - 50, y: groundY - 200 }
      ];
      break;
    case 4:
      trackPoints = [
        { x: 50, y: groundY - 180 },
        { x: width * 0.2, y: groundY - 80 },
        { x: width * 0.4, y: groundY - 200 },
        { x: width * 0.6, y: groundY - 100 },
        { x: width * 0.8, y: groundY - 180 },
        { x: width - 50, y: groundY - 120 }
      ];
      break;
  }
  trackPoints = smoothTrack(trackPoints);
}

function smoothTrack(points) {
  if (points.length < 3) return points;
  const smoothed = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    smoothed.push(p1);
    if (i < points.length - 1) {
      smoothed.push({ x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 });
    }
  }
  smoothed.push(points[points.length - 1]);
  return smoothed;
}

function getTrackY(x) {
  if (trackPoints.length < 2) return skateparkCanvas.height - 50;
  for (let i = 0; i < trackPoints.length - 1; i++) {
    const p1 = trackPoints[i];
    const p2 = trackPoints[i + 1];
    if (x >= p1.x && x <= p2.x) {
      const t = (x - p1.x) / (p2.x - p1.x);
      return p1.y + (p2.y - p1.y) * t;
    }
  }
  if (x < trackPoints[0].x) return trackPoints[0].y;
  return trackPoints[trackPoints.length - 1].y;
}

function getTrackAngle(x) {
  const dx = 5;
  const y1 = getTrackY(x - dx);
  const y2 = getTrackY(x + dx);
  return Math.atan2(y2 - y1, 2 * dx);
}

function resetSkatepark() {
  skater.x = 100;
  skater.y = getTrackY(100);
  skater.vx = 2.0 / pixelToMeter;
  skater.vy = 0;
  pathHistory = [];
  totalThermalEnergy = 0;
  lastPosition = { x: skater.x, y: skater.y };
  skateparkRunning = true;
  document.getElementById('play-pause-btn').textContent = 'Pause';
  document.getElementById('play-pause-btn').className = 'pause-btn';
}

function toggleSkatepark() {
  skateparkRunning = !skateparkRunning;
  if (skateparkRunning) {
    document.getElementById('play-pause-btn').textContent = 'Pause';
    document.getElementById('play-pause-btn').className = 'pause-btn';
    skateparkLoop();
  } else {
    document.getElementById('play-pause-btn').textContent = 'Play';
    document.getElementById('play-pause-btn').className = 'play-btn';
  }
}

function startSkatepark() {
  skateparkRunning = true;
  skateparkLoop();
}

function changeTrack(trackIndex) {
  currentTrack = trackIndex;
  document.querySelectorAll('.track-shape-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === trackIndex);
  });
  generateTrack();
  resetSkatepark();
}

function skateparkLoop() {
  if (!skateparkRunning) return;
  skateparkCtx.clearRect(0, 0, skateparkCanvas.width, skateparkCanvas.height);
  drawSkateparkBackground();
  drawTrack();
  updateSkaterPhysics();
  if (document.getElementById('show-path').checked) drawPath();
  drawSkater();
  if (document.getElementById('show-pie').checked) drawPieChart();
  updateEnergyDisplay();
  updateSpeedometer();
  updateDataPanel();
  skateparkAnimationId = requestAnimationFrame(skateparkLoop);
}

function drawSkateparkBackground() {
  const gradient = skateparkCtx.createLinearGradient(0, 0, 0, skateparkCanvas.height);
  gradient.addColorStop(0, '#87ceeb');
  gradient.addColorStop(0.6, '#87ceeb');
  gradient.addColorStop(0.6, '#8b4513');
  gradient.addColorStop(1, '#654321');
  skateparkCtx.fillStyle = gradient;
  skateparkCtx.fillRect(0, 0, skateparkCanvas.width, skateparkCanvas.height);
  skateparkCtx.fillStyle = '#d3d3d3';
  skateparkCtx.beginPath();
  skateparkCtx.moveTo(50, skateparkCanvas.height - 100);
  skateparkCtx.lineTo(150, skateparkCanvas.height - 250);
  skateparkCtx.lineTo(250, skateparkCanvas.height - 100);
  skateparkCtx.fill();
  skateparkCtx.beginPath();
  skateparkCtx.moveTo(200, skateparkCanvas.height - 100);
  skateparkCtx.lineTo(280, skateparkCanvas.height - 280);
  skateparkCtx.lineTo(360, skateparkCanvas.height - 100);
  skateparkCtx.fill();
  skateparkCtx.fillStyle = '#654321';
  skateparkCtx.fillRect(0, skateparkCanvas.height - 50, skateparkCanvas.width, 50);
}

function drawTrack() {
  if (trackPoints.length < 2) return;
  skateparkCtx.strokeStyle = '#666';
  skateparkCtx.lineWidth = 8;
  skateparkCtx.setLineDash([10, 5]);
  skateparkCtx.beginPath();
  skateparkCtx.moveTo(trackPoints[0].x, trackPoints[0].y);
  for (let i = 1; i < trackPoints.length; i++) {
    skateparkCtx.lineTo(trackPoints[i].x, trackPoints[i].y);
  }
  skateparkCtx.stroke();
  skateparkCtx.setLineDash([]);
}

function updateSkaterPhysics() {
  if (!document.getElementById('stick-track').checked) return;
  const dt = 0.016;
  const trackY = getTrackY(skater.x);
  const trackAngle = getTrackAngle(skater.x);
  const gravityMultiplier = parseFloat(document.getElementById('gravity-slider').value);
  const frictionValue = parseFloat(document.getElementById('friction-slider').value);
  const speedPixels = Math.abs(skater.vx);
  const speedMS = speedPixels * pixelToMeter;
  const gAlongTrack = Math.sin(trackAngle) * gravity * gravityMultiplier;
  const accelerationPixels = gAlongTrack / pixelToMeter;
  skater.vx += accelerationPixels * dt;

  if (speedPixels > 0.1 && frictionValue > 0) {
    const normalForce = skater.mass * gravity * gravityMultiplier * Math.abs(Math.cos(trackAngle));
    const frictionForce = frictionValue * normalForce;
    const frictionAccel = frictionForce / skater.mass;
    const frictionAccelPixels = frictionAccel / pixelToMeter;
    const vxSign = skater.vx >= 0 ? 1 : -1;
    const frictionDecel = frictionAccelPixels * dt;
    const newSpeed = Math.max(0, speedPixels - frictionDecel);
    skater.vx = vxSign * newSpeed;
    const distanceMeters = speedMS * dt;
    totalThermalEnergy += Math.max(0, frictionForce * distanceMeters);
  }

  skater.x += skater.vx * dt;
  skater.y = trackY;
  skater.angle = trackAngle;

  if (skater.x < trackPoints[0].x) {
    skater.x = trackPoints[0].x;
    skater.vx *= -0.5;
  }
  if (skater.x > trackPoints[trackPoints.length - 1].x) {
    skater.x = trackPoints[trackPoints.length - 1].x;
    skater.vx *= -0.5;
  }

  if (document.getElementById('show-path').checked) {
    pathHistory.push({ x: skater.x, y: skater.y });
    if (pathHistory.length > 50) pathHistory.shift();
  }
  lastPosition = { x: skater.x, y: skater.y };
}

function drawPath() {
  if (pathHistory.length < 2) return;
  skateparkCtx.strokeStyle = '#9c27b0';
  skateparkCtx.fillStyle = '#9c27b0';
  skateparkCtx.lineWidth = 2;
  for (let i = 0; i < pathHistory.length; i++) {
    const point = pathHistory[i];
    skateparkCtx.beginPath();
    skateparkCtx.arc(point.x, point.y, 3, 0, Math.PI * 2);
    skateparkCtx.fill();
  }
}

function drawSkater() {
  skateparkCtx.save();
  skateparkCtx.translate(skater.x, skater.y);
  skateparkCtx.rotate(skater.angle);
  skateparkCtx.fillStyle = '#4a90e2';
  skateparkCtx.beginPath();
  skateparkCtx.arc(0, -15, 8, 0, Math.PI * 2);
  skateparkCtx.fill();
  skateparkCtx.fillStyle = '#ff9800';
  skateparkCtx.beginPath();
  skateparkCtx.arc(0, -20, 6, 0, Math.PI * 2);
  skateparkCtx.fill();
  skateparkCtx.fillStyle = '#d32f2f';
  skateparkCtx.fillRect(-15, 5, 30, 4);
  skateparkCtx.restore();
  if (document.getElementById('show-speed').checked) {
    const speedPixels = Math.sqrt(skater.vx * skater.vx + skater.vy * skater.vy);
    const speedMS = speedPixels * pixelToMeter;
    skateparkCtx.fillStyle = 'white';
    skateparkCtx.font = 'bold 12px Arial';
    skateparkCtx.textAlign = 'center';
    skateparkCtx.fillText(speedMS.toFixed(1) + ' m/s', skater.x, skater.y - 35);
  }
}

function drawPieChart() {
  const kinetic = calculateKineticEnergy();
  const potential = calculatePotentialEnergy();
  const total = kinetic + potential;
  if (total === 0) return;
  const pieX = skater.x;
  const pieY = skater.y - 50;
  const radius = 30;
  const kineticAngle = (kinetic / total) * Math.PI * 2;
  const potentialAngle = (potential / total) * Math.PI * 2;
  skateparkCtx.fillStyle = '#4caf50';
  skateparkCtx.beginPath();
  skateparkCtx.moveTo(pieX, pieY);
  skateparkCtx.arc(pieX, pieY, radius, -Math.PI / 2, -Math.PI / 2 + kineticAngle);
  skateparkCtx.closePath();
  skateparkCtx.fill();
  skateparkCtx.fillStyle = '#2196f3';
  skateparkCtx.beginPath();
  skateparkCtx.moveTo(pieX, pieY);
  skateparkCtx.arc(pieX, pieY, radius, -Math.PI / 2 + kineticAngle, -Math.PI / 2 + kineticAngle + potentialAngle);
  skateparkCtx.closePath();
  skateparkCtx.fill();
  skateparkCtx.strokeStyle = 'white';
  skateparkCtx.lineWidth = 2;
  skateparkCtx.beginPath();
  skateparkCtx.arc(pieX, pieY, radius, 0, Math.PI * 2);
  skateparkCtx.stroke();
}

function calculateKineticEnergy() {
  const speedPixels = Math.sqrt(skater.vx * skater.vx + skater.vy * skater.vy);
  const speedMS = speedPixels * pixelToMeter;
  return 0.5 * skater.mass * speedMS * speedMS;
}

function calculatePotentialEnergy() {
  const heightPixels = referenceHeight - skater.y;
  const heightMeters = heightPixels * pixelToMeter;
  const gravityMultiplier = parseFloat(document.getElementById('gravity-slider').value);
  return skater.mass * gravity * gravityMultiplier * heightMeters;
}

function updateEnergyDisplay() {
  try {
    const kinetic = calculateKineticEnergy();
    const potential = calculatePotentialEnergy();
    const thermal = totalThermalEnergy;
    const total = kinetic + potential + thermal;
    const initialPE = skater.mass * gravity * 2.0;
    const maxEnergy = Math.max(initialPE * 1.2, total * 1.1, 1000);
    const kineticPercent = Math.min((kinetic / maxEnergy * 100), 100);
    const potentialPercent = Math.min((potential / maxEnergy * 100), 100);
    const thermalPercent = Math.min((thermal / maxEnergy * 100), 100);
    const totalPercent = Math.min((total / maxEnergy * 100), 100);
    const barKinetic = document.getElementById('bar-kinetic');
    const barPotential = document.getElementById('bar-potential');
    const barThermal = document.getElementById('bar-thermal');
    const barTotal = document.getElementById('bar-total');
    if (barKinetic) barKinetic.style.width = kineticPercent + '%';
    if (barPotential) barPotential.style.width = potentialPercent + '%';
    if (barThermal) barThermal.style.width = thermalPercent + '%';
    if (barTotal) barTotal.style.width = totalPercent + '%';
    const valKinetic = document.getElementById('value-kinetic');
    const valPotential = document.getElementById('value-potential');
    const valThermal = document.getElementById('value-thermal');
    const valTotal = document.getElementById('value-total');
    if (valKinetic) valKinetic.textContent = formatEnergy(kinetic);
    if (valPotential) valPotential.textContent = formatEnergy(potential);
    if (valThermal) valThermal.textContent = formatEnergy(thermal);
    if (valTotal) valTotal.textContent = formatEnergy(total);
  } catch (e) {}
}

function formatEnergy(energy) {
  if (energy < 0.1) return '0.0 J';
  if (energy < 1000) return energy.toFixed(1) + ' J';
  return (energy / 1000).toFixed(2) + ' kJ';
}

function updateSpeedometer() {
  const speedPixels = Math.sqrt(skater.vx * skater.vx + skater.vy * skater.vy);
  const speedMS = speedPixels * pixelToMeter;
  document.getElementById('speed-value').textContent = speedMS.toFixed(1) + ' m/s';
  const maxSpeed = 20;
  const angle = Math.min(speedMS / maxSpeed * 180, 180) - 90;
  document.getElementById('speed-needle').style.transform = `translate(-50%, -100%) rotate(${angle}deg)`;
}

function updateDataPanel() {
  const speedPixels = Math.sqrt(skater.vx * skater.vx + skater.vy * skater.vy);
  const speedMS = speedPixels * pixelToMeter;
  const heightPixels = referenceHeight - skater.y;
  const heightMeters = heightPixels * pixelToMeter;
  const kinetic = calculateKineticEnergy();
  const potential = calculatePotentialEnergy();
  const thermal = totalThermalEnergy;
  const total = kinetic + potential + thermal;
  const gravityMult = parseFloat(document.getElementById('gravity-slider').value);
  const frictionCoeff = parseFloat(document.getElementById('friction-slider').value);
  document.getElementById('data-speed').textContent = speedMS.toFixed(2) + ' m/s';
  document.getElementById('data-height').textContent = heightMeters.toFixed(2) + ' m';
  document.getElementById('data-ke').textContent = formatEnergy(kinetic);
  document.getElementById('data-pe').textContent = formatEnergy(potential);
  document.getElementById('data-thermal').textContent = formatEnergy(thermal);
  document.getElementById('data-total').textContent = formatEnergy(total);
  document.getElementById('data-mass').textContent = skater.mass.toFixed(0) + ' kg';
  document.getElementById('data-friction').textContent = frictionCoeff.toFixed(2);
  document.getElementById('data-gravity').textContent = (gravity * gravityMult).toFixed(1) + ' m/s²';
  const currentSpeedDisplay = document.getElementById('current-speed-display');
  if (currentSpeedDisplay) currentSpeedDisplay.textContent = speedMS.toFixed(1) + ' m/s';
}

function applySpeedControl() {
  const targetSpeed = parseFloat(document.getElementById('speed-control-slider').value);
  const targetSpeedPixels = targetSpeed / pixelToMeter;
  const currentSpeed = Math.abs(skater.vx);
  if (currentSpeed > 0) {
    const direction = skater.vx >= 0 ? 1 : -1;
    skater.vx = direction * targetSpeedPixels;
  } else {
    skater.vx = targetSpeedPixels;
  }
}

function setSpeedToCurrent() {
  const speedPixels = Math.abs(skater.vx);
  const speedMS = speedPixels * pixelToMeter;
  document.getElementById('speed-control-slider').value = speedMS;
  document.getElementById('speed-control-value').textContent = speedMS.toFixed(1) + ' m/s';
}

/* --- PENDULUM SIMULATION --- */
const pendulumCanvas = document.getElementById('pendulum-canvas');
const pendulumCtx = pendulumCanvas.getContext('2d');
let pendulumRunning = false;
let pendulumAnimationId;
let pendulums = [];
let isDragging = false;
let draggedPendulum = null;
let mousePos = { x: 0, y: 0 };
let collisionCount = 0;
let pendulumGravity = 9.8;
let damping = 0;
let elasticity = 1.0;
let pendulumCount = 5;
let pendulumMass = 1.0;
let pendulumLength = 200;

function initPendulum() {
  pendulumCanvas.width = pendulumCanvas.parentElement.clientWidth;
  pendulumCanvas.height = pendulumCanvas.parentElement.clientHeight;
  setupPendulumEventListeners();
  resetPendulum();
  startPendulum();
}

function createPendulums(count) {
  pendulums = [];
  const centerX = pendulumCanvas.width / 2;
  const anchorY = 100;
  const spacing = 40;
  const startX = centerX - ((count - 1) * spacing) / 2;
  for (let i = 0; i < count; i++) {
    pendulums.push({
      anchorX: startX + i * spacing,
      anchorY: anchorY,
      angle: 0,
      angularVelocity: 0,
      angularAcceleration: 0,
      length: pendulumLength,
      mass: pendulumMass,
      radius: 15 + pendulumMass * 5,
      color: `hsl(${200 + i * 20}, 70%, 60%)`,
      trail: []
    });
  }
}

function resetPendulum() {
  pendulumRunning = false;
  cancelAnimationFrame(pendulumAnimationId);
  collisionCount = 0;
  createPendulums(pendulumCount);
  updatePendulumDisplays();
  document.getElementById('pendulum-play-btn').textContent = 'Play';
  drawPendulums();
}

function releaseFirstPendulum() {
  if (pendulums.length > 0) {
    pendulums[0].angle = -Math.PI / 3;
    pendulums[0].angularVelocity = 0;
    if (!pendulumRunning) togglePendulum();
  }
}

function togglePendulum() {
  pendulumRunning = !pendulumRunning;
  if (pendulumRunning) {
    document.getElementById('pendulum-play-btn').textContent = 'Pause';
    pendulumLoop();
  } else {
    document.getElementById('pendulum-play-btn').textContent = 'Play';
  }
}

function startPendulum() {
  pendulumRunning = true;
  pendulumLoop();
}

function pendulumLoop() {
  if (!pendulumRunning) return;
  pendulumCtx.clearRect(0, 0, pendulumCanvas.width, pendulumCanvas.height);
  drawPendulumBackground();
  updatePendulumPhysics();
  drawPendulums();
  updatePendulumDisplays();
  pendulumAnimationId = requestAnimationFrame(pendulumLoop);
}

function drawPendulumBackground() {
  const gradient = pendulumCtx.createLinearGradient(0, 0, 0, pendulumCanvas.height);
  gradient.addColorStop(0, '#0a1929');
  gradient.addColorStop(1, '#1a1a2e');
  pendulumCtx.fillStyle = gradient;
  pendulumCtx.fillRect(0, 0, pendulumCanvas.width, pendulumCanvas.height);
  pendulumCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  pendulumCtx.lineWidth = 1;
  for (let i = 0; i < pendulumCanvas.width; i += 50) {
    pendulumCtx.beginPath();
    pendulumCtx.moveTo(i, 0);
    pendulumCtx.lineTo(i, pendulumCanvas.height);
    pendulumCtx.stroke();
  }
  for (let i = 0; i < pendulumCanvas.height; i += 50) {
    pendulumCtx.beginPath();
    pendulumCtx.moveTo(0, i);
    pendulumCtx.lineTo(pendulumCanvas.width, i);
    pendulumCtx.stroke();
  }
}

function updatePendulumPhysics() {
  const dt = 0.016;
  const gravityMult = parseFloat(document.getElementById('pendulum-gravity-slider').value);
  damping = parseFloat(document.getElementById('pendulum-damping-slider').value);
  elasticity = parseFloat(document.getElementById('pendulum-elasticity-slider').value);

  for (let i = 0; i < pendulums.length; i++) {
    const p = pendulums[i];
    p.angularAcceleration = -(pendulumGravity * gravityMult / p.length) * Math.sin(p.angle);
    p.angularAcceleration -= damping * p.angularVelocity;
    p.angularVelocity += p.angularAcceleration * dt;
    p.angle += p.angularVelocity * dt;
    const bobX = p.anchorX + p.length * Math.sin(p.angle);
    const bobY = p.anchorY + p.length * Math.cos(p.angle);
    p.trail.push({ x: bobX, y: bobY });
    if (p.trail.length > 30) p.trail.shift();
  }

  for (let i = 0; i < pendulums.length - 1; i++) {
    const p1 = pendulums[i];
    const p2 = pendulums[i + 1];
    const x1 = p1.anchorX + p1.length * Math.sin(p1.angle);
    const x2 = p2.anchorX + p2.length * Math.sin(p2.angle);
    const distance = Math.abs(x2 - x1);
    const minDistance = p1.radius + p2.radius;

    if (distance < minDistance && Math.abs(p1.angularVelocity) + Math.abs(p2.angularVelocity) > 0.01) {
      const v1 = p1.angularVelocity * p1.length;
      const v2 = p2.angularVelocity * p2.length;
      const m1 = p1.mass;
      const m2 = p2.mass;
      const newV1 = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
      const newV2 = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
      p1.angularVelocity = (newV1 * elasticity) / p1.length;
      p2.angularVelocity = (newV2 * elasticity) / p2.length;
      collisionCount++;
      const overlap = minDistance - distance;
      const separation = overlap / 2;
      if (p1.angle < 0) p1.angle -= separation / p1.length;
      else p1.angle += separation / p1.length;
      if (p2.angle < 0) p2.angle += separation / p2.length;
      else p2.angle -= separation / p2.length;
    }
  }
}

function drawPendulums() {
  if (pendulums.length === 0) return;
  pendulumCtx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  pendulumCtx.lineWidth = 2;
  pendulumCtx.beginPath();
  pendulumCtx.moveTo(pendulums[0].anchorX - (pendulums.length - 1) * 20, pendulums[0].anchorY);
  pendulumCtx.lineTo(pendulums[pendulums.length - 1].anchorX + (pendulums.length - 1) * 20, pendulums[0].anchorY);
  pendulumCtx.stroke();

  for (let i = 0; i < pendulums.length; i++) {
    const p = pendulums[i];
    const bobX = p.anchorX + p.length * Math.sin(p.angle);
    const bobY = p.anchorY + p.length * Math.cos(p.angle);

    if (p.trail.length > 1) {
      pendulumCtx.strokeStyle = p.color;
      pendulumCtx.lineWidth = 2;
      pendulumCtx.globalAlpha = 0.3;
      pendulumCtx.beginPath();
      pendulumCtx.moveTo(p.trail[0].x, p.trail[0].y);
      for (let j = 1; j < p.trail.length; j++) {
        pendulumCtx.lineTo(p.trail[j].x, p.trail[j].y);
      }
      pendulumCtx.stroke();
      pendulumCtx.globalAlpha = 1.0;
    }

    pendulumCtx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    pendulumCtx.lineWidth = 2;
    pendulumCtx.beginPath();
    pendulumCtx.moveTo(p.anchorX, p.anchorY);
    pendulumCtx.lineTo(bobX, bobY);
    pendulumCtx.stroke();

    const gradient = pendulumCtx.createRadialGradient(bobX, bobY, 0, bobX, bobY, p.radius);
    gradient.addColorStop(0, p.color);
    gradient.addColorStop(0.7, p.color);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    pendulumCtx.fillStyle = gradient;
    pendulumCtx.beginPath();
    pendulumCtx.arc(bobX, bobY, p.radius, 0, Math.PI * 2);
    pendulumCtx.fill();
    pendulumCtx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    pendulumCtx.lineWidth = 2;
    pendulumCtx.beginPath();
    pendulumCtx.arc(bobX, bobY, p.radius, 0, Math.PI * 2);
    pendulumCtx.stroke();
    pendulumCtx.fillStyle = '#fff';
    pendulumCtx.beginPath();
    pendulumCtx.arc(p.anchorX, p.anchorY, 4, 0, Math.PI * 2);
    pendulumCtx.fill();
  }
}

function calculatePendulumEnergy() {
  let totalKE = 0;
  let totalPE = 0;
  const gravityMult = parseFloat(document.getElementById('pendulum-gravity-slider').value);
  for (let p of pendulums) {
    const v = p.angularVelocity * p.length;
    totalKE += 0.5 * p.mass * v * v;
    const bobY = p.anchorY + p.length * Math.cos(p.angle);
    const height = bobY - (p.anchorY + p.length);
    totalPE += Math.max(0, p.mass * pendulumGravity * gravityMult * height * 0.01);
  }
  return { kinetic: totalKE, potential: totalPE, total: totalKE + totalPE };
}

function updatePendulumDisplays() {
  const energy = calculatePendulumEnergy();
  const maxEnergy = Math.max(energy.total, 100);
  const kePercent = (energy.kinetic / maxEnergy * 100);
  const pePercent = (energy.potential / maxEnergy * 100);
  const totalPercent = (energy.total / maxEnergy * 100);
  document.getElementById('pendulum-ke-bar').style.width = Math.min(kePercent, 100) + '%';
  document.getElementById('pendulum-pe-bar').style.width = Math.min(pePercent, 100) + '%';
  document.getElementById('pendulum-total-bar').style.width = Math.min(totalPercent, 100) + '%';
  document.getElementById('pendulum-ke-value').textContent = formatEnergy(energy.kinetic);
  document.getElementById('pendulum-pe-value').textContent = formatEnergy(energy.potential);
  document.getElementById('pendulum-total-value').textContent = formatEnergy(energy.total);
  document.getElementById('pendulum-ke-bar').textContent = formatEnergy(energy.kinetic);
  document.getElementById('pendulum-pe-bar').textContent = formatEnergy(energy.potential);
  document.getElementById('pendulum-total-bar').textContent = formatEnergy(energy.total);
  const activeCount = pendulums.filter(p => Math.abs(p.angularVelocity) > 0.01).length;
  document.getElementById('pendulum-active').textContent = activeCount;
  document.getElementById('pendulum-collisions').textContent = collisionCount;
  if (pendulums.length > 0 && Math.abs(pendulums[0].angularVelocity) > 0.01) {
    const period = 2 * Math.PI * Math.sqrt(pendulums[0].length / (pendulumGravity * parseFloat(document.getElementById('pendulum-gravity-slider').value)));
    document.getElementById('pendulum-period').textContent = period.toFixed(2) + ' s';
  }
}

function setupPendulumEventListeners() {
  document.getElementById('pendulum-count-slider').addEventListener('input', (e) => {
    pendulumCount = parseInt(e.target.value);
    document.getElementById('pendulum-count-value').textContent = pendulumCount;
    document.getElementById('pendulum-count').textContent = pendulumCount;
    resetPendulum();
  });
  document.getElementById('pendulum-mass-slider').addEventListener('input', (e) => {
    pendulumMass = parseFloat(e.target.value);
    document.getElementById('pendulum-mass-value').textContent = pendulumMass.toFixed(1) + ' kg';
    pendulums.forEach(p => {
      p.mass = pendulumMass;
      p.radius = 15 + pendulumMass * 5;
    });
  });
  document.getElementById('pendulum-length-slider').addEventListener('input', (e) => {
    pendulumLength = parseFloat(e.target.value);
    document.getElementById('pendulum-length-value').textContent = pendulumLength + ' cm';
    pendulums.forEach(p => (p.length = pendulumLength));
  });
  document.getElementById('pendulum-gravity-slider').addEventListener('input', (e) => {
    document.getElementById('pendulum-gravity-value').textContent = parseFloat(e.target.value).toFixed(1) + '×';
  });
  document.getElementById('pendulum-damping-slider').addEventListener('input', (e) => {
    document.getElementById('pendulum-damping-value').textContent = parseFloat(e.target.value).toFixed(3);
  });
  document.getElementById('pendulum-elasticity-slider').addEventListener('input', (e) => {
    document.getElementById('pendulum-elasticity-value').textContent = Math.round(parseFloat(e.target.value) * 100) + '%';
  });

  pendulumCanvas.addEventListener('mousedown', (e) => {
    const rect = pendulumCanvas.getBoundingClientRect();
    mousePos.x = e.clientX - rect.left;
    mousePos.y = e.clientY - rect.top;
    let minDist = Infinity;
    for (let i = 0; i < pendulums.length; i++) {
      const p = pendulums[i];
      const bobX = p.anchorX + p.length * Math.sin(p.angle);
      const bobY = p.anchorY + p.length * Math.cos(p.angle);
      const dist = Math.sqrt((mousePos.x - bobX) ** 2 + (mousePos.y - bobY) ** 2);
      if (dist < p.radius + 20 && dist < minDist) {
        minDist = dist;
        draggedPendulum = i;
        isDragging = true;
      }
    }
  });
  pendulumCanvas.addEventListener('mousemove', (e) => {
    if (isDragging && draggedPendulum !== null) {
      const rect = pendulumCanvas.getBoundingClientRect();
      mousePos.x = e.clientX - rect.left;
      mousePos.y = e.clientY - rect.top;
      const p = pendulums[draggedPendulum];
      const dx = mousePos.x - p.anchorX;
      const dy = mousePos.y - p.anchorY;
      p.angle = Math.atan2(dx, dy);
      p.angularVelocity = 0;
    }
  });
  pendulumCanvas.addEventListener('mouseup', () => {
    isDragging = false;
    draggedPendulum = null;
  });

  document.getElementById('pendulum-count-value').textContent = pendulumCount;
  document.getElementById('pendulum-mass-value').textContent = pendulumMass.toFixed(1) + ' kg';
  document.getElementById('pendulum-length-value').textContent = pendulumLength + ' cm';
  document.getElementById('pendulum-gravity-value').textContent = '1.0×';
  document.getElementById('pendulum-damping-value').textContent = '0.000';
  document.getElementById('pendulum-elasticity-value').textContent = '100%';
}

/* --- ORBIT SIMULATOR (runs when skatepark page is shown) --- */
let orbitSimulatorInitialized = false;
function initOrbitSimulator() {
  const orbitCanvas = document.getElementById('simCanvas');
  if (!orbitCanvas || orbitSimulatorInitialized) return;
  orbitSimulatorInitialized = true;
  const orbitCtx = orbitCanvas.getContext('2d');
  const G = 0.5;
  const STAR_MASS = 5000;
  const TIME_STEP = 1;
  const TRAIL_LENGTH = 200;
  const els = {
    vel: document.getElementById('input-vel'),
    dist: document.getElementById('input-dist'),
    mass: document.getElementById('input-mass'),
    valVel: document.getElementById('val-vel'),
    valDist: document.getElementById('val-dist'),
    valMass: document.getElementById('val-mass'),
    dispVel: document.getElementById('disp-vel'),
    dispDist: document.getElementById('disp-dist'),
    dispForce: document.getElementById('disp-force'),
    dispTime: document.getElementById('disp-time'),
    status: document.getElementById('status-indicator'),
    btnStart: document.getElementById('btn-start'),
    btnReset: document.getElementById('btn-reset')
  };
  if (!els.btnStart || !els.btnReset) return;

  let orbitAnimationId;
  let isOrbitRunning = false;
  let isCrashed = false;
  let frameCount = 0;
  const stars = [];
  const star = { x: 0, y: 0, radius: 35, color: '#ffd700' };
  const planet = { x: 0, y: 0, vx: 0, vy: 0, mass: 10, radius: 8, color: '#00f3ff', trail: [] };

  function generateOrbitStars(count, w, h) {
    stars.length = 0;
    for (let i = 0; i < count; i++) {
      stars.push({ x: Math.random() * w, y: Math.random() * h, size: Math.random() * 1.5, alpha: Math.random() });
    }
  }

  function orbitResize() {
    orbitCanvas.width = window.innerWidth;
    orbitCanvas.height = window.innerHeight;
    star.x = orbitCanvas.width / 2;
    star.y = orbitCanvas.height / 2;
    generateOrbitStars(150, orbitCanvas.width, orbitCanvas.height);
    if (!isOrbitRunning && !isCrashed) orbitResetPlanet();
    orbitDraw();
  }

  function orbitUpdatePhysics() {
    if (!isOrbitRunning || isCrashed) return;
    frameCount++;
    const dx = star.x - planet.x;
    const dy = star.y - planet.y;
    const distSq = dx * dx + dy * dy;
    const dist = Math.sqrt(distSq);
    if (dist <= star.radius + planet.radius) {
      isCrashed = true;
      isOrbitRunning = false;
      els.status.innerText = 'IMPACT DETECTED';
      els.status.className = 'status-danger';
      els.btnStart.textContent = 'Re-Initialize';
      return;
    }
    if (dist > Math.max(orbitCanvas.width, orbitCanvas.height)) {
      els.status.innerText = 'ORBIT LOST';
      els.status.className = 'status-warn';
    } else {
      els.status.innerText = 'STABLE ORBIT';
      els.status.className = 'status-stable';
    }
    const force = (G * STAR_MASS * planet.mass) / distSq;
    const ax = (force * dx / dist) / planet.mass;
    const ay = (force * dy / dist) / planet.mass;
    planet.vx += ax * TIME_STEP;
    planet.vy += ay * TIME_STEP;
    planet.x += planet.vx * TIME_STEP;
    planet.y += planet.vy * TIME_STEP;
    if (frameCount % 3 === 0) {
      planet.trail.push({ x: planet.x, y: planet.y });
      if (planet.trail.length > TRAIL_LENGTH) planet.trail.shift();
    }
    els.dispVel.innerText = Math.sqrt(planet.vx ** 2 + planet.vy ** 2).toFixed(2);
    els.dispDist.innerText = dist.toFixed(0);
    els.dispForce.innerText = (force * 100).toFixed(1);
    els.dispTime.innerText = Math.floor(frameCount / 60) + 's';
  }

  function orbitDraw() {
    orbitCtx.fillStyle = '#050b14';
    orbitCtx.fillRect(0, 0, orbitCanvas.width, orbitCanvas.height);
    orbitCtx.fillStyle = '#ffffff';
    stars.forEach(s => {
      orbitCtx.globalAlpha = s.alpha;
      orbitCtx.beginPath();
      orbitCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      orbitCtx.fill();
    });
    orbitCtx.globalAlpha = 1.0;
    orbitCtx.shadowBlur = 50;
    orbitCtx.shadowColor = '#fbbf24';
    orbitCtx.beginPath();
    orbitCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    orbitCtx.fillStyle = '#fbbf24';
    orbitCtx.fill();
    const grad = orbitCtx.createRadialGradient(star.x, star.y, 5, star.x, star.y, star.radius);
    grad.addColorStop(0, '#fff');
    grad.addColorStop(1, '#fbbf24');
    orbitCtx.fillStyle = grad;
    orbitCtx.fill();
    orbitCtx.shadowBlur = 0;
    if (planet.trail.length > 1) {
      for (let i = 0; i < planet.trail.length - 1; i++) {
        const pt = planet.trail[i];
        const nextPt = planet.trail[i + 1];
        const alpha = i / planet.trail.length;
        orbitCtx.beginPath();
        orbitCtx.moveTo(pt.x, pt.y);
        orbitCtx.lineTo(nextPt.x, nextPt.y);
        orbitCtx.strokeStyle = `rgba(0, 243, 255, ${alpha * 0.5})`;
        orbitCtx.lineWidth = 2;
        orbitCtx.stroke();
      }
    }
    orbitCtx.shadowBlur = 15;
    orbitCtx.shadowColor = planet.color;
    orbitCtx.beginPath();
    orbitCtx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
    orbitCtx.fillStyle = planet.color;
    orbitCtx.fill();
    orbitCtx.shadowBlur = 0;
    if (!isCrashed) {
      orbitCtx.beginPath();
      orbitCtx.moveTo(planet.x, planet.y);
      orbitCtx.lineTo(planet.x + planet.vx * 15, planet.y + planet.vy * 15);
      orbitCtx.strokeStyle = '#05ffa1';
      orbitCtx.lineWidth = 2;
      orbitCtx.stroke();
      const ddx = star.x - planet.x;
      const ddy = star.y - planet.y;
      const d = Math.sqrt(ddx * ddx + ddy * ddy);
      orbitCtx.beginPath();
      orbitCtx.moveTo(planet.x, planet.y);
      orbitCtx.lineTo(planet.x + (ddx / d) * 40, planet.y + (ddy / d) * 40);
      orbitCtx.strokeStyle = '#ff2a6d';
      orbitCtx.stroke();
    }
  }

  function orbitLoop() {
    orbitUpdatePhysics();
    orbitDraw();
    orbitAnimationId = requestAnimationFrame(orbitLoop);
  }

  function orbitResetPlanet() {
    const initialDist = parseFloat(els.dist.value);
    const initialVel = parseFloat(els.vel.value);
    planet.x = star.x - initialDist;
    planet.y = star.y;
    planet.vx = 0;
    planet.vy = -initialVel;
    planet.mass = parseFloat(els.mass.value);
    planet.trail = [];
    planet.radius = 5 + planet.mass / 5;
    isCrashed = false;
    frameCount = 0;
    els.status.innerText = 'SYSTEM READY';
    els.status.className = 'status-stable';
    els.valDist.textContent = initialDist;
    els.valVel.textContent = initialVel;
    els.valMass.textContent = planet.mass;
    orbitDraw();
  }

  [els.dist, els.vel, els.mass].forEach(inp => {
    if (inp) inp.addEventListener('input', () => {
      isOrbitRunning = false;
      els.btnStart.textContent = 'Launch';
      els.btnStart.classList.remove('btn-pause');
      orbitResetPlanet();
    });
  });

  els.btnStart.addEventListener('click', () => {
    if (isOrbitRunning) {
      isOrbitRunning = false;
      els.btnStart.textContent = 'Resume';
      els.btnStart.classList.remove('btn-pause');
    } else {
      if (isCrashed) orbitResetPlanet();
      isOrbitRunning = true;
      els.btnStart.textContent = 'Pause Mission';
      els.btnStart.classList.add('btn-pause');
      orbitLoop();
    }
  });

  els.btnReset.addEventListener('click', () => {
    isOrbitRunning = false;
    els.btnStart.textContent = 'Launch';
    els.btnStart.classList.remove('btn-pause');
    orbitResetPlanet();
  });

  orbitResize();
  orbitResetPlanet();
  orbitLoop();
  window.addEventListener('resize', orbitResize);
}

/* --- QUIZ: Physics Mastermind --- */
const QUIZ_PHYSICISTS = [
  { id: 1, name: "Albert Einstein", clues: ["This physicist published four groundbreaking papers in 1905, known as the 'Annus Mirabilis' papers.","They explained the photoelectric effect, which later won them the Nobel Prize in Physics.","Their most famous equation relates energy to mass and the speed of light.","They developed the theory of general relativity, revolutionizing our understanding of gravity.","This German-born physicist famously stuck out their tongue in a widely reproduced photograph."], fact: "Einstein's brain was preserved after his death and studied for decades to understand his genius." },
  { id: 2, name: "Isaac Newton", clues: ["Legend says this scientist was inspired by watching an apple fall from a tree.","They invented calculus independently around the same time as Leibniz.","Their three laws of motion form the foundation of classical mechanics.","They also made significant contributions to optics, discovering that white light is composed of colors.","This English scientist served as Warden and Master of the Royal Mint."], fact: "Newton was known for his fierce rivalries with other scientists, particularly Robert Hooke and Gottfried Leibniz." },
  { id: 3, name: "Marie Curie", clues: ["This physicist was the first woman to win a Nobel Prize.","They discovered two elements: polonium and radium.","Their research on radioactivity was groundbreaking, and they coined the term itself.","They won Nobel Prizes in two different sciences: Physics and Chemistry.","This Polish-French scientist died from aplastic anemia, likely caused by radiation exposure."], fact: "Curie's personal effects, including her notebooks, are still highly radioactive and kept in lead-lined boxes." },
  { id: 4, name: "Richard Feynman", clues: ["This physicist was known for playing bongo drums and painting.","They developed a graphical representation for particle interactions used in quantum electrodynamics.","They worked on the Manhattan Project and famously cracked safes at Los Alamos.","Their 'Lectures on Physics' became legendary teaching materials.","They demonstrated the O-ring failure that caused the Challenger disaster using ice water."], fact: "Feynman was a notorious prankster and wrote several popular books about his adventures." },
  { id: 5, name: "Stephen Hawking", clues: ["This physicist made groundbreaking discoveries about black holes while using a wheelchair.","They proposed that black holes emit radiation, now named after them.","Their book 'A Brief History of Time' became an unlikely bestseller.","They held the Lucasian Professorship at Cambridge, once held by Newton.","This British physicist communicated using a speech-generating device."], fact: "Hawking was diagnosed with ALS at 21 and was given only 2 years to live, but survived for 55 more years." },
  { id: 6, name: "Niels Bohr", clues: ["This physicist proposed a model of the atom with electrons in discrete orbits.","They founded an institute that became a major center for quantum mechanics research.","They engaged in famous debates with Einstein about quantum mechanics.","The principle of complementarity was one of their key contributions to physics.","This Danish physicist won the 1922 Nobel Prize and helped rescue Jewish scientists from Nazi Germany."], fact: "Bohr's Nobel Prize medal was dissolved in acid to hide it from the Nazis and later recovered." },
  { id: 7, name: "Nikola Tesla", clues: ["This inventor held over 300 patents and is credited with developing AC electricity.","They claimed to have received signals from extraterrestrial beings.","Their rivalry with Edison is often called the 'War of Currents'.","They invented the Tesla coil, a resonant transformer circuit.","This Serbian-American inventor died alone in a New York hotel room in 1943."], fact: "Tesla had an obsession with the number 3 and would often walk around a block 3 times before entering a building." },
  { id: 8, name: "Galileo Galilei", clues: ["This astronomer improved the telescope and made crucial observations of Jupiter's moons.","They supported heliocentrism and faced trial by the Inquisition for their views.","Their studies of falling objects laid groundwork for Newton's laws of motion.","They discovered the phases of Venus, supporting the Copernican model.","This Italian scientist reportedly muttered 'And yet it moves' after being forced to recant."], fact: "Galileo's middle finger is preserved and displayed at the Museo Galileo in Florence, Italy." },
  { id: 9, name: "Werner Heisenberg", clues: ["This physicist formulated a fundamental principle about the limits of measurement precision.","They created matrix mechanics, one of the first complete formulations of quantum mechanics.","They led Germany's nuclear research program during World War II.","Their uncertainty principle states you cannot simultaneously know exact position and momentum.","This German physicist won the 1932 Nobel Prize at age 31."], fact: "There's still debate about whether Heisenberg deliberately slowed Germany's atomic bomb project." },
  { id: 10, name: "Max Planck", clues: ["This physicist introduced the concept of energy quanta, launching quantum theory.","They derived a law describing electromagnetic radiation emitted by a black body.","A fundamental constant of nature is named after them.","They reluctantly introduced the idea that energy comes in discrete packets.","This German physicist won the 1918 Nobel Prize and is considered the father of quantum theory."], fact: "Planck was told by his professor not to study physics because 'almost everything is already discovered.'" },
  { id: 11, name: "Erwin Schrödinger", clues: ["This physicist formulated a famous thought experiment involving a cat.","They developed a wave equation fundamental to quantum mechanics.","Their equation describes how quantum states evolve over time.","They also made significant contributions to molecular biology.","This Austrian physicist shared the 1933 Nobel Prize with Dirac."], fact: "Schrödinger had multiple simultaneous relationships and lived openly with both his wife and mistress." },
  { id: 12, name: "Paul Dirac", clues: ["This physicist predicted the existence of antimatter before it was discovered.","They combined quantum mechanics with special relativity in their famous equation.","Known for being extremely precise in language and extremely quiet in person.","Their equation predicted the positron, confirmed experimentally in 1932.","This British physicist was known for speaking only when absolutely necessary."], fact: "The 'Dirac' became a unit among his colleagues, defined as one word per hour." }
];

const QUIZ_POINTS_PER_CLUE = [100, 80, 60, 40, 20];

let quizCurrentPhysicist = null;
let quizCurrentClueIndex = 0;
let quizScore = 0;
let quizStreak = 0;
let quizQuestionsAnswered = 0;
let quizAnsweredIds = [];

function initQuiz() {
  const clueText = document.getElementById('quiz-clue-text');
  const clueNum = document.getElementById('quiz-clue-num');
  const clueTotal = document.getElementById('quiz-clue-total');
  const clueDots = document.getElementById('quiz-clue-dots');
  const clueCard = document.getElementById('quiz-clue-card');
  const potentialPoints = document.getElementById('quiz-potential-points');
  const guessInput = document.getElementById('quiz-guess-input');
  const submitBtn = document.getElementById('quiz-submit-btn');
  const hintBtn = document.getElementById('quiz-hint-btn');
  const hintCost = document.getElementById('quiz-hint-cost');
  const skipBtn = document.getElementById('quiz-skip-btn');
  const scoreEl = document.getElementById('quiz-score');
  const streakEl = document.getElementById('quiz-streak');
  const streakContainer = document.getElementById('quiz-streak-container');
  const answeredEl = document.getElementById('quiz-answered');
  const attemptedEl = document.getElementById('quiz-attempted');
  const totalEl = document.getElementById('quiz-total');
  const modal = document.getElementById('quiz-modal');
  const modalIcon = document.getElementById('quiz-modal-icon');
  const modalTitle = document.getElementById('quiz-modal-title');
  const modalAnswer = document.getElementById('quiz-modal-answer');
  const modalPoints = document.getElementById('quiz-modal-points');
  const modalFact = document.getElementById('quiz-modal-fact');
  const nextBtn = document.getElementById('quiz-next-btn');

  function getRandomPhysicist() {
    const available = QUIZ_PHYSICISTS.filter(p => !quizAnsweredIds.includes(p.id));
    return available.length === 0 ? null : available[Math.floor(Math.random() * available.length)];
  }

  function normalizeAnswer(answer) {
    return answer.toLowerCase().replace(/[^a-z\s]/g, '').trim().split(/\s+/).filter(w => !['dr','sir','professor','prof','mr','mrs','ms'].includes(w)).join(' ');
  }

  function checkAnswer(guess) {
    const g = normalizeAnswer(guess);
    const n = normalizeAnswer(quizCurrentPhysicist.name);
    const parts = n.split(' ');
    const last = parts[parts.length - 1];
    return g === n || g === last || (g.includes(n) || g.includes(last));
  }

  function updateQuizUI() {
    clueText.textContent = `"${quizCurrentPhysicist.clues[quizCurrentClueIndex]}"`;
    clueNum.textContent = quizCurrentClueIndex + 1;
    clueTotal.textContent = quizCurrentPhysicist.clues.length;
    clueDots.innerHTML = '';
    for (let i = 0; i < quizCurrentPhysicist.clues.length; i++) {
      const dot = document.createElement('div');
      dot.className = 'quiz-clue-dot' + (i <= quizCurrentClueIndex ? ' active' : '');
      clueDots.appendChild(dot);
    }
    const pts = QUIZ_POINTS_PER_CLUE[Math.min(quizCurrentClueIndex, QUIZ_POINTS_PER_CLUE.length - 1)];
    potentialPoints.textContent = pts;
    if (quizCurrentClueIndex < quizCurrentPhysicist.clues.length - 1) {
      hintBtn.style.display = 'inline-flex';
      hintCost.textContent = `-${pts - QUIZ_POINTS_PER_CLUE[quizCurrentClueIndex + 1]}`;
    } else hintBtn.style.display = 'none';
    scoreEl.textContent = quizScore;
    answeredEl.textContent = quizQuestionsAnswered;
    attemptedEl.textContent = quizAnsweredIds.length;
    totalEl.textContent = QUIZ_PHYSICISTS.length;
    if (quizStreak > 1) { streakContainer.style.display = 'inline-flex'; streakEl.textContent = quizStreak; }
    else streakContainer.style.display = 'none';
    clueCard.classList.remove('fade-in');
    void clueCard.offsetWidth;
    clueCard.classList.add('fade-in');
  }

  function showQuizResult(isCorrect, points) {
    modalIcon.textContent = isCorrect ? '✓' : '✗';
    modalIcon.className = 'quiz-modal-icon ' + (isCorrect ? 'correct' : 'wrong');
    modalTitle.textContent = isCorrect ? 'Brilliant!' : 'Not quite...';
    modalAnswer.textContent = quizCurrentPhysicist.name;
    modalPoints.textContent = isCorrect ? `+${points} points` : 'No points';
    modalPoints.style.display = isCorrect ? 'inline-block' : 'none';
    modalFact.textContent = quizCurrentPhysicist.fact;
    nextBtn.textContent = quizAnsweredIds.length >= QUIZ_PHYSICISTS.length ? '🔄 Play Again' : 'Next Physicist ➜';
    modal.classList.add('active');
  }

  function handleQuizGuess() {
    const guess = guessInput.value.trim();
    if (!guess) return;
    const isCorrect = checkAnswer(guess);
    const points = isCorrect ? QUIZ_POINTS_PER_CLUE[Math.min(quizCurrentClueIndex, QUIZ_POINTS_PER_CLUE.length - 1)] : 0;
    if (isCorrect) { quizScore += points; quizStreak++; } else quizStreak = 0;
    quizQuestionsAnswered++;
    quizAnsweredIds.push(quizCurrentPhysicist.id);
    guessInput.value = '';
    showQuizResult(isCorrect, points);
  }

  function handleQuizNext() {
    modal.classList.remove('active');
    if (quizAnsweredIds.length >= QUIZ_PHYSICISTS.length) {
      quizScore = 0; quizStreak = 0; quizQuestionsAnswered = 0; quizAnsweredIds = [];
    }
    quizCurrentPhysicist = getRandomPhysicist();
    quizCurrentClueIndex = 0;
    updateQuizUI();
    guessInput.focus();
  }

  submitBtn.onclick = handleQuizGuess;
  guessInput.onkeypress = (e) => { if (e.key === 'Enter') handleQuizGuess(); };
  hintBtn.onclick = () => {
    if (quizCurrentClueIndex < quizCurrentPhysicist.clues.length - 1) {
      quizCurrentClueIndex++;
      updateQuizUI();
    }
  };
  skipBtn.onclick = () => {
    quizStreak = 0;
    quizQuestionsAnswered++;
    quizAnsweredIds.push(quizCurrentPhysicist.id);
    showQuizResult(false, 0);
  };
  nextBtn.onclick = handleQuizNext;

  quizCurrentPhysicist = getRandomPhysicist();
  updateQuizUI();
  guessInput.focus();
}
