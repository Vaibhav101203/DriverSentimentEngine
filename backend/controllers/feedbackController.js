// controllers/feedbackController.js
const Feedback = require('../models/Feedback');
const { kafkaProducer } = require('../ml-service/kafkaClient');
const { getFeatureFlag } = require('../utils/featureFlag');

exports.submitFeedback = async (req, res) => {
    const { entity_type, entity_id, feedback_text } = req.body;
    const userId = req.user._id;

    // Check feature flag before processing
    if (!getFeatureFlag(entity_type)) {
        return res.status(403).json({ message: `${entity_type} feedback is currently disabled.` });
    }

    try {
        // 1. Save raw feedback to MongoDB (Initial state: sentiment 'pending')
        const newFeedback = new Feedback({
            entityType: entity_type,
            entityId: entity_id,
            feedbackText: feedback_text,
            submittedBy: userId
        });
        const savedFeedback = await newFeedback.save();

        // 2. Publish to Kafka for asynchronous sentiment processing
        const message = {
            feedbackId: savedFeedback._id.toString(),
            entityId: entity_id,
            feedbackText: feedback_text,
            timestamp: Date.now()
        };

        await kafkaProducer.send({
            topic: 'feedback-stream',
            messages: [{ value: JSON.stringify(message) }],
        });

        res.status(202).json({ 
            message: 'Feedback accepted and queued for sentiment analysis.', 
            feedbackId: savedFeedback._id 
        });

    } catch (error) {
        console.error('Error submitting feedback:', error);
        res.status(500).json({ message: 'Internal server error during submission.' });
    }
};