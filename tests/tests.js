'use strict';

const results = document.getElementById('results');
let passes = 0;
let failures = 0;

function show(value) {
  if (typeof value === 'number' && Number.isNaN(value)) return 'NaN';
  if (typeof value === 'string') return JSON.stringify(value);
  return JSON.stringify(value);
}

function failRow(name, expected, actual) {
  const row = document.createElement('tr');
  row.className = 'fail';
  const result = document.createElement('td');
  result.className = 'result';
  result.textContent = 'FAIL';
  const label = document.createElement('td');
  label.textContent = name;
  const message = document.createElement('td');
  message.className = 'message';
  const detail = document.createElement('code');
  detail.textContent = 'expected ' + show(expected) + ', got ' + show(actual);
  message.appendChild(detail);
  row.append(result, label, message);
  results.appendChild(row);
}

function passRow(name, expected) {
  const row = document.createElement('tr');
  const result = document.createElement('td');
  result.className = 'result';
  result.textContent = 'PASS';
  const label = document.createElement('td');
  label.textContent = name;
  const message = document.createElement('td');
  const detail = document.createElement('code');
  detail.textContent = show(expected);
  message.appendChild(detail);
  row.append(result, label, message);
  results.appendChild(row);
}

function check(name, expected, action) {
  let actual;
  try {
    actual = action();
  } catch (error) {
    actual = 'threw ' + error.name + ': ' + error.message;
  }
  const same = JSON.stringify(actual) === JSON.stringify(expected);
  if (same) { passes++; passRow(name, expected); }
  else { failures++; failRow(name, expected, actual); }
}

function group(title) {
  const row = document.createElement('tr');
  const cell = document.createElement('td');
  cell.colSpan = 3;
  cell.innerHTML = '<strong></strong>';
  cell.firstChild.textContent = title;
  row.appendChild(cell);
  results.appendChild(row);
}

const today = new Date(2026, 11, 17);

group('Age calculation');
check('birthday today counts', 26, () => calculateAge('2000-12-17', today));
check('day before birthday stays 25', 25, () => calculateAge('2000-12-18', today));
check('day after birthday is 26', 26, () => calculateAge('2000-12-16', today));
check('born today is 0', 0, () => calculateAge('2026-12-17', today));
check('119 years accepted', 119, () => calculateAge('1907-01-01', today));
check('leap day the day before is 24', 24, () => calculateAge('2000-02-29', new Date(2025, 1, 28)));
check('leap day on 1 March is 25', 25, () => calculateAge('2000-02-29', new Date(2025, 2, 1)));
check('leap day in a leap year is 24', 24, () => calculateAge('2000-02-29', new Date(2024, 1, 29)));
check('31 Feb rejected', true, () => Number.isNaN(calculateAge('2023-02-31', today)));
check('month 13 rejected', true, () => Number.isNaN(calculateAge('2023-13-01', today)));
check('text rejected', true, () => Number.isNaN(calculateAge('17/12/2000', today)));

group('BMI and category boundaries');
check('BMI from 70 kg and 175 cm', 22.857142857143, () => calculateBmi({ heightCm: 175, weightKg: 70 }));
check('BMI from 65.2 kg and 168 cm', 23.100907029478, () => calculateBmi({ heightCm: 168, weightKg: 65.2 }));
check('BMI ignores float noise at 25', 25, () => calculateBmi({ heightCm: 200, weightKg: 100 }));
check('18.49 is underweight', 'Underweight', () => bmiCategory(18.49));
check('18.5 is normal', 'Normal', () => bmiCategory(18.5));
check('24.99 is normal', 'Normal', () => bmiCategory(24.99));
check('25 is overweight', 'Overweight', () => bmiCategory(25));
check('29.99 is overweight', 'Overweight', () => bmiCategory(29.99));
check('30 is obese', 'Obese', () => bmiCategory(30));
check('display keeps 18.496 under its label', 'Below 18.50', () => displayBmi(18.496));
check('display keeps 24.996 under its label', 'Below 25.00', () => displayBmi(24.996));
check('display keeps 29.996 under its label', 'Below 30.00', () => displayBmi(29.996));
check('display rounds normally', '22.86', () => displayBmi(22.857));
check('exact cutoff displays plainly', '25.00', () => displayBmi(25));

group('Range and name rules');
check('30 cm accepted', true, () => isInRange(30, 30, 200));
check('29.9 cm rejected', false, () => isInRange(29.9, 30, 200));
check('NaN rejected', false, () => isInRange(NaN, 30, 200));
check('Infinity rejected', false, () => isInRange(Infinity, 1, 200));
check('two letters accepted', true, () => validName('Jo', 20));
check('hyphen accepted', true, () => validName('Anne-Marie', 20));
check('apostrophe accepted', true, () => validName("O'Brien", 20));
check('double-barrelled space accepted', true, () => validName('van der Berg', 40));
check('accented letter accepted', true, () => validName('Élodie', 20));
check('decomposed accent accepted', true, () => validName('E\u0301lodie', 20));
check('one letter rejected', false, () => validName('J', 20));
check('digit rejected', false, () => validName('Jo1', 20));
check('leading space rejected', false, () => validName(' Jo', 20));
check('21 characters rejected', false, () => validName('abcdefghijklmnopqrstu', 20));

function patient(overrides = {}) {
  return Object.assign({
    firstName: 'Amelia', lastName: 'Fraser', dob: '1984-03-16', sex: 'Female',
    heightCm: 168, weightKg: 65.2, mobile: '07700900001',
    email: 'amelia.fraser@example.test', healthInfo: ''
  }, overrides);
}

group('Patient validation');
check('valid patient has no errors', [], () => Object.keys(validatePatient(patient())));
check('short first name', ['firstName'], () => Object.keys(validatePatient(patient({ firstName: 'A' }))));
check('digit in last name', ['lastName'], () => Object.keys(validatePatient(patient({ lastName: 'Fraser2' }))));
check('future date of birth', ['dob'], () => Object.keys(validatePatient(patient({ dob: (today.getFullYear() + 1) + '-01-01' }), today)));
check('age over 120', ['dob'], () => Object.keys(validatePatient(patient({ dob: '1900-01-01' }))));
check('missing sex', ['sex'], () => Object.keys(validatePatient(patient({ sex: '' }))));
check('height below range', ['heightCm'], () => Object.keys(validatePatient(patient({ heightCm: 29 }))));
check('weight above range', ['weightKg'], () => Object.keys(validatePatient(patient({ weightKg: 201 }))));
check('10 digit mobile rejected', ['mobile'], () => Object.keys(validatePatient(patient({ mobile: '0770090000' }))));
check('mobile not starting 07', ['mobile'], () => Object.keys(validatePatient(patient({ mobile: '08700900001' }))));
check('spaced mobile rejected', ['mobile'], () => Object.keys(validatePatient(patient({ mobile: '07700 900001' }))));
check('email without domain', ['email'], () => Object.keys(validatePatient(patient({ email: 'amelia@example' }))));
check('email with space', ['email'], () => Object.keys(validatePatient(patient({ email: 'amel ia@example.test' }))));

check('domain underscore rejected', false, () => validEmail('a@bad_domain.test'));
check('domain hyphen at start rejected', false, () => validEmail('name@-bad.test'));
check('consecutive dots rejected', false, () => validEmail('a..b@c.test'));
check('trailing dot rejected', false, () => validEmail('name.@c.test'));
check('plus address and hyphen accepted', true, () => validEmail('name+tag@my-site.co.uk'));
check('birthday tomorrow rejected for newborn', ['dob'], () =>
  Object.keys(validatePatient(patient({ dob: '2026-12-18' }), today)));
check('same accent in different Unicode forms', 1, () =>
  findMatchingPatients([patient({ firstName: 'Éva' })], { query: 'E\u0301va' }).length);

check('120th birthday is valid', [], () =>
  Object.keys(validatePatient(patient({ dob: '1906-12-17' }), today)));
check('121st birthday is rejected', ['dob'], () =>
  Object.keys(validatePatient(patient({ dob: '1905-12-17' }), today)));
check('female 50+ includes the birthday but excludes tomorrow', 1, () =>
  getStatistics([patient({ sex: 'Female', dob: '1976-12-17' }),
    patient({ sex: 'Female', dob: '1976-12-18' })], today).female50);

group('Statistics');
const statsPatients = [
  patient({ id: 'P-1', sex: 'Female', dob: '1960-05-04', heightCm: 160, weightKg: 50 }),
  patient({ id: 'P-2', sex: 'Female', dob: '1990-05-04', heightCm: 170, weightKg: 80 }),
  patient({ id: 'P-3', sex: 'Male', dob: '1980-05-04', heightCm: 180, weightKg: 90 })
];
check('female count', 2, () => getStatistics(statsPatients).female);
check('male count', 1, () => getStatistics(statsPatients).male);
check('female 50 plus count', 1, () => getStatistics(statsPatients, today).female50);
check('female average BMI', '23.61', () => getStatistics(statsPatients).averageFemale);
check('male average BMI', '27.78', () => getStatistics(statsPatients).averageMale);
check('category counts', { Underweight: 0, Normal: 1, Overweight: 2, Obese: 0 }, () => getStatistics(statsPatients).counts);
check('empty group average is a dash', '—', () => getStatistics([]).averageFemale);

group('Filters and sorting');
const list = [
  patient({ id: 'P-1', firstName: 'Amelia', lastName: 'Fraser', dob: '1984-03-16', email: 'amelia@example.test' }),
  patient({ id: 'P-2', firstName: 'James', lastName: 'Murray', sex: 'Male', dob: '1970-10-02', heightCm: 181, weightKg: 88.5, mobile: '07700900002', email: 'james.murray@example.test' }),
  patient({ id: 'P-3', firstName: 'Sophie', lastName: 'Campbell', dob: '1996-08-25', heightCm: 162, weightKg: 46, mobile: '07700900003', email: 'sophie.campbell@example.test' })
];
const blank = { query: '', sex: '', category: '', minimumAge: 0, sort: 'name' };
function ids(rows) { return rows.map(function (row) { return row.id; }); }

check('search by surname', ['P-1'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { query: 'fraser' }))));
check('search by id', ['P-2'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { query: 'p-2' }))));
check('search by email', ['P-3'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { query: 'sophie.campbell' }))));
check('sex filter', ['P-2'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { sex: 'Male' }))));
check('category filter', ['P-3'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { category: 'Underweight' }))));
check('minimum age filter', ['P-2'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { minimumAge: 50 }), today)));
check('name sort', ['P-1', 'P-2', 'P-3'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { sort: 'name' }))));
check('name descending', ['P-3', 'P-2', 'P-1'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { sort: 'name-desc' }))));
check('age youngest first', ['P-3', 'P-1', 'P-2'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { sort: 'age' }))));
check('age oldest first', ['P-2', 'P-1', 'P-3'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { sort: 'age-desc' }))));
check('BMI lowest first', ['P-3', 'P-1', 'P-2'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { sort: 'bmi' }))));
check('BMI highest first', ['P-2', 'P-1', 'P-3'], () => ids(findMatchingPatients(list, Object.assign({}, blank, { sort: 'bmi-desc' }))));
check('input array not reordered by sort', ['P-1', 'P-2', 'P-3'], () => ids(list));

group('ID counter and stored record checks');
check('empty list starts at 1001', 1001, () => nextAvailableNumber([]));
check('next after P-1003', 1004, () => nextAvailableNumber([{ id: 'P-1003' }]));
check('gaps are filled after the highest id', 1005, () => nextAvailableNumber([{ id: 'P-1001' }, { id: 'P-1004' }]));
check('valid stored record', true, () => usableStoredPatient(patient({ id: 'P-1001' })));
check('bad id rejected', false, () => usableStoredPatient(patient({ id: 'X-1001' })));
check('missing health info rejected', false, () => { const copy = patient({ id: 'P-1001' }); delete copy.healthInfo; return usableStoredPatient(copy); });
check('bad date rejected', false, () => usableStoredPatient(patient({ id: 'P-1001', dob: '2023-02-31' })));
check('bad sex rejected', false, () => usableStoredPatient(patient({ id: 'P-1001', sex: 'Other' })));
check('height under range rejected', false, () => usableStoredPatient(patient({ id: 'P-1001', heightCm: 20 })));
check('weight under range rejected', false, () => usableStoredPatient(patient({ id: 'P-1001', weightKg: 0 })));
check('empty first name rejected', false, () => usableStoredPatient(patient({ id: 'P-1001', firstName: '' })));
check('one-letter first name rejected', false, () => usableStoredPatient(patient({ id: 'P-1001', firstName: 'J' })));
check('invalid email rejected', false, () => usableStoredPatient(patient({ id: 'P-1001', email: 'a@bad_domain.test' })));
check('three-digit mobile rejected', false, () => usableStoredPatient(patient({ id: 'P-1001', mobile: '077' })));
check('future date of birth rejected', false, () => usableStoredPatient(patient({ id: 'P-1001', dob: '2099-01-01' })));
check('record aged past 120 still accepted', true, () => {
  const old = new Date(); old.setFullYear(old.getFullYear() - 121);
  const [y, m, d] = [old.getFullYear(), old.getMonth() + 1, old.getDate()];
  const dob = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  return usableStoredPatient(patient({ id: 'P-1001', dob })); });

function saved(records, next) { store.set(storageKey, JSON.stringify({ patients: records, nextNumber: next })); }
function reset() { store.clear(); window.failWrites = false; }

group('Loading stored records');
reset();
check('no saved value loads samples', 6, () => loadRegistry().patients.length);
check('no saved value sets next id', 1007, () => loadRegistry().nextNumber);
check('saved empty register stays empty', 0, () => { saved([], 1001); return loadRegistry().patients.length; });
check('valid record restores', 'P-1001', () => { saved([patient({ id: 'P-1001' })], 1002); return loadRegistry().patients[0].id; });
check('legacy bare array restores', 1002, () => { store.set(storageKey, JSON.stringify([patient({ id: 'P-1001' })])); return loadRegistry().nextNumber; });
check('malformed JSON warns', true, () => { store.set(storageKey, '{oops'); return Boolean(loadRegistry().warning); });
check('malformed JSON has no rows', 0, () => { store.set(storageKey, '{oops'); return loadRegistry().patients.length; });
check('duplicate ids warn', true, () => { saved([patient({ id: 'P-1001' }), patient({ id: 'P-1001' })], 1002); return Boolean(loadRegistry().warning); });
check('counter below next available warns', true, () => { saved([patient({ id: 'P-1005' })], 1002); return Boolean(loadRegistry().warning); });
check('unknown field type warns', true, () => { saved([patient({ id: 'P-1001', mobile: 7700900001 })], 1002); return Boolean(loadRegistry().warning); });

group('Saving records');
reset();
const loaded = loadRegistry();
check('save returns the saved value', true, () => {
  const result = storeRegistry(loaded.patients, loaded.nextNumber, loaded.savedValue);
  return typeof result.savedValue === 'string' && result.savedValue.includes('patients');
});
check('save writes JSON', 6, () => JSON.parse(store.get(storageKey)).patients.length);
check('stale tab is detected', 'changed', () => {
  store.set(storageKey, 'changed elsewhere');
  const result = storeRegistry(loaded.patients, loaded.nextNumber, loaded.savedValue);
  return result.error ? 'changed' : 'saved';
});
check('write failure is reported', true, () => {
  reset();
  const fresh = loadRegistry();
  window.failWrites = true;
  const result = storeRegistry(fresh.patients, fresh.nextNumber, fresh.savedValue);
  return Boolean(result.error);
});

const summary = document.getElementById('summary');
summary.textContent = passes + ' passed, ' + failures + ' failed';
summary.className = 'summary ' + (failures ? 'fail' : 'pass');
document.title = (failures ? 'FAIL ' : 'PASS ') + passes + ' passed / ' + failures + ' failed | Logic tests';
window.testSummary = { passes, failures };
