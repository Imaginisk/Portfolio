const get = id => document.getElementById(id);

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The site can run when the browser disables local storage.
  }
}

const themeButton = get("theme");
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  themeButton.setAttribute("aria-pressed", String(dark));
  themeButton.firstElementChild.textContent = dark ? "☼" : "☾";
}

applyTheme(readPreference("portfolio-theme") === "dark");
themeButton.addEventListener("click", () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  applyTheme(dark);
  savePreference("portfolio-theme", dark ? "dark" : "light");
});

const caseDialog = get("case-lyria");
const scenes = [
  ["01_sleeping", "Lyria presa por correntes"],
  ["02_no_response", "Lyria de olhos fechados"],
  ["03_release", "Uma algema se abre"],
  ["04_head_up", "Lyria livre das correntes"],
  ["05_awake", "Lyria desperta na prisão"]
];
let sceneIndex = 0;

function changeScene(step) {
  sceneIndex = (sceneIndex + step + scenes.length) % scenes.length;
  const [file, description] = scenes[sceneIndex];
  const scene = get("scene");
  scene.src = "imagens/" + file + ".webp";
  scene.alt = description;
  get("scene-count").value = `${sceneIndex + 1} de ${scenes.length}`;
}

get("open-lyria").addEventListener("click", () => caseDialog.showModal());
get("next").addEventListener("click", () => changeScene(1));
get("prev").addEventListener("click", () => changeScene(-1));
caseDialog.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") changeScene(-1);
  if (event.key === "ArrowRight") changeScene(1);
});

const game = get("snake-game");
const canvas = game.querySelector("canvas");
const ctx = canvas.getContext("2d");
const score = get("score");
const start = get("start");
const closeGame = game.querySelector(".icon-button");
const gridSize = 20;
const cellSize = canvas.width / gridSize;
const directions = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1]
};
let snake, food, direction, pendingDirection, timer, gesture;
let bestScore = Number(readPreference("portfolio-snake-record")) || 0;

function paintCell([x, y], color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * cellSize + 1, y * cellSize + 1, cellSize - 2, cellSize - 2);
}

function drawBoard() {
  ctx.fillStyle = "#101c31";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#20334c";
  ctx.beginPath();
  for (let line = cellSize; line < canvas.width; line += cellSize) {
    ctx.moveTo(line, 0);
    ctx.lineTo(line, canvas.height);
    ctx.moveTo(0, line);
    ctx.lineTo(canvas.width, line);
  }
  ctx.stroke();
  if (food) paintCell(food, "#fb9469");
  snake.forEach((cell, index) => paintCell(cell, index ? "#71bdff" : "#c0e6ff"));
}

function updateScore(result = "") {
  const points = snake.length - 3;
  if (points > bestScore) {
    bestScore = points;
    savePreference("portfolio-snake-record", bestScore);
  }
  score.textContent = `Pontos: ${points} · Recorde: ${bestScore}${result}`;
}

function resetGame() {
  snake = [[9, 10], [8, 10], [7, 10]];
  food = [14, 10];
  direction = pendingDirection = directions.ArrowRight;
  drawBoard();
  updateScore();
}

function stopGame() {
  clearInterval(timer);
  timer = null;
  gesture = null;
  start.hidden = false;
}

function tick() {
  direction = pendingDirection;
  const x = snake[0][0] + direction[0];
  const y = snake[0][1] + direction[1];
  const eatsFood = x === food[0] && y === food[1];
  const body = eatsFood ? snake : snake.slice(0, -1);

  if (x < 0 || y < 0 || x >= gridSize || y >= gridSize ||
      body.some(([column, row]) => column === x && row === y)) {
    stopGame();
    updateScore(" · Fim de jogo");
    return;
  }

  snake = [[x, y], ...body];
  if (eatsFood) {
    const occupied = new Set(snake.map(([column, row]) => column + row * gridSize));
    const free = [];
    for (let index = 0; index < gridSize ** 2; index++) {
      if (!occupied.has(index)) free.push([index % gridSize, Math.floor(index / gridSize)]);
    }
    food = free[Math.floor(Math.random() * free.length)];
    updateScore();
  }

  drawBoard();
  if (!food) {
    stopGame();
    updateScore(" · Vitória!");
  }
}

get("play").addEventListener("click", () => {
  stopGame();
  resetGame();
  start.textContent = "Começar";
  game.showModal();
});

game.addEventListener("close", stopGame);
// After a swipe, a touch release can reach the button without a synthesized click.
closeGame.addEventListener("touchend", event => {
  const touch = event.changedTouches[0];
  const target = document.elementFromPoint(touch.clientX, touch.clientY);
  if (closeGame.contains(target)) {
    event.preventDefault();
    game.close();
  }
}, { passive: false });

start.addEventListener("click", () => {
  resetGame();
  start.textContent = "Jogar novamente";
  start.hidden = true;
  closeGame.focus();
  timer = setInterval(tick, 160);
});

function turn([x, y]) {
  if (timer && x * direction[0] + y * direction[1] === 0) pendingDirection = [x, y];
}

game.addEventListener("keydown", event => {
  if (Object.hasOwn(directions, event.key)) {
    event.preventDefault();
    turn(directions[event.key]);
  }
});

canvas.addEventListener("pointerdown", event => {
  if (!event.isPrimary || !timer) return;
  canvas.setPointerCapture(event.pointerId);
  gesture = event;
});

canvas.addEventListener("pointerup", event => {
  if (!gesture || event.pointerId !== gesture.pointerId) return;
  const x = event.clientX - gesture.clientX;
  const y = event.clientY - gesture.clientY;
  if (Math.max(Math.abs(x), Math.abs(y)) > 8) {
    turn(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]);
  }
  gesture = null;
});

canvas.addEventListener("pointercancel", () => { gesture = null; });
