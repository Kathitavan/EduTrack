const express = require('express');
const router = express.Router();
const { getFees, markPaid, sendReminder } = require('../controllers/fees');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', getFees);
router.post('/mark-paid', markPaid);
router.post('/send-reminder', sendReminder);

module.exports = router;
