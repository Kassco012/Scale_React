const express = require('express');
const router = express.Router();
const scaleController = require('../controllers/scaleController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/weight', scaleController.getWeight);
router.post('/tare', scaleController.tare);
router.get('/status', scaleController.checkStatus);

module.exports = router;
