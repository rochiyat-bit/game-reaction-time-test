// Game Configuration
const LEVELS = [
    { level: 1, name: "Pemula", targetSize: 120, delay: 2000, color: "#4CAF50", difficulty: "Mudah" },
    { level: 2, name: "Santai", targetSize: 110, delay: 1800, color: "#8BC34A", difficulty: "Mudah" },
    { level: 3, name: "Normal", targetSize: 100, delay: 1500, color: "#FFC107", difficulty: "Mudah" },
    { level: 4, name: "Menengah", targetSize: 90, delay: 1200, color: "#FF9800", difficulty: "Sedang" },
    { level: 5, name: "Cepat", targetSize: 80, delay: 1000, color: "#FF5722", difficulty: "Sedang" },
    { level: 6, name: "Lincah", targetSize: 70, delay: 800, color: "#F44336", difficulty: "Sedang" },
    { level: 7, name: "Sulit", targetSize: 60, delay: 600, color: "#E91E63", difficulty: "Sulit" },
    { level: 8, name: "Expert", targetSize: 50, delay: 500, color: "#9C27B0", difficulty: "Sulit" },
    { level: 9, name: "Master", targetSize: 40, delay: 400, color: "#673AB7", difficulty: "Sulit" },
    { level: 10, name: "Ultimate", targetSize: 30, delay: 300, color: "#3F51B5", difficulty: "Ultimate" }
];

const ROUNDS_PER_LEVEL = 5;

// Game State
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.currentLevel = 1;
        this.currentRound = 0;
        this.roundTimes = [];
        this.gameState = 'menu'; // menu, waiting, ready, playing
        this.targetX = 0;
        this.targetY = 0;
        this.targetSize = 0;
        this.targetColor = '';
        this.startTime = 0;
        this.waitTimeout = null;
        this.animationFrame = null;
        this.particles = [];

        // Initialize
        this.loadProgress();
        this.setupCanvas();
        this.setupEventListeners();
        this.updateMenuStats();
        this.showMenu();
    }

    // Canvas Setup
    setupCanvas() {
        const container = this.canvas.parentElement;
        const resizeCanvas = () => {
            const rect = container.getBoundingClientRect();
            this.canvas.width = rect.width;
            this.canvas.height = Math.max(rect.height, 400);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }

    // Event Listeners (with touch support)
    setupEventListeners() {
        // Click and touch events for canvas
        const handleInteraction = (e) => {
            e.preventDefault();
            const rect = this.canvas.getBoundingClientRect();
            const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
            const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;

            this.handleCanvasClick(x, y);
        };

        this.canvas.addEventListener('click', handleInteraction);
        this.canvas.addEventListener('touchstart', handleInteraction, { passive: false });

        // Prevent context menu on long press
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    // Handle canvas clicks
    handleCanvasClick(x, y) {
        if (this.gameState === 'waiting') {
            // Clicked too soon!
            this.showTooSoonMessage();
        } else if (this.gameState === 'playing') {
            // Check if clicked on target
            const dx = x - this.targetX;
            const dy = y - this.targetY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance <= this.targetSize / 2) {
                this.handleTargetHit();
            }
        }
    }

    // LocalStorage Management
    loadProgress() {
        const saved = localStorage.getItem('reactionGameProgress');
        if (saved) {
            const data = JSON.parse(saved);
            this.highestLevel = data.highestLevel || 1;
            this.levelBestTimes = data.levelBestTimes || {};
        } else {
            this.highestLevel = 1;
            this.levelBestTimes = {};
        }
    }

    saveProgress() {
        const data = {
            highestLevel: this.highestLevel,
            levelBestTimes: this.levelBestTimes
        };
        localStorage.setItem('reactionGameProgress', JSON.stringify(data));
    }

    resetProgress() {
        if (confirm('Apakah Anda yakin ingin mereset semua progress? Tindakan ini tidak dapat dibatalkan.')) {
            localStorage.removeItem('reactionGameProgress');
            this.highestLevel = 1;
            this.levelBestTimes = {};
            this.updateMenuStats();
            alert('Progress telah direset!');
        }
    }

    // Screen Management
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    showMenu() {
        this.showScreen('menu');
        this.updateMenuStats();
    }

    showInstructions() {
        this.showScreen('instructions');
    }

    showLevelSelect() {
        this.showScreen('levelSelect');
        this.renderLevelButtons();
    }

    // Update Menu Stats
    updateMenuStats() {
        document.getElementById('highestLevel').textContent = this.highestLevel;

        // Find best overall time
        let bestTime = null;
        for (let level in this.levelBestTimes) {
            const times = this.levelBestTimes[level];
            const avg = times.reduce((a, b) => a + b, 0) / times.length;
            if (bestTime === null || avg < bestTime) {
                bestTime = avg;
            }
        }

        document.getElementById('bestTime').textContent = bestTime ? `${bestTime.toFixed(0)} ms` : '-';
    }

    // Render Level Selection Buttons
    renderLevelButtons() {
        const grid = document.getElementById('levelGrid');
        grid.innerHTML = '';

        LEVELS.forEach(levelData => {
            const btn = document.createElement('button');
            btn.className = `level-btn ${levelData.level <= this.highestLevel ? 'unlocked' : 'locked'}`;

            const bestTime = this.levelBestTimes[levelData.level];
            const bestTimeText = bestTime ? `<div style="font-size: 0.7rem; margin-top: 5px;">${(bestTime.reduce((a, b) => a + b, 0) / bestTime.length).toFixed(0)}ms</div>` : '';

            btn.innerHTML = `
                <div class="level-number">${levelData.level}</div>
                <div class="level-difficulty">${levelData.difficulty}</div>
                ${bestTimeText}
            `;

            if (levelData.level <= this.highestLevel) {
                btn.onclick = () => this.startLevel(levelData.level);
            }

            grid.appendChild(btn);
        });
    }

    // Start Level
    startLevel(level) {
        this.currentLevel = level;
        this.currentRound = 0;
        this.roundTimes = [];

        this.showScreen('gameScreen');
        document.getElementById('currentLevel').textContent = level;
        document.getElementById('roundResults').innerHTML = '';
        document.getElementById('avgTime').textContent = '-';

        this.showStartMessage();
    }

    // Show Start Message
    showStartMessage() {
        document.getElementById('startMessage').classList.remove('hidden');
        document.getElementById('waitMessage').classList.add('hidden');
        document.getElementById('tooSoonMessage').classList.add('hidden');
        this.clearCanvas();
        this.gameState = 'ready';
    }

    // Start Round
    startRound() {
        if (this.currentRound >= ROUNDS_PER_LEVEL) {
            this.showResults();
            return;
        }

        this.currentRound++;
        document.getElementById('currentRound').textContent = this.currentRound;
        document.getElementById('startMessage').classList.add('hidden');
        document.getElementById('tooSoonMessage').classList.add('hidden');
        document.getElementById('waitMessage').classList.remove('hidden');

        this.gameState = 'waiting';
        this.clearCanvas();

        // Random delay before showing target
        const levelData = LEVELS[this.currentLevel - 1];
        const randomDelay = levelData.delay + Math.random() * 1000;

        this.waitTimeout = setTimeout(() => {
            this.showTarget();
        }, randomDelay);
    }

    // Show Target
    showTarget() {
        const levelData = LEVELS[this.currentLevel - 1];
        this.targetSize = levelData.targetSize;
        this.targetColor = levelData.color;

        // Random position (ensuring target is fully visible)
        const margin = this.targetSize / 2 + 10;
        this.targetX = margin + Math.random() * (this.canvas.width - 2 * margin);
        this.targetY = margin + Math.random() * (this.canvas.height - 2 * margin);

        document.getElementById('waitMessage').classList.add('hidden');
        this.gameState = 'playing';
        this.startTime = performance.now();

        // Animate target appearance
        this.animateTarget();
    }

    // Animate Target with Canvas API
    animateTarget() {
        let scale = 0;
        const animate = () => {
            if (this.gameState !== 'playing') return;

            this.clearCanvas();

            // Draw growing target
            scale = Math.min(scale + 0.1, 1);
            this.ctx.save();
            this.ctx.globalAlpha = scale;

            // Outer circle (glow effect)
            const gradient = this.ctx.createRadialGradient(
                this.targetX, this.targetY, 0,
                this.targetX, this.targetY, this.targetSize / 2
            );
            gradient.addColorStop(0, this.targetColor);
            gradient.addColorStop(0.7, this.targetColor);
            gradient.addColorStop(1, this.targetColor + '00');

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(
                this.targetX,
                this.targetY,
                (this.targetSize / 2) * scale,
                0,
                Math.PI * 2
            );
            this.ctx.fill();

            // Inner circle
            this.ctx.fillStyle = this.targetColor;
            this.ctx.beginPath();
            this.ctx.arc(
                this.targetX,
                this.targetY,
                (this.targetSize / 2) * scale * 0.8,
                0,
                Math.PI * 2
            );
            this.ctx.fill();

            // Center dot
            this.ctx.fillStyle = 'white';
            this.ctx.beginPath();
            this.ctx.arc(
                this.targetX,
                this.targetY,
                (this.targetSize / 2) * scale * 0.2,
                0,
                Math.PI * 2
            );
            this.ctx.fill();

            this.ctx.restore();

            if (scale < 1) {
                this.animationFrame = requestAnimationFrame(animate);
            }
        };

        animate();
    }

    // Handle Target Hit
    handleTargetHit() {
        const reactionTime = performance.now() - this.startTime;
        this.roundTimes.push(reactionTime);

        // Create particles effect
        this.createParticles(this.targetX, this.targetY, this.targetColor);

        // Update UI
        this.updateRoundResults();
        this.updateAverageTime();

        this.gameState = 'ready';

        // Show next round or results
        if (this.currentRound < ROUNDS_PER_LEVEL) {
            setTimeout(() => this.showStartMessage(), 1000);
        } else {
            setTimeout(() => this.showResults(), 1500);
        }
    }

    // Create Particle Effect
    createParticles(x, y, color) {
        const particleCount = 20;
        this.particles = [];

        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * 3,
                vy: Math.sin(angle) * 3,
                life: 1,
                color: color
            });
        }

        this.animateParticles();
    }

    // Animate Particles
    animateParticles() {
        const animate = () => {
            this.clearCanvas();

            let alive = false;
            this.particles.forEach(p => {
                if (p.life > 0) {
                    alive = true;
                    p.x += p.vx;
                    p.y += p.vy;
                    p.life -= 0.02;

                    this.ctx.globalAlpha = p.life;
                    this.ctx.fillStyle = p.color;
                    this.ctx.beginPath();
                    this.ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            });

            this.ctx.globalAlpha = 1;

            if (alive) {
                this.animationFrame = requestAnimationFrame(animate);
            }
        };

        animate();
    }

    // Clear Canvas
    clearCanvas() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Show Too Soon Message
    showTooSoonMessage() {
        clearTimeout(this.waitTimeout);
        this.gameState = 'ready';
        document.getElementById('waitMessage').classList.add('hidden');
        document.getElementById('tooSoonMessage').classList.remove('hidden');
        this.clearCanvas();
    }

    // Update Round Results
    updateRoundResults() {
        const resultsDiv = document.getElementById('roundResults');

        if (this.roundTimes.length === 1) {
            resultsDiv.innerHTML = '<h3>Hasil Putaran:</h3><div class="time-list"></div>';
        }

        const timeList = resultsDiv.querySelector('.time-list');
        const timeItem = document.createElement('div');
        timeItem.className = 'time-item';

        const lastTime = this.roundTimes[this.roundTimes.length - 1];
        const isBest = lastTime === Math.min(...this.roundTimes);

        if (isBest && this.roundTimes.length > 1) {
            timeItem.classList.add('best');
        }

        timeItem.innerHTML = `
            <span>Putaran ${this.roundTimes.length}</span>
            <span><strong>${lastTime.toFixed(0)} ms</strong></span>
        `;

        timeList.appendChild(timeItem);
    }

    // Update Average Time
    updateAverageTime() {
        const avg = this.roundTimes.reduce((a, b) => a + b, 0) / this.roundTimes.length;
        document.getElementById('avgTime').textContent = `${avg.toFixed(0)} ms`;
    }

    // Show Results
    showResults() {
        this.showScreen('resultsScreen');

        // Calculate stats
        const avg = this.roundTimes.reduce((a, b) => a + b, 0) / this.roundTimes.length;
        const best = Math.min(...this.roundTimes);
        const worst = Math.max(...this.roundTimes);

        // Update stats
        document.getElementById('finalAvg').textContent = `${avg.toFixed(0)} ms`;
        document.getElementById('finalBest').textContent = `${best.toFixed(0)} ms`;
        document.getElementById('finalWorst').textContent = `${worst.toFixed(0)} ms`;

        // Show all times
        const allTimesDiv = document.getElementById('allTimes');
        allTimesDiv.innerHTML = '<h4>Semua Waktu Reaksi:</h4><div class="time-list"></div>';
        const timeList = allTimesDiv.querySelector('.time-list');

        this.roundTimes.forEach((time, index) => {
            const item = document.createElement('div');
            item.className = 'time-item';
            if (time === best) item.classList.add('best');

            item.innerHTML = `
                <span>Putaran ${index + 1}</span>
                <span><strong>${time.toFixed(0)} ms</strong> ${time === best ? '🏆' : ''}</span>
            `;
            timeList.appendChild(item);
        });

        // Check if new record
        const previousBest = this.levelBestTimes[this.currentLevel];
        const isNewRecord = !previousBest || avg < (previousBest.reduce((a, b) => a + b, 0) / previousBest.length);

        if (isNewRecord) {
            this.levelBestTimes[this.currentLevel] = this.roundTimes.slice();

            const statsBoxes = document.querySelectorAll('.stat-box');
            statsBoxes.forEach(box => box.classList.add('new-record'));

            setTimeout(() => {
                statsBoxes.forEach(box => box.classList.remove('new-record'));
            }, 1500);
        }

        // Check if level unlocked
        const nextLevelBtn = document.getElementById('nextLevelBtn');
        const levelUnlockedDiv = document.getElementById('levelUnlocked');

        if (this.currentLevel === this.highestLevel && this.currentLevel < LEVELS.length) {
            this.highestLevel++;
            levelUnlockedDiv.classList.remove('hidden');
            document.getElementById('unlockedLevel').textContent = this.highestLevel;
            nextLevelBtn.style.display = 'block';
        } else if (this.currentLevel < LEVELS.length) {
            nextLevelBtn.style.display = 'block';
            levelUnlockedDiv.classList.add('hidden');
        } else {
            nextLevelBtn.style.display = 'none';
            levelUnlockedDiv.classList.add('hidden');
            document.getElementById('resultsTitle').textContent = '🏆 Selamat! Semua Level Selesai!';
        }

        this.saveProgress();
    }

    // Next Level
    nextLevel() {
        if (this.currentLevel < LEVELS.length) {
            this.startLevel(this.currentLevel + 1);
        }
    }

    // Retry Level
    retryLevel() {
        this.startLevel(this.currentLevel);
    }

    // Exit Game
    exitGame() {
        if (this.currentRound > 0 && this.currentRound < ROUNDS_PER_LEVEL) {
            if (!confirm('Anda belum menyelesaikan level ini. Yakin ingin keluar?')) {
                return;
            }
        }

        clearTimeout(this.waitTimeout);
        this.clearCanvas();
        this.gameState = 'menu';
        this.showLevelSelect();
    }
}

// Initialize game when DOM is loaded
let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new Game();
});
