function buildUpgradeSvg(effect, tone) {
  const shapes = {
    paddleSize: `<rect x="112" y="12" width="16" height="56" rx="8" fill="${tone}"/><path d="M96 22l8-10 8 10M96 58l8 10 8-10" stroke="#f4f4f5" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
    ballSpeed: `<line x1="55" y1="30" x2="105" y2="30" stroke="${tone}" stroke-width="3" stroke-linecap="round"/><line x1="40" y1="40" x2="100" y2="40" stroke="${tone}" stroke-width="3" stroke-linecap="round"/><line x1="65" y1="50" x2="108" y2="50" stroke="${tone}" stroke-width="3" stroke-linecap="round"/><circle cx="140" cy="40" r="16" fill="#f4f4f5"/>`,
    moneyBonus: `<circle cx="98" cy="40" r="20" fill="${tone}33" stroke="${tone}" stroke-width="2.5"/><text x="98" y="46" font-family="sans-serif" font-size="20" font-weight="800" fill="${tone}" text-anchor="middle">$</text><circle cx="142" cy="40" r="20" fill="${tone}33" stroke="${tone}" stroke-width="2.5"/><text x="142" y="46" font-family="sans-serif" font-size="20" font-weight="800" fill="${tone}" text-anchor="middle">$</text>`,
    cpuSlow: `<rect x="148" y="16" width="12" height="48" rx="6" fill="${tone}"/><path d="M70 40h45m-10-8l10 8-10 8" stroke="#a1a1aa" stroke-width="2.5" fill="none" stroke-dasharray="4 4"/>`,
    ballSize: `<circle cx="82" cy="40" r="8" fill="none" stroke="#71717a" stroke-width="2" stroke-dasharray="3 3"/><circle cx="144" cy="40" r="24" fill="${tone}"/>`,
    keySpeed: `<rect x="92" y="16" width="12" height="48" rx="6" fill="${tone}"/><path d="M135 16l-14 24h14l-8 24 22-30h-14z" fill="#fef08a"/>`,
    paddleBoost: `<rect x="82" y="16" width="12" height="48" rx="6" fill="#f4f4f5"/><path d="M110 40l14-14 4 12 14-4-10 12 10 12-14-4-4 12z" fill="${tone}"/><circle cx="158" cy="40" r="10" fill="#f4f4f5"/>`,
    master: `<path d="M84 52l8-24 28 14 28-14 8 24z" fill="${tone}"/><circle cx="92" cy="24" r="4" fill="#fef08a"/><circle cx="120" cy="36" r="4" fill="#fef08a"/><circle cx="148" cy="24" r="4" fill="#fef08a"/>`
  };
  const inner = shapes[effect] || shapes.paddleSize;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="80" viewBox="0 0 240 80"><rect width="240" height="80" fill="#121215"/>${inner}</svg>`)}`;
}

const UPGRADE_CATALOG = [
  { id: 1, name: "Paleta XL", price: 10, description: "Aumenta la altura de tu paleta en +30 px de forma permanente.", effect: "paddleSize", value: 30, tone: "#14b8a6" },
  { id: 2, name: "Turbo Bola", price: 20, description: "Aumenta la velocidad base de la bola en +15%.", effect: "ballSpeed", value: 1.15, tone: "#3b82f6" },
  { id: 3, name: "Doble Recompensa", price: 30, description: "Ganas +$10 adicionales por cada punto anotado.", effect: "moneyBonus", value: 10, tone: "#f59e0b" },
  { id: 4, name: "CPU Lenta", price: 35, description: "Reduce la velocidad de reacción de la paleta rival.", effect: "cpuSlow", value: 0.025, tone: "#ec4899" },
  { id: 5, name: "Bola Gigante", price: 30, description: "Aumenta el tamaño de la bola para golpear más fácil.", effect: "ballSize", value: 6, tone: "#8b5cf6" },
  { id: 6, name: "Paleta Ultra", price: 45, description: "Aumenta la altura de tu paleta en +45 px adicionales.", effect: "paddleSize", value: 45, tone: "#10b981" },
  { id: 7, name: "Paleta Relámpago", price: 40, description: "Aumenta la velocidad al mover la paleta con el teclado.", effect: "keySpeed", value: 16, tone: "#06b6d4" },
  { id: 8, name: "Impacto Crítico", price: 55, description: "Los rebotes en tu paleta aceleran más la bola.", effect: "paddleBoost", value: 0.06, tone: "#f97316" },
  { id: 9, name: "Fiebre Dorada", price: 60, description: "Ganas +$20 adicionales por cada punto anotado.", effect: "moneyBonus", value: 20, tone: "#eab308" },
  { id: 10, name: "Maestro Arcade", price: 100, description: "+$30 por punto y +25 px de altura de paleta.", effect: "master", value: 30, tone: "#2dd4bf" }
].map((item) => ({
  ...item,
  image: buildUpgradeSvg(item.effect, item.tone)
}));

const productGrid = document.getElementById("productGrid");
const productCounter = document.getElementById("productCounter");
const scrollSentinel = document.getElementById("scrollSentinel");
const endMessage = document.getElementById("endMessage");
const playerMoneyEl = document.getElementById("playerMoney");

let playerMoney = 0;
const ownedUpgrades = new Set();

// Permanent Pong stats modified by upgrades
const pongStats = {
  paddleHeight: 100,
  ballSize: 16,
  ballSpeedMult: 1,
  cpuTracking: 0.085,
  keyStep: 28,
  paddleBounceBoost: 1.03,
  moneyPerPoint: 10
};

function updateMoneyDisplay() {
  if (playerMoneyEl) {
    playerMoneyEl.textContent = `$${playerMoney}`;
  }
}

function applyUpgrade(upgrade) {
  switch (upgrade.effect) {
    case "paddleSize":
      pongStats.paddleHeight += upgrade.value;
      break;
    case "ballSpeed":
      pongStats.ballSpeedMult *= upgrade.value;
      break;
    case "moneyBonus":
      pongStats.moneyPerPoint += upgrade.value;
      break;
    case "cpuSlow":
      pongStats.cpuTracking = Math.max(0.03, pongStats.cpuTracking - upgrade.value);
      break;
    case "ballSize":
      pongStats.ballSize += upgrade.value;
      break;
    case "keySpeed":
      pongStats.keyStep += upgrade.value;
      break;
    case "paddleBoost":
      pongStats.paddleBounceBoost += upgrade.value;
      break;
    case "master":
      pongStats.moneyPerPoint += upgrade.value;
      pongStats.paddleHeight += 25;
      break;
  }
  window.dispatchEvent(new CustomEvent("pong-stats-updated"));
}

function createUpgradeCard(upgrade) {
  const card = document.createElement("article");
  card.className = "product-card fade-in";
  card.innerHTML = `
    <img class="product-image" src="${upgrade.image}" alt="${upgrade.name}" loading="lazy" />
    <div class="product-body">
      <h3 class="product-title">${upgrade.name}</h3>
      <p class="product-description">${upgrade.description}</p>
      <div class="product-footer">
        <span class="product-price">$${upgrade.price}</span>
        <button class="add-to-cart-btn" type="button">Comprar</button>
      </div>
    </div>
  `;

  const btn = card.querySelector(".add-to-cart-btn");
  btn.addEventListener("click", () => {
    if (ownedUpgrades.has(upgrade.id)) return;
    if (playerMoney < upgrade.price) {
      const prev = btn.textContent;
      btn.textContent = "Sin saldo";
      setTimeout(() => {
        if (!ownedUpgrades.has(upgrade.id)) btn.textContent = prev;
      }, 700);
      return;
    }

    playerMoney -= upgrade.price;
    updateMoneyDisplay();
    ownedUpgrades.add(upgrade.id);
    applyUpgrade(upgrade);
    btn.textContent = "Adquirida";
    btn.classList.add("is-owned");
    btn.disabled = true;
  });

  return card;
}

UPGRADE_CATALOG.forEach((upgrade) => {
  productGrid.appendChild(createUpgradeCard(upgrade));
});
productCounter.textContent = `Mostrando ${UPGRADE_CATALOG.length} mejoras disponibles`;
if (scrollSentinel) scrollSentinel.remove();
if (endMessage) endMessage.classList.add("hidden");

// --- Pong Game ---
(function initPong() {
  const toggleBtn = document.getElementById("pongToggleBtn");
  if (!toggleBtn) return;

  const PADDLE_WIDTH = 14;
  const PADDLE_MARGIN = 24;

  const COLLIDABLE_SELECTOR = [
    ".product-card",
    ".nav-link",
    ".brand",
    ".icon-btn",
    ".intro-band h1",
    ".intro-band p",
    "#catalog-title",
    "#productCounter",
    ".site-footer p"
  ].join(", ");

  let isRunning = false;
  let rafId = null;
  let overlay = null;
  let leftPaddleEl = null;
  let rightPaddleEl = null;
  let ballEl = null;
  let scoreEl = null;

  let playerScore = 0;
  let cpuScore = 0;
  let leftY = 200;
  let rightY = 200;
  let ballX = 300;
  let ballY = 300;
  let vx = 8.5;
  let vy = 6.2;
  let lastHitEl = null;
  let lastHitTime = 0;

  function syncVisualSizes() {
    if (leftPaddleEl) leftPaddleEl.style.height = `${pongStats.paddleHeight}px`;
    if (ballEl) {
      ballEl.style.width = `${pongStats.ballSize}px`;
      ballEl.style.height = `${pongStats.ballSize}px`;
    }
  }

  window.addEventListener("pong-stats-updated", syncVisualSizes);

  function resetBall(direction = 1) {
    ballX = window.innerWidth / 2;
    ballY = window.innerHeight / 2;
    const angle = (Math.random() - 0.5) * 0.9;
    const speed = 9.5 * pongStats.ballSpeedMult;
    vx = Math.cos(angle) * speed * direction;
    vy = Math.sin(angle) * speed;
    if (Math.abs(vy) < 2.5) vy = vy >= 0 ? 3.2 : -3.2;
  }

  function createOverlay() {
    overlay = document.createElement("div");
    overlay.className = "pong-overlay";

    scoreEl = document.createElement("div");
    scoreEl.className = "pong-scoreboard";
    scoreEl.textContent = "0 : 0";

    leftPaddleEl = document.createElement("div");
    leftPaddleEl.className = "pong-paddle";

    rightPaddleEl = document.createElement("div");
    rightPaddleEl.className = "pong-paddle";

    ballEl = document.createElement("div");
    ballEl.className = "pong-ball";

    overlay.append(scoreEl, leftPaddleEl, rightPaddleEl, ballEl);
    document.body.appendChild(overlay);
    syncVisualSizes();
  }

  function updateScore() {
    if (scoreEl) {
      scoreEl.textContent = `${playerScore} : ${cpuScore}`;
    }
  }

  function highlightElement(el) {
    el.classList.add("pong-hit");
    setTimeout(() => el.classList.remove("pong-hit"), 180);
  }

  function checkElementCollisions(now, ballRadius) {
    const elements = document.querySelectorAll(COLLIDABLE_SELECTOR);
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (
        rect.width === 0 ||
        rect.height === 0 ||
        rect.bottom < 0 ||
        rect.top > window.innerHeight ||
        rect.right < 0 ||
        rect.left > window.innerWidth
      ) {
        continue;
      }

      const closestX = Math.max(rect.left, Math.min(ballX, rect.right));
      const closestY = Math.max(rect.top, Math.min(ballY, rect.bottom));
      const dx = ballX - closestX;
      const dy = ballY - closestY;

      if (dx * dx + dy * dy <= ballRadius * ballRadius) {
        if (el === lastHitEl && now - lastHitTime < 140) continue;
        lastHitEl = el;
        lastHitTime = now;

        const overlapLeft = Math.abs(ballX + ballRadius - rect.left);
        const overlapRight = Math.abs(rect.right - (ballX - ballRadius));
        const overlapTop = Math.abs(ballY + ballRadius - rect.top);
        const overlapBottom = Math.abs(rect.bottom - (ballY - ballRadius));
        const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

        if (minOverlap === overlapLeft) {
          ballX = rect.left - ballRadius - 1;
          vx = -Math.abs(vx);
        } else if (minOverlap === overlapRight) {
          ballX = rect.right + ballRadius + 1;
          vx = Math.abs(vx);
        } else if (minOverlap === overlapTop) {
          ballY = rect.top - ballRadius - 1;
          vy = -Math.abs(vy);
        } else {
          ballY = rect.bottom + ballRadius + 1;
          vy = Math.abs(vy);
        }

        highlightElement(el);
        break;
      }
    }
  }

  function onMouseMove(e) {
    leftY = Math.max(0, Math.min(window.innerHeight - pongStats.paddleHeight, e.clientY - pongStats.paddleHeight / 2));
  }

  function onKeyDown(e) {
    if (!isRunning) return;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      leftY = Math.max(0, leftY - pongStats.keyStep);
    } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
      leftY = Math.min(window.innerHeight - pongStats.paddleHeight, leftY + pongStats.keyStep);
    }
  }

  function step(now) {
    if (!isRunning) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const ballRadius = pongStats.ballSize / 2;
    const playerPaddleH = pongStats.paddleHeight;
    const cpuPaddleH = 100;

    ballX += vx;
    ballY += vy;

    if (ballY - ballRadius <= 0) {
      ballY = ballRadius;
      vy = Math.abs(vy);
    } else if (ballY + ballRadius >= h) {
      ballY = h - ballRadius;
      vy = -Math.abs(vy);
    }

    const targetRightY = ballY - cpuPaddleH / 2;
    rightY += (targetRightY - rightY) * pongStats.cpuTracking;
    rightY = Math.max(0, Math.min(h - cpuPaddleH, rightY));

    const leftPaddleRight = PADDLE_MARGIN + PADDLE_WIDTH;
    if (
      vx < 0 &&
      ballX - ballRadius <= leftPaddleRight &&
      ballX + ballRadius >= PADDLE_MARGIN &&
      ballY >= leftY &&
      ballY <= leftY + playerPaddleH
    ) {
      ballX = leftPaddleRight + ballRadius;
      vx = Math.abs(vx) * pongStats.paddleBounceBoost;
      const offset = (ballY - (leftY + playerPaddleH / 2)) / (playerPaddleH / 2);
      vy += offset * 2.2;
    }

    const rightPaddleLeft = w - PADDLE_MARGIN - PADDLE_WIDTH;
    if (
      vx > 0 &&
      ballX + ballRadius >= rightPaddleLeft &&
      ballX - ballRadius <= w - PADDLE_MARGIN &&
      ballY >= rightY &&
      ballY <= rightY + cpuPaddleH
    ) {
      ballX = rightPaddleLeft - ballRadius;
      vx = -Math.abs(vx) * 1.03;
      const offset = (ballY - (rightY + cpuPaddleH / 2)) / (cpuPaddleH / 2);
      vy += offset * 2.2;
    }

    checkElementCollisions(now, ballRadius);

  function spawnEdgeRays(side, yPos) {
    const container = document.createElement("div");
    container.className = `pong-edge-flash is-${side}`;
    container.style.top = `${Math.max(0, Math.min(window.innerHeight, yPos))}px`;
    if (side === "left") {
      container.style.left = "0px";
    } else {
      container.style.left = `${window.innerWidth}px`;
    }

    const baseAngle = side === "left" ? 0 : 180;
    const angles = [-42, -24, -10, 0, 12, 26, 44];

    angles.forEach((offset) => {
      const ray = document.createElement("span");
      ray.className = "pong-light-ray";
      const length = 180 + Math.random() * 180;
      const thickness = 10 + Math.random() * 18;
      ray.style.width = `${length}px`;
      ray.style.height = `${thickness}px`;
      ray.style.marginTop = `${-thickness / 2}px`;
      ray.style.setProperty("--ray-angle", `${baseAngle + offset + (Math.random() * 6 - 3)}deg`);
      container.appendChild(ray);
    });

    document.body.appendChild(container);
    setTimeout(() => container.remove(), 600);
  }

    if (ballX + ballRadius < 0) {
      cpuScore += 1;
      updateScore();
      spawnEdgeRays("left", ballY);
      resetBall(1);
    } else if (ballX - ballRadius > w) {
      playerScore += 1;
      playerMoney += pongStats.moneyPerPoint;
      updateMoneyDisplay();
      updateScore();
      if (scoreEl) {
        scoreEl.classList.remove("is-scoring");
        void scoreEl.offsetWidth;
        scoreEl.classList.add("is-scoring");
      }
      spawnEdgeRays("right", ballY);

      if (playerMoneyEl) {
        const moneyRect = playerMoneyEl.getBoundingClientRect();
        const popup = document.createElement("div");
        popup.className = "pong-score-popup";
        popup.textContent = `+$${pongStats.moneyPerPoint}`;
        popup.style.left = `${moneyRect.left + moneyRect.width / 2}px`;
        popup.style.top = `${moneyRect.bottom + 4}px`;
        document.body.appendChild(popup);
        popup.addEventListener("animationend", () => popup.remove(), { once: true });
      }
      resetBall(-1);
    }

    leftPaddleEl.style.transform = `translate3d(${PADDLE_MARGIN}px, ${leftY}px, 0)`;
    rightPaddleEl.style.transform = `translate3d(${rightPaddleLeft}px, ${rightY}px, 0)`;
    ballEl.style.transform = `translate3d(${ballX - ballRadius}px, ${ballY - ballRadius}px, 0)`;

    rafId = requestAnimationFrame(step);
  }

  function startPong() {
    if (isRunning) return;
    isRunning = true;
    playerScore = 0;
    cpuScore = 0;
    leftY = window.innerHeight / 2 - pongStats.paddleHeight / 2;
    rightY = window.innerHeight / 2 - 50;
    createOverlay();
    resetBall(Math.random() < 0.5 ? 1 : -1);
    toggleBtn.textContent = "Detener Pong";
    toggleBtn.classList.add("is-active");
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("keydown", onKeyDown);
    rafId = requestAnimationFrame(step);
  }

  function stopPong() {
    if (!isRunning) return;
    isRunning = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    if (overlay) {
      overlay.remove();
      overlay = null;
    }
    toggleBtn.textContent = "Jugar Pong";
    toggleBtn.classList.remove("is-active");
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("keydown", onKeyDown);
  }

  toggleBtn.addEventListener("click", () => {
    if (isRunning) {
      stopPong();
    } else {
      startPong();
    }
  });
})();
