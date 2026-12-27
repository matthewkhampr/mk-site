
const canvas = document.querySelector('#pong');
const ctx = canvas.getContext('2d');

let width, height;
let hasStarted = false;

const paddle = {
    width: 8,
    height: 50,
    offset: 15
};

const player = {
    y: 0,
    score: 0
};

const enemy = {
    y: 0,
    score: 0,
    speed: 220
};

const ball = {
    x: 0,
    y: 0,
    radius: 5,
    vx: 300,
    vy: 150
};

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}


// RESIZE

function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;

    canvas.width = width;
    canvas.height = height;

    paddle.height = height * 0.25;

    player.y = height / 2;
    enemy.y = height / 2;

    resetBall();
    draw();
}

new ResizeObserver(resize).observe(canvas);


// PLAYER CONTROL

canvas.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();

    player.y = clamp(
        event.clientY - rect.top - canvas.clientTop,
        paddle.height / 2,
        height - paddle.height / 2
    );
});
//animation

let overlayFrameId = null;

function animateOverlay() {
    cancelAnimationFrame(overlayFrameId);

    const start = performance.now();
    const duration = 400;

    function frame(time) {
        if (running) return;

        const t = Math.min((time - start) / duration, 1);

        // Ease-out cubic
        const progress = 1 - Math.pow(1 - t, 3);

        draw(progress);

        if (t < 1) {
            overlayFrameId = requestAnimationFrame(frame);
        }
    }

    overlayFrameId = requestAnimationFrame(frame);
}
//overlay

function drawOverlay(progress = 1) {
    ctx.save();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(0, 0, width, height);

    ctx.globalAlpha = progress;
    ctx.fillStyle = getComputedStyle(canvas).color;
    ctx.font = '900 24px Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(
        hasStarted ? 'hover to continue.' : 'hover to start.',
        width / 2,
        height / 2 + (1 - progress) * 8
    );

    ctx.restore();
}


// RESET BALL

function resetBall() {
    ball.x = width / 2;
    ball.y = height / 2;

    ball.vx = Math.random() > 0.5 ? 300 : -300;
    ball.vy = (Math.random() - 0.5) * 300;
}


// PHYSICS

function update(dt) {
    const previousX = ball.x;

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Top and bottom walls

    if (ball.y <= ball.radius) {
        ball.y = ball.radius;
        ball.vy = Math.abs(ball.vy);
    }

    if (ball.y >= height - ball.radius) {
        ball.y = height - ball.radius;
        ball.vy = -Math.abs(ball.vy);
    }

    // Enemy AI

    const difference = ball.y - enemy.y;

    enemy.y += clamp(
        difference,
        -enemy.speed * dt,
        enemy.speed * dt
    );

    enemy.y = clamp(
        enemy.y,
        paddle.height / 2,
        height - paddle.height / 2
    );

    // Paddle positions

    const left = paddle.offset + paddle.width;
    const right = width - paddle.offset - paddle.width;

    // Player collision

    if (
        ball.vx < 0 &&
        previousX - ball.radius >= left &&
        ball.x - ball.radius <= left &&
        Math.abs(ball.y - player.y)
            <= paddle.height / 2 + ball.radius
    ) {
        bounce(player, 1);
        ball.x = left + ball.radius;
    }

    // Enemy collision

    if (
        ball.vx > 0 &&
        previousX + ball.radius <= right &&
        ball.x + ball.radius >= right &&
        Math.abs(ball.y - enemy.y)
            <= paddle.height / 2 + ball.radius
    ) {
        bounce(enemy, -1);
        ball.x = right - ball.radius;
    }

    // Score

    if (ball.x < -ball.radius) {
        enemy.score++;
        resetBall();
    }

    if (ball.x > width + ball.radius) {
        player.score++;
        resetBall();
    }
}


// BOUNCE

function bounce(character, direction) {
    const speed = Math.min(
        Math.abs(ball.vx) * 1.08,
        700
    );

    const hit = clamp(
        (ball.y - character.y) / (paddle.height / 2),
        -1,
        1
    );

    ball.vx = speed * direction;
    ball.vy = hit * speed * 0.8;
}


// RENDER

function draw(overlayProgress = 1) {
    ctx.clearRect(0, 0, width, height);

    const color = getComputedStyle(canvas).color;

    ctx.fillStyle = color;
    ctx.strokeStyle = color;

    // Center line

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.setLineDash([5, 8]);

    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    ctx.restore();

    // Player

    ctx.fillRect(
        paddle.offset,
        player.y - paddle.height / 2,
        paddle.width,
        paddle.height
    );

    // Enemy

    ctx.fillRect(
        width - paddle.offset - paddle.width,
        enemy.y - paddle.height / 2,
        paddle.width,
        paddle.height
    );

    // Ball

    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();

    // Score

    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';

    ctx.fillText(player.score, width * 0.25, 30);
    ctx.fillText(enemy.score, width * 0.75, 30);
    if (!running) {
        drawOverlay(overlayProgress);
}
}


// GAME LOOP
let running = false;
let frameId = null;
let lastTime = 0;

function gameLoop(time) {
    if (!running) return;

    const dt = lastTime
        ? Math.min((time - lastTime) / 1000, 0.033)
        : 0;

    lastTime = time;

    update(dt);
    draw();

    frameId = requestAnimationFrame(gameLoop);
}

function startGame() {
 if (running) return;

 hasStarted = true;
 running = true;
 lastTime = 0;

 frameId = requestAnimationFrame(gameLoop);
 cancelAnimationFrame(overlayFrameId);
}

function stopGame() {
    running = false;

    cancelAnimationFrame(frameId);
    frameId = null;

    animateOverlay();
}

canvas.addEventListener('pointerenter', startGame);
canvas.addEventListener('click', startGame);
canvas.addEventListener('pointerleave', stopGame);

resize();
draw();
