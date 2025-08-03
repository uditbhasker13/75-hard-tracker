// 75 Hard Challenge Tracker - JavaScript Implementation (Fixed)

class ChallengeTracker {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'landing';
        this.data = {
            challengeRules: [
                {
                    id: 1,
                    task: "Follow a diet",
                    description: "Follow any structured diet with no cheat meals and no alcohol for 75 days",
                    icon: "🥗"
                },
                {
                    id: 2,
                    task: "Two 45-minute workouts",
                    description: "Complete two 45-minute workouts daily, with one being outdoors regardless of weather",
                    icon: "💪"
                },
                {
                    id: 3,
                    task: "Drink 1 gallon of water",
                    description: "Drink 1 gallon (3.8 liters) of water throughout the day",
                    icon: "💧"
                },
                {
                    id: 4,
                    task: "Read 10 pages",
                    description: "Read 10 pages of non-fiction personal development book (no audiobooks)",
                    icon: "📚"
                },
                {
                    id: 5,
                    task: "Take progress picture",
                    description: "Take a daily progress photo to track your transformation",
                    icon: "📸"
                }
            ],
            achievements: [
                {
                    id: 1,
                    name: "First Steps",
                    description: "Complete your first day",
                    points: 10,
                    icon: "🏃‍♂️",
                    requirement: 1
                },
                {
                    id: 2,
                    name: "Week Warrior",
                    description: "Complete 7 consecutive days",
                    points: 50,
                    icon: "⚡",
                    requirement: 7
                },
                {
                    id: 3,
                    name: "Unstoppable",
                    description: "Complete 30 consecutive days",
                    points: 150,
                    icon: "🔥",
                    requirement: 30
                },
                {
                    id: 4,
                    name: "Legend",
                    description: "Complete the full 75 Hard Challenge",
                    points: 500,
                    icon: "👑",
                    requirement: 75
                },
                {
                    id: 5,
                    name: "Hydration Hero",
                    description: "Complete water goal 10 days in a row",
                    points: 25,
                    icon: "💦",
                    requirement: "water_10_days"
                },
                {
                    id: 6,
                    name: "Bookworm",
                    description: "Complete reading goal 20 days in a row",
                    points: 30,
                    icon: "🐛",
                    requirement: "reading_20_days"
                }
            ],
            sampleUsers: [
                {
                    id: 1,
                    name: "Alex Johnson",
                    currentDay: 45,
                    totalPoints: 890,
                    level: 3,
                    successRate: 95,
                    badges: ["First Steps", "Week Warrior", "Unstoppable"]
                },
                {
                    id: 2,
                    name: "Sarah Chen",
                    currentDay: 67,
                    totalPoints: 1240,
                    level: 4,
                    successRate: 98,
                    badges: ["First Steps", "Week Warrior", "Unstoppable", "Hydration Hero"]
                },
                {
                    id: 3,
                    name: "Mike Rodriguez",
                    currentDay: 23,
                    totalPoints: 445,
                    level: 2,
                    successRate: 89,
                    badges: ["First Steps", "Week Warrior"]
                }
            ],
            motivationalQuotes: [
                "The only impossible journey is the one you never begin.",
                "Success is the sum of small efforts repeated day in and day out.",
                "Discipline is choosing between what you want now and what you want most.",
                "Every day is a new opportunity to improve yourself.",
                "The pain of discipline weighs ounces, but the pain of regret weighs tons."
            ]
        };
        
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        this.loadUserData();
        this.setupEventListeners();
        this.setupTheme();
        this.renderRules();
        this.updateNavigation();
        
        if (this.currentUser) {
            this.showPage('dashboard');
        } else {
            this.showPage('landing');
        }
    }

    setupEventListeners() {
        // Navigation - Use event delegation for better reliability
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('nav-item')) {
                const page = e.target.dataset.page;
                if (page && this.currentUser) {
                    this.showPage(page);
                }
            }
        });

        // Auth buttons - Use event delegation
        document.addEventListener('click', (e) => {
            if (e.target.id === 'start-challenge' || e.target.id === 'join-challenge') {
                e.preventDefault();
                this.showAuthModal();
            }
            
            if (e.target.id === 'learn-more') {
                e.preventDefault();
                this.scrollToRules();
            }
            
            // Modal close buttons
            if (e.target.id === 'close-auth') {
                this.hideModal('auth-modal');
            }
            if (e.target.id === 'close-journal') {
                this.hideModal('journal-modal');
            }
            if (e.target.id === 'close-success') {
                this.hideModal('success-modal');
            }
            
            // Theme toggle
            if (e.target.id === 'theme-toggle') {
                this.toggleTheme();
            }
            
            // Logout
            if (e.target.id === 'logout-btn') {
                this.logout();
            }
            
            // Journal
            if (e.target.id === 'add-entry') {
                this.showJournalModal();
            }
            
            // Profile actions
            if (e.target.id === 'reset-challenge') {
                this.resetChallenge();
            }
            
            // Auth mode switching
            if (e.target.id === 'switch-to-login' || e.target.classList.contains('link-btn')) {
                e.preventDefault();
                this.switchAuthMode();
            }
            
            // Filter buttons
            if (e.target.classList.contains('filter-btn')) {
                this.filterLeaderboard(e.target.dataset.filter);
            }
        });

        // Form submissions
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'auth-form') {
                e.preventDefault();
                this.handleAuth(e);
            }
            if (e.target.id === 'journal-form') {
                e.preventDefault();
                this.saveJournalEntry(e);
            }
        });

        // Modal background clicks to close
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });

        // Escape key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal:not(.hidden)').forEach(modal => {
                    this.hideModal(modal.id);
                });
            }
        });
    }

    setupTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.applyTheme(savedTheme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-color-scheme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-color-scheme', theme);
        localStorage.setItem('theme', theme);
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
        }
    }

    loadUserData() {
        const userData = localStorage.getItem('currentUser');
        if (userData) {
            try {
                this.currentUser = JSON.parse(userData);
            } catch (e) {
                console.error('Error loading user data:', e);
                localStorage.removeItem('currentUser');
            }
        }
    }

    saveUserData() {
        if (this.currentUser) {
            try {
                localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            } catch (e) {
                console.error('Error saving user data:', e);
            }
        }
    }

    showPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Show selected page
        const targetPage = document.getElementById(`${pageId}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
        }

        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.page === pageId) {
                item.classList.add('active');
            }
        });

        this.currentPage = pageId;
        this.updateNavigation();

        // Load page-specific data
        setTimeout(() => {
            switch (pageId) {
                case 'dashboard':
                    this.renderDashboard();
                    break;
                case 'profile':
                    this.renderProfile();
                    break;
                case 'leaderboard':
                    this.renderLeaderboard();
                    break;
                case 'journal':
                    this.renderJournal();
                    break;
                case 'stats':
                    this.renderStats();
                    break;
            }
        }, 50);
    }

    updateNavigation() {
        const navbar = document.getElementById('navbar');
        if (this.currentUser) {
            navbar.style.display = 'block';
        } else {
            navbar.style.display = 'none';
        }
    }

    showAuthModal() {
        const modal = document.getElementById('auth-modal');
        const title = document.getElementById('auth-title');
        const form = document.getElementById('auth-form');
        
        if (modal && title && form) {
            title.textContent = 'Create Account';
            form.reset();
            modal.classList.remove('hidden');
        }
    }

    switchAuthMode() {
        const title = document.getElementById('auth-title');
        const form = document.getElementById('auth-form');
        const switchText = document.getElementById('switch-to-login');
        const goalGroup = form.querySelector('#goal').closest('.form-group');
        
        if (title.textContent === 'Create Account') {
            title.textContent = 'Login';
            switchText.innerHTML = 'Need an account? <button class="link-btn" type="button">Sign up here</button>';
            goalGroup.style.display = 'none';
        } else {
            title.textContent = 'Create Account';
            switchText.innerHTML = 'Already have an account? <button class="link-btn" type="button">Login here</button>';
            goalGroup.style.display = 'block';
        }
    }

    handleAuth(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const username = formData.get('username');
        const email = formData.get('email');
        const goal = formData.get('goal') || 'mental-toughness';

        if (!username || !email) {
            alert('Please fill in all required fields.');
            return;
        }

        // Create new user
        this.currentUser = {
            id: Date.now(),
            name: username,
            email: email,
            goal: goal,
            currentDay: 1,
            totalPoints: 0,
            level: 1,
            successRate: 0,
            badges: [],
            startDate: new Date().toISOString(),
            dailyTasks: {},
            journalEntries: [],
            streaks: {
                current: 0,
                longest: 0
            }
        };

        this.saveUserData();
        this.hideModal('auth-modal');
        setTimeout(() => {
            this.showPage('dashboard');
        }, 300);
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    scrollToRules() {
        const rulesSection = document.querySelector('.rules-section');
        if (rulesSection) {
            rulesSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    renderRules() {
        const rulesGrid = document.getElementById('rules-grid');
        if (!rulesGrid) return;

        rulesGrid.innerHTML = this.data.challengeRules.map(rule => `
            <div class="rule-card">
                <span class="rule-icon">${rule.icon}</span>
                <h3 class="rule-title">${rule.task}</h3>
                <p class="rule-description">${rule.description}</p>
            </div>
        `).join('');
    }

    renderDashboard() {
        if (!this.currentUser) return;

        // Update user name and quote
        const userNameEl = document.getElementById('user-name');
        const quoteEl = document.getElementById('daily-quote');
        
        if (userNameEl) userNameEl.textContent = this.currentUser.name;
        if (quoteEl) {
            const quote = this.data.motivationalQuotes[Math.floor(Math.random() * this.data.motivationalQuotes.length)];
            quoteEl.textContent = quote;
        }

        // Update progress
        this.updateElement('current-day', this.currentUser.currentDay);
        this.updateElement('current-streak', this.currentUser.streaks.current);
        this.updateElement('success-rate', this.currentUser.successRate);
        this.updateElement('total-points', this.currentUser.totalPoints);
        this.updateElement('user-level', this.currentUser.level);

        // Render daily tasks
        this.renderDailyTasks();
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    renderDailyTasks() {
        const tasksGrid = document.getElementById('tasks-grid');
        if (!tasksGrid) return;

        const today = new Date().toDateString();
        const todayTasks = this.currentUser.dailyTasks[today] || {};

        tasksGrid.innerHTML = this.data.challengeRules.map(rule => {
            const isCompleted = todayTasks[rule.id] || false;
            return `
                <div class="task-card ${isCompleted ? 'completed' : ''}" onclick="app.toggleTask(${rule.id})">
                    <div class="task-header">
                        <span class="task-icon">${rule.icon}</span>
                        <h3 class="task-title">${rule.task}</h3>
                    </div>
                    <p class="task-description">${rule.description}</p>
                    <div class="task-checkbox ${isCompleted ? 'checked' : ''}"></div>
                </div>
            `;
        }).join('');
    }

    toggleTask(taskId) {
        if (!this.currentUser) return;
        
        const today = new Date().toDateString();
        
        if (!this.currentUser.dailyTasks[today]) {
            this.currentUser.dailyTasks[today] = {};
        }

        const wasCompleted = this.currentUser.dailyTasks[today][taskId];
        this.currentUser.dailyTasks[today][taskId] = !wasCompleted;

        // Update UI
        this.renderDailyTasks();

        // Check if all tasks are completed
        const todayTasks = this.currentUser.dailyTasks[today];
        const allCompleted = this.data.challengeRules.every(rule => todayTasks[rule.id]);

        if (allCompleted && !wasCompleted) {
            this.handleDayCompletion();
        }

        this.updateStats();
        this.saveUserData();
    }

    handleDayCompletion() {
        // Award points
        const pointsEarned = 20;
        this.currentUser.totalPoints += pointsEarned;
        this.currentUser.streaks.current += 1;

        if (this.currentUser.streaks.current > this.currentUser.streaks.longest) {
            this.currentUser.streaks.longest = this.currentUser.streaks.current;
        }

        // Check for achievements
        this.checkAchievements();

        // Show success modal
        this.showSuccessModal(pointsEarned);

        // Update level
        this.updateLevel();

        // Update dashboard stats
        this.renderDashboard();
    }

    updateLevel() {
        const level = Math.floor(this.currentUser.totalPoints / 100) + 1;
        this.currentUser.level = level;
    }

    checkAchievements() {
        this.data.achievements.forEach(achievement => {
            if (this.currentUser.badges.includes(achievement.name)) return;

            let shouldAward = false;

            if (typeof achievement.requirement === 'number') {
                shouldAward = this.currentUser.streaks.current >= achievement.requirement;
            } else if (achievement.requirement === 'water_10_days') {
                shouldAward = this.checkConsecutiveTaskCompletion(3, 10);
            } else if (achievement.requirement === 'reading_20_days') {
                shouldAward = this.checkConsecutiveTaskCompletion(4, 20);
            }

            if (shouldAward) {
                this.currentUser.badges.push(achievement.name);
                this.currentUser.totalPoints += achievement.points;
                this.showAchievementNotification(achievement);
            }
        });
    }

    checkConsecutiveTaskCompletion(taskId, days) {
        const dates = Object.keys(this.currentUser.dailyTasks).sort().reverse();
        let consecutive = 0;

        for (const date of dates) {
            if (this.currentUser.dailyTasks[date][taskId]) {
                consecutive++;
                if (consecutive >= days) return true;
            } else {
                break;
            }
        }

        return false;
    }

    showSuccessModal(points) {
        this.updateElement('success-title', 'Fantastic!');
        this.updateElement('success-message', "You've completed all tasks for today!");
        this.updateElement('points-earned', `+${points} points earned!`);
        
        const modal = document.getElementById('success-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    showAchievementNotification(achievement) {
        this.updateElement('success-title', 'Achievement Unlocked!');
        this.updateElement('success-icon', achievement.icon);
        this.updateElement('success-message', `${achievement.name} - ${achievement.description}`);
        this.updateElement('points-earned', `+${achievement.points} bonus points!`);
    }

    updateStats() {
        const completedDays = Object.keys(this.currentUser.dailyTasks).length;
        const totalTasks = completedDays * 5;
        let completedTasks = 0;

        Object.values(this.currentUser.dailyTasks).forEach(dayTasks => {
            completedTasks += Object.values(dayTasks).filter(Boolean).length;
        });

        this.currentUser.successRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    }

    renderProfile() {
        if (!this.currentUser) return;

        this.updateElement('profile-name', this.currentUser.name);
        this.updateElement('profile-goal', `Goal: ${this.formatGoal(this.currentUser.goal)}`);
        this.updateElement('profile-day', this.currentUser.currentDay);
        this.updateElement('profile-level', this.currentUser.level);

        this.renderBadges();
    }

    renderBadges() {
        const badgesGrid = document.getElementById('badges-grid');
        if (!badgesGrid) return;

        badgesGrid.innerHTML = this.data.achievements.map(achievement => {
            const isEarned = this.currentUser.badges.includes(achievement.name);
            return `
                <div class="badge-card ${isEarned ? 'earned' : 'locked'}">
                    <span class="badge-icon">${achievement.icon}</span>
                    <h4 class="badge-name">${achievement.name}</h4>
                    <p class="badge-description">${achievement.description}</p>
                    <div class="badge-points">+${achievement.points} pts</div>
                </div>
            `;
        }).join('');
    }

    formatGoal(goal) {
        return goal.split('-').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }

    renderLeaderboard() {
        const leaderboardList = document.getElementById('leaderboard-list');
        if (!leaderboardList) return;

        // Combine current user with sample users
        const allUsers = [...this.data.sampleUsers];
        if (this.currentUser) {
            allUsers.push({
                ...this.currentUser,
                isCurrentUser: true
            });
        }

        // Sort by points
        allUsers.sort((a, b) => b.totalPoints - a.totalPoints);

        leaderboardList.innerHTML = allUsers.map((user, index) => `
            <div class="leaderboard-item ${user.isCurrentUser ? 'current-user' : ''}">
                <div class="leaderboard-rank">${index + 1}</div>
                <div class="leaderboard-avatar">👤</div>
                <div class="leaderboard-info">
                    <div class="leaderboard-name">${user.name}</div>
                    <div class="leaderboard-stats">
                        <span>Day ${user.currentDay}</span>
                        <span>Level ${user.level}</span>
                        <span>${user.successRate}% success</span>
                    </div>
                </div>
                <div class="leaderboard-points">${user.totalPoints} pts</div>
            </div>
        `).join('');
    }

    filterLeaderboard(filter) {
        // Update active filter
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const activeBtn = document.querySelector(`[data-filter="${filter}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }

        // Re-render leaderboard
        this.renderLeaderboard();
    }

    renderJournal() {
        const journalEntries = document.getElementById('journal-entries');
        if (!journalEntries || !this.currentUser) return;

        if (this.currentUser.journalEntries.length === 0) {
            journalEntries.innerHTML = `
                <div class="card">
                    <div class="card__body">
                        <p>No journal entries yet. Start documenting your journey!</p>
                        <button class="btn btn--primary" onclick="app.showJournalModal()">Add Your First Entry</button>
                    </div>
                </div>
            `;
            return;
        }

        journalEntries.innerHTML = this.currentUser.journalEntries
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .map(entry => `
                <div class="journal-entry">
                    <div class="journal-entry-header">
                        <div class="journal-date">${new Date(entry.date).toLocaleDateString()}</div>
                    </div>
                    <div class="journal-content">
                        ${entry.dietNotes ? `
                            <div class="journal-section">
                                <h4>Diet Notes</h4>
                                <p>${entry.dietNotes}</p>
                            </div>
                        ` : ''}
                        ${entry.workoutNotes ? `
                            <div class="journal-section">
                                <h4>Workout Notes</h4>
                                <p>${entry.workoutNotes}</p>
                            </div>
                        ` : ''}
                        ${entry.readingNotes ? `
                            <div class="journal-section">
                                <h4>Reading Notes</h4>
                                <p>${entry.readingNotes}</p>
                            </div>
                        ` : ''}
                        ${entry.reflection ? `
                            <div class="journal-section">
                                <h4>Daily Reflection</h4>
                                <p>${entry.reflection}</p>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `).join('');
    }

    showJournalModal() {
        const dateInput = document.getElementById('journal-date');
        const modal = document.getElementById('journal-modal');
        
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    saveJournalEntry(e) {
        e.preventDefault();
        const formData = new FormData(e.target);

        const entry = {
            id: Date.now(),
            date: formData.get('journal-date'),
            dietNotes: formData.get('diet-notes'),
            workoutNotes: formData.get('workout-notes'),
            readingNotes: formData.get('reading-notes'),
            reflection: formData.get('reflection')
        };

        this.currentUser.journalEntries.push(entry);
        this.saveUserData();
        this.hideModal('journal-modal');
        this.renderJournal();

        // Reset form
        e.target.reset();
    }

    renderStats() {
        if (!this.currentUser) return;

        const completedDays = Object.keys(this.currentUser.dailyTasks).length;
        const daysProgress = Math.min((completedDays / 75) * 100, 100);

        this.updateElement('stats-days-completed', completedDays);
        this.updateElement('stats-longest-streak', this.currentUser.streaks.longest);
        this.updateElement('stats-total-points', this.currentUser.totalPoints);
        
        const progressBar = document.getElementById('days-progress');
        if (progressBar) {
            progressBar.style.width = `${daysProgress}%`;
        }

        // Calculate task completion stats
        let taskStats = {};
        this.data.challengeRules.forEach(rule => {
            taskStats[rule.id] = {
                name: rule.task,
                icon: rule.icon,
                completed: 0,
                total: completedDays
            };
        });

        Object.values(this.currentUser.dailyTasks).forEach(dayTasks => {
            Object.keys(dayTasks).forEach(taskId => {
                if (dayTasks[taskId]) {
                    taskStats[taskId].completed++;
                }
            });
        });

        let totalTasksCompleted = 0;
        Object.values(taskStats).forEach(stat => {
            totalTasksCompleted += stat.completed;
        });

        this.updateElement('stats-tasks-completed', totalTasksCompleted);

        // Render task breakdown
        const taskStatsContainer = document.getElementById('task-stats');
        if (taskStatsContainer) {
            taskStatsContainer.innerHTML = Object.values(taskStats).map(stat => {
                const rate = stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0;
                return `
                    <div class="task-stat">
                        <div class="task-stat-icon">${stat.icon}</div>
                        <div class="task-stat-info">
                            <div class="task-stat-name">${stat.name}</div>
                            <div class="task-stat-progress">
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${rate}%"></div>
                                </div>
                            </div>
                        </div>
                        <div class="task-stat-rate">${rate}%</div>
                    </div>
                `;
            }).join('');
        }
    }

    resetChallenge() {
        if (confirm('Are you sure you want to reset your challenge? This will delete all your progress.')) {
            this.currentUser.currentDay = 1;
            this.currentUser.totalPoints = 0;
            this.currentUser.level = 1;
            this.currentUser.successRate = 0;
            this.currentUser.badges = [];
            this.currentUser.dailyTasks = {};
            this.currentUser.journalEntries = [];
            this.currentUser.streaks = { current: 0, longest: 0 };
            this.currentUser.startDate = new Date().toISOString();

            this.saveUserData();
            this.showPage('dashboard');
        }
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            this.currentUser = null;
            localStorage.removeItem('currentUser');
            this.showPage('landing');
        }
    }
}

// Initialize the app when DOM is ready
let app;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        app = new ChallengeTracker();
        window.app = app;
    });
} else {
    app = new ChallengeTracker();
    window.app = app;
}