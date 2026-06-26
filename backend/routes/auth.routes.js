const express  = require('express');
const router   = express.Router();
const passport = require('../config/passport');
const { body, validationResult } = require('express-validator');
const {
  register, login, googleCallback,
  completeProfile, refreshToken, logout, getMe
} = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const upload      = require('../middleware/upload');

// ── Validation middleware ─────────────────────────────────────────────────────
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleValidation,
];

const validateLogin = [
  body('email').isEmail().withMessage('Enter a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidation,
];

// ── Local Auth ────────────────────────────────────────────────────────────────
router.post('/register', validateRegister, register);
router.post('/login',    validateLogin,    login);
router.post('/refresh',  refreshToken);
router.post('/logout',   protect, logout);
router.get('/me',        protect, getMe);

// ── Google OAuth ──────────────────────────────────────────────────────────────
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);

router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/login?error=google_failed` }),
  googleCallback
);

// ── Complete Profile (after signup/google) ────────────────────────────────────
// upload.single('resume') handles the file, then completeProfile runs
router.post('/complete-profile', protect, upload.single('resume'), completeProfile);

module.exports = router;