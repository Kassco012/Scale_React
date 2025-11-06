const express = require('express');
const router = express.Router();
const pdfController = require('../controllers/pdfController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/generate/:weighingId', pdfController.generatePDF);
router.get('/download/:weighingId', pdfController.downloadPDF);

module.exports = router;