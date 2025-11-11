// routes/feedbackRoutes.js
const express = require('express');
const { submitFeedback } = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Route to submit new feedback (requires employee login)
router.post('/', protect, submitFeedback);

module.exports = router;