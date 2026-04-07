class WhackAMoleGame {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.timeLeft = 30;
        this.gameActive = false;
        this.currentMole = null;
        this.isBossRound = false;
        this.holes = document.querySelectorAll('.hole');
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.scoreDisplay = document.getElementById('score');
        this.timerDisplay = document.getElementById('timer');
        this.levelDisplay = document.getElementById('level');
        this.infoText = document.getElementById('info-text');
        this.gameBoard = document.querySelector('.game-board');
        
        // Game settings
        this.baseMoleShowTime = 1000; // ms
        this.baseHideTime = 1200; // ms
        this.baseSpawnChance = 0.7;
        this.initialTime = 30;
        this.levelsToWin = 3;
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.holes.forEach(hole => {
            hole.addEventListener('click', (e) => this.hitMole(e));
        });
    }

    startGame() {
        this.score = 0;
        this.level = 1;
        this.timeLeft = this.initialTime;
        this.gameActive = true;
        this.isBossRound = false;
        this.currentMole = null;
        
        this.startBtn.disabled = true;
        this.resetBtn.disabled = false;
        this.updateDisplay();
        this.showInfo();
        
        this.spawnMoles();
        this.startTimer();
    }

    startTimer() {
        const timerInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            
            if (this.timeLeft <= 0) {
                clearInterval(timerInterval);
                this.gameActive = false;
                this.handleEndLevel();
            }
        }, 1000);
    }

    handleEndLevel() {
        this.hideMole();
        
        if (this.level < this.levelsToWin) {
            // Advance to next level
            this.level++;
            setTimeout(() => this.nextLevelScreen(), 500);
        } else {
            // Boss round
            this.isBossRound = true;
            setTimeout(() => this.startBossRound(), 500);
        }
    }

    nextLevelScreen() {
        this.infoText.textContent = `🎯 LEVEL ${this.level} - Chuẩn bị sẵn sàng!`;
        this.infoText.classList.add('warning');
        
        setTimeout(() => {
            this.infoText.classList.remove('warning');
            this.timeLeft = this.initialTime;
            this.gameActive = true;
            this.updateDisplay();
            this.spawnMoles();
            this.startTimer();
        }, 2000);
    }

    startBossRound() {
        this.innerHTMLText.textContent = ``;
        this.gameBoard.classList.add('boss-round');
        this.infoText.textContent = `🏆 BOSS ROUND - ĐẬP BỎ CHỦ TỊCH CỦA CÁC CHUỘT! 👑`;
        this.infoText.classList.add('boss');
        
        setTimeout(() => {
            this.timeLeft = 20; // Boss round has shorter time
            this.gameActive = true;
            this.updateDisplay();
            this.spawnBossMoles();
            this.startTimer();
        }, 3000);
    }

    spawnMoles() {
        if (!this.gameActive) return;

        // Difficulty scaling
        const speedMultiplier = 1 + (this.level - 1) * 0.25;
        const moleShowTime = this.baseMoleShowTime / speedMultiplier;
        const hideTime = this.baseHideTime / speedMultiplier;
        
        // Increased spawn frequency
        const spawnChance = Math.min(0.9, this.baseSpawnChance + (this.level - 1) * 0.08);
        
        if (Math.random() < spawnChance) {
            this.showRandomMole(false);
        }
        
        // 30% chance for fake mole
        if (Math.random() < 0.3 && this.level > 1) {
            setTimeout(() => {
                if (this.gameActive) {
                    this.showRandomMole(true);
                }
            }, hideTime / 2);
        }

        setTimeout(() => this.spawnMoles(), hideTime);
    }

    spawnBossMoles() {
        if (!this.gameActive) return;

        // Boss mode: faster, more frequent, multiple moles
        const showTime = 600;
        const hideTime = 700;
        
        // 80% chance to spawn boss mole
        if (Math.random() < 0.8) {
            this.showBossMole();
        }
        
        // Occasionally spawn fake moles as distraction
        if (Math.random() < 0.4) {
            setTimeout(() => {
                if (this.gameActive) {
                    this.showRandomMole(true);
                }
            }, hideTime / 3);
        }

        setTimeout(() => this.spawnBossMoles(), hideTime);
    }

    showRandomMole(isFake = false) {
        if (!this.gameActive) return;
        
        const randomHole = this.holes[Math.floor(Math.random() * this.holes.length)];
        this.showMole(randomHole, isFake, false);
    }

    showBossMole() {
        if (!this.gameActive) return;
        
        const randomHole = this.holes[Math.floor(Math.random() * this.holes.length)];
        this.showMole(randomHole, false, true);
    }

    showMole(hole, isFake = false, isBoss = false) {
        // Remove any existing mole in that hole
        const existingMole = hole.querySelector('.mole');
        if (existingMole) return;
        
        const mole = document.createElement('div');
        mole.className = 'mole';
        if (isFake) mole.classList.add('fake');
        if (isBoss) mole.classList.add('boss');
        
        // Create mole ears
        const ears = document.createElement('div');
        ears.className = 'mole-ears';
        mole.appendChild(ears);
        
        // Create nose
        const nose = document.createElement('div');
        nose.className = 'mole-nose';
        mole.appendChild(nose);
        
        // Add to hole
        hole.appendChild(mole);
        hole.classList.add('active');
        
        // Pop animation
        mole.classList.add('popping');
        
        // Store mole info
        mole.isFake = isFake;
        mole.isBoss = isBoss;
        
        // Auto hide
        const hideTime = isBoss ? 500 : 800;
        const hideTimeout = setTimeout(() => {
            this.hideMole(hole);
        }, hideTime);
        
        mole.hideTimeout = hideTimeout;
    }

    hideMole(hole = null) {
        if (hole) {
            const mole = hole.querySelector('.mole');
            if (mole) {
                clearTimeout(mole.hideTimeout);
                mole.remove();
                hole.classList.remove('active');
            }
        } else {
            this.holes.forEach(h => this.hideMole(h));
        }
    }

    hitMole(event) {
        if (!this.gameActive) return;
        
        const hole = event.currentTarget;
        const mole = hole.querySelector('.mole');
        
        if (!mole) {
            // Clicked on empty hole - can be punishment
            if (this.isBossRound && Math.random() < 0.2) {
                this.showScorePopup(hole, -3, '#ff6b6b');
                this.score -= 3;
            }
            return;
        }
        
        clearTimeout(mole.hideTimeout);
        mole.classList.add('hit');
        
        let points = 0;
        if (mole.isFake) {
            points = -5;
            this.showScorePopup(hole, points, '#ff6b6b');
        } else if (mole.isBoss) {
            points = 30; // Boss gives more points
            this.showScorePopup(hole, points, '#ffd700');
            this.showBossHitEffect();
        } else {
            points = 10;
            this.showScorePopup(hole, points, '#4caf50');
        }
        
        this.score += points;
        this.updateDisplay();
        
        setTimeout(() => {
            mole.remove();
            hole.classList.remove('active');
        }, 200);
    }

    showBossHitEffect() {
        this.gameBoard.style.animation = 'none';
        setTimeout(() => {
            this.gameBoard.style.animation = 'shake 0.3s ease-in-out';
        }, 10);
    }

    showScorePopup(hole, points, color) {
        const popup = document.createElement('div');
        popup.className = 'score-popup';
        popup.textContent = (points > 0 ? '+' : '') + points;
        popup.style.color = color;
        popup.style.left = hole.getBoundingClientRect().left + 'px';
        popup.style.top = hole.getBoundingClientRect().top + 'px';
        
        document.body.appendChild(popup);
        
        setTimeout(() => popup.remove(), 1000);
    }

    showInfo() {
        if (this.isBossRound) {
            this.infoText.textContent = `🏆 BOSS ROUND - ĐẬP BỎ CHỦ TỊCH! 👑`;
            this.infoText.classList.add('boss');
        } else {
            this.infoText.textContent = `Màn ${this.level}: Hãy đập chuột!`;
            this.infoText.classList.remove('boss');
        }
    }

    updateDisplay() {
        this.scoreDisplay.textContent = this.score;
        this.timerDisplay.textContent = this.timeLeft;
        this.levelDisplay.textContent = this.level;
    }

    endGame() {
        this.gameActive = false;
        this.hideMole();
        this.startBtn.disabled = false;
        this.resetBtn.disabled = true;
        
        let message = '';
        if (this.isBossRound) {
            if (this.score >= 150) {
                message = `🏆 BẠN LÀ VUA CHUỘT! Điểm: ${this.score}`;
            } else if (this.score >= 100) {
                message = `⭐ XUẤT SẮC! Điểm: ${this.score}`;
            } else {
                message = `💪 CỐ GẮNG LẦN TIẾP THEO! Điểm: ${this.score}`;
            }
        } else {
            message = `Kết thúc! Điểm: ${this.score}`;
        }
        
        this.infoText.textContent = message;
        this.gameBoard.classList.remove('boss-round');
    }

    reset() {
        this.gameActive = false;
        this.hideMole();
        this.score = 0;
        this.level = 1;
        this.timeLeft = this.initialTime;
        this.isBossRound = false;
        this.updateDisplay();
        this.infoText.textContent = 'Chuẩn bị bắt đầu...';
        this.infoText.classList.remove('boss', 'warning');
        this.startBtn.disabled = false;
        this.resetBtn.disabled = true;
        this.gameBoard.classList.remove('boss-round');
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new WhackAMoleGame();
    
    // Handle end game when timer reaches 0
    const originalStartTimer = game.startTimer.bind(game);
    game.startTimer = function() {
        const timerInterval = setInterval(() => {
            if (!this.gameActive) {
                clearInterval(timerInterval);
                return;
            }
            
            this.timeLeft--;
            this.updateDisplay();
            
            if (this.timeLeft <= 0) {
                clearInterval(timerInterval);
                this.gameActive = false;
                
                if (this.isBossRound) {
                    this.endGame();
                } else {
                    this.handleEndLevel();
                }
            }
        }, 1000);
    };
});
