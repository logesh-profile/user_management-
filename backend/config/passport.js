const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User.model');
const Role = require('../models/Role.model');

passport.use(
  new GoogleStrategy(
    {
      clientID:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:  process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email  = profile.emails?.[0]?.value;
        const avatar = profile.photos?.[0]?.value;

        if (!email) return done(new Error('No email from Google'), null);

        // Check if user already exists
        let user = await User.findOne({ email }).populate('role', 'name permissions');

        if (user) {
          // Existing user — update google info and last seen
          user.googleId    = profile.id;
          user.avatar      = user.avatar || avatar;
          user.lastSeen    = new Date();
          user.isOnline    = true;
          user.loginCount  = (user.loginCount || 0) + 1;
          await user.save({ validateBeforeSave: false });
          return done(null, { user, isNew: false });
        }

        // New user via Google — create with incomplete profile flag
        const userRole = await Role.findOne({ name: 'user' });
        if (!userRole) return done(new Error('Default role not found'), null);

        user = await User.create({
          name:             profile.displayName || email.split('@')[0],
          email,
          password:         Math.random().toString(36).slice(-12) + 'Aa1!', // random strong password
          googleId:         profile.id,
          avatar,
          role:             userRole._id,
          emailVerified:    true,
          profileComplete:  false,
          lastSeen:         new Date(),
          isOnline:         true,
          loginCount:       1,
        });

        await user.populate('role', 'name permissions');
        return done(null, { user, isNew: true });
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

module.exports = passport;