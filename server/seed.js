require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seed = async () => {
  console.log('🚀 Starting EduTrack Seed Script...');

  if (process.env.TEST_MODE === 'true') {
    console.log('🧪 TEST MODE DETECTED:');
    console.log('✅ Hardcoded Admin Account: admin@edutrack.com / test1234');
    console.log('✅ Mock Students: 5 loaded into in-memory store');
    console.log('✅ Mock Attendance: 7 days generated');
    console.log('✅ Mock Fees: Generated for June 2025');
    console.log('✅ Mock Exams: "Unit Test 1" generated');
    console.log('\n✨ Test Mode is fully ready! Just start the server with "npm run dev".');
    process.exit(0);
  }

  // Production Seeding
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📡 Connected to Production Database...');

    const adminExists = await User.findOne({ email: 'admin@edutrack.com' });
    if (!adminExists) {
        const admin = new User({
            name: 'EduTrack Admin',
            email: 'admin@edutrack.com',
            password: 'adminpassword123'
        });
        await admin.save();
        console.log('✅ Production Admin created: admin@edutrack.com / adminpassword123');
    } else {
        console.log('ℹ️ Admin already exists in database.');
    }

    console.log('✨ Production setup complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during seeding:', err);
    process.exit(1);
  }
};

seed();
