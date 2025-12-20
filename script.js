/* ===============================
   MODO CLARO / ESCURO
================================ */
function modoClaro() {
  const root = document.documentElement;
  root.style.setProperty("--bg-primary", "#e5e7eb");
  root.style.setProperty("--bg-secondary", "#f3f4f6");
  root.style.setProperty("--text-color", "#000");
}

function modoNoturno() {
  const root = document.documentElement;
  root.style.setProperty("--bg-primary", "#0c1821");
  root.style.setProperty("--bg-secondary", "#040f16");
  root.style.setProperty("--text-color", "#fff");
}

/* ===============================
   PERSONAGEM
================================ */
const personagem = document.getElementById("personagem");

function funcaoSurpreso() {
  personagem.src = "imagens/SpriteSurpreso.gif";
}

function funcaoSorrir() {
  personagem.src = "imagens/SpriteSorrindo.gif";
}

function funcaoNormal() {
  personagem.src = "imagens/Sprite-0001.gif";
}

/* ===============================
   HABILIDADES
================================ */
    let descricao;

    /* Garante que o elemento exista antes de usar */
    document.addEventListener("DOMContentLoaded", () => {
      descricao = document.getElementById("descricao");
    });

    /* Texto padrão */
    function textNormal() {
      if (!descricao) return;
      descricao.innerText =
        "Passe o mouse sobre uma tecnologia para ver a descrição.";
    }

    /* Descrições */
    function descHtml() {
      if (!descricao) return;
      descricao.innerText =
        "HTML — Estruturação semântica de páginas web.";
    }

    function descCss() {
      if (!descricao) return;
      descricao.innerText =
        "CSS — Layout responsivo, animações e design moderno.";
    }

    function descJs() {
      if (!descricao) return;
      descricao.innerText =
        "JavaScript — Lógica, eventos, manipulação do DOM e interatividade.";
    }

    function descPhp() {
      if (!descricao) return;
      descricao.innerText =
        "PHP — Back-end básico e integração com servidores.";
    }
/* ===============================
   HERO TYPING EFFECT (NAME ONLY)
================================ */

const nameWrong = "Felipe Mello";
const nameCorrect = "Felipe Melo";

const nameEl = document.getElementById("typing-name");

let speed = 90;

function typeText(element, text, callback) {
  let i = 0;
  const interval = setInterval(() => {
    element.textContent += text.charAt(i);
    i++;
    if (i === text.length) {
      clearInterval(interval);
      if (callback) setTimeout(callback, 600);
    }
  }, speed);
}

function deleteText(element, callback) {
  const interval = setInterval(() => {
    element.textContent = element.textContent.slice(0, -1);
    if (element.textContent.length === 0) {
      clearInterval(interval);
      if (callback) setTimeout(callback, 400);
    }
  }, speed / 1.2);
}

function startTypingLoop() {
  nameEl.textContent = "";

  // Digita errado
  typeText(nameEl, nameWrong, () => {
    // Apaga
    deleteText(nameEl, () => {
      // Digita certo
      typeText(nameEl, nameCorrect, () => {
        // Reinicia loop
        setTimeout(startTypingLoop, 4000);
      });
    });
  });
}

window.addEventListener("load", startTypingLoop);

//Abrir e Fechar Jogo Cobrinha

function openSnake() {
  document.getElementById("snake-modal").classList.remove("hidden");
  startSnakeGame();
}

function closeSnake() {
  document.getElementById("snake-modal").classList.add("hidden");
  stopSnakeGame();
}

//Jogo da Cobrinha:

let canvas, ctx;
let box = 20;
let snake, food, direction, game;

function startSnakeGame() {
  canvas = document.getElementById("snake-canvas");
  ctx = canvas.getContext("2d");

  snake = [{ x: 10 * box, y: 10 * box }];
  direction = "RIGHT";

  food = {
    x: Math.floor(Math.random() * 19) * box,
    y: Math.floor(Math.random() * 19) * box,
  };

  document.addEventListener("keydown", changeDirection);
  game = setInterval(drawGame, 120);
}

function stopSnakeGame() {
  clearInterval(game);
  document.removeEventListener("keydown", changeDirection);
}

function changeDirection(event) {
  if (event.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  if (event.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  if (event.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
  if (event.key === "ArrowDown" && direction !== "UP") direction = "DOWN";
}

function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = i === 0 ? "#00e5ff" : "#00bcd4";
    ctx.fillRect(snake[i].x, snake[i].y, box, box);
  }

  ctx.fillStyle = "#ff5252";
  ctx.fillRect(food.x, food.y, box, box);

  let headX = snake[0].x;
  let headY = snake[0].y;

  if (direction === "LEFT") headX -= box;
  if (direction === "UP") headY -= box;
  if (direction === "RIGHT") headX += box;
  if (direction === "DOWN") headY += box;

  if (
    headX < 0 ||
    headY < 0 ||
    headX >= canvas.width ||
    headY >= canvas.height
  ) {
    return resetGame();
  }

  for (let i = 1; i < snake.length; i++) {
    if (headX === snake[i].x && headY === snake[i].y) {
      return resetGame();
    }
  }

  if (headX === food.x && headY === food.y) {
    food = {
      x: Math.floor(Math.random() * 19) * box,
      y: Math.floor(Math.random() * 19) * box,
    };
  } else {
    snake.pop();
  }

  snake.unshift({ x: headX, y: headY });
}

function resetGame() {
  clearInterval(game);
  alert("Game Over 😢");
  startSnakeGame();
}

let touchStartX = 0;
let touchStartY = 0;

const gameArea = document.getElementById("game"); 
// pode ser canvas ou div do jogo

gameArea.addEventListener("touchstart", (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
});

gameArea.addEventListener("touchend", (e) => {
  const touchEndX = e.changedTouches[0].clientX;
  const touchEndY = e.changedTouches[0].clientY;

  const diffX = touchEndX - touchStartX;
  const diffY = touchEndY - touchStartY;

  if (Math.abs(diffX) > Math.abs(diffY)) {
    if (diffX > 0) moveRight();
    else moveLeft();
  } else {
    if (diffY > 0) moveDown();
    else moveUp();
  }
});

function moveUp() {
  if (direction !== "down") direction = "up";
}

function moveDown() {
  if (direction !== "up") direction = "down";
}

function moveLeft() {
  if (direction !== "right") direction = "left";
}

function moveRight() {
  if (direction !== "left") direction = "right";
}
