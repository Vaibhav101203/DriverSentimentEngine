// routes/driverRoutes.js
const express = require('express');
const { getDriverAnalytics, getDriverPerformance } = require('../controllers/driverController');
const { protect, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Admin Dashboard - Overall analytics and alert list
// GET /api/v1/drivers/analytics?type=alerts
router.get('/analytics', protect, isAdmin, getDriverAnalytics);

// Admin Dashboard - Individual driver's score history
// GET /api/v1/drivers/D-101/performance
router.get('/:driverId/performance', protect, isAdmin, getDriverPerformance);

module.exports = router;