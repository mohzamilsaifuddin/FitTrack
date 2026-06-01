/* ============================================================
   FitTrack — Weight.js
   Weight monitoring: add, edit, delete, charts, stats
   ============================================================ */

let editingWeightId = null;

function initWeight(user) {
  renderWeightPage(user);
}

function renderWeightPage(user) {
  const weights = DB.getWeights(user.id);
  renderWeightStats(user, weights);
  renderWeightChart(weights);
  renderWeightTable(user, weights);
  setupWeightForm(user);

  const dateInput = document.getElementById('wt-date');
  if (dateInput && !dateInput.value) dateInput.value = todayStr();
}

function renderWeightStats(user, weights) {
  const target = DB.getTarget(user.id);

  const latest  = weights.length ? weights[weights.length - 1] : null;
  const start   = weights.length ? weights[0] : null;

  const latestW = latest ? latest.weight : (user.startWeight || 0);
  const startW  = start  ? start.weight  : (user.startWeight || latestW);
  const change  = (latestW - startW).toFixed(1);
  const targetW = target ? target.targetWeight : null;

  // Cards
  setText('wt-stat-current', latestW + ' kg');
  setText('wt-stat-start',   startW  + ' kg');
  setText('wt-stat-change',  (parseFloat(change) >= 0 ? '+' : '') + change + ' kg');
  setText('wt-stat-target',  targetW ? targetW + ' kg' : '–');

  // Color for change
  const changeEl = document.getElementById('wt-stat-change');
  if (changeEl) {
    changeEl.style.color = parseFloat(change) >= 0 ? 'var(--success)' : 'var(--danger)';
  }

  // Progress toward target
  if (target && target.startWeight && target.targetWeight) {
    const total = Math.abs(target.targetWeight - target.startWeight);
    const done  = Math.abs(latestW - target.startWeight);
    const pct   = total > 0 ? Math.min(Math.round((done / total) * 100), 100) : 0;
    setText('wt-progress-pct', pct + '%');
    setWidth('wt-progress-fill', pct + '%');
    setText('wt-progress-label', `${target.goal === 'bulking' ? 'Bulking' : 'Cutting'}: ${latestW} → ${target.targetWeight} kg`);
  }

  // Count
  setText('wt-total-entries', weights.length + ' entri');
}

function renderWeightChart(weights) {
  if (!weights.length) {
    document.getElementById('wt-chart-wrap')?.classList.add('d-none');
    document.getElementById('wt-chart-empty')?.classList.remove('d-none');
    return;
  }

  // Active filter
  const filter = document.querySelector('#wt-chart-tabs .tab-btn.active')?.dataset.filter || '30';
  let data = weights;
  if (filter !== 'all') {
    const days = parseInt(filter);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString().split('T')[0];
    data = weights.filter(w => w.date >= cutoffStr);
  }

  setTimeout(() => {
    const minY = data.length ? Math.floor(Math.min(...data.map(w => w.weight)) - 2) : undefined;
    createWeightChart('wt-chart', data, { maxTicks: 10, minY });
  }, 100);

  // Chart tabs
  document.querySelectorAll('#wt-chart-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('#wt-chart-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      renderWeightChart(weights);
    });
  });
}

function renderWeightTable(user, weights) {
  const tbody = document.getElementById('weight-table-body');
  if (!tbody) return;

  const sorted = [...weights].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (!sorted.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;padding:40px;color:var(--text-muted)">Belum ada data berat badan</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted.map((w, i) => {
    const prev   = sorted[i + 1];
    const change = prev ? (w.weight - prev.weight).toFixed(1) : null;
    const changeHtml = change !== null
      ? `<span style="color:${parseFloat(change) >= 0 ? 'var(--success)' : 'var(--danger)'};font-weight:600">
           ${parseFloat(change) >= 0 ? '▲' : '▼'} ${Math.abs(change)} kg
         </span>`
      : '<span style="color:var(--text-disabled)">–</span>';

    return `<tr>
      <td>${formatDate(w.date)}</td>
      <td><strong style="color:var(--text-primary);font-size:1rem">${w.weight} kg</strong></td>
      <td>${changeHtml}</td>
      <td>
        <div style="display:flex;gap:6px;justify-content:flex-end">
          <button class="btn btn-ghost btn-icon btn-sm" onclick="editWeight('${w.id}')" title="Edit">✏️</button>
          <button class="btn btn-ghost btn-icon btn-sm" onclick="deleteWeight('${w.id}')" title="Hapus">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function setupWeightForm(user) {
  const form = document.getElementById('weight-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const date   = document.getElementById('wt-date').value;
    const weight = parseFloat(document.getElementById('wt-weight').value);
    const notes  = document.getElementById('wt-notes').value.trim();

    if (!date || !weight || weight < 20 || weight > 300) {
      showToast('Masukkan tanggal dan berat badan yang valid (20–300 kg).', 'warning');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    setButtonLoading(btn, true);

    setTimeout(() => {
      if (editingWeightId) {
        DB.updateWeight(editingWeightId, { date, weight, notes, userId: user.id });
        showToast('Data berat diperbarui! ✅', 'success');
        editingWeightId = null;
        document.getElementById('wt-modal-title').textContent = 'Catat Berat Badan';
      } else {
        DB.addWeight({ userId: user.id, date, weight, notes });
        showToast(`Berat ${weight} kg berhasil dicatat! ⚖️`, 'success');
      }
      closeModal('weight-modal');
      form.reset();
      document.getElementById('wt-date').value = todayStr();
      setButtonLoading(btn, false);

      const updated = DB.getWeights(user.id);
      renderWeightStats(user, updated);
      renderWeightChart(updated);
      renderWeightTable(user, updated);
    }, 400);
  });
}

function openWeightModal() {
  editingWeightId = null;
  document.getElementById('wt-modal-title').textContent = 'Catat Berat Badan';
  document.getElementById('weight-form').reset();
  document.getElementById('wt-date').value = todayStr();
  openModal('weight-modal');
}

function editWeight(id) {
  const user    = DB.getCurrentUser();
  const weights = DB.getWeights(user.id);
  const entry   = weights.find(w => w.id === id);
  if (!entry) return;

  editingWeightId = id;
  document.getElementById('wt-modal-title').textContent = 'Edit Berat Badan';
  document.getElementById('wt-date').value   = entry.date;
  document.getElementById('wt-weight').value = entry.weight;
  document.getElementById('wt-notes').value  = entry.notes || '';
  openModal('weight-modal');
}

function deleteWeight(id) {
  if (!confirm('Hapus data berat ini?')) return;
  DB.deleteWeight(id);
  const user    = DB.getCurrentUser();
  const weights = DB.getWeights(user.id);
  renderWeightStats(user, weights);
  renderWeightChart(weights);
  renderWeightTable(user, weights);
  showToast('Data berat dihapus.', 'warning');
}

// ── Helpers ──
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}
function setWidth(id, w) {
  const el = document.getElementById(id);
  if (el) el.style.width = w;
}
