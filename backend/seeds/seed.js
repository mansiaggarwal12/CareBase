import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import Prescription from '../models/Prescription.js';
import MedicalDocument from '../models/MedicalDocument.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/carebase';

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...\n');

    // 1. Clear all collections
    console.log('Clearing all collections...');
    await Promise.all([
      User.deleteMany({}),
      Doctor.deleteMany({}),
      Patient.deleteMany({}),
      Appointment.deleteMany({}),
      Prescription.deleteMany({}),
      MedicalDocument.deleteMany({}),
    ]);
    console.log('All collections cleared.\n');

    // 2. Create Admin
    console.log('Creating admin user...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@carebase.com',
      password: 'Admin@123',
      role: 'admin',
      phone: '+1000000000',
    });
    console.log(`Admin created: ${admin.email}\n`);

    // 3. Create Doctors
    console.log('Creating doctors...');
    const doctorsData = [
      {
        user: {
          name: 'Dr. Sarah Johnson',
          email: 'sarah.johnson@carebase.com',
          password: 'Doctor@123',
          role: 'doctor',
          phone: '+1111111111',
        },
        profile: {
          specialization: 'Cardiology',
          qualification: 'MD',
          experience: 10,
          consultationFee: 500,
          biography: 'Dr. Sarah Johnson is a highly experienced cardiologist with over 10 years in the field.',
        },
      },
      {
        user: {
          name: 'Dr. Michael Chen',
          email: 'michael.chen@carebase.com',
          password: 'Doctor@123',
          role: 'doctor',
          phone: '+1222222222',
        },
        profile: {
          specialization: 'Neurology',
          qualification: 'MBBS MD',
          experience: 8,
          consultationFee: 450,
          biography: 'Dr. Michael Chen specializes in neurological disorders and brain health.',
        },
      },
      {
        user: {
          name: 'Dr. Priya Sharma',
          email: 'priya.sharma@carebase.com',
          password: 'Doctor@123',
          role: 'doctor',
          phone: '+1333333333',
        },
        profile: {
          specialization: 'Pediatrics',
          qualification: 'MBBS DCH',
          experience: 5,
          consultationFee: 350,
          biography: 'Dr. Priya Sharma is a dedicated pediatrician focused on child health and wellness.',
        },
      },
    ];

    const availability = [
      { day: 'Monday', startTime: '09:00', endTime: '17:00' },
      { day: 'Tuesday', startTime: '09:00', endTime: '17:00' },
      { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
      { day: 'Thursday', startTime: '09:00', endTime: '17:00' },
      { day: 'Friday', startTime: '09:00', endTime: '17:00' },
    ];

    const createdDoctors = [];
    for (const d of doctorsData) {
      const user = await User.create(d.user);
      const doctor = await Doctor.create({ userId: user._id, ...d.profile, availability });
      createdDoctors.push({ user, doctor });
      console.log(`Doctor created: ${user.email} (${d.profile.specialization})`);
    }
    console.log('');

    // 4. Create Patients
    console.log('Creating patients...');
    const patientsData = [
      {
        user: {
          name: 'John Doe',
          email: 'john.doe@carebase.com',
          password: 'Patient@123',
          role: 'patient',
          phone: '+1444444444',
        },
        profile: {
          gender: 'male',
          bloodGroup: 'A+',
          dateOfBirth: new Date('1985-06-15'),
          address: '123 Main St, New York, NY',
          medicalHistory: ['Hypertension', 'Mild Diabetes'],
        },
      },
      {
        user: {
          name: 'Jane Smith',
          email: 'jane.smith@carebase.com',
          password: 'Patient@123',
          role: 'patient',
          phone: '+1555555555',
        },
        profile: {
          gender: 'female',
          bloodGroup: 'O+',
          dateOfBirth: new Date('1990-03-22'),
          address: '456 Oak Ave, Los Angeles, CA',
          medicalHistory: ['Asthma'],
        },
      },
      {
        user: {
          name: 'Bob Wilson',
          email: 'bob.wilson@carebase.com',
          password: 'Patient@123',
          role: 'patient',
          phone: '+1666666666',
        },
        profile: {
          gender: 'male',
          bloodGroup: 'B+',
          dateOfBirth: new Date('1978-11-30'),
          address: '789 Pine Rd, Chicago, IL',
          medicalHistory: ['Back Pain', 'High Cholesterol'],
        },
      },
    ];

    const createdPatients = [];
    for (const p of patientsData) {
      const user = await User.create(p.user);
      const patient = await Patient.create({ userId: user._id, ...p.profile });
      createdPatients.push({ user, patient });
      console.log(`Patient created: ${user.email}`);
    }
    console.log('');

    // 5. Create Appointments (mix of statuses)
    console.log('Creating appointments...');
    const now = new Date();

    const appointmentsData = [
      {
        patientId: createdPatients[0].patient._id,
        doctorId: createdDoctors[0].doctor._id,
        appointmentDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // +2 days
        appointmentTime: '10:00',
        reason: 'Regular cardiac checkup and ECG review',
        status: 'pending',
      },
      {
        patientId: createdPatients[1].patient._id,
        doctorId: createdDoctors[1].doctor._id,
        appointmentDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // +3 days
        appointmentTime: '14:00',
        reason: 'Persistent headache and dizziness evaluation',
        status: 'approved',
      },
      {
        patientId: createdPatients[2].patient._id,
        doctorId: createdDoctors[0].doctor._id,
        appointmentDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), // -7 days
        appointmentTime: '11:00',
        reason: 'Post-surgery follow-up and blood pressure monitoring',
        status: 'completed',
      },
      {
        patientId: createdPatients[0].patient._id,
        doctorId: createdDoctors[2].doctor._id,
        appointmentDate: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // -3 days
        appointmentTime: '09:30',
        reason: 'Child vaccination and growth assessment',
        status: 'cancelled',
      },
    ];

    const createdAppointments = [];
    for (const a of appointmentsData) {
      const appointment = await Appointment.create(a);
      createdAppointments.push(appointment);
      console.log(`Appointment created: ${a.status} - ${a.reason.substring(0, 40)}...`);
    }
    console.log('');

    // 6. Create Prescriptions for completed appointments
    console.log('Creating prescriptions...');
    const completedAppointment = createdAppointments[2]; // The completed one

    const prescription1 = await Prescription.create({
      patientId: completedAppointment.patientId,
      doctorId: completedAppointment.doctorId,
      appointmentId: completedAppointment._id,
      diagnosis: 'Hypertensive Heart Disease',
      medicines: [
        { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', duration: '30 days' },
        { name: 'Aspirin', dosage: '75mg', frequency: 'Once daily after meal', duration: '30 days' },
      ],
      instructions: 'Take medications regularly. Monitor blood pressure daily. Avoid high-sodium foods.',
      notes: 'Patient showed improvement. Schedule follow-up in 4 weeks.',
    });
    console.log(`Prescription 1 created for diagnosis: ${prescription1.diagnosis}`);

    const prescription2 = await Prescription.create({
      patientId: createdPatients[1].patient._id,
      doctorId: createdDoctors[1].doctor._id,
      diagnosis: 'Tension Headache with Mild Vertigo',
      medicines: [
        { name: 'Paracetamol', dosage: '500mg', frequency: 'Twice daily as needed', duration: '7 days' },
        { name: 'Betahistine', dosage: '16mg', frequency: 'Three times daily', duration: '14 days' },
      ],
      instructions: 'Rest adequately. Stay hydrated. Avoid screen time for prolonged periods.',
      notes: 'MRI scan recommended if symptoms persist beyond 2 weeks.',
    });
    console.log(`Prescription 2 created for diagnosis: ${prescription2.diagnosis}\n`);

    // Summary
    console.log('='.repeat(60));
    console.log('SEED COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log('\nCreated Data Summary:');
    console.log(`  Admin:         1  (admin@carebase.com / Admin@123)`);
    console.log(`  Doctors:       ${createdDoctors.length}`);
    createdDoctors.forEach(({ user, doctor }) => {
      console.log(`    - ${user.email} (${doctor.specialization}) / Doctor@123`);
    });
    console.log(`  Patients:      ${createdPatients.length}`);
    createdPatients.forEach(({ user }) => {
      console.log(`    - ${user.email} / Patient@123`);
    });
    console.log(`  Appointments:  ${createdAppointments.length}`);
    console.log(`    - 1 pending, 1 approved, 1 completed, 1 cancelled`);
    console.log(`  Prescriptions: 2`);
    console.log('='.repeat(60));

    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB. Seed complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();
