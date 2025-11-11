// config/passport.js
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');
const config = require('./index');

module.exports = function(passport) {
    
    // Serialize user into the session (using user ID)
    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    // Deserialize user from the session
    passport.deserializeUser((id, done) => {
        User.findById(id, (err, user) => done(err, user));
    });

    // Google OAuth Strategy
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "/api/v1/auth/google/callback" // Must match the route
    },
    async (accessToken, refreshToken, profile, done) => {
        const email = profile.emails[0].value;
        const googleId = profile.id;

        try {
            let user = await User.findOne({ googleId });

            if (user) {
                // User already exists
                done(null, user);
            } else {
                // Register new user (set default role)
                user = await User.create({
                    username: profile.displayName.replace(/\s/g, '').toLowerCase() + '-' + googleId.slice(-4), // Simple username generator
                    googleId: googleId,
                    email: email,
                    role: 'employee' // Default role
                });
                done(null, user);
            }
        } catch (err) {
            console.error(err);
            done(err, null);
        }
    }));
};