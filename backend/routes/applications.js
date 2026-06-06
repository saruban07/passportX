const express = require('express');
const applicationController = require('../controllers/applicationController');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// All routes are protected
router.use(authMiddleware);

// Application routes
router.post('/', applicationController.createApplication);
router.get('/', applicationController.getUserApplications);
router.get('/:applicationId', applicationController.getApplication);
router.put('/:applicationId', applicationController.updateApplication);
router.patch('/:applicationId/step', applicationController.updateApplicationStep);
router.post('/:applicationId/submit', applicationController.submitApplication);

// Document routes
router.post('/:applicationId/documents', upload.single('file'), applicationController.addDocument);

// PDF routes
router.post('/:applicationId/generate-pdf', applicationController.generatePDF);

// Download route - use regex to handle filenames with hyphens
router.get('/:applicationId/download/:fileName(*)', applicationController.downloadPDF);

module.exports = router;
