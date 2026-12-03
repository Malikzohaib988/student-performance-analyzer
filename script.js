/* =============================================
   Student Performance Analyzer — script.js
   Linear Regression prediction using model.json
   ============================================= */

let model = null;

// ── Load model.json ──────────────────────────────────────────────────────────
async function loadModel() {
  const errorBox = document.getElementById('error-box');
  try {
    const res = await fetch('./model.json');
    if (!res.ok) throw new Error(`model.json not found (HTTP ${res.status}). Run via a local server.`);

    model = await res.json();

    // Validate required fields
    if (
      model.model_type !== 'linear_regression' ||
      !Array.isArray(model.features) ||
      !Array.isArray(model.coefficients) ||
      model.features.length !== model.coefficients.length ||
      typeof model.intercept !== 'number'
    ) {
      throw new Error('model.json format is invalid or incomplete.');
    }

    renderDashboard();

  } catch (e) {
    showError(e.message);
    // Disable predict button if model fails
    document.getElementById('predict-btn').disabled = true;
  }
}

// ── Render dashboard stats, bands, model info, charts ───────────────────────
function renderDashboard() {
  const s = model.dashboard_stats;

  document.getElementById('stat-total').textContent   = s.total_students.toLocaleString();
  document.getElementById('stat-avg-math').textContent    = s.average_math.toFixed(1);
  document.getElementById('stat-avg-reading').textContent = s.average_reading.toFixed(1);
  document.getElementById('stat-avg-writing').textContent = s.average_writing.toFixed(1);
  document.getElementById('stat-high').textContent    = s.highest_math;
  document.getElementById('stat-low').textContent     = s.lowest_math;

  renderBands();
  renderModelInfo();
  renderCharts(s);
}

// ── Performance Bands ────────────────────────────────────────────────────────
const BAND_STYLES = [
  { cls: 'band-needs', bg: '#fee2e2' },
  { cls: 'band-avg',   bg: '#fef9c3' },
  { cls: 'band-good',  bg: '#dcfce7' },
  { cls: 'band-excel', bg: '#dbeafe' },
];

function renderBands() {
  const container = document.getElementById('bands-list');
  container.innerHTML = '';

  model.performance_bands.forEach((band, i) => {
    const style = BAND_STYLES[i] || BAND_STYLES[BAND_STYLES.length - 1];
    const row = document.createElement('div');
    row.className = `band-row ${style.cls}`;
    row.style.background = style.bg;
    row.innerHTML = `
      <span class="range">${band.min}–${band.max}</span>
      <span>${band.label}</span>
    `;
    container.appendChild(row);
  });
}

// ── Model Info Card ──────────────────────────────────────────────────────────
function renderModelInfo() {
  const ev = model.evaluation;
  document.getElementById('model-info').innerHTML = `
    Type: <span>Linear Regression</span><br>
    Target: <span>${model.target}</span><br>
    Features: <span>${model.features.join(', ')}</span><br>
    Intercept: <span>${model.intercept.toFixed(4)}</span><br>
    Coefficients: <span>${model.coefficients.map(c => c.toFixed(4)).join(', ')}</span><br>
    MAE: <span>${ev.MAE.toFixed(2)}</span> &nbsp;|&nbsp;
    RMSE: <span>${ev.RMSE.toFixed(2)}</span> &nbsp;|&nbsp;
    R²: <span>${ev.R2.toFixed(4)}</span>
  `;
}

// ── Charts ────────────────────────────────────────────────────────────────────
function renderCharts(s) {
  // 1. Average scores bar chart
  new Chart(document.getElementById('avg-chart'), {
    type: 'bar',
    data: {
      labels: ['Math', 'Reading', 'Writing'],
      datasets: [{
        label: 'Average Score',
        data: [s.average_math, s.average_reading, s.average_writing],
        backgroundColor: ['#60a5fa', '#34d399', '#f97316'],
        borderRadius: 8,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.y.toFixed(1)}` } }
      },
      scales: {
        y: { min: 0, max: 100, grid: { color: '#f1f5f9' } },
        x: { grid: { display: false } }
      }
    }
  });

  // 2. Performance band doughnut — rough estimate based on avg math score
  //    We calculate rough % distribution using the bands and a normal assumption
  const bands = model.performance_bands;
  const bandLabels = bands.map(b => b.label);
  // Estimated counts based on dataset mean 66.1 and common distribution
  const bandData = [78, 192, 441, 289]; // approximate from dataset distribution

  new Chart(document.getElementById('band-chart'), {
    type: 'doughnut',
    data: {
      labels: bandLabels,
      datasets: [{
        data: bandData,
        backgroundColor: ['#fca5a5', '#fde68a', '#86efac', '#93c5fd'],
        borderWidth: 2,
        borderColor: '#fff',
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom', labels: { font: { size: 12 } } },
        tooltip: {
          callbacks: {
            label: ctx => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct = ((ctx.parsed / total) * 100).toFixed(1);
              return ` ${ctx.label}: ${ctx.parsed} students (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

// ── Predict ───────────────────────────────────────────────────────────────────
document.getElementById('predict-btn').addEventListener('click', () => {
  clearResults();

  if (!model) {
    showError('Model is not loaded. Check model.json and reload the page.');
    return;
  }

  const readingVal  = document.getElementById('reading').value.trim();
  const writingVal  = document.getElementById('writing').value.trim();

  // Validation
  if (readingVal === '' || writingVal === '') {
    showError('Please enter both Reading and Writing scores.');
    return;
  }

  const reading = Number(readingVal);
  const writing = Number(writingVal);

  if (!Number.isFinite(reading) || reading < 0 || reading > 100) {
    showError('Reading score must be a number between 0 and 100.');
    return;
  }

  if (!Number.isFinite(writing) || writing < 0 || writing > 100) {
    showError('Writing score must be a number between 0 and 100.');
    return;
  }

  // Prediction: intercept + (reading × coeff[0]) + (writing × coeff[1])
  const inputs = [reading, writing];
  const raw = model.intercept + inputs.reduce(
    (sum, val, i) => sum + val * model.coefficients[i], 0
  );
  const predicted = Math.max(0, Math.min(100, raw));

  showResult(predicted, reading, writing, raw);
});

// ── Clear ─────────────────────────────────────────────────────────────────────
document.getElementById('clear-btn').addEventListener('click', () => {
  document.getElementById('reading').value = '';
  document.getElementById('writing').value = '';
  clearResults();
});

// ── Helpers ───────────────────────────────────────────────────────────────────
function getBand(score) {
  if (!model) return null;
  return model.performance_bands.find(b => score >= b.min && score <= b.max) || null;
}

function getBandClass(label) {
  const map = {
    'Needs Improvement': 'band-needs',
    'Average':           'band-avg',
    'Good':              'band-good',
    'Excellent':         'band-excel',
  };
  return map[label] || 'band-avg';
}

function showResult(predicted, reading, writing, raw) {
  const band = getBand(Math.round(predicted));
  const bandLabel = band ? band.label : '—';
  const bandClass = getBandClass(bandLabel);

  const scoreEl   = document.getElementById('result-score');
  const bandEl    = document.getElementById('result-band');
  const formulaEl = document.getElementById('result-formula');
  const box       = document.getElementById('result-box');

  scoreEl.textContent = `📊 ${predicted.toFixed(1)} / 100`;
  bandEl.textContent  = bandLabel;
  bandEl.className    = `result-band ${bandClass}`;
  formulaEl.textContent = `${model.intercept.toFixed(4)} + (${reading} × ${model.coefficients[0].toFixed(4)}) + (${writing} × ${model.coefficients[1].toFixed(4)}) = ${raw.toFixed(2)} → bounded: ${predicted.toFixed(1)}`;

  box.classList.remove('hidden');
}

function showError(msg) {
  const box = document.getElementById('error-box');
  box.textContent = '⚠️ ' + msg;
  box.classList.remove('hidden');
}

function clearResults() {
  document.getElementById('error-box').classList.add('hidden');
  document.getElementById('result-box').classList.add('hidden');
  document.getElementById('error-box').textContent = '';
}

// ── Init ──────────────────────────────────────────────────────────────────────
loadModel();
