// controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper function to generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d', // Token expires in 30 days
    });
};

/**
 * @desc    Authenticate user & get token (Local Login)
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
exports.loginUser = async (req, res) => {
    const { username, password } = req.body;

    // 1. Find the user by username
    const user = await User.findOne({ username });

    // 2. Check if user exists and password matches
    if (user && (await user.matchPassword(password))) {
        res.json({
            _id: user._id,
            username: user.username,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
};

/**
 * @desc    Get current logged in user details
 * @route   GET /api/v1/auth/me
 * @access  Private (Protected)
 */
exports.getMe = (req, res) => {
    // req.user is populated by the protect middleware
    res.send(req.user);
};

// --- Google OAuth Callbacks Handled by Passport.js in authRoutes ---