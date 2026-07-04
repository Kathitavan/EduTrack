const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Configure dotenv
dotenv.config({ path: path.join(__dirname, '.env') });

const authRoutes = require('./routes/auth.js');
const studentRoutes = require('./routes/students.js');
const attendanceRoutes = require('./routes/attendance.js');
const feeRoutes = require('./routes/fees.js');
const examRoutes = require('./routes/exams.js');
const announcementRoutes = require('./routes/announcements.js');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/announcements', announcementRoutes);

// Root route
app.get('/', (req, res) => {
  res.send('EduTrack API is running in Production Mode.');
});

// MongoDB Connection
if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI is missing from .env file!');
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB Connected Successfully');
    console.log(`📡 Database: ${mongoose.connection.name}`);
  })
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err.message);
    process.exit(1);
  });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server fully operational on port ${PORT}`);
});
