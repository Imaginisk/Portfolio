const get = id => document.getElementById(id);
get("theme").onclick = () => {
  const light = document.body.classList.toggle("light");
  get("theme").setAttribute("aria-pressed", light);
  get("theme").textContent = light ? "☾" : "☼";
};

const scenes = [
  ["01_sleeping", "Lyria acorrentada"],
  ["02_no_response", "Lyria de olhos fechados"],
  ["03_release", "Uma algema se abre"],
  ["04_head_up", "Lyria livre das correntes"],
  ["05_awake", "Lyria desperta na prisão"]
];
let index = scenes.length - 1;
function changeScene(step) {
  index = (index + step + scenes.length) % scenes.length;
  get("scene").src = "imagens/" + scenes[index][0] + ".webp";
  get("scene").alt = scenes[index][1];
  document.querySelector("output").value = "0" + (index + 1) + " / 05";
}
get("next").onclick = () => changeScene(1);
get("prev").onclick = () => changeScene(-1);

const dialog = document.querySelector("dialog");
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const directions = {ArrowRight:[1,0], ArrowLeft:[-1,0], ArrowDown:[0,1], ArrowUp:[0,-1]};
let snake, food, direction, pending, timer, touch;
function draw() {
  ctx.fillStyle = "#121e32";
  ctx.fillRect(0,0,400,400);
  function square([x,y], color) {
    ctx.fillStyle = color;
    ctx.fillRect(x*20+1,y*20+1,18,18);
  }
  if (food) square(food, "#ff987e");
  snake.forEach((cell,i) => square(cell,i ? "#50cd99" : "#bcffd6"));
  get("score").textContent = "Pontos: " + (snake.length - 3);
}
function reset() {
  snake = [[9,10],[8,10],[7,10]];
  food = [14,10];
  pending = direction = directions.ArrowRight;
  draw();
}
function stop() {
  clearInterval(timer);
  timer = null;
  get("start").hidden = false;
}
function tick() {
  direction = pending;
  const x = snake[0][0] + direction[0], y = snake[0][1] + direction[1];
  const eat = x === food[0] && y === food[1];
  if (!eat) snake.pop();
  if (x<0 || y<0 || x>=20 || y>=20 || snake.some(([a,b]) => a===x && b===y)) {
    stop();
    get("score").textContent += " · Fim de jogo";
    return;
  }
  snake.unshift([x,y]);
  if (eat) {
    const free = [];
    for(let i=0;i<400;i++) {
      if (!snake.some(([a,b]) => a+b*20===i)) free.push([i%20,Math.floor(i/20)]);
    }
    food = free[Math.floor(Math.random()*free.length)];
  }
  draw();
  if (!food) {
    stop();
    get("score").textContent += " · Vitória!";
  }
}
get("play").onclick = () => {
  reset();
  get("start").textContent = "Começar";
  dialog.showModal();
};
dialog.onclose = stop;
get("start").onclick = () => {
  stop();
  reset();
  get("start").textContent = "Jogar novamente";
  get("start").hidden = true;
  dialog.querySelector("button").focus();
  timer = setInterval(tick,160);
};
function turn([x,y]) {
  if (timer && x*direction[0]+y*direction[1]===0) pending = [x,y];
}
dialog.onkeydown = event => {
  if (Object.hasOwn(directions,event.key)) {
    event.preventDefault();
    turn(directions[event.key]);
  }
};
canvas.onpointerdown = event => {
  canvas.setPointerCapture(event.pointerId);
  touch = event;
};
canvas.onpointerup = event => {
  if (!touch) return;
  const x = event.clientX-touch.clientX, y = event.clientY-touch.clientY;
  if (Math.max(Math.abs(x),Math.abs(y))>8)
    turn(Math.abs(x)>Math.abs(y) ? [Math.sign(x),0] : [0,Math.sign(y)]);
  touch = null;
};
