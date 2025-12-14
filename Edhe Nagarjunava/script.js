const bgm = document.getElementById("bgm");
const effect = document.getElementById("effect");

bgm.volume = 0.5;
effect.volume = 0.9;

// Start BGM on first user interaction
document.addEventListener("click", () => {
  if (bgm.paused) bgm.play().catch(() => {});
}, { once: true });

// Effect sound
function playEffect() {
  effect.currentTime = 0;
  effect.play().catch(() => {});
}

const startScreen = document.getElementById("startScreen");
const startBtn = document.getElementById("startBtn");

const game = document.getElementById("game");
const player = document.getElementById("player");
const hint = document.getElementById("hint");
const scoreDisplay = document.getElementById("score");
const fadeScreen = document.getElementById("fadeScreen");

let started = false;
let gameEnded = false;

let gravity = 0.6;
let lift = -10;
let velocity = 0;
let playerY = window.innerHeight / 2;

let speed = 3;
let obstacles = [];

let score = 0;
let scoreInterval = null;

function startGame() {
  if (started) return;

  started = true;
  hint.style.display = "none";
  startScreen.style.display = "none";

  scoreInterval = setInterval(() => {
    if (gameEnded) return;

    score++;
    scoreDisplay.textContent = "Score: " + score;

    // 🏆 WIN CONDITION
    if (score >= 10) {
      gameEnded = true;
      clearInterval(scoreInterval);
      endWithFade();
    }
  }, 1000);

  velocity = lift;
  playEffect();
}

startBtn.addEventListener("click", startGame);

document.addEventListener("click", () => {
  if (started && !gameEnded) {
    velocity = lift;
    playEffect();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.code === "Space") startGame();
});

// Collision detection
function hit(a, b) {
  const r1 = a.getBoundingClientRect();
  const r2 = b.getBoundingClientRect();
  return !(
    r1.right < r2.left ||
    r1.left > r2.right ||
    r1.bottom < r2.top ||
    r1.top > r2.bottom
  );
}

// Shake effect
function shake(element, duration = 300, intensity = 10) {
  const start = Date.now();
  const originalStyle = element.style.cssText;

  function animate() {
    if (Date.now() - start < duration) {
      const x = (Math.random() - 0.5) * intensity;
      const y = (Math.random() - 0.5) * intensity;
      element.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(animate);
    } else {
      element.style.cssText = originalStyle;
    }
  }
  animate();
}

// Game loop
function loop() {
  if (started && !gameEnded) {
    velocity += gravity;
    playerY += velocity;

    if (playerY < 0) playerY = 0;
    if (playerY > window.innerHeight - 80)
      playerY = window.innerHeight - 80;

    player.style.top = playerY + "px";

    obstacles.forEach((o, i) => {
      o.x -= speed;
      o.top.style.left = o.x + "px";
      o.bottom.style.left = o.x + "px";

      if (o.isRajini && (hit(player, o.top) || hit(player, o.bottom))) {
        gameEnded = true;
        clearInterval(scoreInterval);
        shake(player, 300, 15);

        setTimeout(() => {
          window.location.href = `gameover.html?score=${score}`;
        }, 300);
      }

      if (o.x < -100) {
        o.top.remove();
        o.bottom.remove();
        obstacles.splice(i, 1);
      }
    });
  }

  requestAnimationFrame(loop);
}

// Create obstacle
function createObstacle() {
  const gap = 220;
  const topHeight = Math.random() * 200 + 100;

  const top = document.createElement("div");
  top.className = "obstacle top";
  top.style.height = topHeight + "px";
  top.style.left = window.innerWidth + "px";

  const bottom = document.createElement("div");
  bottom.className = "obstacle bottom";
  bottom.style.height =
    window.innerHeight - topHeight - gap + "px";
  bottom.style.left = window.innerWidth + "px";

  game.appendChild(top);
  game.appendChild(bottom);

  const isRajini = Math.random() < 0.5;
  if (isRajini) {
    top.classList.add("rajini");
    bottom.classList.add("rajini");
  }

  obstacles.push({ top, bottom, x: window.innerWidth, isRajini });
}

setInterval(() => {
  if (started && !gameEnded) createObstacle();
}, 1800);

function endWithFade() {
  if (bgm) bgm.pause();

  setTimeout(() => {
    window.location.href = "win.html";
  }, 500);
}


loop();
