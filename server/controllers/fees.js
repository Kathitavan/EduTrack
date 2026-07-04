const Fee = require('../models/Fee');
const Student = require('../models/Student');
const sendWhatsApp = require('../utils/whatsapp');

exports.getFees = async (req, res) => {
  try {
    const fees = await Fee.find().populate('student').sort({ createdAt: -1 });
    res.json(fees);
  } catch (err) {
    console.error('Fetch Fees Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch fee records' });
  }
};

exports.markPaid = async (req, res) => {
  try {
    const { studentId, month, amount } = req.body;
    const fee = await Fee.findOneAndUpdate(
      { student: studentId, month },
      { amount, status: 'Paid', paidDate: new Date() },
      { upsert: true, new: true }
    );
    res.json(fee);
  } catch (err) {
    console.error('Fee Update Error:', err.message);
    res.status(500).json({ error: 'Failed to update payment status' });
  }
};

exports.sendReminder = async (req, res) => {
  try {
    const { feeId } = req.body;
    const fee = await Fee.findById(feeId).populate('student');
    
    if (!fee || fee.status === 'Paid') {
      return res.status(400).json({ message: 'No pending fee record found for notification' });
    }

    const message = `Hi ${fee.student.parentName}, friendly reminder that ${fee.student.name}'s fee of ₹${fee.amount} for ${fee.month} is pending. Please pay at the earliest. — EduTrack Tuition`;
    
    const result = await sendWhatsApp(fee.student.parentWhatsApp, message);
    
    if (result.success) {
      res.json({ message: 'WhatsApp reminder sent successfully', sid: result.sid });
    } else {
      res.status(500).json({ error: 'Failed to send WhatsApp message via Twilio' });
    }
  } catch (err) {
    console.error('Reminder Error:', err.message);
    res.status(500).json({ error: 'System error during notification' });
  }
};
