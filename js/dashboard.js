/* ============================================================
   FitTrack — Dashboard.js
   Dashboard page: stats, charts, recent activity
   ============================================================ */

function initDashboard(user) {
  const workouts = DB.getWorkouts(user.id);
  const weights  = DB.getWeights(user.id);
  const target   = DB.getTarget(user.id);
  const body     = DB.getBodyMeasurements(user.id);

  // ── Stats ──
  const today      = todayStr();
  const weekStart  = getWeekStart();

  const latestWeight  = weights.length ? weights[weights.length - 1].weight : (user.startWeight || 0);
  const startWeight   = weights.length ? weights[0].weight : (user.startWeight || 0);
  const weightChange  = (latestWeight - startWeight).toFixed(1);
  const weightChangeNum = parseFloat(weightChange);

  const workoutsThisWeek = workouts.filter(w => w.date >= weekStart).length;
  const workoutsToday    = workouts.filter(w => w.date === today).length;

  // Streak: consecutive days with workout
  let streak = 0;
  const d = new Date();
  while (true) {
    const dStr = d.toISOString().split('T')[0];
    if (workouts.some(w => w.date === dStr)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else break;
  }

  // Target progress
  let targetPct = 0;
  if (target && target.startWeight && target.targetWeight) {
    const total = Math.abs(target.targetWeight - target.startWeight);
    const done  = Math.abs(latestWeight - target.startWeight);
    targetPct   = total > 0 ? Math.min(Math.round((done / total) * 100), 100) : 0;
  }

  // Best lift this week
  const weekWorkouts = workouts.filter(w => w.date >= weekStart && w.category !== 'Kardio');
  let bestLift = null;
  if (weekWorkouts.length) {
    bestLift = weekWorkouts.reduce((a, b) => (a.weight || 0) > (b.weight || 0) ? a : b);
  }

  // Render stats cards
  document.getElementById('stat-weight').textContent   = latestWeight + ' kg';
  document.getElementById('stat-target').textContent   = target ? (target.targetWeight + ' kg') : '–';
  document.getElementById('stat-workouts').textContent = workoutsThisWeek + 'x';
  document.getElementById('stat-streak').textContent   = streak + ' hari';

  // Weight change badge
  const changeEl = document.getElementById('stat-weight-change');
  if (changeEl) {
    changeEl.textContent = (weightChangeNum >= 0 ? '+' : '') + weightChange + ' kg dari awal';
    changeEl.className   = 'stat-change ' + (weightChangeNum >= 0 ? 'up' : 'down');
  }

  // Target progress bar
  document.getElementById('dash-target-pct').textContent = targetPct + '%';
  const fill = document.getElementById('dash-progress-fill');
  if (fill) {
    fill.style.width = targetPct + '%';
    fill.style.animationDelay = '0.3s';
  }
  const goalEl = document.getElementById('dash-goal-label');
  if (goalEl && target) {
    const goalMap = { bulking: 'Bulking 💪', cutting: 'Cutting 🔥', maintenance: 'Maintenance ⚖️' };
    goalEl.textContent = goalMap[target.goal] || target.goal || 'Belum diset';
  }

  // Best lift this week
  const bestEl = document.getElementById('dash-best-lift');
  if (bestEl) {
    bestEl.textContent = bestLift
      ? `${bestLift.name}: ${bestLift.weight} kg`
      : workoutsThisWeek > 0 ? 'Kardio minggu ini' : 'Belum ada latihan';
  }

  // ── Weight Chart (last 14 entries) ──
  const last14 = weights.slice(-14);
  if (last14.length) {
    setTimeout(() => {
      createWeightChart('dash-weight-chart', last14, { maxTicks: 7 });
    }, 100);
  } else {
    document.getElementById('dash-weight-chart-wrap')?.classList.add('d-none');
    document.getElementById('dash-weight-empty')?.classList.remove('d-none');
  }

  // ── Weekly Workout Bar Chart ──
  const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const weekData = Array(7).fill(0);
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay() + 1);

  workouts.forEach(w => {
    const wDate = new Date(w.date);
    const diff  = Math.floor((wDate - startOfWeek) / 86400000);
    if (diff >= 0 && diff < 7) weekData[diff]++;
  });

  setTimeout(() => {
    createWorkoutBarChart('dash-workout-chart', dayNames, weekData, 'accent');
  }, 200);

  // ── Recent Workouts ──
  renderRecentWorkouts(workouts);

  // ── Body summary ──
  if (body.length) {
    const latest = body[0];
    document.getElementById('dash-chest').textContent  = (latest.chest  || '–') + ' cm';
    document.getElementById('dash-arm').textContent    = (latest.arm    || '–') + ' cm';
    document.getElementById('dash-waist').textContent  = (latest.waist  || '–') + ' cm';
    document.getElementById('dash-stomach').textContent= (latest.stomach|| '–') + ' cm';
  }

  // Motivational greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? '🌅 Selamat Pagi' : hour < 17 ? '☀️ Selamat Siang' : '🌙 Selamat Malam';
  const greetEl = document.getElementById('dash-greeting');
  if (greetEl) greetEl.textContent = `${greeting}, ${user.name.split(' ')[0]}!`;
}

function renderRecentWorkouts(workouts) {
  const container = document.getElementById('recent-workouts-list');
  if (!container) return;

  const recent = [...workouts]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  if (!recent.length) {
    container.innerHTML = `
      <div class="empty-state" style="padding:40px 20px">
        <div class="empty-icon">🏋️</div>
        <h3>Belum ada latihan</h3>
        <p>Catat latihan pertamamu sekarang!</p>
      </div>`;
    return;
  }

  const categoryEmoji = {
    'Dada': '🏋️', 'Kaki': '🦵', 'Punggung': '💪', 'Bahu': '🙌',
    'Perut': '🔥', 'Kardio': '🏃', 'Lengan': '💪', 'Lainnya': '⚡',
  };

  container.innerHTML = recent.map(w => `
    <div class="workout-item animate-fade-in-up">
      <div class="workout-item-left">
        <div class="workout-icon">${w.emoji || categoryEmoji[w.category] || '💪'}</div>
        <div>
          <div class="workout-name">${w.name}</div>
          <div class="workout-details">
            ${w.sets > 1 ? `${w.sets} set × ${w.reps} reps` : ''}
            ${w.weight > 0 ? ` · ${w.weight} kg` : ''}
            ${w.duration ? ` · ${w.duration} mnt` : ''}
            <span style="margin-left:6px;color:var(--text-disabled)">· ${daysAgo(w.date)}</span>
          </div>
        </div>
      </div>
      <div class="workout-item-right">
        <span class="badge badge-muted">${w.category || 'Lainnya'}</span>
      </div>
    </div>
  `).join('');
}
