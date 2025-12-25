document.addEventListener('DOMContentLoaded', () => {
    // --- UI Logic ---
    const loginForm = document.getElementById('login-form');
    const loginSection = document.getElementById('login-section');
    const cardSection = document.getElementById('card-section');
    const usernameInput = document.getElementById('username');
    const yearInput = document.getElementById('year');
    const errorMsg = document.getElementById('error-msg');
    const cardTitle = document.getElementById('card-title');

    // Handle Login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const year = yearInput.value.trim();
        const name = usernameInput.value.trim();

        if (year === '2025') {
            errorMsg.classList.add('hidden');
            startCelebration(name);
        } else {
            errorMsg.classList.remove('hidden');
            yearInput.classList.add('shake');
            setTimeout(() => yearInput.classList.remove('shake'), 500);
        }
    });

    let autoFireworksActive = false;

    // Sequence
    function startCelebration(name) {
        // 1. Hide Login & Decorations
        loginSection.style.opacity = '0';
        loginSection.style.transform = 'translateY(-20px)';

        // Change Background to Result Image (navida1.png)
        document.body.style.background = "linear-gradient(rgba(10, 50, 25, 0.75), rgba(5, 30, 15, 0.85)), url('navida1.png') no-repeat center center/cover";

        const decorations = document.getElementById('decorations');
        if (decorations) {
            decorations.classList.add('fade-out');
        }

        setTimeout(() => {
            loginSection.classList.add('hidden');
            loginSection.classList.remove('active');
        }, 500);

        // 2. Enable Fireworks Logic
        autoFireworksActive = true;

        // Launch initial barrage
        for (let i = 0; i < 5; i++) {
            setTimeout(() => launchRandom(), i * 300);
        }

        // 3. Show Card after delay (Start Animation) & Change BG
        setTimeout(() => {
            if (name) {
                cardTitle.textContent = `¡Feliz Navidad, ${name}! ✨`;
            }
            cardSection.classList.add('visible');

            // 4. Stop Fireworks AFTER animation completes (2.5s later)
            setTimeout(() => {
                autoFireworksActive = false;
                fireworks.length = 0;
                particles.length = 0;
                ctx.clearRect(0, 0, W, H); // Force clear
            }, 2500); // Matches CSS transition time

        }, 3000);
    }


    // --- Fireworks Logic (From Snippet) ---
    const canvas = document.getElementById("fx");
    const ctx = canvas.getContext("2d", { alpha: true });

    let W = 0, H = 0, DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    function resize() {
        W = Math.floor(window.innerWidth);
        H = Math.floor(window.innerHeight);
        canvas.width = Math.floor(W * DPR);
        canvas.height = Math.floor(H * DPR);
        canvas.style.width = W + "px";
        canvas.style.height = H + "px";
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    window.addEventListener("resize", resize);
    resize();

    const PALETTE_HUES = [
        [300, 345], // magenta/pink
        [260, 300], // purple
        [200, 240], // blue
        [110, 150], // green
        [35, 60],   // yellow/orange
    ];

    function rand(a, b) { return a + Math.random() * (b - a); }
    function randi(a, b) { return Math.floor(rand(a, b)); }
    function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
    function hsl(h, s, l, a = 1) { return `hsla(${h}, ${s}%, ${l}%, ${a})`; }

    const gravity = 0.055;
    const drag = 0.985;
    const fireworks = [];
    const particles = [];

    class Firework {
        constructor(x, targetX, targetY) {
            this.x = x;
            this.y = H + 10;
            this.vx = (targetX - x) * 0.02;
            this.vy = -rand(7.5, 10.5);
            this.targetY = targetY;
            this.trail = [];
            this.trailMax = 10;
            const [a, b] = pick(PALETTE_HUES);
            this.hue = rand(a, b);
            this.alive = true;
        }
        update() {
            this.vx *= 0.995;
            this.vy *= 0.995;
            this.vy += gravity * 0.2;
            this.x += this.vx;
            this.y += this.vy;
            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > this.trailMax) this.trail.shift();

            if (this.y <= this.targetY || this.vy > -1.2) {
                this.alive = false;
                explode(this.x, this.y, this.hue);
            }
        }
        draw() {
            ctx.globalCompositeOperation = "lighter";
            for (let i = 0; i < this.trail.length - 1; i++) {
                const p = this.trail[i];
                const n = this.trail[i + 1];
                const a = i / this.trail.length;
                ctx.strokeStyle = hsl(this.hue, 100, 70, a * 0.9);
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(n.x, n.y);
                ctx.stroke();
            }
            ctx.fillStyle = hsl(this.hue, 100, 75, 1);
            ctx.beginPath();
            ctx.arc(this.x, this.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    class Particle {
        constructor(x, y, hue, speed, angle, life, size, sparkle = false, whiteHot = false) {
            this.x = x; this.y = y;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.hue = hue;
            this.life = life;
            this.maxLife = life;
            this.size = size;
            this.sparkle = sparkle;
            this.whiteHot = whiteHot;
            this.trail = [];
            this.trailMax = randi(6, 12);
        }
        update() {
            this.vx *= drag;
            this.vy *= drag;
            this.vy += gravity;
            this.x += this.vx;
            this.y += this.vy;
            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > this.trailMax) this.trail.shift();
            this.life--;
        }
        draw() {
            const t = this.life / this.maxLife;
            const alpha = Math.max(0, Math.min(1, t));
            ctx.globalCompositeOperation = "lighter";
            for (let i = 0; i < this.trail.length - 1; i++) {
                const p = this.trail[i];
                const n = this.trail[i + 1];
                const a = (i / this.trail.length) * alpha;
                let hue = this.hue, sat = 100, lum = 65;
                if (this.whiteHot) { sat = 0; lum = 92; hue = 0; }
                ctx.strokeStyle = hsl(hue, sat, lum, a);
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(n.x, n.y);
                ctx.stroke();
            }
            const flick = this.sparkle ? (0.6 + Math.random() * 0.6) : 1;
            let hue = this.hue, sat = 100, lum = 72;
            if (this.whiteHot) { hue = 0; sat = 0; lum = 96; }
            ctx.fillStyle = hsl(hue, sat, lum, alpha * flick);
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function explode(x, y, hue) {
        const coreCount = randi(30, 55);
        for (let i = 0; i < coreCount; i++) {
            const ang = rand(0, Math.PI * 2);
            const spd = rand(1.2, 4.8);
            particles.push(new Particle(x, y, hue, spd, ang, randi(35, 55), rand(1.3, 2.2), true, true));
        }
        const count = randi(140, 220);
        for (let i = 0; i < count; i++) {
            const ang = rand(0, Math.PI * 2);
            const spd = rand(2.0, 8.8);
            const [a, b] = pick(PALETTE_HUES);
            const h = (Math.random() < 0.45) ? hue : rand(a, b);
            const life = randi(55, 95);
            const size = rand(0.9, 1.9);
            const sparkle = Math.random() < 0.65;
            particles.push(new Particle(x, y, h, spd, ang, life, size, sparkle, false));
        }
        const petals = randi(8, 14);
        for (let p = 0; p < petals; p++) {
            const baseAng = (Math.PI * 2) * (p / petals);
            for (let k = 0; k < 12; k++) {
                const ang = baseAng + rand(-0.15, 0.15);
                const spd = rand(5.0, 10.5);
                const life = randi(55, 85);
                const size = rand(1.0, 2.2);
                const h = hue + rand(-25, 25);
                particles.push(new Particle(x, y, h, spd, ang, life, size, true, false));
            }
        }
    }

    function launch(x, y) {
        const targetX = x + rand(-60, 60);
        const targetY = y;
        fireworks.push(new Firework(rand(W * 0.2, W * 0.8), targetX, targetY));
    }

    function launchRandom() {
        launch(rand(W * 0.15, W * 0.85), rand(H * 0.18, H * 0.45));
    }

    let autoTimer = 0;
    function tick() {
        // Clear Logic:
        // If celebrating, we need to draw a dark trail or clearRect.
        // But body background should be dark for fireworks.

        if (!autoFireworksActive) {
            // Login Mode: Clear canvas
            ctx.clearRect(0, 0, W, H);
        } else {
            // Celebration Mode: Fade out trails to reveal Background Photo
            ctx.globalCompositeOperation = "destination-out";
            ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
            ctx.fillRect(0, 0, W, H);
            ctx.globalCompositeOperation = "source-over"; // Reset for drawing

            autoTimer++;
            if (autoTimer % 35 === 0) launchRandom(); // Reduced frequency for background
            if (autoTimer % 120 === 0) launch(rand(W * 0.2, W * 0.8), rand(H * 0.12, H * 0.32));
        }

        for (let i = fireworks.length - 1; i >= 0; i--) {
            const f = fireworks[i];
            f.update();
            f.draw();
            if (!f.alive) fireworks.splice(i, 1);
        }
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.update();
            p.draw();
            if (p.life <= 0) particles.splice(i, 1);
        }
        requestAnimationFrame(tick);
    }
    tick();

    // Click Interaction (Always active for fun)
    function pointer(e) {
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX ?? e.touches?.[0]?.clientX) - rect.left;
        const y = (e.clientY ?? e.touches?.[0]?.clientY) - rect.top;
        launch(x, y);
    }
    window.addEventListener("click", pointer);
    window.addEventListener("touchstart", pointer, { passive: true });
});
