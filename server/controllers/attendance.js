const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const sendWhatsApp = require('../utils/whatsapp');

exports.markAttendance = async (req, res) => {
  try {
    const { studentId, date, status, remark } = req.body;
    
    // Normalize date to start of day
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOneAndUpdate(
      { student: studentId, date: normalizedDate },
      { status, remark },
      { upsert: true, new: true }
    ).populate('student');

    // Production WhatsApp: Auto-send to parent if ABSENT
    if (status === 'Absent') {
      const student = await Student.findById(studentId);
      if (student && student.parentWhatsApp) {
        const message = `Hi ${student.parentName}, your child ${student.name} was marked ABSENT today (${normalizedDate.toLocaleDateString()}) at EduTrack Tuition. Please contact us if needed.`;
        await sendWhatsApp(student.parentWhatsApp, message);
      }
    }

    res.json(attendance);
  } catch (err) {
    console.error('Attendance Error:', err.message);
    res.status(500).json({ error: 'Failed to record attendance' });
  }
};

exports.getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const attendance = await Attendance.find({
      date: { $gte: startOfDay, $lte: endOfDay }
    }).populate('student');

    res.json(attendance);
  } catch (err) {
    console.error('Fetch Attendance Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch attendance records' });
  }
};

exports.getStudentMonthlySummary = async (req, res) => {
  try {
    const { id } = req.params;
    const { month, year } = req.query;
    
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, parseInt(month) + 1, 0);

    const records = await Attendance.find({
      student: id,
      date: { $gte: startDate, $lte: endDate }
    });

    const totalDays = records.length;
    const presentDays = records.filter(r => r.status === 'Present').length;
    const absentDays = records.filter(r => r.status === 'Absent').length;
    const lateDays = records.filter(r => r.status === 'Late').length;

    const percentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(2) : 0;

    res.json({ totalDays, presentDays, absentDays, lateDays, percentage });
  } catch (err) {
    console.error('Monthly Summary Error:', err.message);
    res.status(500).json({ error: 'Failed to calculate monthly summary' });
  }
};
