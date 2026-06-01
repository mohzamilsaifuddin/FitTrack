/* ============================================================
   FitTrack — Profile.js
   User profile: view, edit, stats summary, logout
   ============================================================ */

function initProfile(user) {
  renderProfilePage(user);
}

function renderProfilePage(user) {
  // Avatar initials
  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  setText('profile-avatar-text', initials);
  document.querySelectorAll('.profile-user-name').forEach(el => el.textContent = user.name);
  document.querySelectorAll('.profile-user-email').forEach(el => el.textContent = user.email);

  // Fill form
  const fields = {
    'pf-name':   user.name,
    'pf-age':    user.age,
    'pf-gender': user.gender,
    'pf-height': user.height,
    'pf-goal':   user.goal,
  };
  Object.entries(fields).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== null) el.value = val;
  });

  // Stats
  const workouts = DB.getWorkouts(user.id);
  const weights  = DB.getWeights(user.id);
  const body     = DB.getBodyMeasurements(user.id);

  setText('pf-stat-workouts', workouts.length);
  setText('pf-stat-weights',  weights.length);
  setText('pf-stat-body',     body.length);

  const joinDate = new Date(user.createdAt);
  setText('pf-joined', joinDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }));

  // Days since join
  const daysSince = Math.floor((new Date() - joinDate) / 86400000);
  setText('pf-days-active', daysSince + ' hari');

  // Total workout time
  const totalMin = workouts.reduce((s, w) => s + (w.duration || 0), 0);
  const hours = Math.floor(totalMin / 60);
  const mins  = totalMin % 60;
  setText('pf-total-time', hours > 0 ? `${hours}j ${mins}m` : `${mins} mnt`);

  // BMI if height available
  const latestW = weights.length ? weights[weights.length-1].weight : user.startWeight;
  if (user.height && latestW) {
    const h   = user.height / 100;
    const bmi = (latestW / (h * h)).toFixed(1);
    const bmiStatus = bmi < 18.5 ? 'Kurus' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Gemuk' : 'Obesitas';
    const bmiColor  = bmi < 18.5 ? 'var(--info)' : bmi < 25 ? 'var(--success)' : bmi < 30 ? 'var(--warning)' : 'var(--danger)';
    setText('pf-bmi', bmi);
    setText('pf-bmi-status', bmiStatus);
    const bmiEl = document.getElementById('pf-bmi-status');
    if (bmiEl) bmiEl.style.color = bmiColor;
    document.getElementById('pf-bmi-section')?.classList.remove('d-none');
  }

  // Favorite exercise
  const categoryCounts = {};
  workouts.forEach(w => {
    categoryCounts[w.category] = (categoryCounts[w.category] || 0) + 1;
  });
  const fav = Object.entries(categoryCounts).sort((a,b)=>b[1]-a[1])[0];
  setText('pf-fav-category', fav ? `${fav[0]} (${fav[1]}x)` : '–');

  setupProfileForm(user);
}

function setupProfileForm(user) {
  const form = document.getElementById('profile-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const updates = {
      name:   document.getElementById('pf-name').value.trim(),
      age:    parseInt(document.getElementById('pf-age').value) || null,
      gender: document.getElementById('pf-gender').value,
      height: parseFloat(document.getElementById('pf-height').value) || null,
      goal:   document.getElementById('pf-goal').value,
    };

    if (!updates.name) { showToast('Nama tidak boleh kosong.', 'warning'); return; }

    const btn = form.querySelector('button[type="submit"]');
    setButtonLoading(btn, true);

    setTimeout(() => {
      DB.updateUser(updates);
      const updatedUser = DB.getCurrentUser();
      showToast('Profil berhasil diperbarui! ✅', 'success');
      setButtonLoading(btn, false);

      // Update header
      document.querySelectorAll('.header-user-name').forEach(el => el.textContent = updatedUser.name);
      const avatarInitials = updatedUser.name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2);
      document.querySelectorAll('.user-avatar').forEach(el => el.textContent = avatarInitials);

      renderProfilePage(updatedUser);
    }, 400);
  });
}
