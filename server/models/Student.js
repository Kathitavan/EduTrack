const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  classGrade: { type: String, required: true },
  parentName: { type: String, required: true },
  parentWhatsApp: { type: String, required: true },
  monthlyFee: { type: Number, required: true },
  joinDate: { type: Date, default: Date.now },
  photo: { type: String },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
