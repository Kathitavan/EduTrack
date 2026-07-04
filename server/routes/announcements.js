const express = require('express');
const router = express.Router();
const { getAnnouncements, createAnnouncement } = require('../controllers/announcements');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', getAnnouncements);
router.post('/', createAnnouncement);

module.exports = router;
