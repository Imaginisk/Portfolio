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
    // Preferences are optional when browser storage is disabled.
  }
}

const themeButton = get("theme");
function setTheme(theme) {
  const isLight = theme === "light";
  document.documentElement.dataset.theme = isLight ? "light" : "dark";
  themeButton.setAttribute("aria-pressed", String(isLight));
  themeButton.firstElementChild.textContent = isLight ? "☾" : "☼";
  document.querySelector('meta[name="theme-color"]').content = isLight ? "#edf4f8" : "#08131f";
}

setTheme(readPreference("imaginisk-theme"));
themeButton.hidden = false;
themeButton.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  savePreference("imaginisk-theme", theme);
});

const filters = get("project-filters");
const filterButtons = Array.from(filters.querySelectorAll("[data-filter]"));
const projects = Array.from(get("project-grid").querySelectorAll("[data-category]"));

function filterProjects(category, announce = true) {
  let visible = 0;
  for (const project of projects) {
    const included = category === "all" || project.dataset.category === category;
    project.hidden = !included;
    if (included) visible++;
  }
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === category));
  }
  if (announce) {
    const total = visible === 1 ? "1 projeto exibido" : visible + " projetos exibidos";
    get("filter-status").textContent = total;
  }
}

filters.hidden = false;
for (const button of filterButtons) {
  button.addEventListener("click", () => filterProjects(button.dataset.filter));
}

function showLinkedProject(anchor) {
  const project = get(anchor.slice(1));
  if (project && project.matches("[data-category]") && project.hidden) {
    filterProjects(project.dataset.category, false);
  }
}

for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener("click", () => showLinkedProject(link.hash));
}
window.addEventListener("hashchange", () => showLinkedProject(location.hash));

const mainLinks = [...document.querySelectorAll(".topbar nav a")];
const currentSection = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const link of mainLinks) {
      if (link.hash === "#" + entry.target.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
}, { rootMargin: "-20% 0px -65% 0px" });

for (const link of mainLinks) currentSection.observe(get(link.hash.slice(1)));
currentSection.observe(get("inicio"));

const gallery = get("art-gallery");
const scenes = [
  ["01_sleeping", "Lyria presa por correntes"],
  ["02_no_response", "Lyria de olhos fechados"],
  ["03_release", "Uma algema se abre"],
  ["04_head_up", "Lyria se apoia na parede"],
  ["05_awake", "Lyria observa a saída da cela"]
];
let sceneIndex = 0;
let dialogTrigger;

function changeScene(step) {
  sceneIndex = (sceneIndex + step + scenes.length) % scenes.length;
  const [file, description] = scenes[sceneIndex];
  const scene = get("scene");
  scene.src = "imagens/" + file + ".webp";
  scene.alt = description;
  get("scene-caption").textContent = description;
  get("scene-count").value = `${sceneIndex + 1} / ${scenes.length}`;
}

for (const link of document.querySelectorAll("[data-dialog]")) {
  link.addEventListener("click", event => {
    event.preventDefault();
    dialogTrigger = link;
    const dialog = get(link.dataset.dialog);
    dialog.showModal();
    if (link.hasAttribute("data-play-video")) {
      dialog.querySelector("video").play().catch(() => {});
    }
  });
}

for (const button of document.querySelectorAll("[data-next-dialog]")) {
  button.addEventListener("click", () => {
    button.closest("dialog").close();
    get(button.dataset.nextDialog).showModal();
  });
}

for (const dialog of document.querySelectorAll(".project-dialog")) {
  dialog.addEventListener("close", () => {
    dialog.querySelector("video")?.pause();
    if (!document.querySelector(".project-dialog[open]")) dialogTrigger?.focus();
  });
}

get("next").addEventListener("click", () => changeScene(1));
get("prev").addEventListener("click", () => changeScene(-1));
gallery.addEventListener("keydown", event => {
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

get("play").hidden = false;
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
