const Announcement = require('../models/Announcement');
const Student = require('../models/Student');
const sendWhatsApp = require('../utils/whatsapp');

exports.getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) {
    console.error('Fetch Announcements Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch center announcements' });
  }
};

exports.createAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;
    const announcement = new Announcement({ title, message });
    await announcement.save();

    // Live Broadcast to all active students' parents
    const students = await Student.find({ active: true });
    const broadcastMessage = `📢 EduTrack Notice: ${title}\n\n${message}`;

    let sentCount = 0;
    for (const student of students) {
      if (student.parentWhatsApp) {
        await sendWhatsApp(student.parentWhatsApp, broadcastMessage);
        sentCount++;
      }
    }

    res.status(201).json({ 
      announcement, 
      broadcastStatus: `Notification sent to ${sentCount} parents.` 
    });
  } catch (err) {
    console.error('Broadcast Error:', err.message);
    res.status(500).json({ error: 'Failed to process announcement broadcast' });
  }
};
