const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const loginHistorySchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  ip:        { type: String, default: 'unknown' },
  device:    { type: String, default: 'unknown' },
}, { _id: false });

const userSchema = new mongoose.Schema(
  {
    // ── Core ──────────────────────────────────────────────
    name:     { type: String, required: [true, 'Name is required'], trim: true },
    email:    { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
    password: { type: String, required: [true, 'Password is required'], minlength: 6 },
    role:     { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
    isActive: { type: Boolean, default: true },
    avatar:   { type: String, default: '' },
    refreshToken: { type: String, default: null, select: false },

    // ── Google OAuth ──────────────────────────────────────
    googleId:        { type: String, default: null },
    authProvider:    { type: String, enum: ['local', 'google'], default: 'local' },
    profileComplete: { type: Boolean, default: false },

    // ── Extended Profile (required after signup) ──────────
    age:        { type: Number, default: null, min: 16, max: 100 },
    jobTitle:   { type: String, default: '', trim: true },   // e.g. Developer, Designer
    company:    { type: String, default: '', trim: true },
    experience: { type: Number, default: null, min: 0, max: 60 }, // years
    resume: {
      url:       { type: String, default: '' },
      publicId:  { type: String, default: '' },
      filename:  { type: String, default: '' },
      uploadedAt:{ type: Date,   default: null },
    },

    // ── Activity Tracking ─────────────────────────────────
    lastSeen:     { type: Date,    default: null },
    isOnline:     { type: Boolean, default: false },
    loginCount:   { type: Number,  default: 0 },
    loginHistory: { type: [loginHistorySchema], default: [], select: false },

    // ── Security ──────────────────────────────────────────
    failedLoginAttempts: { type: Number,  default: 0, select: false },
    lockedUntil:         { type: Date,    default: null, select: false },
    emailVerified:       { type: Boolean, default: false },
    lastPasswordChange:  { type: Date,    default: null },
  },
  { timestamps: true }
);

// Hash password before save (skip for Google users with random password changes)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  this.lastPasswordChange = new Date();
  next();
});

// Compare passwords
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Check if account is locked
userSchema.methods.isLocked = function () {
  return this.lockedUntil && this.lockedUntil > new Date();
};

// Remove sensitive fields from JSON response
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.failedLoginAttempts;
  delete obj.lockedUntil;
  delete obj.googleId;
  return obj;
};

module.exports = mongoose.model('User', userSchema);