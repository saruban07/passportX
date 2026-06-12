const mongoose = require('mongoose');
const User = require('../models/User');
const { generateToken } = require('../utils/helpers');
const devAuthStore = require('../utils/devAuthStore');

const isDatabaseConnected = () => mongoose.connection.readyState === 1;

// Sign Up
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    
    // Validate input
    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    if (!isDatabaseConnected()) {
      const user = await devAuthStore.createUser({ name, email, password, phone });
      const token = generateToken(user._id);

      return res.status(201).json({
        message: 'User created successfully',
        token,
        user
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    
    // Create new user
    const user = new User({ name, email, password, phone });
    await user.save();
    
    // Generate token
    const token = generateToken(user._id);
    
    res.status(201).json({
      message: 'User created successfully',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

// Login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    if (!isDatabaseConnected()) {
      await devAuthStore.seedDemoUser();
      const user = await devAuthStore.validateLogin({ email, password });
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const token = generateToken(user._id);

      return res.json({
        message: 'Login successful',
        token,
        user
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Generate token
    const token = generateToken(user._id);
    
    res.json({
      message: 'Login successful',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

// Get Current User
exports.getMe = async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      const user = devAuthStore.findById(req.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      return res.json(user);
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user.toJSON());
  } catch (error) {
    next(error);
  }
};
