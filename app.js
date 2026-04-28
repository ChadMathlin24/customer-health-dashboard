import { customers } from './data.js';

const grid         = document.getElementById('grid');
const searchInput  = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const sortSelect   = document.getElementById('sortSelect');

searchInput.addEventListener('input', renderGrid);
statusFilter.addEventListener('change', renderGrid);
sortSelect.addEventListener('change', renderGrid);

function usageColor(score) {
  if (score >= 70) return 'var(--healthy)';
  if (score >= 40) return 'var(--neutral)';
  if (score >= 20) return 'var(--at-risk)';
  return 'var(--churning)';
}

function daysSince(dateStr) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

function daysUntil(dateStr) {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
}

function getFiltered() {
  const q      = searchInput.value.toLowerCase();
  const status = statusFilter.value;
  const sort   = sortSelect.value;

  let result = customers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(q) || c.plan.toLowerCase().includes(q);
    const matchStatus = status === 'all' || c.status === status;
    return matchSearch && matchStatus;
  });

  result.sort((a, b) => {
    if (sort === 'usageScore')  return b.usageScore - a.usageScore;
    if (sort === 'openTickets') return b.openTickets - a.openTickets;
    if (sort === 'renewalDate') return new Date(a.renewalDate) - new Date(b.renewalDate);
    return a.name.localeCompare(b.name);
  });

  return result;
}

function renderHeaderStats(data) {
  const healthy  = data.filter(c => c.status === 'healthy').length;
  const atRisk   = data.filter(c => c.status === 'at-risk' || c.status === 'churning').length;
  const avgUsage = Math.round(data.reduce((a, c) => a + c.usageScore, 0) / data.length);
  document.getElementById('headerStats').innerHTML = `
    <div class="stat-pill"><span class="num" style="color:var(--healthy)">${healthy}</span><span class="label">Healthy</span></div>
    <div class="stat-pill"><span class="num" style="color:var(--at-risk)">${atRisk}</span><span class="label">At Risk</span></div>
    <div class="stat-pill"><span class="num">${avgUsage}%</span><span class="label">Avg Usage</span></div>
    <div class="stat-pill"><span class="num">${data.length}</span><span class="label">Accounts</span></div>
  `;
}

function renderCard(c) {
  const div = document.createElement('div');
  div.className = 'card';
  const renewal = daysUntil(c.renewalDate);
  div.innerHTML = `
    <div class="card-header">
      <div>
        <div class="card-name">${c.name}</div>
        <div class="card-plan">${c.plan} · ${c.arr}/yr</div>
      </div>
      <span class="status-badge ${c.status}">${c.status}</span>
    </div>
    <div class="metrics">
      <div class="metric">
        <div class="m-label">Last Login</div>
        <div class="m-value">${daysSince(c.lastLogin)}d ago</div>
      </div>
      <div class="metric">
        <div class="m-label">Renewal</div>
        <div class="m-value" style="color:${renewal < 45 ? 'var(--at-risk)' : 'var(--text)'}">${renewal}d</div>
      </div>
      <div class="metric">
        <div class="m-label">Tickets</div>
        <div class="m-value" style="color:${c.openTickets > 3 ? 'var(--churning)' : c.openTickets > 0 ? 'var(--at-risk)' : 'var(--healthy)'}">${c.openTickets}</div>
      </div>
      <div class="metric">
        <div class="m-label">NPS</div>
        <div class="m-value">${c.npsScore}/10</div>
      </div>
    </div>
    <div class="usage-bar-wrap">
      <div class="usage-bar-label"><span>Usage Score</span><span>${c.usageScore}%</span></div>
      <div class="usage-bar-track">
        <div class="usage-bar-fill" style="width:${c.usageScore}%;background:${usageColor(c.usageScore)}"></div>
      </div>
    </div>
    <div class="card-notes">${c.notes}</div>
  `;
  div.addEventListener('click', () => openDetail(c));
  return div;
}

function renderGrid() {
  const data = getFiltered();
  grid.innerHTML = '';
  renderHeaderStats(data);
  data.forEach((c, i) => {
    const card = renderCard(c);
    card.style.animationDelay = `${i * 0.05}s`;
    grid.appendChild(card);
  });
}

// ── DETAIL PANEL ──────────────────────────────────────
const detailPanel = document.getElementById('detailPanel');
const detailClose = document.getElementById('detailClose');

detailClose.addEventListener('click', () => detailPanel.classList.add('hidden'));
detailPanel.addEventListener('click', e => {
  if (e.target === detailPanel) detailPanel.classList.add('hidden');
});

function openDetail(c) {
  const renewal = daysUntil(c.renewalDate);

  document.getElementById('detailCompany').textContent = c.name;
  document.getElementById('detailMeta').textContent =
    `${c.plan} · ${c.arr}/yr · ${c.industry} · Renewal in ${renewal}d`;

  document.getElementById('detailStats').innerHTML = `
    <div class="detail-stat">
      <div class="ds-val" style="color:${usageColor(c.usageScore)}">${c.usageScore}%</div>
      <div class="ds-label">Usage</div>
    </div>
    <div class="detail-stat">
      <div class="ds-val">${daysSince(c.lastLogin)}d</div>
      <div class="ds-label">Last Login</div>
    </div>
    <div class="detail-stat">
      <div class="ds-val" style="color:${c.openTickets > 3 ? 'var(--churning)' : 'var(--text)'}">${c.openTickets}</div>
      <div class="ds-label">Tickets</div>
    </div>
    <div class="detail-stat">
      <div class="ds-val">${c.npsScore}/10</div>
      <div class="ds-label">NPS</div>
    </div>
  `;

  document.getElementById('detailBody').innerHTML = `
    <div class="detail-section">
      <div class="detail-section-title">Health Status</div>
      <span class="status-badge ${c.status}">${c.status}</span>
    </div>
    <div class="detail-section">
      <div class="detail-section-title">Key Contacts</div>
      <div class="detail-contacts">
        ${c.contacts.map(contact => `<div class="contact-chip">${contact}</div>`).join('')}
      </div>
    </div>
    <div class="detail-section">
      <div class="detail-section-title">CSM Notes</div>
      <div class="detail-notes">${c.notes}</div>
    </div>
    <div class="detail-section">
      <div class="detail-section-title">Renewal Date</div>
      <div class="detail-value ${renewal < 45 ? 'warn' : ''}">${c.renewalDate} · ${renewal} days away</div>
    </div>
    <div class="detail-section">
      <div class="detail-section-title">CSM</div>
      <div class="detail-value">${c.csm}</div>
    </div>
  `;

  detailPanel.classList.remove('hidden');
}

renderGrid();