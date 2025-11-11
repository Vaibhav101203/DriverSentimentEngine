// models/Driver.js
const mongoose = require('mongoose');

const DriverSchema = new mongoose.Schema({
    driverId: {
        type: String,
        required: true,
        unique: true
    },
    // Metrics updated atomically by the Kafka Consumer (ML Service)
    totalScoreSum: {
        type: Number,
        default: 0.0
    },
    feedbackCount: {
        type: Number,
        default: 0
    },
    averageScore: {
        type: Number,
        default: 3.0, // Neutral start
        min: 1.0,
        max: 5.0
    },
    alertStatus: {
        type: String,
        enum: ['OK', 'ALERT'],
        default: 'OK'
    },
    lastAlertTimestamp: {
        type: Number, // Unix timestamp (in seconds/ms)
        default: 0
    }
}, { timestamps: true });

module.exports = mongoose.model('Driver', DriverSchema);