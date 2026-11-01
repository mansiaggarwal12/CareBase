/**
 * nodeDemo.js — Demonstrates Node.js Core Concepts (Chapter 2)
 *
 * Topics: EventEmitter, Streams, Buffers, File System, Path, HTTP basics
 * Run standalone: node utils/nodeDemo.js
 */

const EventEmitter = require('events');
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

// ─── EventEmitter ───────────────────────────────────────────────────────────
class HospitalEventEmitter extends EventEmitter {}
const hospitalEvents = new HospitalEventEmitter();

hospitalEvents.on('patientAdmitted', (patientName) => {
  console.log(`[Event] Patient admitted: ${patientName}`);
});

hospitalEvents.on('appointmentBooked', (details) => {
  console.log(`[Event] Appointment booked for ${details.patient} with Dr. ${details.doctor}`);
});

// ─── Buffer demo ─────────────────────────────────────────────────────────────
const patientDataBuffer = Buffer.from('Patient: Raj Sharma, Age: 24', 'utf-8');
console.log('[Buffer] Data:', patientDataBuffer.toString());
console.log('[Buffer] Length:', patientDataBuffer.length);

// ─── Stream demo ─────────────────────────────────────────────────────────────
const demoDataStream = new Readable({
  read() {
    this.push('Name: Priya Singh\n');
    this.push('Age: 32\n');
    this.push('Admitted: Yes\n');
    this.push(null); // End of stream
  },
});

console.log('[Stream] Reading patient data stream:');
demoDataStream.on('data', (chunk) => process.stdout.write(chunk.toString()));
demoDataStream.on('end', () => console.log('[Stream] Done reading'));

// ─── Path module ─────────────────────────────────────────────────────────────
const uploadsPath = path.join(__dirname, '..', 'uploads');
console.log('[Path] Uploads directory:', uploadsPath);
console.log('[Path] File extension example:', path.extname('report.pdf'));
console.log('[Path] Base name:', path.basename('/uploads/report.pdf'));

// ─── File System ─────────────────────────────────────────────────────────────
const demoFilePath = path.join(__dirname, 'demo_output.txt');
fs.writeFileSync(demoFilePath, 'CareBase demo output file\n', 'utf-8');
const readBack = fs.readFileSync(demoFilePath, 'utf-8');
console.log('[FS] File written and read back:', readBack.trim());

// ─── Global objects ───────────────────────────────────────────────────────────
console.log('[Globals] __dirname:', __dirname);
console.log('[Globals] __filename:', __filename);
console.log('[Globals] Node version:', process.version);
console.log('[Globals] Platform:', process.platform);

// ─── Emit sample events ──────────────────────────────────────────────────────
hospitalEvents.emit('patientAdmitted', 'Raj Sharma');
hospitalEvents.emit('appointmentBooked', { patient: 'Priya Singh', doctor: 'Dr. Kumar' });

module.exports = { hospitalEvents };
