const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  applicationId: {
    type: String,
    unique: true,
    required: true
  },
  status: {
    type: String,
    enum: ['Draft', 'Submitted', 'Approved', 'Rejected'],
    default: 'Draft'
  },
  lastSaved: {
    type: Date,
    default: Date.now
  },
  // Step 1: Personal Details
  personalDetails: {
    firstName: String,
    lastName: String,
    dateOfBirth: String,
    gender: String,
    nationality: String,
    placeOfBirth: String
  },
  // Step 2: Address Details
  addressDetails: {
    currentAddress: String,
    city: String,
    state: String,
    pincode: String,
    country: String,
    permanentAddress: String
  },
  // Step 3: Identity Details
  identityDetails: {
    aadharNumber: String,
    panNumber: String,
    drivingLicense: String,
    otherIdProof: String
  },
  // Step 4: Documents
  documents: [{
    type: {
      type: String,
      enum: ['Photo', 'AadharCard', 'PanCard', 'DrivingLicense', 'BirthCertificate', 'AddressProof', 'IncomeProof', 'Other']
    },
    fileName: String,
    filePath: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Step 5: Appointment
  appointment: {
    date: String,
    time: String,
    location: String,
    bookingId: String
  },
  // Step 5: Review Details
  reviewDetails: {
    applicantConsent: Boolean,
    agreeToTerms: Boolean
  },
  submittedAt: Date,
  pdfUrl: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Application', applicationSchema);
