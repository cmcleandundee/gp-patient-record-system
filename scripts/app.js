'use strict';

const registry = loadRegistry();
const form = document.getElementById('patient-form');
const details = document.getElementById('patient-dialog');
const deleteDialog = document.getElementById('delete-dialog');
const discardDialog = document.getElementById('discard-dialog');
const search = document.getElementById('search');
const sexFilter = document.getElementById('sex-filter');
const categoryFilter = document.getElementById('category-filter');
const sort = document.getElementById('sort');
const fieldNames = ['firstName', 'lastName', 'dob', 'sex', 'heightCm', 'weightKg', 'mobile', 'email', 'healthInfo'];

let currentView = 'register';
let minimumAge = 0;
let validationStarted = false;
let editingId = '';
let selectedId = '';
let initialFormValues = '';
let pendingView = '';
let deleteFinished = false;

function showNotice(id, message) {
  const notice = document.getElementById(id);
  notice.hidden = !message;
  if (notice.textContent !== message) notice.textContent = message;
}

function makeElement(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function showView(view) {
  currentView = view;
  document.getElementById('register-view').hidden = view !== 'register';
  document.getElementById('stats-view').hidden = view !== 'stats';
  document.getElementById('form-view').hidden = view !== 'form';
  for (const button of document.querySelectorAll('.navigation button')) {
    const linkedView = button.dataset.view === 'add' ? 'form' : button.dataset.view;
    if (linkedView === view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
  document.getElementById(view + '-heading').focus({ preventScroll: true });
}

function rawFormValues() {
  return fieldNames.map(function (name) { return form.elements[name].value; });
}

function requestView(view) {
  if (view === currentView || (view === 'add' && currentView === 'form' && !editingId)) return;
  if (currentView === 'form' && initialFormValues !== JSON.stringify(rawFormValues())) {
    pendingView = view;
    discardDialog.returnValue = '';
    discardDialog.showModal();
    return;
  }
  changeView(view);
}

function changeView(view) {
  showNotice('status', '');
  if (view === 'add') {
    openForm();
  } else {
    if (view === 'register') renderRegister();
    if (view === 'stats') renderDashboard();
    showView(view);
  }
}

function updateFieldError(name, message) {
  const field = form.elements[name];
  const error = document.getElementById(name + '-error');
  if (!error) return;
  if (error.textContent === (message || '') && error.hidden === !message &&
      field.hasAttribute('aria-invalid') === Boolean(message)) return;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  error.textContent = message || '';
  error.hidden = !message;
}

function openForm(patient) {
  editingId = patient ? patient.id : '';
  validationStarted = false;
  form.reset();
  for (const name of fieldNames) {
    if (patient) form.elements[name].value = patient[name];
    updateFieldError(name, '');
  }
  initialFormValues = JSON.stringify(rawFormValues());
  showNotice('form-message', '');
  document.getElementById('form-heading').textContent = patient ? 'Edit patient' : 'Add patient';
  document.getElementById('form-intro').textContent = patient
    ? patientName(patient) + ' · ' + patient.id : 'Enter fictional patient information.';
  const save = document.getElementById('save-patient');
  save.textContent = patient ? 'Save changes' : 'Save patient';
  save.disabled = Boolean(registry.warning);
  renderPreview();
  showView('form');
}

function readForm() {
  const result = {};
  for (const name of fieldNames) result[name] = form.elements[name].value.trim();
  result.firstName = result.firstName.normalize('NFC');
  result.lastName = result.lastName.normalize('NFC');
  result.heightCm = result.heightCm ? Number(result.heightCm) : NaN;
  result.weightKg = result.weightKg ? Number(result.weightKg) : NaN;
  return result;
}

function renderPreview() {
  const patient = readForm();
  const age = calculateAge(patient.dob);
  const measured = isInRange(patient.heightCm, 30, 200) && isInRange(patient.weightKg, 1, 200);
  const bmi = measured ? calculateBmi(patient) : NaN;
  document.getElementById('preview-age').textContent = isInRange(age, 0, 120) ? age + ' years' : '—';
  document.getElementById('preview-bmi').textContent = measured ? displayBmi(bmi) : '—';
  document.getElementById('preview-category').textContent = measured ? bmiCategory(bmi) : '—';
}

function commitRegistry(patients, nextNumber) {
  if (registry.warning) return registry.warning;
  const result = storeRegistry(patients, nextNumber, registry.savedValue);
  if (result.error) return result.error;
  // Update the screen's data only after the browser has saved it.
  registry.patients = patients;
  registry.nextNumber = nextNumber;
  registry.savedValue = result.savedValue;
  return '';
}

function reportFormError(message) {
  validationStarted = false;
  showNotice('form-message', message);
  const notice = document.getElementById('form-message');
  notice.tabIndex = -1;
  notice.focus();
}

function displayErrors(errors) {
  const count = Object.keys(errors).length;
  for (const name of fieldNames) updateFieldError(name, errors[name]);
  const noun = count === 1 ? ' field.' : ' fields.';
  showNotice('form-message', count ? 'Check ' + count + ' highlighted' + noun : '');
}

function savePatient(event) {
  event.preventDefault();
  // A second submit can arrive while the first is still finishing; the view has already moved on.
  if (currentView !== 'form') return;
  const patient = readForm();
  const errors = validatePatient(patient);
  validationStarted = true;
  displayErrors(errors);
  const invalidFields = Object.keys(errors);
  if (invalidFields.length) {
    form.elements[invalidFields[0]].focus();
    return;
  }

  let nextNumber = registry.nextNumber;
  const updated = registry.patients.slice();
  if (editingId) {
    const index = updated.findIndex(function (item) { return item.id === editingId; });
    if (index === -1) {
      reportFormError('This patient record is no longer available.');
      return;
    }
    patient.id = editingId;
    updated[index] = patient;
  } else {
    patient.id = 'P-' + nextNumber;
    updated.push(patient);
    nextNumber++;
  }

  const error = commitRegistry(updated, nextNumber);
  if (error) {
    reportFormError(error);
    return;
  }
  const message = editingId ? 'Patient updated.' : 'Patient added.';
  editingId = '';
  renderDashboard();
  const visiblePatients = renderRegister();
  const shown = visiblePatients.some(function (item) { return item.id === patient.id; });
  showNotice('status', shown ? message : message + ' Clear the filters to see this record.');
  showView('register');
}

function readFilters() {
  return {
    query: search.value.trim(), sex: sexFilter.value, category: categoryFilter.value,
    sort: sort.value, minimumAge
  };
}

function resetFilters() {
  search.value = '';
  sexFilter.value = '';
  categoryFilter.value = '';
  sort.value = 'name';
  minimumAge = 0;
}

function recordEntry(templateId, patient) {
  const row = document.getElementById(templateId).content.cloneNode(true);
  const bmi = calculateBmi(patient);
  const category = bmiCategory(bmi);
  const fields = { id: patient.id, sex: patient.sex, age: calculateAge(patient.dob), bmi: displayBmi(bmi), category };
  for (const name of Object.keys(fields)) row.querySelector('[data-field="' + name + '"]').textContent = fields[name];
  row.querySelector('.badge').dataset.category = category;
  row.querySelector('.patient-name').textContent = patientName(patient);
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
  count.textContent = shown.length + ' of ' + total + (total === 1 ? ' patient' : ' patients');

  const activeFilters = [];
  if (filters.query) activeFilters.push('Search: ' + search.value.trim());
  if (filters.sex) activeFilters.push(filters.sex);
  if (filters.category) activeFilters.push(filters.category);
  if (filters.minimumAge) activeFilters.push('Age ' + filters.minimumAge + '+');
  if (filters.sort !== 'name') activeFilters.push(sort.selectedOptions[0].textContent);
  document.getElementById('filter-actions').hidden = !activeFilters.length;
  document.getElementById('active-filters').textContent = activeFilters.join(' · ');

  const rows = document.getElementById('patient-rows');
  const cards = document.getElementById('patient-cards');
  rows.replaceChildren();
  cards.replaceChildren();
  document.getElementById('results').hidden = !shown.length;
  document.getElementById('register-empty').hidden = Boolean(shown.length);
  if (shown.length) {
    for (const patient of shown) {
      rows.appendChild(recordEntry('row-template', patient));
      cards.appendChild(recordEntry('card-template', patient));
    }
  } else {
    const emptyAction = document.getElementById('empty-action');
    emptyAction.hidden = Boolean(registry.warning);
    if (registry.warning) {
      document.getElementById('empty-title').textContent = 'Records unavailable';
      document.getElementById('empty-message').textContent = 'Check the storage message above.';
    } else if (total) {
      document.getElementById('empty-title').textContent = 'No matching patients';
      document.getElementById('empty-message').textContent = 'Try another search or clear the filters.';
      emptyAction.textContent = 'Clear filters and sort';
    } else {
      document.getElementById('empty-title').textContent = 'No patients yet';
      document.getElementById('empty-message').textContent = 'Add a fictional patient to start the register.';
      emptyAction.textContent = 'Add patient';
    }
  }
  return shown;
}

function showGroup(sex = '', category = '', age = 0, sortOrder = 'name') {
  resetFilters();
  sexFilter.value = sex;
  categoryFilter.value = category;
  minimumAge = age;
  sort.value = sortOrder;
  showNotice('status', '');
  renderRegister();
  showView('register');
  const heading = document.getElementById('results-heading');
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'start' });
}

function metric(label, value, action, openGroup) {
  const button = makeElement('button', '', 'metric');
  button.type = 'button';
  const caption = makeElement('span', label);
  const arrow = makeElement('span', '', 'arrow');
  arrow.setAttribute('aria-hidden', 'true');
  caption.appendChild(arrow);
  button.append(caption, makeElement('strong', String(value)), makeElement('span', action, 'metric-link'));
  button.addEventListener('click', openGroup);
  return button;
}

function renderDashboard() {
  const stats = getStatistics(registry.patients);
  const total = registry.patients.length;
  const registerMetrics = document.getElementById('register-metrics');
  const statsMetrics = document.getElementById('stats-metrics');
  const distribution = document.getElementById('category-groups');
  const groups = document.getElementById('distribution-note');

  if (registry.warning) {
    registerMetrics.replaceChildren();
    statsMetrics.replaceChildren();
    distribution.replaceChildren();
    groups.textContent = 'Statistics are unavailable until stored records can be read.';
    return;
  }

  registerMetrics.replaceChildren(
    metric('Total patients', total, 'View full register', function () { showGroup(); }),
    metric('Female patients', stats.female, 'View female patients', function () { showGroup('Female'); }),
    metric('Male patients', stats.male, 'View male patients', function () { showGroup('Male'); }),
    metric('Female patients 50+', stats.female50, 'View age group', function () { showGroup('Female', '', 50); })
  );
  statsMetrics.replaceChildren(
    metric('Total patients', total, 'View full register', function () { showGroup(); }),
    metric('Average BMI · Female', stats.averageFemale, 'View BMI results', function () { showGroup('Female', '', 0, 'bmi-desc'); }),
    metric('Average BMI · Male', stats.averageMale, 'View BMI results', function () { showGroup('Male', '', 0, 'bmi-desc'); }),
    metric('Female patients 50+', stats.female50, 'View age group', function () { showGroup('Female', '', 50); })
  );

  groups.textContent = total ? 'Select a category to view its patients.' : 'Add patient records to populate these groups.';
  distribution.replaceChildren();
  for (const category of categories) {
    const count = stats.counts[category];
    const button = makeElement('button', '', 'category-group');
    button.type = 'button';
    const track = makeElement('div', '', 'track');
    const bar = makeElement('span', '', 'bar');
    track.setAttribute('aria-hidden', 'true');
    bar.style.width = (total ? count * 100 / total : 0) + '%';
    track.appendChild(bar);
    const countText = makeElement('span', count + (count === 1 ? ' patient' : ' patients'), 'category-count');
    const arrow = makeElement('span', '', 'arrow');
    arrow.setAttribute('aria-hidden', 'true');
    countText.appendChild(arrow);
    button.append(makeElement('span', category), countText, track);
    button.addEventListener('click', function () { showGroup('', category); });
    distribution.appendChild(button);
  }
}

function selectedPatient() {
  return registry.patients.find(function (patient) { return patient.id === selectedId; });
}

function openDetails(id) {
  selectedId = id;
  const patient = selectedPatient();
  if (!patient) return;
  const bmi = calculateBmi(patient);
  document.getElementById('detail-heading').textContent = patientName(patient);
  document.getElementById('detail-id').textContent = patient.id;
  const fields = [
    ['Sex', patient.sex], ['Date of birth', patient.dob.split('-').reverse().join('/')],
    ['Age', calculateAge(patient.dob) + ' years'], ['Height', patient.heightCm + ' cm'],
    ['Weight', patient.weightKg + ' kg'], ['BMI', displayBmi(bmi)],
    ['BMI category', bmiCategory(bmi)], ['Mobile', patient.mobile],
    ['Email', patient.email, 'full'], ['Health information', patient.healthInfo || 'No health information recorded.', 'full notes']
  ];
  const list = makeElement('dl');
  for (const [label, value, className] of fields) {
    const item = makeElement('div', '', className);
    item.append(makeElement('dt', label), makeElement('dd', value));
    list.appendChild(item);
  }
  document.getElementById('detail-body').replaceChildren(list);
  details.showModal();
}

function openDeleteConfirmation() {
  const patient = selectedPatient();
  if (!patient) return;
  deleteFinished = false;
  showNotice('status', '');
  showNotice('delete-error', '');
  document.getElementById('delete-message').textContent = patientName(patient) + ' (' + patient.id + ') will be removed permanently.';
  details.close();
  deleteDialog.returnValue = '';
  deleteDialog.showModal();
}

function confirmDelete(event) {
  if (event.submitter.value !== 'delete') return;
  event.preventDefault();
  const remaining = registry.patients.filter(function (patient) { return patient.id !== selectedId; });
  const error = commitRegistry(remaining, registry.nextNumber);
  if (error) {
    showNotice('delete-error', error);
    return;
  }
  deleteFinished = true;
  deleteDialog.close();
  renderDashboard();
  renderRegister();
  showNotice('status', 'Patient deleted.');
  document.getElementById('results-heading').focus();
}

function clearFilters() {
  resetFilters();
  renderRegister();
  search.focus();
}

document.addEventListener('click', function (event) {
  const navigation = event.target.closest('[data-view]');
  if (navigation) requestView(navigation.dataset.view);
  const patientButton = event.target.closest('[data-open]');
  if (patientButton) openDetails(patientButton.dataset.open);
});
search.addEventListener('input', renderRegister);
for (const control of [sexFilter, categoryFilter, sort]) control.addEventListener('change', renderRegister);
document.getElementById('clear-filters').addEventListener('click', clearFilters);
document.getElementById('empty-action').addEventListener('click', function () {
  if (registry.patients.length) clearFilters();
  else requestView('add');
});
form.addEventListener('input', function () {
  if (validationStarted) displayErrors(validatePatient(readForm()));
  renderPreview();
});
form.addEventListener('submit', savePatient);
document.getElementById('close-patient').addEventListener('click', function () { details.close(); });
document.getElementById('edit-patient').addEventListener('click', function () {
  const patient = selectedPatient();
  details.close();
  if (patient) {
    showNotice('status', '');
    openForm(patient);
  }
});
document.getElementById('delete-patient').addEventListener('click', openDeleteConfirmation);
document.getElementById('delete-confirmation').addEventListener('submit', confirmDelete);
deleteDialog.addEventListener('close', function () {
  if (!deleteFinished && selectedPatient()) details.showModal();
});
discardDialog.addEventListener('close', function () {
  // A previous close event can arrive after this dialog has reopened.
  if (discardDialog.open || !pendingView) return;
  const destination = pendingView;
  pendingView = '';
  if (discardDialog.returnValue === 'discard') changeView(destination);
});

showNotice('storage-warning', registry.warning || '');
for (const button of document.querySelectorAll('[data-view="add"]')) button.disabled = Boolean(registry.warning);
renderDashboard();
renderRegister();
