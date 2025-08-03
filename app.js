// ====== Utility & Storage Functions ======

// Key names for localStorage
const USERS_KEY = "75hard_users";
const LEADERBOARD_KEY = "75hard_leaderboard";

// Load all users data (object: username => userData)
function loadUsers() {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : {};
}

// Save all users data
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Load leaderboard data: array of { username, score }
function loadLeaderboard() {
  const lb = localStorage.getItem(LEADERBOARD_KEY);
  return lb ? JSON.parse(lb) : [];
}

// Save leaderboard
function saveLeaderboard(board) {
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(board));
}

// ====== Validation for Signup/Login ======

function validateSignupForm(username, email, password) {
  if (!username.trim()) return "Username is required";
  if (!email.trim()) return "Email is required";
  if (!password.trim()) return "Password is required";
  // Basic email regex check (simplified)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return "Invalid email format";
  if (password.length < 6) return "Password must be at least 6 characters";
  return null;
}

function validateLoginForm(username, password) {
  if (!username.trim()) return "Username is required";
  if (!password.trim()) return "Password is required";
  return null;
}

// ====== User Authentication ======

function signupUser(username, email, password) {
  const users = loadUsers();
  if (users[username]) return "Username already exists";
  users[username] = {
    email,
    password, // NOTE: Store hashed passwords in production! Here it's plain for demo.
    tasks: {}, // day-number => { diet:true, workout1:true, workout2:true, water:true, read:true, photoUrl:string }
    streak: 0,
    highestStreak: 0,
    badges: [],
  };
  saveUsers(users);
  return null; // no error
}

function loginUser(username, password) {
  const users = loadUsers();
  const user = users[username];
  if (!user) return "User not found";
  if (user.password !== password) return "Incorrect password";
  return null; // success
}

// ====== Task Tracking ======

// Example day tasks keys
const TASKS = ["diet", "workout1", "workout2", "water", "read", "photoUrl"];

function getTodayDayNumber() {
  // Calculate number of days since challenge start
  // For demo, day 1 = date challenge started, use fixed start date or user start date
  // Here, we'll use a fixed start date: Aug 3, 2025 (You must adjust as per real start date)
  const startDate = new Date("2025-08-03T21:00:00+05:30");
  const now = new Date();
  const diffMs = now - startDate;
  if (diffMs < 0) return 1; // not started yet
  return Math.min(75, Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1);
}

function getUserTasksForDay(user, day) {
  return user.tasks[day] || {};
}

function saveUserTaskForDay(username, day, taskData) {
  const users = loadUsers();
  if (!users[username]) return false;
  users[username].tasks[day] = { ...users[username].tasks[day], ...taskData };
  saveUsers(users);
  return true;
}

// ====== Score and Streak Calculation ======

// Check if all required tasks done for a given day
function isDayComplete(tasksObj) {
  return tasksObj.diet && tasksObj.workout1 && tasksObj.workout2 && tasksObj.water && tasksObj.read && (tasksObj.photoUrl && tasksObj.photoUrl.length > 0);
}

// Recalculate streak and highest streak for user
function recalcUserStreak(username) {
  const users = loadUsers();
  const user = users[username];
  if (!user) return;

  let currentStreak = 0;
  for (let day = getTodayDayNumber(); day >= 1; day--) {
    const tasks = user.tasks[day];
    if (!tasks || !isDayComplete(tasks)) break;
    currentStreak++;
  }
  user.streak = currentStreak;
  if (currentStreak > user.highestStreak) user.highestStreak = currentStreak;

  saveUsers(users);
  updateLeaderboard(username, currentStreak);
}

// Update leaderboard data when user score changes
function updateLeaderboard(username, score) {
  let board = loadLeaderboard();
  const existing = board.findIndex(item => item.username === username);
  if (existing >= 0) {
    board[existing].score = score;
  } else {
    board.push({ username, score });
  }
  board.sort((a, b) => b.score - a.score);
  saveLeaderboard(board);
}

// ====== Badge System Example ======

function awardBadges(username) {
  const users = loadUsers();
  const user = users[username];
  if (!user) return;

  if (user.streak >= 7 && !user.badges.includes("One-Week Warrior")) {
    user
