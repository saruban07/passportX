const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateApplicationPDF = (application, user) => {
  return new Promise((resolve, reject) => {
    try {
      let safeId = application.applicationId.trim().replace(/[-_]+$/g, '');
      const fileName = `application-${safeId}.pdf`;
      const uploadsDir = path.join(__dirname, '../uploads');
      fs.mkdirSync(uploadsDir, { recursive: true });
      const filePath = path.join(uploadsDir, fileName);
      
      const doc = new PDFDocument();
      const stream = fs.createWriteStream(filePath);
      
      doc.pipe(stream);
      
      doc.fontSize(20).font('Helvetica-Bold').text('PASSPORT APPLICATION', { underline: true });
      doc.moveDown();
      
      doc.fontSize(12).font('Helvetica').text(`Application ID: ${application.applicationId}`);
      doc.text(`Status: ${application.status}`);
      doc.text(`Submitted At: ${application.submittedAt || 'Not Submitted'}`);
      doc.moveDown();
      
      doc.fontSize(14).font('Helvetica-Bold').text('PERSONAL DETAILS');
      doc.fontSize(11).font('Helvetica');
      if (application.personalDetails) {
        doc.text(`Name: ${application.personalDetails.firstName} ${application.personalDetails.lastName}`);
        doc.text(`Date of Birth: ${application.personalDetails.dateOfBirth}`);
        doc.text(`Gender: ${application.personalDetails.gender}`);
        doc.text(`Nationality: ${application.personalDetails.nationality}`);
      }
      doc.moveDown();
      
      doc.fontSize(14).font('Helvetica-Bold').text('ADDRESS DETAILS');
      doc.fontSize(11).font('Helvetica');
      if (application.addressDetails) {
        doc.text(`Current Address: ${application.addressDetails.currentAddress}`);
        doc.text(`City: ${application.addressDetails.city}`);
        doc.text(`State: ${application.addressDetails.state}`);
        doc.text(`Pincode: ${application.addressDetails.pincode}`);
      }
      doc.moveDown();
      
      doc.fontSize(14).font('Helvetica-Bold').text('IDENTITY DETAILS');
      doc.fontSize(11).font('Helvetica');
      if (application.identityDetails) {
        doc.text(`Aadhar Number: ${application.identityDetails.aadharNumber}`);
        doc.text(`PAN Number: ${application.identityDetails.panNumber}`);
      }
      doc.moveDown();
      
      if (application.appointment && application.appointment.date) {
        doc.fontSize(14).font('Helvetica-Bold').text('APPOINTMENT DETAILS');
        doc.fontSize(11).font('Helvetica');
        doc.text(`Date: ${application.appointment.date}`);
        doc.text(`Time: ${application.appointment.time}`);
        doc.text(`Location: ${application.appointment.location}`);
        doc.text(`Booking ID: ${application.appointment.bookingId}`);
      }
      
      doc.end();
      
      stream.on('finish', () => {
        resolve(fileName);
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateApplicationPDF
};
