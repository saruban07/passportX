const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Application = require('../models/Application');
const { generateBookingId } = require('../utils/helpers');
const devDataStore = require('../utils/devDataStore');

const isDatabaseConnected = () => mongoose.connection.readyState === 1;

// Get available time slots
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { date } = req.query;
    
    if (!date) {
      return res.status(400).json({ message: 'Date is required' });
    }

    if (!isDatabaseConnected()) {
      return res.json(devDataStore.getAvailableSlots(date));
    }
    
    // Sample time slots
    const allSlots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', 
      '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
    ];
    
    const bookedSlots = await Appointment.find({
      date,
      status: 'Scheduled'
    }).select('time');
    
    const bookedTimes = bookedSlots.map(a => a.time);
    const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));
    
    res.json({
      date,
      availableSlots,
      totalSlots: allSlots.length,
      bookedSlots: bookedTimes.length
    });
  } catch (error) {
    next(error);
  }
};

// Book appointment
exports.bookAppointment = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    const { date, time, location } = req.body;
    
    // Validate input
    if (!date || !time || !location) {
      return res.status(400).json({ message: 'Date, time, and location are required' });
    }

    if (!isDatabaseConnected()) {
      const booking = devDataStore.bookAppointment(applicationId, req.userId, { date, time, location });
      if (booking.error === 'Application not found') {
        return res.status(404).json({ message: booking.error });
      }
      if (booking.error) {
        return res.status(400).json({ message: booking.error });
      }

      return res.status(201).json({
        message: 'Appointment booked successfully',
        appointment: booking.appointment,
        bookingId: booking.bookingId
      });
    }
    
    // Check application exists
    const application = await Application.findOne({
      _id: applicationId,
      userId: req.userId
    });
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    // Check if slot is already booked
    const existingBooking = await Appointment.findOne({
      date,
      time,
      status: 'Scheduled'
    });
    
    if (existingBooking) {
      return res.status(400).json({ message: 'This slot is already booked' });
    }
    
    // Create appointment
    const bookingId = generateBookingId();
    const appointment = new Appointment({
      userId: req.userId,
      applicationId: application._id,
      bookingId,
      date,
      time,
      location
    });
    
    await appointment.save();
    
    // Update application with appointment details
    application.appointment = {
      date,
      time,
      location,
      bookingId
    };
    application.lastSaved = new Date();
    await application.save();
    
    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment,
      bookingId
    });
  } catch (error) {
    next(error);
  }
};

// Get user appointments
exports.getUserAppointments = async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      const appointments = devDataStore.getUserAppointments(req.userId);

      return res.json({
        total: appointments.length,
        appointments
      });
    }

    const appointments = await Appointment.find({ userId: req.userId })
      .populate('applicationId', 'applicationId status');
    
    res.json({
      total: appointments.length,
      appointments
    });
  } catch (error) {
    next(error);
  }
};

// Cancel appointment
exports.cancelAppointment = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;

    if (!isDatabaseConnected()) {
      const appointment = devDataStore.cancelAppointment(appointmentId, req.userId);
      if (!appointment) {
        return res.status(404).json({ message: 'Appointment not found' });
      }

      return res.json({
        message: 'Appointment cancelled',
        appointment
      });
    }
    
    const appointment = await Appointment.findOne({
      _id: appointmentId,
      userId: req.userId
    });
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    appointment.status = 'Cancelled';
    await appointment.save();
    
    res.json({
      message: 'Appointment cancelled',
      appointment
    });
  } catch (error) {
    next(error);
  }
};
