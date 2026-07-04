const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  marks: { type: Number, required: true },
  percentage: { type: Number },
  grade: { type: String }
});

const examSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  totalMarks: { type: Number, required: true },
  subject: { type: String, required: true },
  results: [resultSchema]
}, { timestamps: true });

module.exports = mongoose.model('Exam', examSchema);
