const Exam = require('../models/Exam');
const Student = require('../models/Student');
const sendWhatsApp = require('../utils/whatsapp');

exports.getExams = async (req, res) => {
  try {
    const exams = await Exam.find().sort({ date: -1 });
    res.json(exams);
  } catch (err) {
    console.error('Fetch Exams Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch exam records' });
  }
};

exports.createExam = async (req, res) => {
  try {
    const exam = new Exam(req.body);
    await exam.save();
    res.status(201).json(exam);
  } catch (err) {
    console.error('Create Exam Error:', err.message);
    res.status(500).json({ error: 'Failed to create new exam' });
  }
};

exports.addResults = async (req, res) => {
  try {
    const { id } = req.params;
    const { results } = req.body;

    const exam = await Exam.findById(id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    const processedResults = results.map(r => {
      const percentage = (r.marks / exam.totalMarks) * 100;
      let grade = 'F';
      if (percentage >= 90) grade = 'A+';
      else if (percentage >= 80) grade = 'A';
      else if (percentage >= 70) grade = 'B';
      else if (percentage >= 60) grade = 'C';
      else if (percentage >= 50) grade = 'D';

      return {
        student: r.studentId,
        marks: r.marks,
        percentage: percentage.toFixed(2),
        grade
      };
    });

    exam.results = processedResults;
    await exam.save();
    res.json(exam);
  } catch (err) {
    console.error('Add Results Error:', err.message);
    res.status(500).json({ error: 'Failed to process exam results' });
  }
};

exports.notifyResults = async (req, res) => {
  try {
    const { id } = req.params;
    const exam = await Exam.findById(id).populate('results.student');
    
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    let sentCount = 0;
    for (const resItem of exam.results) {
      const student = resItem.student;
      if (student && student.parentWhatsApp) {
        const message = `Hi ${student.parentName}, ${student.name}'s result for ${exam.title} (${exam.subject}): ${resItem.marks}/${exam.totalMarks} (${resItem.percentage}%) — Grade ${resItem.grade}. Keep it up! — EduTrack Tuition`;
        await sendWhatsApp(student.parentWhatsApp, message);
        sentCount++;
      }
    }

    res.json({ message: `Results notifications sent to ${sentCount} parents.` });
  } catch (err) {
    console.error('Result Notification Error:', err.message);
    res.status(500).json({ error: 'Failed to broadcast exam results' });
  }
};
