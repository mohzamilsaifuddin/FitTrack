/* ============================================================
   FitTrack — Workout.js
   Workout tracker: add, edit, delete, filter, chart
   ============================================================ */

let editingWorkoutId = null;

const WORKOUT_CATEGORIES = ['Dada', 'Punggung', 'Bahu', 'Lengan', 'Kaki', 'Perut', 'Kardio', 'Lainnya'];
const CATEGORY_EMOJI = {
  'Dada':'🏋️','Punggung':'💪','Bahu':'🙌','Lengan':'💪',
  'Kaki':'🦵','Perut':'🔥','Kardio':'🏃','Lainnya':'⚡',
};

const EXERCISE_SUGGESTIONS = {
  'Dada':     ['Bench Press', 'Incline Bench Press', 'Decline Bench Press', 'Push Up', 'Cable Fly', 'Dumbbell Fly', 'Chest Dip'],
  'Punggung': ['Deadlift', 'Pull Up', 'Lat Pulldown', 'Barbell Row', 'Seated Row', 'T-Bar Row', 'Face Pull'],
  'Bahu':     ['Shoulder Press', 'Lateral Raise', 'Front Raise', 'Arnold Press', 'Rear Delt Fly', 'Upright Row'],
  'Lengan':   ['Bicep Curl', 'Hammer Curl', 'Tricep Pushdown', 'Skull Crusher', 'Preacher Curl', 'Overhead Extension'],
  'Kaki':     ['Squat', 'Leg Press', 'Leg Extension', 'Leg Curl', 'Calf Raise', 'Romanian Deadlift', 'Hack Squat', 'Lunges'],
  'Perut':    ['Plank', 'Crunch', 'Leg Raise', 'Russian Twist', 'Cable Crunch', 'Hollow Hold'],
  'Kardio':   ['Treadmill', 'Elliptical', 'Cycling', 'Jump Rope', 'Rowing', 'Stairmaster', 'HIIT'],
  'Lainnya':  [],
};

function initWorkout(user) {
  renderWorkoutPage(user);
}

function renderWorkoutPage(user) {
  const workouts = DB.getWorkouts(user.id);
  renderWorkoutList(user, workouts, 'all');
  renderWorkoutCategoryChart(workouts);
  setupWorkoutForm(user);
  setupWorkoutFilters(user);
  initExerciseSuggestions();

  // Default date = today
  const dateInput = document.getElementById('w-date');
  if (dateInput && !dateInput.value) dateInput.value = todayStr();

  // Category change → update suggestions
  document.getElementById('w-category')?.addEventListener('change', function() {
    updateExerciseSuggestions(this.value);
  });
}

function renderWorkoutList(user, allWorkouts, filter, categoryFilter = null) {
  const container = document.getElementById('workout-list');
  if (!container) return;

  const today     = todayStr();
  const weekStart = getWeekStart();
  const monthStart= getMonthStart();

  let filtered = [...allWorkouts].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (filter === 'today')   filtered = filtered.filter(w => w.date === today);
  if (filter === 'week')    filtered = filtered.filter(w => w.date >= weekStart);
  if (filter === 'month')   filtered = filtered.filter(w => w.date >= monthStart);
  if (categoryFilter)       filtered = filtered.filter(w => w.category === categoryFilter);

  if (!filtered.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🏋️</div>
        <h3>Belum ada latihan</h3>
        <p>Tambah latihan pertama kamu untuk mulai tracking!</p>
        <button class="btn btn-primary" onclick="openWorkoutModal()">+ Tambah Latihan</button>
      </div>`;
    return;
  }

  // Group by date
  const grouped = {};
  filtered.forEach(w => {
    if (!grouped[w.date]) grouped[w.date] = [];
    grouped[w.date].push(w);
  });

  container.innerHTML = Object.entries(grouped)
    .sort(([a], [b]) => new Date(b) - new Date(a))
    .map(([date, items]) => `
      <div class="workout-date-group animate-fade-in-up">
        <div class="workout-date-header">
          <span class="workout-date-label">${formatDate(date)}</span>
          <span class="badge badge-muted">${items.length} latihan · ${items.reduce((s, w) => s + (w.duration || 0), 0)} mnt</span>
        </div>
        ${items.map(w => renderWorkoutItem(w)).join('')}
      </div>
    `).join('');
}

function renderWorkoutItem(w) {
  return `
    <div class="workout-item" id="workout-${w.id}">
      <div class="workout-item-left">
        <div class="workout-icon">${w.emoji || CATEGORY_EMOJI[w.category] || '💪'}</div>
        <div>
          <div class="workout-name">${w.name}</div>
          <div class="workout-details">
            ${w.category !== 'Kardio' ? `${w.sets} set × ${w.reps} reps` : ''}
            ${w.weight > 0 ? ` · <strong style="color:var(--accent)">${w.weight} kg</strong>` : ''}
            ${w.duration ? ` · ${w.duration} mnt` : ''}
            ${w.notes ? `<br><span style="color:var(--text-disabled);font-style:italic">"${w.notes}"</span>` : ''}
          </div>
        </div>
      </div>
      <div class="workout-item-right">
        <span class="badge badge-primary">${w.category}</span>
        <button class="btn btn-ghost btn-icon btn-sm" onclick="editWorkout('${w.id}')" title="Edit">✏️</button>
        <button class="btn btn-ghost btn-icon btn-sm" onclick="deleteWorkout('${w.id}')" title="Hapus">🗑️</button>
      </div>
    </div>`;
}

function renderWorkoutCategoryChart(workouts) {
  const weekStart = getWeekStart();
  const weekWorkouts = workouts.filter(w => w.date >= weekStart);
  const counts = {};
  weekWorkouts.forEach(w => {
    counts[w.category] = (counts[w.category] || 0) + 1;
  });
  if (Object.keys(counts).length) {
    setTimeout(() => createCategoryChart('workout-category-chart', counts), 150);
  }

  // Volume this week
  const volumeEl = document.getElementById('workout-week-volume');
  if (volumeEl) {
    const totalSets = weekWorkouts.reduce((s, w) => s + (w.sets || 1), 0);
    volumeEl.textContent = totalSets + ' set';
  }
  const totalTimeEl = document.getElementById('workout-week-time');
  if (totalTimeEl) {
    const totalMin = weekWorkouts.reduce((s, w) => s + (w.duration || 0), 0);
    totalTimeEl.textContent = totalMin + ' mnt';
  }
}

function setupWorkoutForm(user) {
  const form = document.getElementById('workout-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      userId:   user.id,
      date:     document.getElementById('w-date').value,
      name:     document.getElementById('w-name').value.trim(),
      category: document.getElementById('w-category').value,
      sets:     parseInt(document.getElementById('w-sets').value) || 1,
      reps:     parseInt(document.getElementById('w-reps').value) || 0,
      weight:   parseFloat(document.getElementById('w-weight').value) || 0,
      duration: parseInt(document.getElementById('w-duration').value) || 0,
      notes:    document.getElementById('w-notes').value.trim(),
      emoji:    CATEGORY_EMOJI[document.getElementById('w-category').value] || '💪',
    };

    if (!data.date || !data.name || !data.category) {
      showToast('Lengkapi tanggal, nama, dan kategori latihan.', 'warning');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    setButtonLoading(btn, true);

    setTimeout(() => {
      if (editingWorkoutId) {
        DB.updateWorkout(editingWorkoutId, data);
        showToast('Latihan berhasil diperbarui! ✅', 'success');
        editingWorkoutId = null;
      } else {
        DB.addWorkout(data);
        showToast('Latihan berhasil dicatat! 💪', 'success');
      }
      closeModal('workout-modal');
      form.reset();
      document.getElementById('w-date').value = todayStr();
      setButtonLoading(btn, false);
      document.getElementById('w-modal-title').textContent = 'Tambah Latihan';

      const workouts = DB.getWorkouts(user.id);
      const activeFilter = document.querySelector('.tab-btn.active')?.dataset.filter || 'all';
      renderWorkoutList(user, workouts, activeFilter);
      renderWorkoutCategoryChart(workouts);
    }, 400);
  });
}

function setupWorkoutFilters(user) {
  document.querySelectorAll('#workout-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('#workout-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const workouts = DB.getWorkouts(user.id);
      renderWorkoutList(user, workouts, this.dataset.filter);
    });
  });
}

function openWorkoutModal() {
  editingWorkoutId = null;
  document.getElementById('w-modal-title').textContent = 'Tambah Latihan';
  document.getElementById('workout-form').reset();
  document.getElementById('w-date').value = todayStr();
  openModal('workout-modal');
}

function editWorkout(id) {
  const user = DB.getCurrentUser();
  const workout = DB.getWorkouts(user.id).find(w => w.id === id);
  if (!workout) return;

  editingWorkoutId = id;
  document.getElementById('w-modal-title').textContent = 'Edit Latihan';
  document.getElementById('w-date').value     = workout.date;
  document.getElementById('w-name').value     = workout.name;
  document.getElementById('w-category').value = workout.category;
  document.getElementById('w-sets').value     = workout.sets;
  document.getElementById('w-reps').value     = workout.reps;
  document.getElementById('w-weight').value   = workout.weight;
  document.getElementById('w-duration').value = workout.duration;
  document.getElementById('w-notes').value    = workout.notes || '';
  updateExerciseSuggestions(workout.category);
  openModal('workout-modal');
}

function deleteWorkout(id) {
  if (!confirm('Hapus latihan ini?')) return;
  DB.deleteWorkout(id);
  const user = DB.getCurrentUser();
  const workouts = DB.getWorkouts(user.id);
  const activeFilter = document.querySelector('#workout-tabs .tab-btn.active')?.dataset.filter || 'all';
  renderWorkoutList(user, workouts, activeFilter);
  renderWorkoutCategoryChart(workouts);
  showToast('Latihan dihapus.', 'warning');
}

function initExerciseSuggestions() {
  const nameInput = document.getElementById('w-name');
  const suggestEl = document.getElementById('w-suggestions');
  if (!nameInput || !suggestEl) return;

  nameInput.addEventListener('input', function() {
    const val = this.value.toLowerCase();
    const cat = document.getElementById('w-category').value;
    const list = EXERCISE_SUGGESTIONS[cat] || [];
    const filtered = list.filter(e => e.toLowerCase().includes(val));
    renderSuggestions(filtered, suggestEl, nameInput);
  });

  nameInput.addEventListener('focus', function() {
    const cat = document.getElementById('w-category').value;
    const list = EXERCISE_SUGGESTIONS[cat] || [];
    renderSuggestions(list, suggestEl, nameInput);
  });

  document.addEventListener('click', (e) => {
    if (!nameInput.contains(e.target) && !suggestEl.contains(e.target)) {
      suggestEl.style.display = 'none';
    }
  });
}

function renderSuggestions(list, container, input) {
  if (!list.length) { container.style.display = 'none'; return; }
  container.innerHTML = list.map(s =>
    `<div class="suggestion-item" onclick="selectSuggestion('${s}')">${s}</div>`
  ).join('');
  container.style.display = 'block';
}

function selectSuggestion(name) {
  document.getElementById('w-name').value = name;
  document.getElementById('w-suggestions').style.display = 'none';
}

function updateExerciseSuggestions(category) {
  const isKardio = category === 'Kardio';
  document.getElementById('w-sets-group').style.display  = isKardio ? 'none' : '';
  document.getElementById('w-reps-group').style.display  = isKardio ? 'none' : '';
  document.getElementById('w-weight-group').style.display= isKardio ? 'none' : '';
}
