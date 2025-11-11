// routes/authRoutes.js
const express = require('express');
const passport = require('passport');
const { loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// --- 1. Local Login Route ---
router.post('/login', loginUser);

// --- 2. Protected Route Example ---
router.get('/me', protect, getMe);

// --- 3. Google OAuth Routes (using Passport.js) ---

// @route GET /api/v1/auth/google
// Step 1: Redirect user to Google for authentication
router.get('/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

// @route GET /api/v1/auth/google/callback
// Step 2: Google redirects back to this URI
router.get('/google/callback',
    passport.authenticate('google', { failureRedirect: '/login-fail' }),
    (req, res) => {
        // Successful authentication, redirect or send token.
        // req.user contains the user object (populated by passport)
        
        // Generate JWT token for Express/API use
        const token = generateToken(req.user._id);

        // In a real application, you'd redirect to the frontend with the token
        // e.g., res.redirect(`http://frontend-app/dashboard?token=${token}`);
        
        res.status(200).json({
            message: 'Google login successful',
            token: token,
            user: {
                _id: req.user._id,
                username: req.user.username,
                role: req.user.role
            }
        });
    }
);

// Helper function (must be imported or defined here for Google callback logic)
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

module.exports = router;