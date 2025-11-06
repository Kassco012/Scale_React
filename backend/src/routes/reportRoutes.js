const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/daily', reportController.getDailyReport);
router.get('/period', reportController.getPeriodReport);
router.get('/statistics', reportController.getStatistics);
router.get('/export', reportController.exportToExcel);

module.exports = router;