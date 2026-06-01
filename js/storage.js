/* ============================================================
   FitTrack — Storage.js
   LocalStorage CRUD abstraction + seed data
   ============================================================ */

const DB = {
  // Keys
  KEYS: {
    USERS:        'ft_users',
    CURRENT_USER: 'ft_current_user',
    WORKOUTS:     'ft_workouts',
    WEIGHTS:      'ft_weights',
    BODY:         'ft_body_measurements',
    TARGETS:      'ft_targets',
  },

  // ── Generic helpers ──
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch { return []; }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  getObj(key) {
    try { return JSON.parse(localStorage.getItem(key)) || null; }
    catch { return null; }
  },
  setObj(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  },

  // ── Auth ──
  getUsers()        { return this.get(this.KEYS.USERS); },
  saveUsers(u)      { this.set(this.KEYS.USERS, u); },
  getCurrentUser()  { return this.getObj(this.KEYS.CURRENT_USER); },
  setCurrentUser(u) { this.setObj(this.KEYS.CURRENT_USER, u); },
  clearCurrentUser(){ localStorage.removeItem(this.KEYS.CURRENT_USER); },

  registerUser(data) {
    const users = this.getUsers();
    if (users.find(u => u.email === data.email)) {
      return { success: false, message: 'Email sudah terdaftar.' };
    }
    const user = {
      id:        this.generateId(),
      name:      data.name,
      email:     data.email,
      password:  data.password,
      age:       data.age || null,
      gender:    data.gender || null,
      height:    data.height || null,
      startWeight: data.startWeight || null,
      goal:      data.goal || null,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    this.saveUsers(users);
    return { success: true, user };
  },

  loginUser(email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { success: false, message: 'Email atau password salah.' };
    this.setCurrentUser(user);
    return { success: true, user };
  },

  updateUser(updates) {
    const current = this.getCurrentUser();
    if (!current) return false;
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === current.id);
    if (idx === -1) return false;
    const updated = { ...users[idx], ...updates };
    users[idx] = updated;
    this.saveUsers(users);
    this.setCurrentUser(updated);
    return true;
  },

  // ── Workouts ──
  getWorkouts(userId) {
    return this.get(this.KEYS.WORKOUTS).filter(w => w.userId === userId);
  },
  addWorkout(workout) {
    const all = this.get(this.KEYS.WORKOUTS);
    const item = { id: this.generateId(), ...workout, createdAt: new Date().toISOString() };
    all.push(item);
    this.set(this.KEYS.WORKOUTS, all);
    return item;
  },
  updateWorkout(id, updates) {
    const all = this.get(this.KEYS.WORKOUTS);
    const idx = all.findIndex(w => w.id === id);
    if (idx === -1) return false;
    all[idx] = { ...all[idx], ...updates };
    this.set(this.KEYS.WORKOUTS, all);
    return true;
  },
  deleteWorkout(id) {
    const all = this.get(this.KEYS.WORKOUTS).filter(w => w.id !== id);
    this.set(this.KEYS.WORKOUTS, all);
  },

  // ── Weights ──
  getWeights(userId) {
    return this.get(this.KEYS.WEIGHTS)
      .filter(w => w.userId === userId)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  },
  addWeight(weight) {
    const all = this.get(this.KEYS.WEIGHTS);
    const item = { id: this.generateId(), ...weight, createdAt: new Date().toISOString() };
    all.push(item);
    this.set(this.KEYS.WEIGHTS, all);
    return item;
  },
  updateWeight(id, updates) {
    const all = this.get(this.KEYS.WEIGHTS);
    const idx = all.findIndex(w => w.id === id);
    if (idx === -1) return false;
    all[idx] = { ...all[idx], ...updates };
    this.set(this.KEYS.WEIGHTS, all);
    return true;
  },
  deleteWeight(id) {
    const all = this.get(this.KEYS.WEIGHTS).filter(w => w.id !== id);
    this.set(this.KEYS.WEIGHTS, all);
  },

  // ── Body Measurements ──
  getBodyMeasurements(userId) {
    return this.get(this.KEYS.BODY)
      .filter(b => b.userId === userId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  },
  addBodyMeasurement(data) {
    const all = this.get(this.KEYS.BODY);
    const item = { id: this.generateId(), ...data, createdAt: new Date().toISOString() };
    all.push(item);
    this.set(this.KEYS.BODY, all);
    return item;
  },
  deleteBodyMeasurement(id) {
    const all = this.get(this.KEYS.BODY).filter(b => b.id !== id);
    this.set(this.KEYS.BODY, all);
  },

  // ── Targets ──
  getTarget(userId) {
    const all = this.get(this.KEYS.TARGETS);
    return all.find(t => t.userId === userId) || null;
  },
  setTarget(data) {
    const all = this.get(this.KEYS.TARGETS);
    const idx = all.findIndex(t => t.userId === data.userId);
    if (idx === -1) {
      all.push({ id: this.generateId(), ...data, createdAt: new Date().toISOString() });
    } else {
      all[idx] = { ...all[idx], ...data, updatedAt: new Date().toISOString() };
    }
    this.set(this.KEYS.TARGETS, all);
  },
};

// ── Seed Data ──
function seedDemoData(userId) {
  const today = new Date();
  const fmt = (d) => d.toISOString().split('T')[0];

  // Seed weights for past 30 days
  const existingWeights = DB.getWeights(userId);
  if (existingWeights.length === 0) {
    const weightData = [
      { days: 28, weight: 65.0 }, { days: 25, weight: 65.3 },
      { days: 22, weight: 65.5 }, { days: 19, weight: 65.8 },
      { days: 16, weight: 66.0 }, { days: 13, weight: 66.4 },
      { days: 10, weight: 66.6 }, { days:  7, weight: 66.9 },
      { days:  5, weight: 67.0 }, { days:  3, weight: 67.2 },
      { days:  1, weight: 67.5 }, { days:  0, weight: 67.5 },
    ];
    weightData.forEach(({ days, weight }) => {
      const d = new Date(today); d.setDate(d.getDate() - days);
      DB.addWeight({ userId, date: fmt(d), weight, notes: '' });
    });
  }

  // Seed workouts for past 14 days
  const existingWorkouts = DB.getWorkouts(userId);
  if (existingWorkouts.length === 0) {
    const workoutTemplates = [
      { name: 'Bench Press', category: 'Dada', sets: 4, reps: 10, weight: 45, duration: 30, emoji: '🏋️' },
      { name: 'Squat',       category: 'Kaki', sets: 4, reps:  8, weight: 65, duration: 35, emoji: '🦵' },
      { name: 'Deadlift',    category: 'Punggung', sets: 3, reps: 6, weight: 80, duration: 25, emoji: '💪' },
      { name: 'Pull Up',     category: 'Punggung', sets: 3, reps: 8, weight:  0, duration: 15, emoji: '🔝' },
      { name: 'Shoulder Press', category: 'Bahu', sets: 3, reps: 12, weight: 30, duration: 20, emoji: '🏋️' },
      { name: 'Treadmill',   category: 'Kardio', sets: 1, reps:  1, weight:  0, duration: 25, emoji: '🏃' },
      { name: 'Lat Pulldown',category: 'Punggung', sets: 4, reps: 10, weight: 50, duration: 20, emoji: '💪' },
      { name: 'Leg Press',   category: 'Kaki', sets: 4, reps: 12, weight: 90, duration: 25, emoji: '🦵' },
    ];
    const gymDays = [13, 11, 9, 8, 6, 4, 2, 1, 0];
    gymDays.forEach((daysAgo, i) => {
      const d = new Date(today); d.setDate(d.getDate() - daysAgo);
      const tmpl = workoutTemplates[i % workoutTemplates.length];
      const weightBonus = Math.floor(i / 2) * 2.5;
      DB.addWorkout({
        userId,
        date: fmt(d),
        name: tmpl.name,
        category: tmpl.category,
        sets: tmpl.sets,
        reps: tmpl.reps,
        weight: tmpl.weight + weightBonus,
        duration: tmpl.duration,
        notes: i === 0 ? 'PR baru! Semangat terus.' : '',
        emoji: tmpl.emoji,
      });
    });
  }

  // Seed body measurements
  const existingBody = DB.getBodyMeasurements(userId);
  if (existingBody.length === 0) {
    const measurements = [
      { days: 30, chest: 88, arm: 32, waist: 78, stomach: 82, thigh: 52 },
      { days: 15, chest: 90, arm: 33, waist: 76, stomach: 80, thigh: 53 },
      { days:  0, chest: 92, arm: 34, waist: 74, stomach: 78, thigh: 54 },
    ];
    measurements.forEach(({ days, ...data }) => {
      const d = new Date(today); d.setDate(d.getDate() - days);
      DB.addBodyMeasurement({ userId, date: fmt(d), ...data, photoUrl: null, notes: 'Pengukuran rutin bulanan.' });
    });
  }

  // Seed target
  const existingTarget = DB.getTarget(userId);
  if (!existingTarget) {
    const targetDate = new Date(today);
    targetDate.setMonth(targetDate.getMonth() + 3);
    DB.setTarget({
      userId,
      goal: 'bulking',
      startWeight: 65,
      targetWeight: 72,
      targetDate: fmt(targetDate),
      targetChest: 96,
      targetArm: 37,
      targetWaist: 72,
      targetStrength: 'Bench Press 80 kg',
    });
  }
}
