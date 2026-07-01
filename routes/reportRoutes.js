const express = require('express');
const router = express.Router();
const reportController = require('../controller/reportController');
router.post('/send', reportController.sendReport);
router.get('/:userId', reportController.getMyReports);
module.exports = router;