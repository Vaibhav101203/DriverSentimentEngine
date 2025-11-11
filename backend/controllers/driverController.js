// controllers/driverController.js
const Driver = require('../models/Driver');
const Feedback = require('../models/Feedback');

// Configurable threshold (e.g., from config/index.js)
const ALERT_THRESHOLD = 2.5;

exports.getDriverAnalytics = async (req, res) => {
    const { type } = req.query; // e.g., ?type=alerts, ?type=overall

    try {
        let results;

        if (type === 'alerts') {
            // Fetch drivers whose score is below the threshold and have active alert status
            results = await Driver.find({ 
                averageScore: { $lt: ALERT_THRESHOLD },
                alertStatus: 'ALERT'
            }).select('driverId averageScore feedbackCount lastAlertTimestamp');
        } else {
            // Default: Overall performance (top/bottom drivers, general stats)
            results = await Driver.find({})
                .sort({ averageScore: type === 'low' ? 1 : -1 }) // Sort by score
                .limit(20)
                .select('driverId averageScore feedbackCount');
        }

        res.status(200).json({ data: results, alertThreshold: ALERT_THRESHOLD });

    } catch (error) {
        console.error('Error fetching driver analytics:', error);
        res.status(500).json({ message: 'Error retrieving analytics data.' });
    }
};

exports.getDriverPerformance = async (req, res) => {
    const { driverId } = req.params;

    try {
        // 1. Get current metrics
        const currentMetrics = await Driver.findOne({ driverId });
        if (!currentMetrics) {
            return res.status(404).json({ message: 'Driver not found.' });
        }

        // 2. Get historical scores for charting (only the processed, driver-related feedback)
        const history = await Feedback.find({ 
            entityId: driverId, 
            entityType: 'driver',
            isProcessed: true
        })
        .sort({ createdAt: 1 }) // Chronological order
        .select('score createdAt sentiment');

        res.status(200).json({
            currentMetrics,
            history: history
        });

    } catch (error) {
        console.error(`Error fetching performance for ${driverId}:`, error);
        res.status(500).json({ message: 'Error retrieving driver performance data.' });
    }
};