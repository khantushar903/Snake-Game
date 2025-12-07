const board = document.querySelector(".board");
const startButton = document.querySelector(".btn-start");

const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".btn-restart");

const highScoreElement = document.querySelector("#high-score");
const scoreElement = document.querySelector("#score");
const timeElement = document.querySelector("#time");

const blockHeight = 30;
const blockWidth = 30;

let highScore = parseInt(localStorage.getItem("highScore")) || 0;
let score = 0;
let time = `00-00`;

highScoreElement.innerText = highScore;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let intervalID = null;
let timerIntervalID = null;
let direction = 'down';
const blocks = [];

let snake = [{ x: 1, y: 3 }];

function generateFood() {
    let x, y;
    do {
        x = Math.floor(Math.random() * rows);
        y = Math.floor(Math.random() * cols);
    } while (snake.some(seg => seg.x === x && seg.y === y));
    return { x, y };
}

let food = generateFood();

// BUILD BOARD GRID
for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement("div");
        block.classList.add("block");
        board.appendChild(block);
        blocks[`${row}-${col}`] = block;
    }
}

// ---- TIME UPDATE FUNCTION ----
function updateTime() {
    let [min, sec] = time.split("-").map(Number);

    sec++;
    if (sec === 60) {
        min++;
        sec = 0;
    }

    time = `${String(min).padStart(2, "0")}-${String(sec).padStart(2, "0")}`;
    timeElement.innerText = time;
}

// ---- RENDER FUNCTION ----
function render() {

    // Add food
    blocks[`${food.x}-${food.y}`].classList.add("food");

    // Determine next head
    let head = { ...snake[0] };

    if (direction === "left") head.y--;
    else if (direction === "right") head.y++;
    else if (direction === "up") head.x--;
    else if (direction === "down") head.x++;

    // ---- COLLISION WITH WALL ----
    if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
        gameOver();
        return;
    }

    // ---- SELF COLLISION ----
    if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
        gameOver();
        return;
    }

    // ---- EAT FOOD ----
    if (head.x === food.x && head.y === food.y) {

        blocks[`${food.x}-${food.y}`].classList.remove("food");

        food = generateFood();
        blocks[`${food.x}-${food.y}`].classList.add("food");

        snake.unshift(head);

        score += 10;
        scoreElement.innerText = score;

        if (score > highScore) {
            highScore = score;
            localStorage.setItem("highScore", highScore.toString());
            highScoreElement.innerText = highScore;
        }
    } else {
        // NORMAL MOVE
        snake.unshift(head);

        let tail = snake.pop();
        blocks[`${tail.x}-${tail.y}`].classList.remove("fill");
    }

    // Paint snake
    snake.forEach(seg => {
        blocks[`${seg.x}-${seg.y}`].classList.add("fill");
    });
}

// ---- GAME OVER ----
function gameOver() {
    clearInterval(intervalID);
    clearInterval(timerIntervalID);

    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
}

// ---- START GAME ----
startButton.addEventListener("click", () => {
    modal.style.display = "none";

    intervalID = setInterval(render, 300);
    timerIntervalID = setInterval(updateTime, 1000);
});

// ---- RESTART GAME ----
restartButton.addEventListener("click", restartGame);

function restartGame() {

    clearInterval(intervalID);
    clearInterval(timerIntervalID);

    // Clear old snake
    snake.forEach(seg => {
        blocks[`${seg.x}-${seg.y}`].classList.remove("fill");
    });

    // Clear old food
    blocks[`${food.x}-${food.y}`].classList.remove("food");

    // RESET VALUES
    score = 0;
    time = "00-00";
    direction = "down";

    scoreElement.innerText = score;
    timeElement.innerText = time;
    highScoreElement.innerText = highScore;

    // NEW SNAKE
    snake = [{ x: 1, y: 3 }];
    blocks["1-3"].classList.add("fill");

    // NEW FOOD
    food = generateFood();
    blocks[`${food.x}-${food.y}`].classList.add("food");

    modal.style.display = "none";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "none";

    intervalID = setInterval(render, 300);
    timerIntervalID = setInterval(updateTime, 1000);
}

// ---- KEYBOARD CONTROL ----
addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" && direction !== "down") direction = "up";
    else if (event.key === "ArrowDown" && direction !== "up") direction = "down";
    else if (event.key === "ArrowLeft" && direction !== "right") direction = "left";
    else if (event.key === "ArrowRight" && direction !== "left") direction = "right";
});
