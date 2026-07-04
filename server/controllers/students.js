const Student = require('../models/Student');

exports.getStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ name: 1 });
    res.json(students);
  } catch (err) {
    console.error('Fetch Students Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch students from database' });
  }
};

exports.addStudent = async (req, res) => {
  try {
    const newStudent = new Student(req.body);
    await newStudent.save();
    res.status(201).json(newStudent);
  } catch (err) {
    console.error('Add Student Error:', err.message);
    res.status(500).json({ error: 'Failed to create student record' });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    console.error('Update Student Error:', err.message);
    res.status(500).json({ error: 'Failed to update student information' });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    console.error('Delete Student Error:', err.message);
    res.status(500).json({ error: 'Failed to remove student record' });
  }
};
