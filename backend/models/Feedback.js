// models/Feedback.js
const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
    entityType: {
        type: String,
        enum: ['driver', 'trip', 'app', 'marshal'],
        required: true
    },
    entityId: {
        type: String,
        required: true,
        index: true
    },
    feedbackText: {
        type: String,
        required: true
    },
    // Results updated by Kafka Consumer
    sentiment: {
        type: String,
        enum: ['positive', 'neutral', 'negative', 'pending'],
        default: 'pending'
    },
    score: {
        type: Number,
        min: 1.0,
        max: 5.0
    },
    isProcessed: { // Idempotency check for the Kafka Consumer
        type: Boolean,
        default: false
    },
    submittedBy: { // Link to the User who submitted it
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

module.exports = mongoose.model('Feedback', FeedbackSchema);