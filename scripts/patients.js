'use strict';

const storageKey = 'gp_patient_record_system_v1';
const categories = ['Underweight', 'Normal', 'Overweight', 'Obese'];

const samplePatients = [
  { id: 'P-1001', firstName: 'Amelia', lastName: 'Fraser', dob: '1984-03-16', sex: 'Female', heightCm: 168, weightKg: 65.2, mobile: '07700900001', email: 'amelia.fraser@example.test', healthInfo: 'Fictional demonstration record.' },
  { id: 'P-1002', firstName: 'James', lastName: 'Murray', dob: '1970-10-02', sex: 'Male', heightCm: 181, weightKg: 88.5, mobile: '07700900002', email: 'james.murray@example.test', healthInfo: '' },
  { id: 'P-1003', firstName: 'Sophie', lastName: 'Campbell', dob: '1996-08-25', sex: 'Female', heightCm: 162, weightKg: 46, mobile: '07700900003', email: 'sophie.campbell@example.test', healthInfo: '' },
  { id: 'P-1004', firstName: 'Oliver', lastName: 'Stewart', dob: '1961-06-17', sex: 'Male', heightCm: 178, weightKg: 100, mobile: '07700900004', email: 'oliver.stewart@example.test', healthInfo: '' },
  { id: 'P-1005', firstName: 'Isla', lastName: 'Robertson', dob: '1968-12-09', sex: 'Female', heightCm: 165, weightKg: 74.2, mobile: '07700900005', email: 'isla.robertson@example.test', healthInfo: '' },
  { id: 'P-1006', firstName: 'Maya', lastName: 'Cameron', dob: '1954-06-02', sex: 'Female', heightCm: 169, weightKg: 84, mobile: '07700900006', email: 'maya.cameron@example.test', healthInfo: '' }
];

function patientName(patient) {
  return patient.firstName + ' ' + patient.lastName;
}

function calculateAge(value, today = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day) {
    return NaN;
  }
  let age = today.getFullYear() - year;
  const birthdayThisYear = new Date(today.getFullYear(), month - 1, day);
  if (today < birthdayThisYear) age--;
  return age;
}

function calculateBmi(patient) {
  const bmi = patient.weightKg * 10000 / (patient.heightCm * patient.heightCm);
  // Remove floating-point noise at exact BMI cutoffs.
  return Math.round(bmi * 1e12) / 1e12;
}

function bmiCategory(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

function displayBmi(bmi) {
  const shown = bmi.toFixed(2);
  // Use the cutoff when rounding would put the number in the next group.
  if (bmiCategory(Number(shown)) !== bmiCategory(bmi)) return 'Below ' + shown;
  return shown;
}

function isInRange(number, min, max) {
  return Number.isFinite(number) && number >= min && number <= max;
}

function validName(value, max) {
  const text = value.normalize('NFC');
  return text.length >= 2 && text.length <= max && /^\p{L}+(?:[ ’'\-]\p{L}+)*$/u.test(text);
}

// Accept common unquoted addresses with a dotted domain.
function validEmail(value) {
  const parts = value.split('@');
  if (parts.length !== 2 || value.length > 254) return false;
  const [local, domain] = parts;
  const atom = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+$/i;
  if (local.length > 64 || !local.split('.').every(part => atom.test(part))) return false;
  const labels = domain.split('.');
  return labels.length >= 2 && labels.every(label =>
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)
  );
}

function validatePatient(patient, today = new Date()) {
  const errors = {};
  if (!validName(patient.firstName, 20)) errors.firstName = 'Enter 2 to 20 characters. Spaces, hyphens and apostrophes can go between letters.';
  if (!validName(patient.lastName, 30)) errors.lastName = 'Enter 2 to 30 characters. Spaces, hyphens and apostrophes can go between letters.';
  if (!isInRange(calculateAge(patient.dob, today), 0, 120)) errors.dob = 'Enter a real date of birth for someone aged 0 to 120.';
  if (patient.sex !== 'Female' && patient.sex !== 'Male') errors.sex = 'Select Female or Male.';
  if (!isInRange(patient.heightCm, 30, 200)) errors.heightCm = 'Enter a height between 30 and 200 cm.';
  if (!isInRange(patient.weightKg, 1, 200)) errors.weightKg = 'Enter a weight between 1 and 200 kg.';
  if (!/^07[0-9]{9}$/.test(patient.mobile)) errors.mobile = 'Enter 11 digits starting with 07, without spaces.';
  if (!validEmail(patient.email)) errors.email = 'Enter an email address like name@example.test.';
  return errors;
}

function getStatistics(patients, today = new Date()) {
  const stats = {
    female: 0, male: 0, female50: 0, femaleBmiTotal: 0, maleBmiTotal: 0,
    counts: { Underweight: 0, Normal: 0, Overweight: 0, Obese: 0 }
  };
  for (const patient of patients) {
    const bmi = calculateBmi(patient);
    stats.counts[bmiCategory(bmi)]++;
    if (patient.sex === 'Female') {
      stats.female++;
      stats.femaleBmiTotal += bmi;
      if (calculateAge(patient.dob, today) >= 50) stats.female50++;
    } else {
      stats.male++;
      stats.maleBmiTotal += bmi;
    }
  }
  stats.averageFemale = stats.female ? (stats.femaleBmiTotal / stats.female).toFixed(2) : '—';
  stats.averageMale = stats.male ? (stats.maleBmiTotal / stats.male).toFixed(2) : '—';
  return stats;
}

function searchKey(text) {
  return text.normalize('NFC').toLowerCase();
}

function findMatchingPatients(patients, filters, today = new Date()) {
  const matches = [];
  const query = searchKey(filters.query || '');
  for (const patient of patients) {
    const searchText = searchKey([patientName(patient), patient.id, patient.email, patient.mobile].join(' '));
    if (query && !searchText.includes(query)) continue;
    if (filters.sex && patient.sex !== filters.sex) continue;
    if (filters.category && bmiCategory(calculateBmi(patient)) !== filters.category) continue;
    if (filters.minimumAge && calculateAge(patient.dob, today) < filters.minimumAge) continue;
    matches.push(patient);
  }
  matches.sort(function (first, second) {
    const byName = patientName(first).localeCompare(patientName(second));
    const byBirthDate = first.dob.localeCompare(second.dob);
    const byBmi = calculateBmi(first) - calculateBmi(second);
    if (filters.sort === 'name-desc') return -byName;
    if (filters.sort === 'age') return -byBirthDate || byName;
    if (filters.sort === 'age-desc') return byBirthDate || byName;
    if (filters.sort === 'bmi') return byBmi || byName;
    if (filters.sort === 'bmi-desc') return -byBmi || byName;
    return byName;
  });
  return matches;
}

function nextAvailableNumber(patients) {
  let greatest = 1000;
  for (const patient of patients) {
    greatest = Math.max(greatest, Number(patient.id.slice(2)));
  }
  return greatest + 1;
}

function usableStoredPatient(patient) {
  const textFields = ['firstName', 'lastName', 'dob', 'mobile', 'email', 'healthInfo'];
  if (!(patient && /^P-[0-9]+$/.test(patient.id)
    && Number.isSafeInteger(Number(patient.id.slice(2)))
    && textFields.every(function (field) { return typeof patient[field] === 'string'; }))) {
    return false;
  }
  const errors = validatePatient(patient);
  // A record that has aged past 120 since it was saved is still readable.
  if (errors.dob && calculateAge(patient.dob) > 120) delete errors.dob;
  return Object.keys(errors).length === 0;
}

function loadRegistry() {
  let savedValue;
  try {
    savedValue = localStorage.getItem(storageKey);
  } catch {
    return { patients: [], warning: 'Browser storage is unavailable. Enable storage and reload to access your records.' };
  }
  if (savedValue === null) {
    return { patients: samplePatients.slice(), nextNumber: nextAvailableNumber(samplePatients), savedValue };
  }
  try {
    const saved = JSON.parse(savedValue);
    // The first mockup stored the patient array on its own.
    const patients = Array.isArray(saved) ? saved : saved.patients;
    if (!Array.isArray(patients) || !patients.every(usableStoredPatient)) throw new Error('Invalid records');
    if (new Set(patients.map(function (patient) { return patient.id; })).size !== patients.length) {
      throw new Error('Duplicate IDs');
    }
    const minimumNumber = nextAvailableNumber(patients);
    const nextNumber = Array.isArray(saved) ? minimumNumber : saved.nextNumber;
    if (!Number.isSafeInteger(nextNumber) || nextNumber < minimumNumber) throw new Error('Invalid ID counter');
    return { patients, nextNumber, savedValue };
  } catch {
    return { patients: [], warning: 'Saved records could not be read. Your existing browser data is still there. Reload after checking browser storage.' };
  }
}

function storeRegistry(patients, nextNumber, loadedValue) {
  try {
    if (localStorage.getItem(storageKey) !== loadedValue) {
      return { error: 'Records changed in another tab. Copy any unsaved entries, then reload before trying again.' };
    }
    const savedValue = JSON.stringify({ patients, nextNumber });
    localStorage.setItem(storageKey, savedValue);
    return { savedValue };
  } catch {
    return { error: 'Could not save to this browser. Check whether storage is enabled or has space, then try again.' };
  }
}
