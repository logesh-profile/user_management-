const User       = require('../models/User.model');
const Role       = require('../models/Role.model');
const jwt        = require('jsonwebtoken');
const cloudinary = require('../config/cloudinary');
const { generateAccessToken, generateRefreshToken, setRefreshTokenCookie } = require('../utils/generateToken');

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_TIME_MINUTES   = 15;

// Helper — upload buffer to cloudinary
const uploadToCloudinary = (buffer, filename) => {
  return new Promise((resolve, reject) => {
    const ext        = filename.split('.').pop().toLowerCase();
    const public_id  = `resume_${Date.now()}`;
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder:        'user_resumes',
        resource_type: 'raw',
        public_id,
        format: ext,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

// ─── Register ─────────────────────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email already exists. Please login instead.' });
    }

    const userRole = await Role.findOne({ name: 'user' });
    if (!userRole) return res.status(500).json({ message: 'Default role not found. Run seed script.' });

    const ip     = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const device = req.headers['user-agent']?.substring(0, 100) || 'unknown';

    const user = await User.create({
      name, email, password,
      role:            userRole._id,
      authProvider:    'local',
      profileComplete: false,
      lastSeen:        new Date(),
      isOnline:        true,
      loginCount:      1,
      loginHistory:    [{ timestamp: new Date(), ip, device }],
    });

    const accessToken  = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshToken  = refreshToken;
    await user.save({ validateBeforeSave: false });

    setRefreshTokenCookie(res, refreshToken);
    res.status(201).json({
      success: true,
      accessToken,
      profileComplete: false,
      user: await user.populate('role', 'name permissions'),
    });
  } catch (error) { next(error); }
};

// ─── Login ────────────────────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const ip     = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const device = req.headers['user-agent']?.substring(0, 100) || 'unknown';

    const user = await User.findOne({ email })
      .select('+loginHistory +failedLoginAttempts +lockedUntil +refreshToken')
      .populate('role', 'name permissions');

    if (!user) {
      return res.status(404).json({ message: 'No account found with this email. Please sign up first.' });
    }
    if (user.authProvider === 'google' && !user.password) {
      return res.status(400).json({ message: 'This account uses Google Sign-In. Please login with Google.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Contact admin.' });
    }
    if (user.isLocked()) {
      const remaining = Math.ceil((user.lockedUntil - new Date()) / 60000);
      return res.status(423).json({ message: `Account locked. Try again in ${remaining} minute(s).` });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockedUntil = new Date(Date.now() + LOCK_TIME_MINUTES * 60 * 1000);
        await user.save({ validateBeforeSave: false });
        return res.status(423).json({ message: `Too many failed attempts. Account locked for ${LOCK_TIME_MINUTES} minutes.` });
      }
      await user.save({ validateBeforeSave: false });
      const remaining = MAX_FAILED_ATTEMPTS - user.failedLoginAttempts;
      return res.status(401).json({ message: `Incorrect password. ${remaining} attempt(s) remaining.` });
    }

    user.failedLoginAttempts = 0;
    user.lockedUntil         = null;
    user.lastSeen            = new Date();
    user.isOnline            = true;
    user.loginCount          = (user.loginCount || 0) + 1;
    user.loginHistory        = [{ timestamp: new Date(), ip, device }, ...(user.loginHistory || [])].slice(0, 10);

    const accessToken  = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshToken  = refreshToken;
    await user.save({ validateBeforeSave: false });

    setRefreshTokenCookie(res, refreshToken);
    res.json({ success: true, accessToken, profileComplete: user.profileComplete, user });
  } catch (error) { next(error); }
};

// ─── Google OAuth callback ────────────────────────────────────────────────────
const googleCallback = async (req, res) => {
  try {
    const { user, isNew } = req.user;
    const accessToken  = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    await User.findByIdAndUpdate(user._id, { refreshToken });
    setRefreshTokenCookie(res, refreshToken);
    const frontendURL = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(
      `${frontendURL}/auth/google/success?token=${accessToken}&profileComplete=${user.profileComplete}&isNew=${isNew}`
    );
  } catch (error) {
    res.redirect(`${process.env.FRONTEND_URL}/login?error=google_failed`);
  }
};

// ─── Complete Profile ─────────────────────────────────────────────────────────
const completeProfile = async (req, res, next) => {
  try {
    const { age, jobTitle, company, experience } = req.body;

    if (!age || !jobTitle || !company || experience === undefined || experience === '') {
      return res.status(400).json({ message: 'All fields are required: age, jobTitle, company, experience' });
    }

    const updateData = {
      age:             Number(age),
      jobTitle:        jobTitle.trim(),
      company:         company.trim(),
      experience:      Number(experience),
      profileComplete: true,
    };

    if (req.file) {
      // Upload buffer to cloudinary
      const result = await uploadToCloudinary(req.file.buffer, req.file.originalname);
      updateData.resume = {
        url:        result.secure_url,
        publicId:   result.public_id,
        filename:   req.file.originalname,
        uploadedAt: new Date(),
      };
    } else {
      const existingUser = await User.findById(req.user._id);
      if (!existingUser?.resume?.url) {
        return res.status(400).json({ message: 'Resume is required' });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id, updateData, { new: true, runValidators: true }
    ).populate('role', 'name permissions');

    res.json({ success: true, user, profileComplete: true });
  } catch (error) { next(error); }
};

// ─── Refresh Token ────────────────────────────────────────────────────────────
const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'No refresh token' });
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user    = await User.findById(decoded.id).select('+refreshToken');
    if (!user || user.refreshToken !== token) {
      return res.status(403).json({ message: 'Invalid refresh token' });
    }
    const newAccessToken  = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);
    user.refreshToken = newRefreshToken;
    user.lastSeen     = new Date();
    await user.save({ validateBeforeSave: false });
    setRefreshTokenCookie(res, newRefreshToken);
    res.json({ success: true, accessToken: newAccessToken });
  } catch (error) { next(error); }
};

// ─── Logout ───────────────────────────────────────────────────────────────────
const logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      refreshToken: null, isOnline: false, lastSeen: new Date(),
    });
    res.clearCookie('refreshToken');
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) { next(error); }
};

// ─── Get Me ───────────────────────────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { lastSeen: new Date(), isOnline: true });
    res.json({ success: true, user: req.user });
  } catch (error) { next(error); }
};

module.exports = { register, login, googleCallback, completeProfile, refreshToken, logout, getMe };