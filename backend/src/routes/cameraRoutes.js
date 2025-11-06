const express = require('express');
const router = express.Router();
const cameraController = require('../controllers/cameraController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', cameraController.getCameras);
router.post('/capture', cameraController.captureImage);
router.post('/:cameraId/stream/start', cameraController.startStream);
router.post('/:cameraId/stream/stop', cameraController.stopStream);
router.delete('/image/:filename', cameraController.deleteImage);

module.exports = router;