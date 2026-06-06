const express = require('express');
const appointmentController = require('../controllers/appointmentController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(authMiddleware);

// Appointment routes
router.get('/available-slots', appointmentController.getAvailableSlots);
router.post('/:applicationId/book', appointmentController.bookAppointment);
router.get('/', appointmentController.getUserAppointments);
router.patch('/:appointmentId/cancel', appointmentController.cancelAppointment);

module.exports = router;
