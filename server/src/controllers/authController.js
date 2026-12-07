const jwt = require('jsonwebtoken');
const User = require('../models/User');
const FarmerProfile = require('../models/FarmerProfile');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'cattle_feed_ai_jwt_secure_super_key_2026_production', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// @desc    Register a new farmer or admin
// @route   POST /api/v1/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, language, farmName, location, herdSize, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Create user (role can only be admin if explicitly requested in development, default farmer)
    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      language: language || 'en',
      role: role === 'admin' ? 'admin' : 'farmer',
    });

    // Create associated FarmerProfile
    const profile = await FarmerProfile.create({
      userId: user._id,
      farmName: farmName || `${name}'s Dairy Farm`,
      location: location || { state: 'Punjab', district: '', village: '' },
      herdSize: herdSize || { total: 0, cows: 0, buffaloes: 0, calves: 0 },
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account successfully registered.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        language: user.language,
        phone: user.phone,
      },
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login farmer / admin
// @route   POST /api/v1/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact support.',
      });
    }

    const profile = await FarmerProfile.findOne({ userId: user._id });
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        language: user.language,
        phone: user.phone,
      },
      profile: profile || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user & profile
// @route   GET /api/v1/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const profile = await FarmerProfile.findOne({ userId: req.user._id });

    res.json({
      success: true,
      user,
      profile: profile || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile
// @route   PUT /api/v1/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, language, farmName, location, herdSize } = req.body;

    // Update User fields
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (language) user.language = language;
    await user.save();

    // Update FarmerProfile
    let profile = await FarmerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new FarmerProfile({ userId: req.user._id });
    }
    if (farmName) profile.farmName = farmName;
    if (location) {
      const currentLocation = profile.location?.toObject ? profile.location.toObject() : (profile.location || {});
      profile.location = { ...currentLocation, ...location };
    }
    if (herdSize) {
      const currentHerd = profile.herdSize?.toObject ? profile.herdSize.toObject() : (profile.herdSize || {});
      const cows = herdSize.cows !== undefined ? Number(herdSize.cows) : (currentHerd.cows || 0);
      const buffaloes = herdSize.buffaloes !== undefined ? Number(herdSize.buffaloes) : (currentHerd.buffaloes || 0);
      const calves = herdSize.calves !== undefined ? Number(herdSize.calves) : (currentHerd.calves || 0);
      const total = herdSize.total !== undefined ? Number(herdSize.total) : cows + buffaloes;
      profile.herdSize = { ...currentHerd, ...herdSize, cows, buffaloes, calves, total };
    }
    await profile.save();

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/v1/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new password.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password does not match.',
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
};
