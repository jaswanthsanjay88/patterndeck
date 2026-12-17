/* ========================================
   Attendance Management System - Script
   ======================================== */

// --- Data ---
let people = JSON.parse(localStorage.getItem('att_people') || '[]');
let records = JSON.parse(localStorage.getItem('att_records') || '[]');

// --- Persistence ---
function save() {
  localStorage.setItem('att_people', JSON.stringify(people));
  localStorage.setItem('att_records', JSON.stringify(records));
}

// --- Navigation ---
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');

function showSection(id) {
  // Hide all sections
  sections.forEach(s => s.classList.remove('active'));
  // Remove active class from all nav links
  navLinks.forEach(b => b.classList.remove('active'));

  // Show target section
  const targetSection = document.getElementById('section-' + id);
  const targetNav = document.getElementById('nav-' + id);

  if (targetSection) targetSection.classList.add('active');
  if (targetNav) targetNav.classList.add('active');

  // Update page header
  const titles = {
    dashboard: { title: 'Dashboard Overview', subtitle: 'Track, manage, and report attendance' },
    people: { title: 'Manage People', subtitle: 'Add and manage employees or students' },
    mark: { title: 'Mark Attendance', subtitle: 'Record attendance for individuals' },
    records: { title: 'Attendance Records', subtitle: 'View and filter attendance history' },
    reports: { title: 'Reports', subtitle: 'Attendance statistics and summaries' }
  };

  const pageTitle = document.getElementById('page-title');
  const pageSubtitle = document.getElementById('page-subtitle');
  if (titles[id]) {
    if (pageTitle) pageTitle.textContent = titles[id].title;
    if (pageSubtitle) pageSubtitle.textContent = titles[id].subtitle;
  }

  // Render section-specific content
  if (id === 'dashboard') renderDashboard();
  if (id === 'people') renderPeople();
  if (id === 'mark') renderMark();
  if (id === 'records') renderRecords();
  if (id === 'reports') renderReports();
}

// Initialize nav link click handlers
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const sectionId = link.getAttribute('data-section');
    showSection(sectionId);

    // Close sidebar on mobile
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('open');
  });
});

// --- People CRUD ---
function addPerson() {
  const name = document.getElementById('emp-name').value.trim();
  const id = document.getElementById('emp-id').value.trim();
  const role = document.getElementById('emp-role').value;

  if (!name || !id) { alert('Please enter name and ID'); return; }
  if (people.find(p => p.id === id)) { alert('ID already exists'); return; }

  people.push({ id, name, role, added: new Date().toISOString().slice(0, 10) });
  save();
  document.getElementById('emp-name').value = '';
  document.getElementById('emp-id').value = '';
  renderPeople();
  renderDashboard();
  renderMark();
}

function openAddPersonModal() {
  const modal = document.getElementById('add-person-modal');
  if (modal) modal.classList.add('active');
  // Focus first input
  const input = document.getElementById('modal-emp-name');
  if (input) input.focus();
}

function closeAddPersonModal() {
  const modal = document.getElementById('add-person-modal');
  if (modal) modal.classList.remove('active');
}

function addPersonFromModal() {
  const name = document.getElementById('modal-emp-name').value.trim();
  const id = document.getElementById('modal-emp-id').value.trim();
  const role = document.getElementById('modal-emp-role').value;

  if (!name || !id) { alert('Please enter name and ID'); return; }
  if (people.find(p => p.id === id)) { alert('ID already exists'); return; }

  people.push({ id, name, role, added: new Date().toISOString().slice(0, 10) });
  save();
  closeAddPersonModal();
  document.getElementById('modal-emp-name').value = '';
  document.getElementById('modal-emp-id').value = '';
  renderPeople();
  renderDashboard();
  renderMark();
}

function deletePerson(id) {
  if (!confirm('Delete this person and all their attendance records?')) return;
  people = people.filter(p => p.id !== id);
  records = records.filter(r => r.personId !== id);
  save();
  renderPeople();
  renderDashboard();
  renderMark();
  renderRecords();
  renderReports();
}

function renderPeople() {
  const tbody = document.getElementById('employees-table');
  if (!tbody) return;
  tbody.innerHTML = '';
  people.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(p.name)}</td>
      <td>${escapeHtml(p.id)}</td>
      <td>${escapeHtml(p.role)}</td>
      <td>${p.added}</td>
      <td class="text-center"><button class="btn btn-danger btn-sm" onclick="deletePerson('${p.id}')">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });
}

// --- Attendance ---
function renderMark() {
  const sel = document.getElementById('mark-person');
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Select Person --</option>';
  people.forEach(p => {
    const o = document.createElement('option');
    o.value = p.id;
    o.textContent = p.name + ' (' + p.id + ')';
    sel.appendChild(o);
  });
  const dateInput = document.getElementById('mark-date');
  if (dateInput) dateInput.valueAsDate = new Date();
}

function markAttendance() {
  const personId = document.getElementById('mark-person').value;
  const status = document.getElementById('mark-status').value;
  const date = document.getElementById('mark-date').value;
  const notes = document.getElementById('mark-notes').value.trim();

  if (!personId) { alert('Please select a person'); return; }
  if (!date) { alert('Please select a date'); return; }

  // Prevent duplicate for same person + date
  const exists = records.find(r => r.personId === personId && r.date === date);
  if (exists) {
    if (!confirm('Attendance already marked for this date. Overwrite?')) return;
    exists.status = status;
    exists.notes = notes;
  } else {
    const person = people.find(p => p.id === personId);
    records.push({ personId, personName: person.name, personIdLabel: person.id, date, status, notes });
  }

  save();
  document.getElementById('mark-notes').value = '';
  renderDashboard();
  renderRecords();
  renderReports();
  alert('Attendance marked successfully!');
}

function deleteRecord(index) {
  if (!confirm('Delete this attendance record?')) return;
  records.splice(index, 1);
  save();
  renderDashboard();
  renderRecords();
  renderReports();
}

function quickMark(personId) {
  document.getElementById('mark-person').value = personId;
  showSection('mark');
}

// --- Dashboard ---
function renderDashboard() {
  const today = new Date().toISOString().slice(0, 10);
  const total = people.length;
  const todayRecords = records.filter(r => r.date === today);
  const present = todayRecords.filter(r => r.status === 'Present').length;
  const absent = todayRecords.filter(r => r.status === 'Absent').length;
  const late = todayRecords.filter(r => r.status === 'Late').length;

  const statTotal = document.getElementById('stat-total');
  const statPresent = document.getElementById('stat-present');
  const statAbsent = document.getElementById('stat-absent');
  const statLate = document.getElementById('stat-late');

  if (statTotal) statTotal.textContent = total;
  if (statPresent) statPresent.textContent = present;
  if (statAbsent) statAbsent.textContent = absent;
  if (statLate) statLate.textContent = late;

  const tbody = document.getElementById('dashboard-table');
  if (!tbody) return;
  tbody.innerHTML = '';
  people.forEach(p => {
    const rec = records.find(r => r.personId === p.id && r.date === today);
    const status = rec
      ? `<span class="badge badge-${rec.status.toLowerCase()}">${rec.status}</span>`
      : '<span style="color:#9ca3af">Not marked</span>';
    const last = rec ? rec.date : '—';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(p.name)}</td>
      <td>${escapeHtml(p.id)}</td>
      <td>${escapeHtml(p.role)}</td>
      <td>${status}</td>
      <td>${last}</td>
      <td class="text-center"><button class="btn btn-primary btn-sm" onclick="quickMark('${p.id}')">Mark</button></td>
    `;
    tbody.appendChild(tr);
  });
}

// --- Records ---
function renderRecords() {
  const nameFilter = document.getElementById('filter-name').value.toLowerCase();
  const statusFilter = document.getElementById('filter-status').value;
  const dateFilter = document.getElementById('filter-date').value;

  const filtered = records.filter(r => {
    const matchName = r.personName.toLowerCase().includes(nameFilter);
    const matchStatus = !statusFilter || r.status === statusFilter;
    const matchDate = !dateFilter || r.date === dateFilter;
    return matchName && matchStatus && matchDate;
  }).sort((a, b) => b.date.localeCompare(a.date));

  const tbody = document.getElementById('records-table');
  if (!tbody) return;
  tbody.innerHTML = '';
  filtered.forEach((r, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${r.date}</td>
      <td>${escapeHtml(r.personName)}</td>
      <td>${escapeHtml(r.personIdLabel)}</td>
      <td><span class="badge badge-${r.status.toLowerCase()}">${r.status}</span></td>
      <td>${escapeHtml(r.notes || '—')}</td>
      <td class="text-center"><button class="btn btn-danger btn-sm" onclick="deleteRecord(${records.indexOf(r)})">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function clearFilters() {
  document.getElementById('filter-name').value = '';
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-date').value = '';
  renderRecords();
}

// --- Reports ---
function renderReports() {
  const total = records.length;
  const present = records.filter(r => r.status === 'Present').length;
  const absent = records.filter(r => r.status === 'Absent').length;
  const late = records.filter(r => r.status === 'Late').length;

  document.getElementById('rep-total-records').textContent = total;
  document.getElementById('rep-present').textContent = present;
  document.getElementById('rep-absent').textContent = absent;
  document.getElementById('rep-late').textContent = late;

  // Per-person breakdown
  const byPerson = {};
  records.forEach(r => {
    if (!byPerson[r.personId]) {
      byPerson[r.personId] = { name: r.personName, id: r.personIdLabel, present: 0, absent: 0, late: 0, total: 0 };
    }
    byPerson[r.personId][r.status.toLowerCase()]++;
    byPerson[r.personId].total++;
  });

  const tbody = document.getElementById('reports-table');
  if (!tbody) return;
  tbody.innerHTML = '';
  Object.values(byPerson).forEach(p => {
    const pct = p.total > 0 ? ((p.present / p.total) * 100).toFixed(1) : 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(p.name)}</td>
      <td>${escapeHtml(p.id)}</td>
      <td>${p.present}</td>
      <td>${p.absent}</td>
      <td>${p.late}</td>
      <td class="text-center">${pct}%</td>
    `;
    tbody.appendChild(tr);
  });
}

// --- Utils ---
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function clearAllData() {
  if (!confirm('Are you sure you want to clear all data? This cannot be undone.')) return;
  people = [];
  records = [];
  save();
  renderDashboard();
  renderPeople();
  renderMark();
  renderRecords();
  renderReports();
}

// --- Init ---
renderMark();
showSection('dashboard');