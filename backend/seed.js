const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rajesh Mehta',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Patel',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Desai',
    specialization: 'Neurology',
    consultationFee: 1200,
    isAvailable: false,
  },
];

async function seed() {
  try {
    await connectDB();

    // Upsert doctors so running seed multiple times stays idempotent
    for (const doc of SEED_DOCTORS) {
      await Doctor.findOneAndUpdate(
        { name: doc.name, specialization: doc.specialization },
        { $set: doc },
        { upsert: true, new: true, runValidators: true }
      );
    }

    // Create a doctor user directly in MongoDB (register endpoint always forces role: 'patient')
    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Ananya Sharma',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor login account: doctor@medislot.com / Doctor@123');
    } else {
      console.log('Doctor login account already exists: doctor@medislot.com');
    }

    // Create a demo patient user for quick testing
    const patientEmail = 'priyanshi@medislot.com';
    const existingPatientUser = await User.findOne({ email: patientEmail });
    if (!existingPatientUser) {
      const hashedPassword = await bcrypt.hash('Patient@123', 10);
      await User.create({
        name: 'Priyanshi Dalwadi',
        email: patientEmail,
        password: hashedPassword,
        phone: '9876501234',
        role: 'patient',
      });
      console.log('Seeded demo patient account: priyanshi@medislot.com / Patient@123');
    } else {
      console.log('Demo patient account already exists: priyanshi@medislot.com');
    }

    const totalDoctors = await Doctor.countDocuments();
    console.log(`Seeding complete. Total doctors in DB: ${totalDoctors}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
