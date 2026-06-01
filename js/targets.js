/* ============================================================
   FitTrack — Targets.js
   Goal setting and progress tracking
   ============================================================ */

function initTargets(user) {
  renderTargetsPage(user);
}

function renderTargetsPage(user) {
  const target   = DB.getTarget(user.id);
  const weights  = DB.getWeights(user.id);
  const workouts = DB.getWorkouts(user.id);

  renderTargetForm(target);
  renderTargetProgress(user, target, weights, workouts);

  setupTargetForm(user);
}

function renderTargetForm(target) {
  if (!target) return;
  const fmt = id => {
    const el = document.getElementById(id);
    if (el) el.value = target[id.replace('tg-', '').replace(/-/g, '')] || '';
  };

  const fields = {
    'tg-goal':          target.goal,
    'tg-start-weight':  target.startWeight,
    'tg-target-weight': target.targetWeight,
    'tg-target-date':   target.targetDate,
    'tg-target-chest':  target.targetChest,
    'tg-target-arm':    target.targetArm,
    'tg-target-waist':  target.targetWaist,
    'tg-strength':      target.targetStrength,
  };

  Object.entries(fields).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== null) el.value = val;
  });
}

function renderTargetProgress(user, target, weights, workouts) {
  const container = document.getElementById('target-progress-section');
  if (!container) return;

  if (!target) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎯</div>
        <h3>Belum ada target</h3>
        <p>Atur target tubuhmu untuk mulai tracking progres!</p>
      </div>`;
    return;
  }

  const latestW  = weights.length ? weights[weights.length - 1].weight : (user.startWeight || target.startWeight);
  const startW   = target.startWeight || 0;
  const targetW  = target.targetWeight || 0;
  const body     = DB.getBodyMeasurements(user.id);
  const latestB  = body.length ? body[0] : null;

  const weightPct = calcPct(latestW, startW, targetW);
  const daysLeft  = target.targetDate ? daysUntil(target.targetDate) : null;

  const goalMap = {
    bulking:     { label: 'Bulking',     icon: '💪', color: 'var(--success)',  desc: 'Menambah massa otot' },
    cutting:     { label: 'Cutting',     icon: '🔥', color: 'var(--danger)',   desc: 'Menurunkan lemak tubuh' },
    maintenance: { label: 'Maintenance', icon: '⚖️',  color: 'var(--warning)', desc: 'Menjaga kondisi tubuh' },
  };
  const goalInfo = goalMap[target.goal] || { label: target.goal, icon: '🎯', color: 'var(--primary)', desc: '' };

  container.innerHTML = `
    <!-- Goal Header -->
    <div class="card" style="background:var(--grad-hero);border-color:rgba(108,99,255,0.3);margin-bottom:20px">
      <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
        <div style="font-size:2.5rem">${goalInfo.icon}</div>
        <div style="flex:1">
          <div style="font-size:1.5rem;font-weight:800;color:var(--text-primary)">${goalInfo.label}</div>
          <div style="color:var(--text-muted);font-size:0.875rem">${goalInfo.desc}</div>
        </div>
        ${daysLeft !== null ? `
          <div style="text-align:right">
            <div style="font-size:1.75rem;font-weight:800;color:${goalInfo.color}">${daysLeft}</div>
            <div style="font-size:0.8rem;color:var(--text-muted)">${daysLeft === 1 ? 'hari lagi' : 'hari lagi'}</div>
          </div>` : ''}
      </div>
    </div>

    <!-- Weight Progress -->
    <div class="card" style="margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <div>
          <h4 style="color:var(--text-primary)">⚖️ Target Berat Badan</h4>
          <p style="font-size:0.8125rem;color:var(--text-muted)">${startW} kg → ${targetW} kg</p>
        </div>
        <div style="text-align:right">
          <div style="font-size:1.5rem;font-weight:800;color:var(--primary)">${weightPct}%</div>
          <div style="font-size:0.75rem;color:var(--text-muted)">tercapai</div>
        </div>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${weightPct}%"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:0.8125rem">
        <span style="color:var(--text-muted)">Sekarang: <strong style="color:var(--text-primary)">${latestW} kg</strong></span>
        <span style="color:var(--text-muted)">Target: <strong style="color:var(--accent)">${targetW} kg</strong></span>
      </div>
    </div>

    <!-- Doughnut visual -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px">
      <div class="card" style="text-align:center">
        <p style="font-size:0.8125rem;color:var(--text-muted);margin-bottom:12px">Berat Target</p>
        <div style="position:relative;height:120px;display:flex;align-items:center;justify-content:center">
          <canvas id="tg-doughnut-weight" width="120" height="120" style="position:absolute"></canvas>
          <div style="position:relative;z-index:1">
            <div style="font-size:1.5rem;font-weight:900;color:var(--primary)">${weightPct}%</div>
          </div>
        </div>
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:8px">Pencapaian</p>
      </div>

      ${latestB && target.targetChest ? `
      <div class="card" style="text-align:center">
        <p style="font-size:0.8125rem;color:var(--text-muted);margin-bottom:12px">Lingkar Dada</p>
        <div style="position:relative;height:120px;display:flex;align-items:center;justify-content:center">
          <canvas id="tg-doughnut-chest" width="120" height="120" style="position:absolute"></canvas>
          <div style="position:relative;z-index:1">
            <div style="font-size:1.5rem;font-weight:900;color:var(--accent)">${calcPct(latestB.chest, body[body.length-1]?.chest || latestB.chest, target.targetChest)}%</div>
          </div>
        </div>
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:8px">${latestB.chest} / ${target.targetChest} cm</p>
      </div>` : `
      <div class="card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px">
        <span style="font-size:2rem">📏</span>
        <p style="font-size:0.8125rem;color:var(--text-muted);text-align:center">Catat pengukuran tubuh untuk melihat progres</p>
      </div>`}
    </div>

    <!-- Workout stats -->
    <div class="card">
      <h4 style="color:var(--text-primary);margin-bottom:12px">🏋️ Statistik Latihan</h4>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;text-align:center">
        <div style="background:var(--bg-surface);border-radius:10px;padding:12px">
          <div style="font-size:1.5rem;font-weight:800;color:var(--primary)">${workouts.length}</div>
          <div style="font-size:0.75rem;color:var(--text-muted)">Total Latihan</div>
        </div>
        <div style="background:var(--bg-surface);border-radius:10px;padding:12px">
          <div style="font-size:1.5rem;font-weight:800;color:var(--accent)">${workouts.filter(w=>w.date>=getWeekStart()).length}</div>
          <div style="font-size:0.75rem;color:var(--text-muted)">Minggu Ini</div>
        </div>
        <div style="background:var(--bg-surface);border-radius:10px;padding:12px">
          <div style="font-size:1.5rem;font-weight:800;color:var(--success)">${Math.max(...(workouts.filter(w=>w.weight>0).map(w=>w.weight)||[0]))} kg</div>
          <div style="font-size:0.75rem;color:var(--text-muted)">PR Beban</div>
        </div>
      </div>
      ${target.targetStrength ? `
        <div style="margin-top:12px;padding:10px;background:var(--bg-surface);border-radius:8px;font-size:0.875rem">
          <span style="color:var(--text-muted)">Target Kekuatan: </span>
          <strong style="color:var(--warning)">${target.targetStrength}</strong>
        </div>` : ''}
    </div>
  `;

  // Render doughnut charts after DOM update
  setTimeout(() => {
    createDoughnutChart('tg-doughnut-weight', weightPct, 100, 'rgb(108,99,255)');
    if (latestB && target.targetChest) {
      const chestPct = calcPct(latestB.chest, body[body.length-1]?.chest || latestB.chest, target.targetChest);
      createDoughnutChart('tg-doughnut-chest', chestPct, 100, 'rgb(0,212,170)');
    }
  }, 200);
}

function setupTargetForm(user) {
  const form = document.getElementById('target-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      userId:         user.id,
      goal:           document.getElementById('tg-goal').value,
      startWeight:    parseFloat(document.getElementById('tg-start-weight').value)  || null,
      targetWeight:   parseFloat(document.getElementById('tg-target-weight').value) || null,
      targetDate:     document.getElementById('tg-target-date').value || null,
      targetChest:    parseFloat(document.getElementById('tg-target-chest').value)  || null,
      targetArm:      parseFloat(document.getElementById('tg-target-arm').value)    || null,
      targetWaist:    parseFloat(document.getElementById('tg-target-waist').value)  || null,
      targetStrength: document.getElementById('tg-strength').value.trim() || null,
    };

    const btn = form.querySelector('button[type="submit"]');
    setButtonLoading(btn, true);
    setTimeout(() => {
      DB.setTarget(data);
      showToast('Target berhasil disimpan! 🎯', 'success');
      setButtonLoading(btn, false);
      const weights  = DB.getWeights(user.id);
      const workouts = DB.getWorkouts(user.id);
      renderTargetProgress(user, DB.getTarget(user.id), weights, workouts);
    }, 400);
  });
}

function calcPct(current, start, target) {
  if (!target || !start) return 0;
  const total = Math.abs(target - start);
  if (total === 0) return 100;
  const done = Math.abs(current - start);
  return Math.min(Math.round((done / total) * 100), 100);
}

function daysUntil(dateStr) {
  const target = new Date(dateStr);
  const now    = new Date();
  now.setHours(0,0,0,0);
  target.setHours(0,0,0,0);
  return Math.max(0, Math.round((target - now) / 86400000));
}
