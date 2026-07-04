const express = require('express');
const router = express.Router();
const { markAttendance, getAttendanceByDate, getStudentMonthlySummary } = require('../controllers/attendance');
const auth = require('../middleware/auth');

router.use(auth);

router.post('/mark', markAttendance);
router.get('/:date', getAttendanceByDate);
router.get('/student/:id/monthly', getStudentMonthlySummary);

module.exports = router;
