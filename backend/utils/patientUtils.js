// patientUtils.js — Node.js CommonJS module (Chapter 1 & 2)
// Demonstrates: module.exports, require, functions

function getPatientCategory(age) {
  if (age < 18) return 'Minor';
  if (age < 60) return 'Adult';
  return 'Senior';
}

function formatPatientSummary(patient) {
  return `${patient.name} | Age: ${patient.age} | ${getPatientCategory(patient.age)} | ${
    patient.isAdmitted ? 'Admitted' : 'Not Admitted'
  }`;
}

module.exports = { getPatientCategory, formatPatientSummary };
