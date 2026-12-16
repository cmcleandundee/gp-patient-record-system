'use strict';

const registry = { patients: samplePatients.slice() };
const search = document.getElementById('search');
const sexFilter = document.getElementById('sex-filter');
const categoryFilter = document.getElementById('category-filter');
const sort = document.getElementById('sort');

let currentView = 'register';

function showNotice(id, message) {
  const notice = document.getElementById(id);
  notice.hidden = !message;
  notice.textContent = message;
}

function makeElement(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function showView(view) {
  const available = ['register', 'stats', 'form'].filter(function (name) {
    return document.getElementById(name + '-view');
  });
  const shown = available.includes(view) ? view : 'register';
  currentView = shown;
  for (const name of available) {
    document.getElementById(name + '-view').hidden = name !== shown;
  }
  window.scrollTo(0, 0);
  document.getElementById(shown + '-heading').focus({ preventScroll: true });
}

function readFilters() {
  return { query: search.value.trim().toLowerCase(), sex: sexFilter.value, category: categoryFilter.value, sort: sort.value };
}

function recordEntry(templateId, patient) {
  const row = document.getElementById(templateId).content.cloneNode(true);
  const bmi = calculateBmi(patient);
  const category = bmiCategory(bmi);
  const fields = { id: patient.id, sex: patient.sex, age: calculateAge(patient.dob), bmi: displayBmi(bmi), category };
  for (const name of Object.keys(fields)) row.querySelector('[data-field="' + name + '"]').innerHTML = fields[name];
  row.querySelector('.badge').dataset.category = category;
  row.querySelector('.patient-name').innerHTML = patientName(patient);
  const button = row.querySelector('[data-open]');
  button.dataset.open = patient.id;
  button.setAttribute('aria-label', 'View ' + patientName(patient) + ', ' + patient.id);
  return row;
}

function renderRegister() {
  const filters = readFilters();
  const shown = findMatchingPatients(registry.patients, filters);
  const total = registry.patients.length;
  const count = document.getElementById('result-count');
  count.textContent = shown.length + ' of ' + shown.length + (total === 1 ? ' patient' : ' patients');

  const activeFilters = [];
  if (filters.query) activeFilters.push('Search: ' + search.value.trim());
  document.getElementById('filter-actions').hidden = !activeFilters.length;
  document.getElementById('active-filters').textContent = activeFilters.join(' · ');

  const rows = document.getElementById('patient-rows');
  const cards = document.getElementById('patient-cards');
  rows.replaceChildren();
  cards.replaceChildren();
  document.getElementById('results').hidden = !shown.length;
  document.getElementById('register-empty').hidden = Boolean(shown.length);
  for (const patient of shown) {
    rows.appendChild(recordEntry('row-template', patient));
    cards.appendChild(recordEntry('card-template', patient));
  }
  if (!shown.length) {
    document.getElementById('empty-title').textContent = 'No patients yet';
    document.getElementById('empty-message').textContent = 'Add a fictional patient to start the register.';
    document.getElementById('empty-action').textContent = 'Add patient';
  }
  return shown;
}

document.addEventListener('click', function (event) {
  const navigation = event.target.closest('[data-view]');
  if (navigation) showView(navigation.dataset.view === 'add' ? 'form' : navigation.dataset.view);
});
search.addEventListener('input', renderRegister);

renderRegister();
