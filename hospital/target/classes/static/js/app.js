const API_BASE = '/';

// ===== UTILITY =====
function createButton(label, className, onClick) {
    const btn = document.createElement('button');
    btn.className = `${className} btn-sm mx-1`;
    btn.textContent = label;
    btn.onclick = onClick;
    return btn;
}

function showToast(msg) {
    const toastEl = document.getElementById('appToast');
    if (!toastEl) return;
    document.getElementById('appToastBody').textContent = msg;
    new bootstrap.Toast(toastEl).show();
}

function showConfirm(message) {
    return new Promise(resolve => {
        const modalEl = document.getElementById('confirmModal');
        if (!modalEl) return resolve(false);
        const modal = new bootstrap.Modal(modalEl);
        document.getElementById('confirmModalBody').textContent = message;
        document.getElementById('confirmModalOk').onclick = () => {
            modal.hide();
            resolve(true);
        };
        modal.show();
    });
}

// ===== SEARCH & HIGHLIGHT =====
function highlightSearch(listEl, term) {
    const visibleItems = [];
    Array.from(listEl.children).forEach((li, index) => {
        const originalText = li.getAttribute('data-original') || li.textContent;
        li.setAttribute('data-original', originalText);

        if (!term) {
            li.style.display = '';
            li.innerHTML = originalText;
            visibleItems.push(li);
            return;
        }

        const regex = new RegExp(`(${term.replace(/[-\/\\^$*+?.()|[\]{}]/g,'\\$&')})`, 'gi');
        const match = regex.test(originalText);
        li.style.display = match ? '' : 'none';
        li.innerHTML = match ? originalText.replace(regex, '<mark>$1</mark>') : originalText;

        if (match) visibleItems.push(li);
    });

    visibleItems.forEach((li, idx) => {
        li.innerHTML = li.innerHTML.replace(/^ID: \d+/, `ID: ${idx + 1}`);
    });
}

// ===== FETCH HELPER =====
async function fetchData(url) {
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } catch (err) {
        console.error(`Error fetching ${url}:`, err);
        showToast(`Error fetching data`);
        return [];
    }
}

// ===== PATIENTS =====
const patientForm = document.getElementById('patientForm');
const patientList = document.getElementById('patientList');
const appointmentPatientId = document.getElementById('appointmentPatientId');
let patientsCache = [];

async function fetchPatients() {
    patientsCache = await fetchData(API_BASE + 'patients');
    renderPatients();
}

function renderPatients() {
    patientList.innerHTML = '';
    appointmentPatientId.innerHTML = '<option value="">Select Patient</option>';
    document.getElementById('patientEmpty').classList.toggle('d-none', patientsCache.length > 0);

    patientsCache.forEach((p, index) => {
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';
        li.textContent = `ID: ${index + 1}, ${p.name}, ${p.age}, ${p.gender}, ${p.phone}`;

        const btnGroup = document.createElement('span');
        btnGroup.appendChild(createButton('Edit', 'btn-primary', () => editPatient(p)));
        btnGroup.appendChild(createButton('Delete', 'btn-danger', async () => {
            if (await showConfirm('Delete this patient?')) deletePatient(p.id);
        }));
        li.appendChild(btnGroup);
        patientList.appendChild(li);

        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = `${p.id} - ${p.name}`;
        appointmentPatientId.appendChild(opt);
    });

    updateCounters();
}

function editPatient(p) {
    document.getElementById('patientId').value = p.id;
    document.getElementById('patientName').value = p.name;
    document.getElementById('patientAge').value = p.age;
    document.getElementById('patientGender').value = p.gender;
    document.getElementById('patientPhone').value = p.phone;
}

async function deletePatient(id) {
    await fetch(API_BASE + 'patients/' + id, { method: 'DELETE' });
    showToast('Patient deleted');
    fetchPatients();
}

patientForm.addEventListener('submit', async e => {
    e.preventDefault();
    const id = document.getElementById('patientId').value;
    const patient = {
        name: document.getElementById('patientName').value,
        age: document.getElementById('patientAge').value,
        gender: document.getElementById('patientGender').value,
        phone: document.getElementById('patientPhone').value
    };
    const method = id ? 'PUT' : 'POST';
    const url = id ? API_BASE + 'patients/' + id : API_BASE + 'patients';

    await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patient)
    });

    patientForm.reset();
    document.getElementById('patientId').value = '';
    showToast('Patient saved');
    fetchPatients();
});

document.getElementById('patientSearch').addEventListener('input', function() {
    highlightSearch(patientList, this.value.trim());
});
document.getElementById('patientRefresh').addEventListener('click', fetchPatients);

// ===== DOCTORS =====
const doctorForm = document.getElementById('doctorForm');
const doctorList = document.getElementById('doctorList');
let doctorsCache = [];

async function fetchDoctors() {
    doctorsCache = await fetchData(API_BASE + 'doctors');
    renderDoctors();
}

function renderDoctors() {
    doctorList.innerHTML = '';
    appointmentDoctorId.innerHTML = '<option value="">Select Doctor</option>';
    document.getElementById('doctorEmpty').classList.toggle('d-none', doctorsCache.length > 0);

    doctorsCache.forEach((d, index) => {
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';
        li.textContent = `ID: ${index + 1}, ${d.name}, ${d.specialization}, ${d.phone}`;

        const btnGroup = document.createElement('span');
        btnGroup.appendChild(createButton('Edit', 'btn-success', () => editDoctor(d)));
        btnGroup.appendChild(createButton('Delete', 'btn-danger', async () => {
            if (await showConfirm('Delete this doctor?')) deleteDoctor(d.id);
        }));
        li.appendChild(btnGroup);
        doctorList.appendChild(li);

        const opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = `${d.id} - ${d.name}`;
        appointmentDoctorId.appendChild(opt);
    });

    updateCounters();
}

function editDoctor(d) {
    document.getElementById('doctorId').value = d.id;
    document.getElementById('doctorName').value = d.name;
    document.getElementById('doctorSpecialization').value = d.specialization;
    document.getElementById('doctorPhone').value = d.phone;
}

async function deleteDoctor(id) {
    await fetch(API_BASE + 'doctors/' + id, { method: 'DELETE' });
    showToast('Doctor deleted');
    fetchDoctors();
}

doctorForm.addEventListener('submit', async e => {
    e.preventDefault();
    const id = document.getElementById('doctorId').value;
    const doctor = {
        name: document.getElementById('doctorName').value,
        specialization: document.getElementById('doctorSpecialization').value,
        phone: document.getElementById('doctorPhone').value
    };
    const method = id ? 'PUT' : 'POST';
    const url = id ? API_BASE + 'doctors/' + id : API_BASE + 'doctors';

    await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doctor)
    });

    doctorForm.reset();
    document.getElementById('doctorId').value = '';
    showToast('Doctor saved');
    fetchDoctors();
});

document.getElementById('doctorSearch').addEventListener('input', function() {
    highlightSearch(doctorList, this.value.trim());
});
document.getElementById('doctorRefresh').addEventListener('click', fetchDoctors);

// ===== APPOINTMENTS =====
// ===== APPOINTMENTS =====
const appointmentForm = document.getElementById('appointmentForm');
const appointmentList = document.getElementById('appointmentList');
let appointmentsCache = [];

async function fetchAppointments() {
    appointmentsCache = await fetchData(API_BASE + 'appointments');
    renderAppointments();
}

function renderAppointments() {
    appointmentList.innerHTML = '';
    document.getElementById('appointmentEmpty').classList.toggle('d-none', appointmentsCache.length > 0);

    appointmentsCache.forEach((a, index) => {
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';
        li.textContent = `ID: ${index + 1}, Date: ${a.appointmentDateTime}, Patient: ${a.patient?.name || 'N/A'}, Doctor: ${a.doctor?.name || 'N/A'}, Status: ${a.status || 'Scheduled'}`;

        const btnGroup = document.createElement('span');
        btnGroup.appendChild(createButton('Edit', 'btn-warning', () => editAppointment(a)));
        btnGroup.appendChild(createButton('Delete', 'btn-danger', async () => {
            if (await showConfirm('Delete this appointment?')) deleteAppointment(a.id);
        }));
        li.appendChild(btnGroup);
        appointmentList.appendChild(li);
    });

    updateCounters();
}

function editAppointment(a) {
    document.getElementById('appointmentId').value = a.id;
    document.getElementById('appointmentDate').value = a.appointmentDateTime;
    document.getElementById('appointmentPatientId').value = a.patient?.id || '';
    document.getElementById('appointmentDoctorId').value = a.doctor?.id || '';
    document.getElementById('appointmentStatus').value = a.status || 'Scheduled';
}

async function deleteAppointment(id) {
    await fetch(API_BASE + 'appointments/' + id, { method: 'DELETE' });
    showToast('Appointment deleted');
    fetchAppointments();
}

appointmentForm.addEventListener('submit', async e => {
    e.preventDefault();
    const id = document.getElementById('appointmentId').value;

    const appointment = {
        appointmentDateTime: document.getElementById('appointmentDate').value,
        patientId: parseInt(document.getElementById('appointmentPatientId').value),
        doctorId: parseInt(document.getElementById('appointmentDoctorId').value),
        status: document.getElementById('appointmentStatus').value || 'Scheduled'
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? API_BASE + 'appointments/' + id : API_BASE + 'appointments';

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(appointment)
        });

        if (!res.ok) {
            const error = await res.text();
            showToast('Error: ' + error);
            return;
        }

        appointmentForm.reset();
        document.getElementById('appointmentId').value = '';
        showToast('Appointment saved');
        fetchAppointments();
    } catch (err) {
        showToast('Network error: ' + err.message);
    }
});

document.getElementById('appointmentSearch').addEventListener('input', function() {
    highlightSearch(appointmentList, this.value.trim());
});
document.getElementById('appointmentRefresh').addEventListener('click', fetchAppointments);

// ===== COUNTERS =====
function updateCounters() {
    document.getElementById('totalPatients').textContent = patientsCache.length;
    document.getElementById('patientCount').textContent = patientsCache.length;
    document.getElementById('totalDoctors').textContent = doctorsCache.length;
    document.getElementById('doctorCount').textContent = doctorsCache.length;
    document.getElementById('todayAppointments').textContent = appointmentsCache.length;
    document.getElementById('appointmentCount').textContent = appointmentsCache.length;
}

// ===== COUNTERS =====
function updateCounters() {
    document.getElementById('totalPatients').textContent = patientsCache.length;
    document.getElementById('patientCount').textContent = patientsCache.length;
    document.getElementById('totalDoctors').textContent = doctorsCache.length;
    document.getElementById('doctorCount').textContent = doctorsCache.length;
    document.getElementById('todayAppointments').textContent = appointmentsCache.length;
    document.getElementById('appointmentCount').textContent = appointmentsCache.length;
}

// ===== INITIAL FETCH =====
async function initialFetch() {
    await fetchPatients();
    await fetchDoctors();
    await fetchAppointments();
}

initialFetch();
