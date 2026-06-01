/* ============================================================
   FitTrack — Body.js
   Body measurements: add, delete, radar chart, photo upload
   ============================================================ */

let bodyPhotos = []; // temp photo storage for current session entry

function initBody(user) {
  renderBodyPage(user);
}

function renderBodyPage(user) {
  const measurements = DB.getBodyMeasurements(user.id);
  renderBodyStats(measurements);
  renderBodyChart(measurements);
  renderBodyHistory(user, measurements);
  setupBodyForm(user);
  setupPhotoUpload();

  const dateInput = document.getElementById('bd-date');
  if (dateInput && !dateInput.value) dateInput.value = todayStr();
}

function renderBodyStats(measurements) {
  if (!measurements.length) return;

  const latest = measurements[0]; // sorted desc
  const prev   = measurements[1] || null;

  const fields = [
    { key: 'chest',   id: 'bd-stat-chest',   label: 'Dada'    },
    { key: 'arm',     id: 'bd-stat-arm',     label: 'Lengan'  },
    { key: 'waist',   id: 'bd-stat-waist',   label: 'Pinggang'},
    { key: 'stomach', id: 'bd-stat-stomach', label: 'Perut'   },
    { key: 'thigh',   id: 'bd-stat-thigh',   label: 'Paha'    },
  ];

  fields.forEach(({ key, id }) => {
    const el = document.getElementById(id);
    if (!el) return;
    const val  = latest[key];
    const pVal = prev ? prev[key] : null;
    const diff = pVal && val ? (val - pVal).toFixed(1) : null;
    el.innerHTML = `
      <span style="font-size:1.5rem;font-weight:800;color:var(--text-primary)">${val || '–'} cm</span>
      ${diff !== null ? `<span style="font-size:0.75rem;font-weight:600;color:${parseFloat(diff) >= 0 ? 'var(--success)' : 'var(--danger)'}">${parseFloat(diff) >= 0 ? '+' : ''}${diff} cm</span>` : ''}
    `;
  });

  setText('bd-last-date', latest.date ? formatDate(latest.date) : '–');
}

function renderBodyChart(measurements) {
  if (measurements.length < 1) return;
  const latest = measurements[0];
  const prev   = measurements[1] || null;

  const labels  = ['Dada', 'Lengan', 'Pinggang', 'Perut', 'Paha'];
  const current = [latest.chest, latest.arm, latest.waist, latest.stomach, latest.thigh];
  const previous= prev ? [prev.chest, prev.arm, prev.waist, prev.stomach, prev.thigh] : null;

  setTimeout(() => {
    createRadarChart('body-radar-chart', labels, current, previous);
  }, 150);
}

function renderBodyHistory(user, measurements) {
  const container = document.getElementById('body-history-list');
  if (!container) return;

  if (!measurements.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📏</div>
        <h3>Belum ada pengukuran</h3>
        <p>Catat ukuran tubuh pertama kamu sekarang!</p>
        <button class="btn btn-primary" onclick="openBodyModal()">+ Catat Pengukuran</button>
      </div>`;
    return;
  }

  container.innerHTML = measurements.map((m, i) => {
    const prev = measurements[i + 1] || null;
    return `
      <div class="card card-sm animate-fade-in-up" style="margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
          <div>
            <div style="font-weight:700;color:var(--text-primary)">${formatDate(m.date)}</div>
            ${m.notes ? `<div style="font-size:0.8125rem;color:var(--text-muted);font-style:italic">"${m.notes}"</div>` : ''}
          </div>
          <div style="display:flex;gap:6px;align-items:center">
            ${i === 0 ? '<span class="badge badge-accent">Terbaru</span>' : ''}
            <button class="btn btn-ghost btn-icon btn-sm" onclick="deleteBodyMeasurement('${m.id}')" title="Hapus">🗑️</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;text-align:center">
          ${[
            ['Dada', m.chest, prev?.chest],
            ['Lengan', m.arm, prev?.arm],
            ['Pinggang', m.waist, prev?.waist],
            ['Perut', m.stomach, prev?.stomach],
            ['Paha', m.thigh, prev?.thigh],
          ].map(([label, val, pval]) => {
            const diff = pval && val ? (val - pval).toFixed(1) : null;
            return `
              <div style="background:var(--bg-surface);border-radius:8px;padding:8px 4px">
                <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:4px">${label}</div>
                <div style="font-size:0.9375rem;font-weight:700;color:var(--text-primary)">${val || '–'}</div>
                ${diff !== null ? `<div style="font-size:0.7rem;color:${parseFloat(diff)>=0?'var(--success)':'var(--danger)'}">${parseFloat(diff)>=0?'+':''}${diff}</div>` : ''}
              </div>`;
          }).join('')}
        </div>
        ${m.photoUrl ? `
          <div style="margin-top:12px">
            <img src="${m.photoUrl}" alt="Foto progres" style="max-height:200px;border-radius:10px;object-fit:cover;width:100%;cursor:pointer"
              onclick="viewPhoto('${m.photoUrl}')">
          </div>` : ''}
      </div>`;
  }).join('');
}

function setupBodyForm(user) {
  const form = document.getElementById('body-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      userId:  user.id,
      date:    document.getElementById('bd-date').value,
      chest:   parseFloat(document.getElementById('bd-chest').value)   || null,
      arm:     parseFloat(document.getElementById('bd-arm').value)     || null,
      waist:   parseFloat(document.getElementById('bd-waist').value)   || null,
      stomach: parseFloat(document.getElementById('bd-stomach').value) || null,
      thigh:   parseFloat(document.getElementById('bd-thigh').value)   || null,
      notes:   document.getElementById('bd-notes').value.trim(),
      photoUrl: bodyPhotos.length ? bodyPhotos[0] : null,
    };

    if (!data.date) { showToast('Pilih tanggal pengukuran.', 'warning'); return; }
    if (!data.chest && !data.arm && !data.waist && !data.stomach && !data.thigh) {
      showToast('Isi minimal satu ukuran tubuh.', 'warning'); return;
    }

    const btn = form.querySelector('button[type="submit"]');
    setButtonLoading(btn, true);

    setTimeout(() => {
      DB.addBodyMeasurement(data);
      showToast('Pengukuran berhasil disimpan! 📏', 'success');
      bodyPhotos = [];
      closeModal('body-modal');
      form.reset();
      document.getElementById('bd-date').value = todayStr();
      document.getElementById('bd-photo-preview').innerHTML = '';
      setButtonLoading(btn, false);

      const updated = DB.getBodyMeasurements(user.id);
      renderBodyStats(updated);
      renderBodyChart(updated);
      renderBodyHistory(user, updated);
    }, 400);
  });
}

function setupPhotoUpload() {
  const zone  = document.getElementById('photo-upload-zone');
  const input = document.getElementById('bd-photo-input');
  if (!zone || !input) return;

  zone.addEventListener('click', () => input.click());
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('drag-over');
    handlePhotoFiles(e.dataTransfer.files);
  });

  input.addEventListener('change', (e) => handlePhotoFiles(e.target.files));
}

function handlePhotoFiles(files) {
  Array.from(files).slice(0, 3).forEach(file => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      bodyPhotos.push(e.target.result);
      renderPhotoPreview();
    };
    reader.readAsDataURL(file);
  });
}

function renderPhotoPreview() {
  const container = document.getElementById('bd-photo-preview');
  if (!container) return;
  container.innerHTML = bodyPhotos.map((src, i) => `
    <div class="photo-item">
      <img src="${src}" alt="Preview ${i + 1}">
      <button class="photo-delete" onclick="removePhoto(${i})">×</button>
    </div>
  `).join('');
  container.className = bodyPhotos.length ? 'photo-grid mt-3' : '';
}

function removePhoto(idx) {
  bodyPhotos.splice(idx, 1);
  renderPhotoPreview();
}

function deleteBodyMeasurement(id) {
  if (!confirm('Hapus pengukuran ini?')) return;
  DB.deleteBodyMeasurement(id);
  const user = DB.getCurrentUser();
  const updated = DB.getBodyMeasurements(user.id);
  renderBodyStats(updated);
  renderBodyChart(updated);
  renderBodyHistory(user, updated);
  showToast('Pengukuran dihapus.', 'warning');
}

function openBodyModal() {
  bodyPhotos = [];
  document.getElementById('body-form').reset();
  document.getElementById('bd-date').value = todayStr();
  document.getElementById('bd-photo-preview').innerHTML = '';
  openModal('body-modal');
}

function viewPhoto(src) {
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.9);z-index:9999;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:20px';
  overlay.innerHTML = `<img src="${src}" style="max-width:100%;max-height:90vh;border-radius:12px;object-fit:contain">`;
  overlay.onclick = () => overlay.remove();
  document.body.appendChild(overlay);
}
