let state = {
  purifications: [],
  deliveries: [],
  tank: { level: 75, turbidity: 2.5 },
};

// 🧭 Navigation
function showTab(tab) {
  document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
  document.getElementById(tab).classList.add('active');
}

// 🕒 Date Display
function updateDate() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  document.getElementById('currentDate').textContent = now.toLocaleDateString('en-IN', options);
}
updateDate();
setInterval(updateDate, 60000);

// 💧 Record Purification
function recordPurification(e) {
  e.preventDefault();
  const date = document.getElementById('purifyDate').value;
  const traditional = document.getElementById('methodTraditional').checked;
  const eco = document.getElementById('methodEco').checked;
  const notes = document.getElementById('purifyNotes').value;

  if (!date) return alert('Please select a date');

  const nextDate = addDays(date, 15); // 15-day purification cycle
  const rec = { date, methods: { traditional, eco }, notes, nextDate };
  state.purifications.unshift(rec);
  saveState();
  updateDashboard();
  alert('Purification recorded! Next purification after 15 days.');
}

// 🚚 Schedule Delivery
function scheduleDelivery(e) {
  e.preventDefault();
  const date = document.getElementById('delDate').value;
  const time = document.getElementById('delTime').value;
  const recipient = document.getElementById('delRecipient').value;
  const volume = parseInt(document.getElementById('delVolume').value);
  const rec = { date, time, recipient, volume, status: 'Scheduled' };
  state.deliveries.unshift(rec);
  saveState();
  renderDeliveries();
  updateDashboard();
}

function markDelivered(i) {
  state.deliveries[i].status = 'Delivered';
  saveState();
  renderDeliveries();
  updateDashboard();
}

function cancelDelivery(i) {
  state.deliveries[i].status = 'Cancelled';
  saveState();
  renderDeliveries();
}

// 🧪 Tank
function updateTank() {
  const level = parseInt(document.getElementById('tankLevel').value);
  const turbidity = parseFloat(document.getElementById('tankTurbidity').value);
  document.getElementById('tankLevelVal').innerText = `${level}%`;
  state.tank = { level, turbidity };
  saveState();
}

// 📅 Helper Functions
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysBetween(d1, d2) {
  return Math.floor((new Date(d2) - new Date(d1)) / (1000 * 60 * 60 * 24));
}

// 💾 Storage & Rendering
function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'csp_water_data.json';
  a.click();
  URL.revokeObjectURL(url);
}

function clearData() {
  if (confirm('Clear all data?')) {
    state = { purifications: [], deliveries: [], tank: { level: 75, turbidity: 2.5 } };
    saveState();
    updateDashboard();
    renderDeliveries();
    renderLogs();
  }
}

function saveState() {
  localStorage.setItem('csp_water_data', JSON.stringify(state));
  renderLogs();
}

function loadState() {
  const data = localStorage.getItem('csp_water_data');
  if (data) state = JSON.parse(data);
}

function renderDeliveries() {
  const list = document.getElementById('deliveriesList');
  list.innerHTML = '';
  state.deliveries.forEach((d, i) => {
    const div = document.createElement('div');
    div.className = 'delivery-item';
    div.innerHTML = `
      <p><strong>${d.date}</strong> @ ${d.time} — ${d.recipient} (${d.volume} L)</p>
      <p>Status: ${d.status}</p>
      ${d.status === 'Scheduled'
        ? `<button onclick="markDelivered(${i})">Mark Delivered</button>
           <button onclick="cancelDelivery(${i})">Cancel</button>`
        : ''
      }
    `;
    list.appendChild(div);
  });
}

function renderLogs() {
  const purifyLogs = document.getElementById('purifyLogs');
  const delLogs = document.getElementById('deliveryLogs');
  purifyLogs.innerHTML = '';
  delLogs.innerHTML = '';

  state.purifications.forEach(p => {
    const li = document.createElement('li');
    li.textContent = `${p.date} — Methods: ${Object.keys(p.methods).filter(k=>p.methods[k]).join(', ')} | Next: ${p.nextDate}`;
    purifyLogs.appendChild(li);
  });

  state.deliveries.forEach(d => {
    const li = document.createElement('li');
    li.textContent = `${d.date} ${d.time} — ${d.recipient} (${d.status})`;
    delLogs.appendChild(li);
  });
}

function updateDashboard() {
  const last = state.purifications[0];
  const alertDiv = document.getElementById('purifyAlert');

  document.getElementById('lastPurified').innerText = last?.date || '—';
  document.getElementById('nextPurify').innerText = last?.nextDate || '—';
  document.getElementById('pendingDeliveries').innerText = state.deliveries.filter(d => d.status === 'Scheduled').length;

  if (last) {
    const daysPassed = daysBetween(last.date, new Date());
    if (daysPassed >= 15) {
      alertDiv.textContent = '⚠️ Tank purification overdue! Please purify today.';
      alertDiv.className = 'alert warning';
    } else {
      alertDiv.textContent = `✅ Tank is safe. Next purification in ${15 - daysPassed} days.`;
      alertDiv.className = 'alert safe';
    }
  } else {
    alertDiv.textContent = 'No purification record found.';
    alertDiv.className = 'alert warning';
  }
}

// Initialize app
loadState();
updateDashboard();
renderDeliveries();
renderLogs();