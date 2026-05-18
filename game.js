class HorseRunner {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Game state
        this.gameState = 'menu'; // 'menu', 'playing', 'gameOver'
        this.selectedHorse = 'elsa';
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('horseRunnerHighScore') || '0');

        // Game settings
        this.gravity = 0.8;
        this.gameSpeed = 6;
        this.baseSpeed = 6;
        this.speedIncrease = 0.1;
        this.obstacleFrequency = 0.015;
        this.minObstacleDistance = 350;

        // Ground settings
        this.groundHeight = 20;

        // Level system
        this.currentLevel = 1;
        this.levelScores = [0, 500, 1200, 2000, 3000, 4500];
        this.levelThemes = ['field', 'forest', 'mountain', 'desert', 'snow'];
        this.currentTheme = 'field';

        // Game objects
        this.horse = null;
        this.obstacles = [];
        this.clouds = [];
        this.particles = [];

        // Input handling
        this.keys = {};
        this.touchStartY = 0;

        // Animation
        this.animationId = null;
        this.lastTime = 0;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupUI();
        this.resizeCanvas();
        this.createClouds();

        // Start the game loop
        this.gameLoop();
    }

    checkLevelProgression() {
        const newLevel = this.getCurrentLevel();
        if (newLevel > this.currentLevel) {
            this.currentLevel = newLevel;
            this.currentTheme = this.levelThemes[this.currentLevel - 1] || 'snow';
            this.showLevelUpNotification();
        }
    }

    getCurrentLevel() {
        for (let i = this.levelScores.length - 1; i >= 0; i--) {
            if (this.score >= this.levelScores[i]) {
                return i + 1;
            }
        }
        return 1;
    }

    showLevelUpNotification() {
        for (let i = 0; i < 20; i++) {
            this.particles.push(new Particle(
                this.horse.x + this.horse.width / 2,
                this.horse.y + this.horse.height / 2,
                '#FFD700'
            ));
        }
    }

    setupEventListeners() {
        // Keyboard — document level, always works
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                e.preventDefault();
                this.handleJump();
            }
        });

        // Touch — document level for reliable iOS/Android support.
        // Only preventDefault when playing so menu buttons still fire clicks.
        document.addEventListener('touchstart', (e) => {
            if (this.gameState === 'playing' && this.horse) {
                e.preventDefault();
                this.handleJump();
            }
        }, { passive: false });

        // Mouse click fallback (desktop)
        this.canvas.addEventListener('click', () => {
            this.handleJump();
        });

        // Resize
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    handleJump() {
        if (this.gameState === 'playing' && this.horse) {
            this.horse.jump();
        }
    }

    setupUI() {
        // Horse selection
        document.querySelectorAll('.horse-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.horse-option').forEach(o => o.classList.remove('selected'));
                option.classList.add('selected');
                this.selectedHorse = option.dataset.horse;
            });
        });

        // Menu buttons
        document.getElementById('startButton').addEventListener('click', () => this.startGame());
        document.getElementById('restartButton').addEventListener('click', () => this.startGame());
        document.getElementById('menuButton').addEventListener('click', () => this.showMenu());
        document.getElementById('settingsButton').addEventListener('click', () => this.showSettings());
        document.getElementById('leaderboardButton').addEventListener('click', () => this.showLeaderboard());
        document.getElementById('backButton').addEventListener('click', () => this.showMenu());
        document.getElementById('settingsBackButton').addEventListener('click', () => this.showMenu());
        document.getElementById('clearScoresButton').addEventListener('click', () => this.clearScores());
        document.getElementById('resetDefaultsButton').addEventListener('click', () => this.resetDefaults());
    }

    resizeCanvas() {
        const container = document.getElementById('gameContainer');

        if (window.innerWidth < 768) {
            // Mobile layout
            this.canvas.width = window.innerWidth;

            if (window.innerHeight > window.innerWidth) {
                // Portrait mode - use a reasonable fixed height that ensures horse is visible
                this.canvas.height = Math.min(400, window.innerHeight * 0.6);
            } else {
                // Landscape mode - use full height
                this.canvas.height = window.innerHeight;
            }

            // Set CSS size to match
            this.canvas.style.width = window.innerWidth + 'px';
            this.canvas.style.height = this.canvas.height + 'px';

            container.style.width = window.innerWidth + 'px';
            container.style.height = this.canvas.height + 'px';
        } else {
            // Desktop layout
            this.canvas.width = 800;
            this.canvas.height = 400;

            // Reset CSS size for desktop
            this.canvas.style.width = '';
            this.canvas.style.height = '';

            container.style.width = this.canvas.width + 'px';
            container.style.height = this.canvas.height + 'px';
        }
    }

    getGroundLevel() {
        return this.canvas.height - this.groundHeight;
    }

    createClouds() {
        this.clouds = [];
        for (let i = 0; i < 5; i++) {
            this.clouds.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * 150 + 20,
                size: Math.random() * 30 + 20,
                speed: Math.random() * 0.5 + 0.2
            });
        }
    }

    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.gameSpeed = this.baseSpeed;
        this.currentLevel = 1;
        this.currentTheme = 'field';
        this.obstacles = [];
        this.particles = [];

        // Hide menus, show game UI
        document.getElementById('startMenu').classList.add('hidden');
        document.getElementById('gameOverMenu').classList.add('hidden');
        document.getElementById('leaderboardMenu').classList.add('hidden');
        document.getElementById('gameUI').classList.remove('hidden');

        // Create horse
        const horseGroundY = this.getGroundLevel() - 60; // 60 is horse height
        this.horse = new Horse(this.selectedHorse, this.canvas.width * 0.15, horseGroundY, this.getGroundLevel());
    }

    gameOver() {
        this.gameState = 'gameOver';

        // Check for high score
        const isNewHighScore = this.score > this.highScore;
        if (isNewHighScore) {
            this.highScore = this.score;
            localStorage.setItem('horseRunnerHighScore', this.highScore.toString());
            this.saveScore(this.score);
        }

        // Show game over menu
        document.getElementById('gameUI').classList.add('hidden');
        document.getElementById('finalScore').textContent = `Score: ${this.score}`;
        document.getElementById('newHighScore').classList.toggle('hidden', !isNewHighScore);
        document.getElementById('gameOverMenu').classList.remove('hidden');
    }

    showMenu() {
        this.gameState = 'menu';
        document.getElementById('startMenu').classList.remove('hidden');
        document.getElementById('gameOverMenu').classList.add('hidden');
        document.getElementById('settingsMenu').classList.add('hidden');
        document.getElementById('leaderboardMenu').classList.add('hidden');
        document.getElementById('gameUI').classList.add('hidden');
    }

    showSettings() {
        document.getElementById('startMenu').classList.add('hidden');
        document.getElementById('settingsMenu').classList.remove('hidden');
    }

    showLeaderboard() {
        document.getElementById('startMenu').classList.add('hidden');
        document.getElementById('leaderboardMenu').classList.remove('hidden');
        this.updateLeaderboardDisplay();
    }

    saveScore(score) {
        let scores = JSON.parse(localStorage.getItem('horseRunnerScores') || '[]');
        scores.push({
            score: score,
            horse: this.selectedHorse,
            date: new Date().toLocaleDateString()
        });
        scores.sort((a, b) => b.score - a.score);
        scores = scores.slice(0, 10); // Keep top 10
        localStorage.setItem('horseRunnerScores', JSON.stringify(scores));
    }

    updateLeaderboardDisplay() {
        const scores = JSON.parse(localStorage.getItem('horseRunnerScores') || '[]');
        const scoresList = document.getElementById('scoresList');

        if (scores.length === 0) {
            scoresList.innerHTML = '<li>No scores yet!</li>';
            return;
        }

        scoresList.innerHTML = scores.map((score, index) =>
            `<li>#${index + 1} - ${score.score} points (${score.horse === 'queensie' ? 'Queensie' : 'Elsa'}) - ${score.date}</li>`
        ).join('');
    }

    clearScores() {
        if (confirm('Are you sure you want to clear all scores?')) {
            localStorage.removeItem('horseRunnerScores');
            localStorage.removeItem('horseRunnerHighScore');
            this.highScore = 0;
            this.updateLeaderboardDisplay();
        }
    }

    resetDefaults() {
        this.gravity = 0.8;
        this.gameSpeed = 6;
        this.baseSpeed = 6;
        this.speedIncrease = 0.1;
        this.obstacleFrequency = 0.015;
        this.minObstacleDistance = 350;
    }

    createObstacle() {
        if (this.obstacles.length === 0 || this.obstacles[this.obstacles.length - 1].x < this.canvas.width - this.minObstacleDistance) {
            const types = ['showJump', 'crossRails', 'gate', 'fallenTree', 'car', 'chicken', 'waterJump'];
            const type = types[Math.floor(Math.random() * types.length)];
            const groundLevel = this.getGroundLevel();
            this.obstacles.push(new Obstacle(this.canvas.width + 50, groundLevel, type));
        }
    }

    update(deltaTime) {
        if (this.gameState !== 'playing') return;

        // Update score
        this.score += Math.floor(this.gameSpeed / 6);
        document.getElementById('currentScore').textContent = this.score;

        // Increase difficulty
        this.gameSpeed = this.baseSpeed + (this.score * this.speedIncrease / 100);

        // Check for level progression
        this.checkLevelProgression();

        // Update horse
        this.horse.update(deltaTime);

        // Update obstacles
        this.obstacles.forEach((obstacle, index) => {
            obstacle.update(this.gameSpeed);

            // Check collision
            if (this.horse.checkCollision(obstacle)) {
                this.gameOver();
                return;
            }

            // Remove obstacles that are off screen
            if (obstacle.x + obstacle.width < 0) {
                this.obstacles.splice(index, 1);
            }
        });

        // Create new obstacles
        if (Math.random() < this.obstacleFrequency + (this.score * 0.0001)) {
            this.createObstacle();
        }

        // Update clouds
        this.clouds.forEach(cloud => {
            cloud.x -= cloud.speed;
            if (cloud.x + cloud.size < 0) {
                cloud.x = this.canvas.width + cloud.size;
                cloud.y = Math.random() * 150 + 20;
            }
        });

        // Update particles
        this.particles.forEach((particle, index) => {
            particle.update();
            if (particle.life <= 0) {
                this.particles.splice(index, 1);
            }
        });

        // Create dust particles
        if (this.horse.isGrounded && Math.random() < 0.3) {
            this.particles.push(new Particle(this.horse.x - 10, this.horse.y + this.horse.height, '#8B4513'));
        }
    }

    render() {
        // Clear canvas with themed background
        this.renderBackground();

        // Draw clouds
        this.ctx.fillStyle = '#FFFFFF';
        this.clouds.forEach(cloud => {
            this.drawCloud(cloud.x, cloud.y, cloud.size);
        });

        // Draw ground
        let groundColor;
        switch (this.currentTheme) {
            case 'field': groundColor = '#228B22'; break;
            case 'forest': groundColor = '#2F4F2F'; break;
            case 'mountain': groundColor = '#696969'; break;
            case 'desert': groundColor = '#D2691E'; break;
            case 'snow': groundColor = '#F0F8FF'; break;
            default: groundColor = '#8FBC8F';
        }
        this.ctx.fillStyle = groundColor;
        this.ctx.fillRect(0, this.getGroundLevel(), this.canvas.width, this.groundHeight);

        // Draw level display
        if (this.gameState === 'playing') {
            this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
            this.ctx.fillRect(this.canvas.width - 120, 10, 110, 40);

            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.font = '14px Arial';
            this.ctx.fillText(`Level ${this.currentLevel}`, this.canvas.width - 115, 30);
            this.ctx.font = '12px Arial';
            this.ctx.fillText(`${this.currentTheme}`, this.canvas.width - 115, 45);
        }

        if (this.gameState === 'playing') {
            // Draw game objects
            this.horse.render(this.ctx);

            this.obstacles.forEach(obstacle => {
                obstacle.render(this.ctx);
            });

            this.particles.forEach(particle => {
                particle.render(this.ctx);
            });
        }
    }

    renderBackground() {
        // Professional 80s pixel art backgrounds - no gradients!
        this.ctx.imageSmoothingEnabled = false; // Crisp pixels

        const skyHeight = this.canvas.height * 0.6;
        const groundHeight = this.canvas.height * 0.4;

        switch (this.currentTheme) {
            case 'field':
                // Sky
                this.ctx.fillStyle = '#4169E1'; // Royal blue
                this.ctx.fillRect(0, 0, this.canvas.width, skyHeight);
                // Ground bands
                this.ctx.fillStyle = '#32CD32'; // Lime green
                this.ctx.fillRect(0, skyHeight, this.canvas.width, groundHeight * 0.7);
                this.ctx.fillStyle = '#228B22'; // Forest green
                this.ctx.fillRect(0, skyHeight + groundHeight * 0.7, this.canvas.width, groundHeight * 0.3);
                break;

            case 'forest':
                // Dark forest sky
                this.ctx.fillStyle = '#2F4F4F'; // Dark slate gray
                this.ctx.fillRect(0, 0, this.canvas.width, skyHeight);
                // Forest floor
                this.ctx.fillStyle = '#556B2F'; // Dark olive green
                this.ctx.fillRect(0, skyHeight, this.canvas.width, groundHeight * 0.8);
                this.ctx.fillStyle = '#8B4513'; // Saddle brown
                this.ctx.fillRect(0, skyHeight + groundHeight * 0.8, this.canvas.width, groundHeight * 0.2);
                this.drawPixelTrees();
                break;

            case 'mountain':
                // Mountain sky
                this.ctx.fillStyle = '#87CEEB'; // Sky blue
                this.ctx.fillRect(0, 0, this.canvas.width, skyHeight);
                // Rocky ground
                this.ctx.fillStyle = '#A0A0A0'; // Gray
                this.ctx.fillRect(0, skyHeight, this.canvas.width, groundHeight * 0.6);
                this.ctx.fillStyle = '#696969'; // Dim gray
                this.ctx.fillRect(0, skyHeight + groundHeight * 0.6, this.canvas.width, groundHeight * 0.4);
                this.drawPixelMountains();
                break;

            case 'desert':
                // Desert sky
                this.ctx.fillStyle = '#FFE4B5'; // Moccasin
                this.ctx.fillRect(0, 0, this.canvas.width, skyHeight);
                // Sand dunes
                this.ctx.fillStyle = '#F4A460'; // Sandy brown
                this.ctx.fillRect(0, skyHeight, this.canvas.width, groundHeight * 0.7);
                this.ctx.fillStyle = '#D2691E'; // Chocolate
                this.ctx.fillRect(0, skyHeight + groundHeight * 0.7, this.canvas.width, groundHeight * 0.3);
                this.drawPixelCacti();
                break;

            case 'snow':
                // Snowy sky
                this.ctx.fillStyle = '#F0F8FF'; // Alice blue
                this.ctx.fillRect(0, 0, this.canvas.width, skyHeight);
                // Snow ground
                this.ctx.fillStyle = '#FFFAFA'; // Snow
                this.ctx.fillRect(0, skyHeight, this.canvas.width, groundHeight * 0.8);
                this.ctx.fillStyle = '#E6E6FA'; // Lavender
                this.ctx.fillRect(0, skyHeight + groundHeight * 0.8, this.canvas.width, groundHeight * 0.2);
                this.drawPixelSnow();
                break;

            default:
                this.ctx.fillStyle = '#4169E1';
                this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    drawPixelTrees() {
        const treeCount = Math.floor(this.canvas.width / 120);
        for (let i = 0; i < treeCount; i++) {
            const x = i * 120 + 50;
            const y = this.canvas.height * 0.6;

            // Tree trunk (blocky)
            this.ctx.fillStyle = '#8B4513';
            this.ctx.fillRect(x, y, 12, 40);

            // Tree crown (geometric)
            this.ctx.fillStyle = '#228B22';
            this.ctx.fillRect(x - 10, y - 15, 32, 20);
            this.ctx.fillRect(x - 5, y - 25, 22, 15);
        }
    }

    drawPixelMountains() {
        const mountainCount = 4;
        for (let i = 0; i < mountainCount; i++) {
            const x = i * (this.canvas.width / mountainCount);
            const y = this.canvas.height * 0.3;
            const width = this.canvas.width / mountainCount + 20;

            // Stepped mountain outline
            this.ctx.fillStyle = '#708090';
            this.ctx.fillRect(x, y, width, this.canvas.height * 0.3);
            this.ctx.fillRect(x + 20, y - 20, width - 40, 20);
            this.ctx.fillRect(x + 40, y - 35, width - 80, 15);
        }
    }

    drawPixelCacti() {
        const cactiCount = Math.floor(this.canvas.width / 150);
        for (let i = 0; i < cactiCount; i++) {
            const x = i * 150 + 75;
            const y = this.canvas.height * 0.7;

            // Cactus body (blocky)
            this.ctx.fillStyle = '#228B22';
            this.ctx.fillRect(x, y, 8, 30);
            // Cactus arms
            this.ctx.fillRect(x - 6, y + 10, 6, 12);
            this.ctx.fillRect(x + 8, y + 8, 6, 15);
        }
    }

    drawPixelSnow() {
        // Falling pixel snow
        const snowCount = 20;
        for (let i = 0; i < snowCount; i++) {
            const x = (i * 47 + Date.now() * 0.01) % this.canvas.width;
            const y = (i * 23 + Date.now() * 0.02) % this.canvas.height;

            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.fillRect(x, y, 2, 2);
        }
    }

    drawCloud(x, y, size) {
        // Professional 80s pixel art clouds - blocky rectangles only!
        this.ctx.imageSmoothingEnabled = false;
        this.ctx.fillStyle = '#FFFFFF';

        // Main cloud body (rectangular)
        this.ctx.fillRect(x - size * 0.6, y, size * 1.2, size * 0.4);
        this.ctx.fillRect(x - size * 0.4, y - size * 0.2, size * 0.8, size * 0.6);
        this.ctx.fillRect(x - size * 0.2, y - size * 0.3, size * 0.4, size * 0.8);

        // Cloud puffs (geometric)
        this.ctx.fillRect(x - size * 0.8, y + size * 0.1, size * 0.4, size * 0.3);
        this.ctx.fillRect(x + size * 0.4, y + size * 0.1, size * 0.4, size * 0.3);
        this.ctx.fillRect(x - size * 0.1, y - size * 0.4, size * 0.2, size * 0.3);
    }

    gameLoop(currentTime = 0) {
        // Cap deltaTime so a backgrounded tab doesn't cause a huge physics jump
        const deltaTime = Math.min(currentTime - this.lastTime, 50);
        this.lastTime = currentTime;

        try {
            if (this.canvas && this.ctx) {
                this.update(deltaTime);
                this.render();
            }
        } catch (err) {
            // Don't let a single-frame error kill the loop
        }

        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }
}

class Horse {
    constructor(type, x, y, groundLevel) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.groundLevel = groundLevel;
        this.width = 60;
        this.height = 60;
        this.velocityY = 0;
        this.isGrounded = true;
        this.jumpPower = -16;
        this.animationFrame = 0;
        this.animationSpeed = 0.2;
        this.color = type === 'queensie' ? '#F5DEB3' : '#FFFFFF';
        this.outline = type === 'queensie' ? '#D2B48C' : '#E0E0E0';
    }

    jump() {
        if (this.isGrounded) {
            this.velocityY = this.jumpPower;
            this.isGrounded = false;
        }
    }

    update(deltaTime) {
        // Apply gravity
        this.velocityY += 0.8;
        this.y += this.velocityY;

        // Ground collision
        const groundY = this.groundLevel - this.height;
        if (this.y >= groundY) {
            this.y = groundY;
            this.velocityY = 0;
            this.isGrounded = true;
        }

        // Update animation
        this.animationFrame += this.animationSpeed;
        if (this.animationFrame >= 4) {
            this.animationFrame = 0;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.imageSmoothingEnabled = false; // Crisp pixels

        // Professional 80s colors with shading
        const bodyColor = this.type === 'queensie' ? '#F5DEB3' : '#FFFFFF';
        const shadowColor = this.type === 'queensie' ? '#D2B48C' : '#E0E0E0';
        const darkShadowColor = this.type === 'queensie' ? '#CD853F' : '#C0C0C0';
        const maneColor = this.type === 'queensie' ? '#8B4513' : '#696969';
        const darkManeColor = this.type === 'queensie' ? '#654321' : '#505050';

        const frame = Math.floor(this.animationFrame);
        const legOffset = this.isGrounded ? (frame % 2 === 0 ? 0 : 3) : 0;

        // Main body with shading
        ctx.fillStyle = bodyColor;
        ctx.fillRect(this.x + 8, this.y + 20, 40, 25);
        // Body shadow
        ctx.fillStyle = shadowColor;
        ctx.fillRect(this.x + 8, this.y + 35, 40, 5);
        ctx.fillRect(this.x + 43, this.y + 25, 5, 15);

        // Neck with shading
        ctx.fillStyle = bodyColor;
        ctx.fillRect(this.x + 48, this.y + 15, 15, 20);
        ctx.fillStyle = shadowColor;
        ctx.fillRect(this.x + 58, this.y + 20, 5, 10);

        // Head with detailed shading
        ctx.fillStyle = bodyColor;
        ctx.fillRect(this.x + 55, this.y + 5, 20, 15);
        ctx.fillStyle = shadowColor;
        ctx.fillRect(this.x + 70, this.y + 10, 5, 8);

        // Detailed ears
        ctx.fillStyle = bodyColor;
        ctx.fillRect(this.x + 60, this.y + 5, 4, 8);
        ctx.fillRect(this.x + 68, this.y + 5, 4, 8);
        ctx.fillStyle = darkShadowColor;
        ctx.fillRect(this.x + 61, this.y + 7, 2, 4);
        ctx.fillRect(this.x + 69, this.y + 7, 2, 4);

        // Professional eye with highlight
        ctx.fillStyle = '#000000';
        ctx.fillRect(this.x + 66, this.y + 10, 4, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(this.x + 67, this.y + 10, 1, 1);

        // Enhanced mane with layers
        ctx.fillStyle = maneColor;
        ctx.fillRect(this.x + 55, this.y + 2, 3, 15);
        ctx.fillRect(this.x + 52, this.y + 8, 8, 3);
        ctx.fillRect(this.x + 50, this.y + 12, 5, 3);
        ctx.fillStyle = darkManeColor;
        ctx.fillRect(this.x + 56, this.y + 3, 1, 12);
        ctx.fillRect(this.x + 53, this.y + 9, 6, 1);

        // Enhanced tail
        ctx.fillStyle = maneColor;
        ctx.fillRect(this.x + 2, this.y + 25, 6, 15);
        ctx.fillStyle = darkManeColor;
        ctx.fillRect(this.x + 3, this.y + 26, 1, 12);

        // Professional legs with shading
        ctx.fillStyle = bodyColor;
        // Front legs
        ctx.fillRect(this.x + 40, this.y + 45, 6, 15 + legOffset);
        ctx.fillRect(this.x + 50, this.y + 45, 6, 15 - legOffset);
        // Back legs
        ctx.fillRect(this.x + 15, this.y + 45, 6, 15 - legOffset);
        ctx.fillRect(this.x + 25, this.y + 45, 6, 15 + legOffset);

        // Leg shading
        ctx.fillStyle = shadowColor;
        ctx.fillRect(this.x + 44, this.y + 50, 2, 8 + legOffset);
        ctx.fillRect(this.x + 54, this.y + 50, 2, 8 - legOffset);
        ctx.fillRect(this.x + 19, this.y + 50, 2, 8 - legOffset);
        ctx.fillRect(this.x + 29, this.y + 50, 2, 8 + legOffset);

        // Enhanced hooves
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(this.x + 40, this.y + 58 + legOffset, 6, 4);
        ctx.fillRect(this.x + 50, this.y + 58 - legOffset, 6, 4);
        ctx.fillRect(this.x + 15, this.y + 58 - legOffset, 6, 4);
        ctx.fillRect(this.x + 25, this.y + 58 + legOffset, 6, 4);

        // Hoof highlights
        ctx.fillStyle = '#333333';
        ctx.fillRect(this.x + 41, this.y + 58 + legOffset, 2, 2);
        ctx.fillRect(this.x + 51, this.y + 58 - legOffset, 2, 2);
        ctx.fillRect(this.x + 16, this.y + 58 - legOffset, 2, 2);
        ctx.fillRect(this.x + 26, this.y + 58 + legOffset, 2, 2);

        ctx.restore();
    }

    checkCollision(obstacle) {
        return this.x < obstacle.x + obstacle.width &&
               this.x + this.width > obstacle.x &&
               this.y < obstacle.y + obstacle.height &&
               this.y + this.height > obstacle.y;
    }
}

class Obstacle {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;

        // Set dimensions based on obstacle type
        switch(type) {
            case 'showJump':
                this.width = 35;
                this.height = 45;
                break;
            case 'crossRails':
                this.width = 40;
                this.height = 35;
                break;
            case 'gate':
                this.width = 32;
                this.height = 50;
                break;
            case 'fallenTree':
                this.width = 50;
                this.height = 25;
                break;
            case 'car':
                this.width = 60;
                this.height = 30;
                break;
            case 'chicken':
                this.width = 20;
                this.height = 15;
                break;
            case 'waterJump':
                this.width = 45;
                this.height = 30;
                break;
            default:
                this.width = 30;
                this.height = 40;
        }

        // Position obstacles on the ground properly
        this.y = y - this.height;
    }

    update(speed) {
        this.x -= speed;
    }

    render(ctx) {
        ctx.save();
        ctx.imageSmoothingEnabled = false; // Professional 80s crisp pixels

        switch (this.type) {
            case 'showJump':
                // Professional posts with shading
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(this.x, this.y, 4, this.height);
                ctx.fillRect(this.x + this.width - 4, this.y, 4, this.height);
                // Post highlights
                ctx.fillStyle = '#A0522D';
                ctx.fillRect(this.x, this.y, 1, this.height);
                ctx.fillRect(this.x + this.width - 4, this.y, 1, this.height);
                // Post shadows
                ctx.fillStyle = '#654321';
                ctx.fillRect(this.x + 3, this.y, 1, this.height);
                ctx.fillRect(this.x + this.width - 1, this.y, 1, this.height);

                // Professional striped pole with 3D effect
                const stripeWidth = 3;
                for (let i = 0; i < this.width - 8; i += stripeWidth) {
                    const isRed = Math.floor(i / stripeWidth) % 2 === 0;
                    ctx.fillStyle = isRed ? '#FF0000' : '#FFFFFF';
                    ctx.fillRect(this.x + 4 + i, this.y + this.height - 12, stripeWidth, 8);
                    // Add 3D effect
                    ctx.fillStyle = isRed ? '#CC0000' : '#E0E0E0';
                    ctx.fillRect(this.x + 4 + i, this.y + this.height - 5, stripeWidth, 1);
                }
                break;

            case 'gate':
                // Professional farm gate with slats
                ctx.fillStyle = '#654321';
                ctx.fillRect(this.x, this.y, this.width, this.height);

                // Gate posts with shading
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(this.x, this.y, 6, this.height);
                ctx.fillRect(this.x + this.width - 6, this.y, 6, this.height);
                // Post highlights
                ctx.fillStyle = '#A0522D';
                ctx.fillRect(this.x, this.y, 2, this.height);
                ctx.fillRect(this.x + this.width - 6, this.y, 2, this.height);

                // Professional gate slats
                ctx.fillStyle = '#8B4513';
                for (let i = 0; i < 4; i++) {
                    const slat = this.y + (i * 10) + 8;
                    ctx.fillRect(this.x + 6, slat, this.width - 12, 3);
                    // Slat highlights
                    ctx.fillStyle = '#A0522D';
                    ctx.fillRect(this.x + 6, slat, this.width - 12, 1);
                    ctx.fillStyle = '#8B4513';
                }
                break;

            case 'fallenTree':
                // Professional tree trunk with bark texture
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(this.x, this.y, this.width, this.height);

                // Bark texture with shadows
                ctx.fillStyle = '#654321';
                ctx.fillRect(this.x, this.y + this.height - 3, this.width, 3);
                ctx.fillRect(this.x + this.width - 2, this.y, 2, this.height);

                // Tree rings (professional circular effects)
                ctx.fillStyle = '#A0522D';
                for (let i = 0; i < 3; i++) {
                    const ringX = this.x + 8 + (i * 12);
                    ctx.fillRect(ringX, this.y + 4, 6, this.height - 8);
                    ctx.fillRect(ringX - 2, this.y + 6, 10, this.height - 12);
                }
                break;

            case 'car':
                // Professional 80s car with geometric design
                ctx.fillStyle = '#FF0000';
                ctx.fillRect(this.x, this.y + 8, this.width, this.height - 12);

                // Car roof with highlights
                ctx.fillStyle = '#CC0000';
                ctx.fillRect(this.x + 8, this.y, this.width - 16, 12);
                ctx.fillStyle = '#FF4444';
                ctx.fillRect(this.x + 8, this.y, this.width - 16, 3);

                // Windshield
                ctx.fillStyle = '#87CEEB';
                ctx.fillRect(this.x + 12, this.y + 2, this.width - 24, 8);

                // Professional blocky wheels
                ctx.fillStyle = '#1a1a1a';
                ctx.fillRect(this.x + 6, this.y + this.height - 8, 12, 8);
                ctx.fillRect(this.x + this.width - 18, this.y + this.height - 8, 12, 8);
                // Wheel highlights
                ctx.fillStyle = '#333333';
                ctx.fillRect(this.x + 8, this.y + this.height - 6, 8, 4);
                ctx.fillRect(this.x + this.width - 16, this.y + this.height - 6, 8, 4);

                // Car body shading
                ctx.fillStyle = '#CC0000';
                ctx.fillRect(this.x, this.y + this.height - 4, this.width, 2);
                ctx.fillRect(this.x + this.width - 2, this.y + 8, 2, this.height - 12);
                break;

            case 'chicken':
                // Professional 80s pixel chicken
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(this.x + 2, this.y + 6, 14, 8); // Body

                // Head with shading
                ctx.fillRect(this.x + 12, this.y + 2, 8, 8);
                ctx.fillStyle = '#F0F0F0';
                ctx.fillRect(this.x + 17, this.y + 4, 3, 4);

                // Professional beak
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(this.x + 18, this.y + 5, 3, 2);
                ctx.fillStyle = '#FFA500';
                ctx.fillRect(this.x + 19, this.y + 6, 2, 1);

                // Professional eye with highlight
                ctx.fillStyle = '#000000';
                ctx.fillRect(this.x + 15, this.y + 4, 2, 2);
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(this.x + 15, this.y + 4, 1, 1);

                // Chicken legs
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(this.x + 6, this.y + 13, 2, 3);
                ctx.fillRect(this.x + 10, this.y + 13, 2, 3);

                // Comb (red crest)
                ctx.fillStyle = '#FF0000';
                ctx.fillRect(this.x + 14, this.y + 1, 2, 3);
                ctx.fillRect(this.x + 16, this.y, 2, 4);
                break;

            case 'waterJump':
                // Professional water effect with reflections
                ctx.fillStyle = '#4169E1';
                ctx.fillRect(this.x, this.y + this.height - 8, this.width, 8);
                // Water highlights
                ctx.fillStyle = '#6495ED';
                ctx.fillRect(this.x, this.y + this.height - 8, this.width, 2);
                ctx.fillRect(this.x + 5, this.y + this.height - 4, this.width - 10, 1);

                // Professional jump posts
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(this.x, this.y, 4, this.height - 10);
                ctx.fillRect(this.x + this.width - 4, this.y, 4, this.height - 10);
                // Post highlights
                ctx.fillStyle = '#A0522D';
                ctx.fillRect(this.x, this.y, 1, this.height - 10);
                ctx.fillRect(this.x + this.width - 4, this.y, 1, this.height - 10);

                // Professional rail
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(this.x + 4, this.y + 8, this.width - 8, 4);
                ctx.fillStyle = '#E0E0E0';
                ctx.fillRect(this.x + 4, this.y + 11, this.width - 8, 1);
                break;

            default:
                // Default obstacle (basic post)
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(this.x, this.y, this.width, this.height);
                ctx.fillStyle = '#A0522D';
                ctx.fillRect(this.x, this.y, 2, this.height);
        }

        ctx.restore();
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.velocityX = (Math.random() - 0.5) * 4;
        this.velocityY = -Math.random() * 3 - 1;
        this.life = 30;
        this.maxLife = 30;
        this.color = color;
        this.size = Math.random() * 3 + 2;
    }

    update() {
        this.x += this.velocityX;
        this.y += this.velocityY;
        this.velocityY += 0.1; // gravity
        this.life--;
    }

    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.fillStyle = this.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
        ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
        ctx.restore();
    }
}

// Start the game when page loads
let gameInstance = null;
document.addEventListener('DOMContentLoaded', () => {
    gameInstance = new HorseRunner();
    window.gameInstance = gameInstance;
});

// Register service worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}