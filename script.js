
document.addEventListener('DOMContentLoaded', function() {
    // Theme persistence using localStorage
    if (localStorage.getItem('altTheme') === 'true') {
        document.body.classList.add('alt-theme');
    }
    // Toggle style button
    let btn = document.getElementById('toggle-style');
    btn && btn.addEventListener('click', function() {
        document.body.classList.toggle('alt-theme');
        localStorage.setItem('altTheme', document.body.classList.contains('alt-theme'));
    });

    // Animated balls
    const canvas = document.getElementById('balls-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    let width = canvas.width;
    let height = canvas.height;
    let BALL_COUNT = 10;
    let BALL_RADIUS = 20;
    // Pick color based on page
    let color = '#4fd1c5';
    if (window.location.pathname.includes('about')) color = '#ff9800';
    else if (window.location.pathname.includes('projects')) color = '#e94560';
    else if (window.location.pathname.includes('contact')) color = '#6a4cff';

    function randomVel() {
        return (Math.random() - 0.5) * 6;
    }
    function randomPos(max) {
        return Math.random() * (max - 2 * BALL_RADIUS) + BALL_RADIUS;
    }
    // Ball object
    function Ball(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.radius = BALL_RADIUS;
    }
    Ball.prototype.draw = function() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.closePath();
    };
    Ball.prototype.move = function() {
        this.x += this.vx;
        this.y += this.vy;
        // Wall collision
        if (this.x - this.radius < 0) { this.x = this.radius; this.vx *= -1; }
        if (this.x + this.radius > width) { this.x = width - this.radius; this.vx *= -1; }
        if (this.y - this.radius < 0) { this.y = this.radius; this.vy *= -1; }
        if (this.y + this.radius > height) { this.y = height - this.radius; this.vy *= -1; }
    };
    // Ball collision
    function collide(b1, b2) {
        let dx = b2.x - b1.x;
        let dy = b2.y - b1.y;
        let dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < b1.radius + b2.radius) {
            // Simple elastic collision
            let angle = Math.atan2(dy, dx);
            let speed1 = Math.sqrt(b1.vx*b1.vx + b1.vy*b1.vy);
            let speed2 = Math.sqrt(b2.vx*b2.vx + b2.vy*b2.vy);
            let dir1 = Math.atan2(b1.vy, b1.vx);
            let dir2 = Math.atan2(b2.vy, b2.vx);
            let vx1 = speed2 * Math.cos(dir2 - angle);
            let vy1 = speed1 * Math.sin(dir1 - angle);
            let vx2 = speed1 * Math.cos(dir1 - angle);
            let vy2 = speed2 * Math.sin(dir2 - angle);
            b1.vx = vx1 * Math.cos(angle) + vy1 * Math.cos(angle + Math.PI/2);
            b1.vy = vx1 * Math.sin(angle) + vy1 * Math.sin(angle + Math.PI/2);
            b2.vx = vx2 * Math.cos(angle) + vy2 * Math.cos(angle + Math.PI/2);
            b2.vy = vx2 * Math.sin(angle) + vy2 * Math.sin(angle + Math.PI/2);
            // Separate balls
            let overlap = b1.radius + b2.radius - dist;
            let sepX = overlap * Math.cos(angle) / 2;
            let sepY = overlap * Math.sin(angle) / 2;
            b1.x -= sepX;
            b1.y -= sepY;
            b2.x += sepX;
            b2.y += sepY;
        }
    }
    // Create balls
    let balls = [];
    function createBalls() {
        balls = [];
        width = canvas.width;
        height = canvas.height;
        for (let i = 0; i < BALL_COUNT; i++) {
            let tries = 0;
            let newBall;
            do {
                newBall = new Ball(randomPos(width), randomPos(height), randomVel(), randomVel());
                tries++;
            } while (balls.some(b => Math.hypot(b.x - newBall.x, b.y - newBall.y) < 2 * BALL_RADIUS) && tries < 100);
            balls.push(newBall);
        }
    }
    createBalls();
    window.addEventListener('resize', createBalls);
    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < balls.length; i++) {
            balls[i].move();
        }
        // Collisions
        for (let i = 0; i < balls.length; i++) {
            for (let j = i + 1; j < balls.length; j++) {
                collide(balls[i], balls[j]);
            }
        }
        for (let i = 0; i < balls.length; i++) {
            balls[i].draw();
        }
        requestAnimationFrame(animate);
    }
    animate();
});
