const express = require('express');
const router = express.Router();
const ocrController = require('../controllers/ocrController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/recognize', ocrController.recognizePlate);
router.post('/weighing/:weighingId', ocrController.recognizeForWeighing);
router.post('/calibrate', ocrController.calibrate);

module.exports = router;