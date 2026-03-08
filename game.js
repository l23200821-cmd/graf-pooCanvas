// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');


// ============================
// Clase Ball (Pelota)
// ============================
class Ball {

    constructor(x, y, radius, speedX, speedY, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.speedX = speedX;
        this.speedY = speedY;
        this.color = color;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }

    move() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Rebote arriba y abajo
        if (this.y - this.radius <= 0 || this.y + this.radius >= canvas.height) {
            this.speedY = -this.speedY;
        }
    }

    reset() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        this.speedX = -this.speedX;
    }
}


// ============================
// Clase Paddle (Paleta)
// ============================
class Paddle {

    constructor(x, y, width, height, color, isPlayerControlled = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.isPlayerControlled = isPlayerControlled;
        this.speed = 5;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    move(direction) {

        if (direction === 'up' && this.y > 0) {
            this.y -= this.speed;
        }

        if (direction === 'down' && this.y + this.height < canvas.height) {
            this.y += this.speed;
        }
    }

    // Movimiento automático CPU
    autoMove(ball) {

        if (ball.y < this.y + this.height / 2) {
            this.y -= this.speed;
        }

        if (ball.y > this.y + this.height / 2) {
            this.y += this.speed;
        }
    }
}


// ============================
// Clase Game
// ============================
class Game {

    constructor() {

        // 5 pelotas con velocidades reducidas 20%
        this.balls = [

            new Ball(canvas.width / 2, canvas.height / 2, 10, 3.2, 3.2, "white"),
            new Ball(canvas.width / 2, canvas.height / 2, 8, 2.4, 4, "red"),
            new Ball(canvas.width / 2, canvas.height / 2, 12, -3.2, 2.4, "yellow"),
            new Ball(canvas.width / 2, canvas.height / 2, 6, 4, -3.2, "cyan"),
            new Ball(canvas.width / 2, canvas.height / 2, 14, -2.4, -2.4, "lime")

        ];

        // Paleta del jugador (doble altura)
        this.paddle1 = new Paddle(
            0,
            canvas.height / 2 - 100,
            10,
            200,
            "blue",
            true
        );

        // Paleta CPU
        this.paddle2 = new Paddle(
            canvas.width - 10,
            canvas.height / 2 - 50,
            10,
            100,
            "orange"
        );

        this.keys = {};
    }


    draw() {

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Dibujar pelotas
        this.balls.forEach(ball => ball.draw());

        // Dibujar paletas
        this.paddle1.draw();
        this.paddle2.draw();
    }


    update() {

        // Movimiento jugador
        if (this.keys["ArrowUp"]) {
            this.paddle1.move("up");
        }

        if (this.keys["ArrowDown"]) {
            this.paddle1.move("down");
        }

        // CPU sigue la primera pelota
        this.paddle2.autoMove(this.balls[0]);

        // Actualizar todas las pelotas
        this.balls.forEach(ball => {

            ball.move();

            // Colisión con jugador
            if (
                ball.x - ball.radius <= this.paddle1.x + this.paddle1.width &&
                ball.y >= this.paddle1.y &&
                ball.y <= this.paddle1.y + this.paddle1.height
            ) {
                ball.speedX = -ball.speedX;
            }

            // Colisión con CPU
            if (
                ball.x + ball.radius >= this.paddle2.x &&
                ball.y >= this.paddle2.y &&
                ball.y <= this.paddle2.y + this.paddle2.height
            ) {
                ball.speedX = -ball.speedX;
            }

            // Si sale del canvas
            if (
                ball.x - ball.radius <= 0 ||
                ball.x + ball.radius >= canvas.width
            ) {
                ball.reset();
            }

        });

    }


    handleInput() {

        window.addEventListener("keydown", (event) => {
            this.keys[event.key] = true;
        });

        window.addEventListener("keyup", (event) => {
            this.keys[event.key] = false;
        });

    }


    run() {

        this.handleInput();

        const gameLoop = () => {

            this.update();
            this.draw();
            requestAnimationFrame(gameLoop);

        };

        gameLoop();
    }

}


// Crear instancia
const game = new Game();
game.run();