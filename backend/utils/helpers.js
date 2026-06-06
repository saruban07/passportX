const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

const generateApplicationId = () => {
  const timestamp = Date.now().toString().slice(-10); // Last 10 digits
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `PASSP-${timestamp}-${random}`;
};

const generateBookingId = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `BOOK-${timestamp}-${random}`.substring(0, 16);
};

module.exports = {
  generateToken,
  generateApplicationId,
  generateBookingId
};
