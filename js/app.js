// Application state
const state = {
    people: JSON.parse(localStorage.getItem('guardias_people')) || [],
    assignments: JSON.parse(localStorage.getItem('guardias_assignments')) || {},
    config: JSON.parse(localStorage.getItem('guardias_config')) || {
        womenNightRestriction: true,
        sameDayRestriction: true,
        dayRestDays: 2,
        nightRestDays: 3,
        unavailableDays: {}
    }
};
console.log(state)

// DOM Elements
const personForm = document.getElementById('person-form');
const peopleList = document.getElementById('people-list');
const monthSelect = document.getElementById('month-select');
const yearSelect = document.getElementById('year-select');
const generateGuardsBtn = document.getElementById('generate-guards');
const calendarContainer = document.getElementById('calendar-container');
const configModal = document.getElementById('configModal');
const saveConfigBtn = document.getElementById('save-config');
const womenNightRestriction = document.getElementById('women-night-restriction');
const sameDayRestriction = document.getElementById('same-day-restriction');
const dayRestDays = document.getElementById('day-rest-days');
const nightRestDays = document.getElementById('night-rest-days');
const unavailablePerson = document.getElementById('unavailable-person');
const unavailableDay = document.getElementById('unavailable-day');
const unavailableShift = document.getElementById('unavailable-shift');
const addUnavailableBtn = document.getElementById('add-unavailable');
const unavailableList = document.getElementById('unavailable-list');
const assignMonthSelect = document.getElementById('assign-month-select');
const assignYearSelect = document.getElementById('assign-year-select');
const viewAssignmentsBtn = document.getElementById('view-assignments');
const assignmentsContainer = document.getElementById('assignments-container');

// Inicializar la aplicación
function init() {
    // Load existing data
    loadPeople();
    populateMonthYearSelects();
    populateAssignMonthYearSelects();
    loadConfigToForm();
    renderUnavailableList();
    populateUnavailablePersonSelect();

    // Set up event listeners
    personForm.addEventListener('submit', addPerson);
    generateGuardsBtn.addEventListener('click', generateGuardias);
    saveConfigBtn.addEventListener('click', saveConfig);
    addUnavailableBtn.addEventListener('click', addUnavailableDay);
    viewAssignmentsBtn.addEventListener('click', viewAssignments);

    // Generate current month calendar
    const currentDate = new Date();
    generateCalendar(currentDate.getMonth(), currentDate.getFullYear());
}

// Gestion de Personas
function loadPeople() {
    peopleList.innerHTML = '';

    if (state.people.length === 0) {
        peopleList.innerHTML = '<div class="col-12"><p class="text-muted">No hay personas registradas.</p></div>';
        return;
    }

    state.people.forEach((person, index) => {
        const card = document.createElement('div');
        card.className = 'col-md-4 mb-3';
        card.innerHTML = `
                    <div class="card person-card ${person.gender}">
                        <div class="card-body">
                            <h5 class="card-title">${person.name}</h5>
                            <p class="card-text">Sexo: ${person.gender}</p>
                            <button class="btn btn-sm btn-outline-danger delete-person" data-index="${index}">Eliminar</button>
                        </div>
                    </div>
                `;
        peopleList.appendChild(card);
    });

    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-person').forEach(button => {
        button.addEventListener('click', function () {
            const index = parseInt(this.getAttribute('data-index'));
            deletePerson(index);
        });
    });

    // Update unavailable person select
    populateUnavailablePersonSelect();
}

function addPerson(e) {
    e.preventDefault();

    const name = document.getElementById('person-name').value.trim();
    const gender = document.getElementById('person-gender').value;

    if (!name || !gender) {
        alert('Por favor, complete todos los campos.');
        return;
    }

    state.people.push({
        id: Date.now(),
        name,
        gender
    });

    saveState();
    loadPeople();
    personForm.reset();
}

function deletePerson(index) {
    if (confirm('¿Está seguro de que desea eliminar esta persona?')) {
        state.people.splice(index, 1);
        saveState();
        loadPeople();
    }
}

// Calendar and guard generation
function populateMonthYearSelects() {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    // Populate month select
    monthSelect.innerHTML = '';
    for (let i = 0; i < 12; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = new Date(currentYear, i).toLocaleDateString('es-ES', { month: 'long' });
        if (i === currentMonth) option.selected = true;
        monthSelect.appendChild(option);
    }

    // Populate year select
    yearSelect.innerHTML = '';
    for (let i = currentYear - 1; i <= currentYear + 1; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = i;
        if (i === currentYear) option.selected = true;
        yearSelect.appendChild(option);
    }
}

function populateAssignMonthYearSelects() {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    // Populate month select
    assignMonthSelect.innerHTML = '';
    for (let i = 0; i < 12; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = new Date(currentYear, i).toLocaleDateString('es-ES', { month: 'long' });
        if (i === currentMonth) option.selected = true;
        assignMonthSelect.appendChild(option);
    }

    // Populate year select
    assignYearSelect.innerHTML = '';
    for (let i = currentYear - 1; i <= currentYear + 1; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = i;
        if (i === currentYear) option.selected = true;
        assignYearSelect.appendChild(option);
    }
}

function generateCalendar(month, year) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.

    const monthNames = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    let calendarHTML = `
                <h4 class="text-center mb-3">${monthNames[month]} ${year}</h4>
                <div class="table-responsive">
                    <table class="table table-bordered">
                        <thead class="calendar-header">
                            <tr>
                                <th class="text-center">Domingo</th>
                                <th class="text-center">Lunes</th>
                                <th class="text-center">Martes</th>
                                <th class="text-center">Miércoles</th>
                                <th class="text-center">Jueves</th>
                                <th class="text-center">Viernes</th>
                                <th class="text-center">Sábado</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

    let day = 1;
    for (let i = 0; i < 6; i++) {
        calendarHTML += '<tr>';

        for (let j = 0; j < 7; j++) {
            if (i === 0 && j < startingDay) {
                calendarHTML += '<td class="calendar-day"></td>';
            } else if (day > daysInMonth) {
                calendarHTML += '<td class="calendar-day"></td>';
            } else {
                const currentDate = new Date(year, month, day);
                const dayOfWeek = currentDate.getDay();
                const dateKey = `${year}-${month + 1}-${day}`;

                // Check if we have assignments for this day
                const dayAssignments = state.assignments[dateKey] || {};
                const dayPerson = dayAssignments.day || '';
                const nightPerson = dayAssignments.night || '';

                calendarHTML += `
                            <td class="calendar-day">
                                <div class="calendar-day-header">${day}</div>
                                <div class="day-shift">Día: ${dayPerson || 'Sin asignar'}</div>
                                <div class="night-shift">Noche: ${nightPerson || 'Sin asignar'}</div>
                            </td>
                        `;
                day++;
            }
        }

        calendarHTML += '</tr>';
        if (day > daysInMonth) break;
    }

    calendarHTML += `
                        </tbody>
                    </table>
                </div>
            `;

    calendarContainer.innerHTML = calendarHTML;
}

function generateGuardias() {
    if (state.people.length === 0) {
        alert('Debe agregar al menos una persona antes de generar guardias.');
        return;
    }

    const month = parseInt(monthSelect.value);
    const year = parseInt(yearSelect.value);

    // Calculate days in month
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();

    // Reset assignments for this month
    const monthKey = `${year}-${month + 1}`;
    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${year}-${month + 1}-${day}`;
        if (!state.assignments[dateKey]) {
            state.assignments[dateKey] = {};
        }
    }

    // Generate guard assignments
    const assignments = generateGuardAssignments(month, year, daysInMonth);

    // Update state and save
    Object.keys(assignments).forEach(dateKey => {
        state.assignments[dateKey] = assignments[dateKey];
    });

    saveState();
    generateCalendar(month, year);

    alert('Guardias generadas exitosamente.');
}

function generateGuardAssignments(month, year, daysInMonth) {
    const assignments = {};
    const people = [...state.people];
    const totalGuards = daysInMonth * 2; // Day and night for each day

    // Calculate target guards per person
    const targetGuards = Math.floor(totalGuards / people.length);
    let extraGuards = totalGuards % people.length;

    // Initialize guard counts
    const guardCounts = {};
    people.forEach(person => {
        guardCounts[person.id] = 0;
    });

    // Create availability matrix
    const availability = {};
    people.forEach(person => {
        availability[person.id] = {
            day: Array(daysInMonth).fill(true),
            night: Array(daysInMonth).fill(true)
        };

        // Apply women night restriction
        if (state.config.womenNightRestriction && person.gender === 'femenino') {
            availability[person.id].night.fill(false);
        }

        // Apply unavailable days
        if (state.config.unavailableDays[person.id]) {
            state.config.unavailableDays[person.id].forEach(dayIndex => {
                availability[person.id].day[dayIndex] = false;
                availability[person.id].night[dayIndex] = false;
            });
        }
    });

    // Generate assignments day by day
    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${year}-${month + 1}-${day}`;
        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();

        assignments[dateKey] = {};

        // Assign day guard
        const availableDayPeople = people.filter(person =>
            availability[person.id].day[day - 1] &&
            guardCounts[person.id] < targetGuards + (extraGuards > 0 ? 1 : 0)
        );

        if (availableDayPeople.length > 0) {
            const selectedPerson = availableDayPeople[Math.floor(Math.random() * availableDayPeople.length)];
            assignments[dateKey].day = selectedPerson.name;
            guardCounts[selectedPerson.id]++;

            if (guardCounts[selectedPerson.id] > targetGuards) {
                extraGuards--;
            }

            // Apply rest days after day guard
            const restDays = state.config.dayRestDays;
            for (let i = 1; i <= restDays; i++) {
                const restDay = day + i;
                if (restDay <= daysInMonth) {
                    availability[selectedPerson.id].day[restDay - 1] = false;
                    availability[selectedPerson.id].night[restDay - 1] = false;
                }
            }

            // Apply same day restriction for next week
            if (state.config.sameDayRestriction) {
                const nextWeekDay = day + 7;
                if (nextWeekDay <= daysInMonth) {
                    availability[selectedPerson.id].day[nextWeekDay - 1] = false;
                    availability[selectedPerson.id].night[nextWeekDay - 1] = false;
                }
            }
        }

        // Assign night guard
        const availableNightPeople = people.filter(person =>
            availability[person.id].night[day - 1] &&
            guardCounts[person.id] < targetGuards + (extraGuards > 0 ? 1 : 0) &&
            (!state.config.womenNightRestriction || person.gender !== 'femenino')
        );

        if (availableNightPeople.length > 0) {
            const selectedPerson = availableNightPeople[Math.floor(Math.random() * availableNightPeople.length)];
            assignments[dateKey].night = selectedPerson.name;
            guardCounts[selectedPerson.id]++;

            if (guardCounts[selectedPerson.id] > targetGuards) {
                extraGuards--;
            }

            // Apply rest days after night guard
            const restDays = state.config.nightRestDays;
            for (let i = 1; i <= restDays; i++) {
                const restDay = day + i;
                if (restDay <= daysInMonth) {
                    availability[selectedPerson.id].day[restDay - 1] = false;
                    availability[selectedPerson.id].night[restDay - 1] = false;
                }
            }

            // Apply same day restriction for next week
            if (state.config.sameDayRestriction) {
                const nextWeekDay = day + 7;
                if (nextWeekDay <= daysInMonth) {
                    availability[selectedPerson.id].day[nextWeekDay - 1] = false;
                    availability[selectedPerson.id].night[nextWeekDay - 1] = false;
                }
            }
        }
    }

    return assignments;
}

// Configuration management
function loadConfigToForm() {
    womenNightRestriction.checked = state.config.womenNightRestriction;
    sameDayRestriction.checked = state.config.sameDayRestriction;
    dayRestDays.value = state.config.dayRestDays;
    nightRestDays.value = state.config.nightRestDays;
}

function saveConfig() {
    state.config.womenNightRestriction = womenNightRestriction.checked;
    state.config.sameDayRestriction = sameDayRestriction.checked;
    state.config.dayRestDays = parseInt(dayRestDays.value);
    state.config.nightRestDays = parseInt(nightRestDays.value);

    saveState();

    // Close modal
    const modal = bootstrap.Modal.getInstance(configModal);
    modal.hide();

    alert('Configuración guardada exitosamente.');
}

function populateUnavailablePersonSelect() {
    unavailablePerson.innerHTML = '<option value="">Seleccionar persona</option>';

    state.people.forEach(person => {
        const option = document.createElement('option');
        option.value = person.id;
        option.textContent = person.name;
        unavailablePerson.appendChild(option);
    });
}

function addUnavailableDay() {
    const personId = parseInt(unavailablePerson.value);
    const dayIndex = parseInt(unavailableDay.value);
    const shift = unavailableShift.value;

    if (!personId) {
        alert('Por favor, seleccione una persona.');
        return;
    }

    if (!state.config.unavailableDays[personId]) {
        state.config.unavailableDays[personId] = [];
    }

    if (!state.config.unavailableDays[personId].includes(dayIndex)) {
        state.config.unavailableDays[personId].push(dayIndex);
        saveState();
        renderUnavailableList();
    }
}

function renderUnavailableList() {
    unavailableList.innerHTML = '';

    if (Object.keys(state.config.unavailableDays).length === 0) {
        unavailableList.innerHTML = '<p class="text-muted">No hay días no disponibles configurados.</p>';
        return;
    }

    const list = document.createElement('ul');
    list.className = 'list-group';

    Object.keys(state.config.unavailableDays).forEach(personId => {
        const person = state.people.find(p => p.id === parseInt(personId));
        if (person) {
            const days = state.config.unavailableDays[personId].map(dayIndex => {
                const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
                return days[dayIndex];
            }).join(', ');

            const item = document.createElement('li');
            item.className = 'list-group-item d-flex justify-content-between align-items-center';
            item.innerHTML = `
                        ${person.name}: ${days}
                        <button class="btn btn-sm btn-outline-danger remove-unavailable" data-person="${personId}">Eliminar</button>
                    `;
            list.appendChild(item);
        }
    });

    unavailableList.appendChild(list);

    // Add event listeners to remove buttons
    document.querySelectorAll('.remove-unavailable').forEach(button => {
        button.addEventListener('click', function () {
            const personId = this.getAttribute('data-person');
            delete state.config.unavailableDays[personId];
            saveState();
            renderUnavailableList();
        });
    });
}

// Assignments view
function viewAssignments() {
    const month = parseInt(assignMonthSelect.value);
    const year = parseInt(assignYearSelect.value);

    // Calculate days in month
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();

    let assignmentsHTML = `
                <h4 class="text-center mb-3">Asignaciones de Guardias - ${new Date(year, month).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</h4>
                <div class="table-responsive">
                    <table class="table table-bordered table-striped">
                        <thead class="table-dark">
                            <tr>
                                <th>Persona</th>
            `;

    // Add day headers
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dayName = date.toLocaleDateString('es-ES', { weekday: 'short' });
        assignmentsHTML += `<th class="text-center">${day}<br>${dayName}</th>`;
    }

    assignmentsHTML += '</tr></thead><tbody>';

    // Add rows for each person
    state.people.forEach(person => {
        assignmentsHTML += `<tr><td>${person.name}</td>`;

        for (let day = 1; day <= daysInMonth; day++) {
            const dateKey = `${year}-${month + 1}-${day}`;
            const dayAssignment = state.assignments[dateKey] || {};

            let cellContent = '';
            if (dayAssignment.day === person.name) {
                cellContent = '<span class="badge bg-success">Día</span>';
            } else if (dayAssignment.night === person.name) {
                cellContent = '<span class="badge bg-primary">Noche</span>';
            }

            assignmentsHTML += `<td class="text-center">${cellContent}</td>`;
        }

        assignmentsHTML += '</tr>';
    });

    assignmentsHTML += '</tbody></table></div>';

    assignmentsContainer.innerHTML = assignmentsHTML;
}

// Utility functions
function saveState() {
    localStorage.setItem('guardias_people', JSON.stringify(state.people));
    localStorage.setItem('guardias_assignments', JSON.stringify(state.assignments));
    localStorage.setItem('guardias_config', JSON.stringify(state.config));
}

// Initialize the application
init();