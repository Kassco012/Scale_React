// routes/weighingRoutes.js
const express = require('express');
const router = express.Router();
const weighingController = require('../controllers/weighingController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/current', weighingController.getCurrentWeight);
router.get('/history', weighingController.getHistory);

module.exports = router;
