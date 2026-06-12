const mongoose = require('mongoose');
const Application = require('../models/Application');
const { generateApplicationId } = require('../utils/helpers');
const { generateApplicationPDF } = require('../utils/pdfGenerator');
const devDataStore = require('../utils/devDataStore');
const path = require('path');
const fs = require('fs');

const isDatabaseConnected = () => mongoose.connection.readyState === 1;
const normalizeDocType = (docType) => {
  const docTypeMap = {
    passportPhoto: 'Photo',
    aadharCard: 'AadharCard',
    birthCertificate: 'BirthCertificate',
    addressProof: 'AddressProof',
    incomeProof: 'IncomeProof',
    identityProof: 'Other',
    panCard: 'PanCard',
    drivingLicense: 'DrivingLicense'
  };

  return docTypeMap[docType] || docType || 'Other';
};

// Create an application (draft)
exports.createApplication = async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      const application = devDataStore.createApplication(req.userId);

      return res.status(201).json({
        message: 'Application created',
        application
      });
    }

    const applicationId = generateApplicationId();
    
    const application = new Application({
      userId: req.userId,
      applicationId
    });
    
    await application.save();
    
    res.status(201).json({
      message: 'Application created',
      application
    });
  } catch (error) {
    next(error);
  }
};

// Get all applications for a user
exports.getUserApplications = async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      const applications = devDataStore.getUserApplications(req.userId);

      return res.json({
        total: applications.length,
        applications
      });
    }

    const applications = await Application.find({ userId: req.userId });
    
    res.json({
      total: applications.length,
      applications
    });
  } catch (error) {
    next(error);
  }
};

// Get application by ID
exports.getApplication = async (req, res, next) => {
  try {
    const { applicationId } = req.params;

    if (!isDatabaseConnected()) {
      const application = devDataStore.getApplication(applicationId, req.userId);
      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }

      return res.json(application);
    }
    
    const application = await Application.findOne({
      _id: applicationId,
      userId: req.userId
    });
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    res.json(application);
  } catch (error) {
    next(error);
  }
};

// Update application step (autosave)
exports.updateApplicationStep = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    const { step, data } = req.body;

    if (!isDatabaseConnected()) {
      const application = devDataStore.updateStep(applicationId, req.userId, step, data);
      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }

      return res.json({
        message: 'Application saved',
        lastSaved: application.lastSaved,
        application
      });
    }
    
    const application = await Application.findOne({
      _id: applicationId,
      userId: req.userId
    });
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    // Update the specific step
    if (step === 'personal') {
      application.personalDetails = { ...application.personalDetails, ...data };
    } else if (step === 'address') {
      application.addressDetails = { ...application.addressDetails, ...data };
    } else if (step === 'identity') {
      application.identityDetails = { ...application.identityDetails, ...data };
    } else if (step === 'review') {
      application.reviewDetails = { ...application.reviewDetails, ...data };
    }
    
    application.lastSaved = new Date();
    await application.save();
    
    res.json({
      message: 'Application saved',
      lastSaved: application.lastSaved,
      application
    });
  } catch (error) {
    next(error);
  }
};

// Submit application
exports.submitApplication = async (req, res, next) => {
  try {
    const { applicationId } = req.params;

    if (!isDatabaseConnected()) {
      const application = devDataStore.getApplication(applicationId, req.userId);
      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }

      if (!application.personalDetails?.firstName ||
          !application.addressDetails?.currentAddress ||
          !application.identityDetails?.aadharNumber) {
        return res.status(400).json({ message: 'Please complete all required fields' });
      }

      let pdfFileName = null;
      try {
        pdfFileName = await generateApplicationPDF(application);
      } catch (pdfError) {
        console.error('PDF generation failed:', pdfError);
      }

      const submittedApplication = devDataStore.submitApplication(applicationId, req.userId, pdfFileName);

      return res.json({
        message: 'Application submitted successfully',
        application: submittedApplication,
        pdfUrl: submittedApplication.pdfUrl
      });
    }
    
    const application = await Application.findOne({
      _id: applicationId,
      userId: req.userId
    });
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    // Validate all required fields are filled
    if (!application.personalDetails?.firstName ||
        !application.addressDetails?.currentAddress ||
        !application.identityDetails?.aadharNumber) {
      return res.status(400).json({ message: 'Please complete all required fields' });
    }
    
    // Generate PDF
    let pdfFileName = null;
    try {
      pdfFileName = await generateApplicationPDF(application);
    } catch (pdfError) {
      console.error('PDF generation failed:', pdfError);
    }
    
    application.status = 'Submitted';
    application.submittedAt = new Date();
    if (pdfFileName) {
      application.pdfUrl = `/api/applications/${applicationId}/download/${pdfFileName}`;
    }
    await application.save();
    
    res.json({
      message: 'Application submitted successfully',
      application,
      pdfUrl: application.pdfUrl
    });
  } catch (error) {
    next(error);
  }
};

// Full update application (PUT endpoint)
exports.updateApplication = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    const updateData = req.body;

    if (!isDatabaseConnected()) {
      const application = devDataStore.updateApplication(applicationId, req.userId, updateData);
      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }

      return res.json({
        message: 'Application updated successfully',
        application
      });
    }

    const application = await Application.findOne({
      _id: applicationId,
      userId: req.userId
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Only allow certain fields to be replaced for safety
    const allowedFields = [
      'personalDetails',
      'addressDetails',
      'identityDetails',
      'documents',
      'reviewDetails',
      'status',
      'appointment'
    ];

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(updateData, field)) {
        application[field] = updateData[field];
      }
    });

    application.lastSaved = new Date();
    await application.save();

    res.json({
      message: 'Application updated successfully',
      application
    });
  } catch (error) {
    next(error);
  }
};

// Add document to application
exports.addDocument = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    const { docType } = req.body;
    const normalizedDocType = normalizeDocType(docType);
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    if (!isDatabaseConnected()) {
      const application = devDataStore.addDocument(applicationId, req.userId, {
        type: normalizedDocType,
        fileName: req.file.filename,
        originalName: req.file.originalname,
        filePath: req.file.path,
        fileType: req.file.mimetype,
        uploadedAt: new Date().toISOString()
      });

      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }

      return res.json({
        message: 'Document uploaded',
        application
      });
    }
    
    const application = await Application.findOne({
      _id: applicationId,
      userId: req.userId
    });
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    application.documents = application.documents || [];
    application.documents.push({
      type: normalizedDocType,
      fileName: req.file.filename,
      filePath: req.file.path
    });
    
    application.lastSaved = new Date();
    await application.save();
    
    res.json({
      message: 'Document uploaded',
      application
    });
  } catch (error) {
    next(error);
  }
};

// Generate PDF
exports.generatePDF = async (req, res, next) => {
  try {
    const { applicationId } = req.params;

    if (!isDatabaseConnected()) {
      const application = devDataStore.getApplication(applicationId, req.userId);
      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }

      const fileName = await generateApplicationPDF(application);

      return res.json({
        message: 'PDF generated successfully',
        fileName,
        downloadUrl: `/api/applications/${applicationId}/download/${fileName}`
      });
    }
    
    const application = await Application.findOne({
      _id: applicationId,
      userId: req.userId
    });
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    const fileName = await generateApplicationPDF(application);
    
    res.json({
      message: 'PDF generated successfully',
      fileName,
      downloadUrl: `/api/applications/${applicationId}/download/${fileName}`
    });
  } catch (error) {
    next(error);
  }
};

// Download PDF
exports.downloadPDF = async (req, res, next) => {
  try {
    const { applicationId, fileName: rawFileName } = req.params;
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    
    // Sanitize filename
    let fileName = rawFileName.trim().replace(/[^a-zA-Z0-9.-]/g, '_');
    let filePath = path.join(uploadsDir, fileName);
    
    console.log('Download request:', { applicationId, rawFileName, fileName, filePath });
    
    // Check direct file
    if (!fs.existsSync(filePath)) {
      console.log('Direct file not found, searching uploads...');
      const files = fs.readdirSync(uploadsDir);
      const matchingFiles = files.filter(f => 
        f.startsWith(`application-${applicationId}`) && f.endsWith('.pdf')
      );
      
      console.log('Matching files:', matchingFiles);
      
      if (matchingFiles.length > 0) {
        fileName = matchingFiles[0];
        filePath = path.join(uploadsDir, fileName);
        console.log('Found matching file:', fileName);
      } else {
        console.log('No matching PDF found. Available PDFs:', files.filter(f => f.endsWith('.pdf')).slice(0, 5));
        return res.status(404).json({ 
          message: 'PDF file not found', 
          requested: rawFileName, 
          path: filePath,
          suggestion: 'Try regenerating PDF' 
        });
      }
    }
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    
    res.download(filePath, fileName, (err) => {
      if (err) {
        console.error('Download error:', err);
        if (!res.headersSent) {
          next(err);
        }
      }
    });
  } catch (error) {
    console.error('Download catch error:', error);
    next(error);
  }
};

