const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const messageLabel = document.getElementById('message');
const finalScoreLabel = document.getElementById('finalScore');
const restartButton = document.getElementById('restartButton');

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;
const PLAYER_WIDTH = 60;
const PLAYER_HEIGHT = 16;
const PLAYER_SPEED = 360;
const ENEMY_SIZE = 26;
const MAX_ENEMIES = 10;
const ENEMY_SPEED = 180;
const SPAWN_INTERVAL = 900;

let player = { x: GAME_WIDTH / 2 - PLAYER_WIDTH / 2, y: GAME_HEIGHT - PLAYER_HEIGHT - 24 };
let enemies = [];
let pressed = { left: false, right: false };
let score = 0;
let lastTimestamp = 0;
let lastSpawn = 0;
let running = false;

function drawRoundedRect(x, y, w, h, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function resetGame() {
  enemies = [];
  score = 0;
  lastTimestamp = 0;
  lastSpawn = 0;
  player.x = GAME_WIDTH / 2 - PLAYER_WIDTH / 2;
  running = true;
  hideOverlay();
  window.requestAnimationFrame(gameLoop);
}

function endGame() {
  running = false;
  messageLabel.textContent = 'Game Over';
  finalScoreLabel.textContent = `Score: ${Math.floor(score)}`;
  showOverlay();
}

function showOverlay() {
  overlay.classList.remove('hidden');
}

function hideOverlay() {
  overlay.classList.add('hidden');
}

function spawnEnemy() {
  const margin = ENEMY_SIZE + 12;
  enemies.push({
    x: Math.random() * (GAME_WIDTH - margin) + margin / 2,
    y: -ENEMY_SIZE,
    speed: ENEMY_SPEED + Math.random() * 120,
    angle: Math.random() * Math.PI * 2,
  });
}

function update(dt) {
  if (pressed.left) {
    player.x -= PLAYER_SPEED * dt;
  }
  if (pressed.right) {
    player.x += PLAYER_SPEED * dt;
  }
  player.x = Math.max(8, Math.min(player.x, GAME_WIDTH - PLAYER_WIDTH - 8));

  enemies.forEach((enemy) => {
    enemy.y += enemy.speed * dt;
    enemy.angle += dt * 3;
  });
  enemies = enemies.filter((enemy) => enemy.y < GAME_HEIGHT + ENEMY_SIZE);

  const spawnRate = Math.max(250, SPAWN_INTERVAL - score * 2);
  lastSpawn += dt * 1000;
  if (lastSpawn >= spawnRate && enemies.length < MAX_ENEMIES) {
    spawnEnemy();
    lastSpawn = 0;
  }

  score += dt * 60;

  enemies.forEach((enemy) => {
    const dx = enemy.x - (player.x + PLAYER_WIDTH / 2);
    const dy = enemy.y - (player.y + PLAYER_HEIGHT / 2);
    const distance = Math.hypot(dx, dy);
    if (distance < ENEMY_SIZE * 0.8 + PLAYER_HEIGHT / 2) {
      endGame();
    }
  });
}

function draw() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  gradient.addColorStop(0, '#0b1830');
  gradient.addColorStop(1, '#02050d');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  for (let i = 0; i < 120; i += 10) {
    ctx.fillStyle = `rgba(255,255,255,${(i % 20) / 50})`;
    ctx.fillRect((i * 7) % GAME_WIDTH, (i * 15) % GAME_HEIGHT, 2, 2);
  }

  ctx.fillStyle = '#66ccff';
  drawRoundedRect(player.x, player.y, PLAYER_WIDTH, PLAYER_HEIGHT, 10);
  ctx.fill();

  enemies.forEach((enemy) => {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(enemy.angle);
    ctx.fillStyle = '#fa7d1d';
    drawRoundedRect(-ENEMY_SIZE / 2, -ENEMY_SIZE / 2, ENEMY_SIZE, ENEMY_SIZE, 8);
    ctx.fill();
    ctx.restore();
  });

  ctx.fillStyle = '#e8f7ff';
  ctx.font = '18px Inter, system-ui, sans-serif';
  ctx.fillText(`Score: ${Math.floor(score)}`, 18, 32);
  ctx.fillText('Use arrow keys or A/D', 18, 56);
}

function gameLoop(timestamp) {
  if (!running) return;
  const dt = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.035) : 0;
  lastTimestamp = timestamp;
  update(dt);
  draw();
  window.requestAnimationFrame(gameLoop);
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
    pressed.left = true;
  }
  if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
    pressed.right = true;
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
    pressed.left = false;
  }
  if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
    pressed.right = false;
  }
});

restartButton.addEventListener('click', resetGame);

canvas.addEventListener('click', () => {
  if (!running) resetGame();
});

resetGame();
