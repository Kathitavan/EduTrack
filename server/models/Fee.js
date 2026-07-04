const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  month: { type: String, required: true }, // e.g., "June 2023"
  amount: { type: Number, required: true },
  status: { type: String, enum: ['Paid', 'Pending'], default: 'Pending' },
  paidDate: { type: Date }
}, { timestamps: true });

// Ensure one fee record per student per month
feeSchema.index({ student: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Fee', feeSchema);
