const express = require('express');
const router = express.Router();
const { getExams, createExam, addResults, notifyResults } = require('../controllers/exams');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', getExams);
router.post('/', createExam);
router.post('/:id/results', addResults);
router.post('/:id/notify', notifyResults);

module.exports = router;
