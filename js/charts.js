/* ============================================================
   FitTrack — Charts.js
   Chart.js wrapper & reusable chart builders
   ============================================================ */

// ── Global Chart.js defaults ──
function initChartDefaults() {
  if (typeof Chart === 'undefined') return;
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.color = '#6868aa';
  Chart.defaults.plugins.legend.display = false;
  Chart.defaults.plugins.tooltip.backgroundColor = '#1a1a2e';
  Chart.defaults.plugins.tooltip.borderColor = '#2a2a42';
  Chart.defaults.plugins.tooltip.borderWidth = 1;
  Chart.defaults.plugins.tooltip.titleColor = '#f0f0ff';
  Chart.defaults.plugins.tooltip.bodyColor = '#b0b0cc';
  Chart.defaults.plugins.tooltip.padding = 12;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
  Chart.defaults.plugins.tooltip.displayColors = false;
}

// ── Gradient helpers ──
function createGradient(ctx, color1, color2, alpha1 = 0.4, alpha2 = 0) {
  const gradient = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
  gradient.addColorStop(0, color1.replace(')', `,${alpha1})`).replace('rgb', 'rgba'));
  gradient.addColorStop(1, color2.replace(')', `,${alpha2})`).replace('rgb', 'rgba'));
  return gradient;
}

const COLORS = {
  primary:  '#6c63ff',
  accent:   '#00d4aa',
  success:  '#22c55e',
  warning:  '#f59e0b',
  danger:   '#ef4444',
  info:     '#3b82f6',
  muted:    '#444466',
};

// ── Weight Line Chart ──
function createWeightChart(canvasId, weights, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !weights.length) return null;

  // Destroy existing
  const existing = Chart.getChart(canvas);
  if (existing) existing.destroy();

  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 280);
  grad.addColorStop(0, 'rgba(108,99,255,0.35)');
  grad.addColorStop(1, 'rgba(108,99,255,0)');

  const labels = weights.map(w => formatDateShort(w.date));
  const data   = weights.map(w => w.weight);

  return new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        data,
        borderColor: COLORS.primary,
        backgroundColor: grad,
        borderWidth: 2.5,
        pointBackgroundColor: COLORS.primary,
        pointBorderColor: '#1a1a2e',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.parsed.y} kg`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: 'rgba(42,42,66,0.5)', drawBorder: false },
          ticks: { maxTicksLimit: options.maxTicks || 7, font: { size: 11 } },
        },
        y: {
          grid: { color: 'rgba(42,42,66,0.5)', drawBorder: false },
          ticks: { callback: v => `${v} kg`, font: { size: 11 } },
          ...(options.minY ? { min: options.minY } : {}),
        },
      },
    },
  });
}

// ── Workout Bar Chart ──
function createWorkoutBarChart(canvasId, labels, data, colorKey = 'primary') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const existing = Chart.getChart(canvas);
  if (existing) existing.destroy();

  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 250);
  grad.addColorStop(0, COLORS[colorKey]);
  grad.addColorStop(1, COLORS[colorKey] + '55');

  return new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: grad,
        borderRadius: 6,
        borderRadiusTopLeft: 6,
        borderRadiusTopRight: 6,
        borderSkipped: false,
        hoverBackgroundColor: COLORS[colorKey],
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          callbacks: { label: ctx => `${ctx.parsed.y} latihan` },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 } },
        },
        y: {
          grid: { color: 'rgba(42,42,66,0.5)', drawBorder: false },
          ticks: { stepSize: 1, font: { size: 11 } },
          min: 0,
        },
      },
    },
  });
}

// ── Radar Chart (body measurements) ──
function createRadarChart(canvasId, labels, current, previous) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const existing = Chart.getChart(canvas);
  if (existing) existing.destroy();

  const datasets = [{
    label: 'Sekarang',
    data: current,
    backgroundColor: 'rgba(108,99,255,0.2)',
    borderColor: COLORS.primary,
    borderWidth: 2,
    pointBackgroundColor: COLORS.primary,
    pointRadius: 4,
  }];

  if (previous) {
    datasets.push({
      label: 'Sebelumnya',
      data: previous,
      backgroundColor: 'rgba(0,212,170,0.1)',
      borderColor: COLORS.accent,
      borderWidth: 1.5,
      borderDash: [5, 5],
      pointBackgroundColor: COLORS.accent,
      pointRadius: 3,
    });
  }

  return new Chart(canvas, {
    type: 'radar',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: !!previous, position: 'top', labels: { color: '#b0b0cc', font: { size: 11 } } },
        tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${ctx.parsed.r} cm` } },
      },
      scales: {
        r: {
          grid: { color: 'rgba(42,42,66,0.6)' },
          angleLines: { color: 'rgba(42,42,66,0.6)' },
          ticks: { display: false, stepSize: 10 },
          pointLabels: { color: '#b0b0cc', font: { size: 11 } },
        },
      },
    },
  });
}

// ── Doughnut / Progress chart ──
function createDoughnutChart(canvasId, value, max, color = COLORS.primary) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const existing = Chart.getChart(canvas);
  if (existing) existing.destroy();

  const pct = Math.min((value / max) * 100, 100);

  return new Chart(canvas, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [pct, 100 - pct],
        backgroundColor: [color, '#2a2a42'],
        borderWidth: 0,
        borderRadius: 4,
        spacing: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '78%',
      plugins: {
        tooltip: { enabled: false },
      },
    },
  });
}

// ── Category Bar Chart ──
function createCategoryChart(canvasId, categoryCounts) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const existing = Chart.getChart(canvas);
  if (existing) existing.destroy();

  const labels = Object.keys(categoryCounts);
  const data   = Object.values(categoryCounts);
  const colors = [COLORS.primary, COLORS.accent, COLORS.success, COLORS.warning, COLORS.info, COLORS.danger];

  return new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: labels.map((_, i) => colors[i % colors.length] + 'bb'),
        borderColor:      labels.map((_, i) => colors[i % colors.length]),
        borderWidth: 1.5,
        borderRadius: 6,
        borderSkipped: false,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: { callbacks: { label: ctx => `${ctx.parsed.y}x` } },
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 11 } } },
        y: { grid: { color: 'rgba(42,42,66,0.5)' }, ticks: { stepSize: 1 }, min: 0 },
      },
    },
  });
}
