const { generateApplicationId, generateBookingId } = require('./helpers');

const applications = new Map();
const appointments = new Map();

const clone = (value) => JSON.parse(JSON.stringify(value));

const findApplication = (applicationId, userId) => {
  const application = applications.get(applicationId);
  if (!application || application.userId !== userId) return null;
  return application;
};

const createApplication = (userId) => {
  const now = new Date().toISOString();
  const application = {
    _id: `dev_app_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    userId,
    applicationId: generateApplicationId(),
    status: 'Draft',
    personalDetails: {},
    addressDetails: {},
    identityDetails: {},
    documents: [],
    appointment: null,
    reviewDetails: {},
    lastSaved: now,
    createdAt: now,
    updatedAt: now
  };

  applications.set(application._id, application);
  return clone(application);
};

const getUserApplications = (userId) => {
  return Array.from(applications.values())
    .filter((application) => application.userId === userId)
    .map(clone);
};

const getApplication = (applicationId, userId) => {
  const application = findApplication(applicationId, userId);
  return application ? clone(application) : null;
};

const saveApplication = (application) => {
  const now = new Date().toISOString();
  const nextApplication = {
    ...application,
    lastSaved: now,
    updatedAt: now
  };
  applications.set(nextApplication._id, nextApplication);
  return clone(nextApplication);
};

const updateStep = (applicationId, userId, step, data) => {
  const application = findApplication(applicationId, userId);
  if (!application) return null;

  if (step === 'personal') {
    application.personalDetails = { ...application.personalDetails, ...data };
  } else if (step === 'address') {
    application.addressDetails = { ...application.addressDetails, ...data };
  } else if (step === 'identity') {
    application.identityDetails = { ...application.identityDetails, ...data };
  } else if (step === 'review') {
    application.reviewDetails = { ...application.reviewDetails, ...data };
  }

  return saveApplication(application);
};

const updateApplication = (applicationId, userId, updateData) => {
  const application = findApplication(applicationId, userId);
  if (!application) return null;

  [
    'personalDetails',
    'addressDetails',
    'identityDetails',
    'documents',
    'reviewDetails',
    'status',
    'appointment'
  ].forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(updateData, field)) {
      application[field] = updateData[field];
    }
  });

  return saveApplication(application);
};

const addDocument = (applicationId, userId, document) => {
  const application = findApplication(applicationId, userId);
  if (!application) return null;

  application.documents = application.documents || [];
  application.documents.push(document);
  return saveApplication(application);
};

const submitApplication = (applicationId, userId, pdfFileName = null) => {
  const application = findApplication(applicationId, userId);
  if (!application) return null;

  application.status = 'Submitted';
  application.submittedAt = new Date().toISOString();
  if (pdfFileName) {
    application.pdfUrl = `/api/applications/${applicationId}/download/${pdfFileName}`;
  }

  return saveApplication(application);
};

const getAvailableSlots = (date) => {
  const allSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
  ];
  const bookedTimes = Array.from(appointments.values())
    .filter((appointment) => appointment.date === date && appointment.status === 'Scheduled')
    .map((appointment) => appointment.time);

  return {
    date,
    availableSlots: allSlots.filter((slot) => !bookedTimes.includes(slot)),
    totalSlots: allSlots.length,
    bookedSlots: bookedTimes.length
  };
};

const bookAppointment = (applicationId, userId, { date, time, location }) => {
  const application = findApplication(applicationId, userId);
  if (!application) return { error: 'Application not found' };

  const existingBooking = Array.from(appointments.values()).find(
    (appointment) => appointment.date === date && appointment.time === time && appointment.status === 'Scheduled'
  );
  if (existingBooking) return { error: 'This slot is already booked' };

  const now = new Date().toISOString();
  const appointment = {
    _id: `dev_appt_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    userId,
    applicationId,
    bookingId: generateBookingId(),
    date,
    time,
    location,
    status: 'Scheduled',
    createdAt: now
  };

  appointments.set(appointment._id, appointment);
  application.appointment = {
    date,
    time,
    location,
    bookingId: appointment.bookingId
  };
  saveApplication(application);

  return { appointment: clone(appointment), bookingId: appointment.bookingId };
};

const getUserAppointments = (userId) => {
  return Array.from(appointments.values())
    .filter((appointment) => appointment.userId === userId)
    .map(clone);
};

const cancelAppointment = (appointmentId, userId) => {
  const appointment = appointments.get(appointmentId);
  if (!appointment || appointment.userId !== userId) return null;

  appointment.status = 'Cancelled';
  appointments.set(appointmentId, appointment);
  return clone(appointment);
};

module.exports = {
  createApplication,
  getUserApplications,
  getApplication,
  updateStep,
  updateApplication,
  addDocument,
  submitApplication,
  getAvailableSlots,
  bookAppointment,
  getUserAppointments,
  cancelAppointment
};
