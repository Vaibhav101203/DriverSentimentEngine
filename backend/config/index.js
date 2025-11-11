// config/index.js

// Load environment variables (e.g., from .env)
require('dotenv').config();

const config = {
    // --- Application ---
    PORT: process.env.PORT || 5000,
    JWT_SECRET: process.env.JWT_SECRET || 'your_default_jwt_secret',

    // --- MongoDB ---
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/moveinsync_sentiment',

    // --- Kafka ---
    KAFKA_BROKERS: process.env.KAFKA_BROKERS ? process.env.KAFKA_BROKERS.split(',') : ['localhost:9092'],
    KAFKA_TOPIC_FEEDBACK: 'feedback-stream',
    KAFKA_GROUP_ID: 'sentiment-engine-group',

    // --- Sentiment Engine Logic ---
    ALERT_THRESHOLD: 2.5, // Score below which an alert is triggered
    ALERT_DEBOUNCE_PERIOD_MS: 30 * 60 * 1000, // 30 minutes in milliseconds
    
    // Simple Rule-Based Scoring Map (from 5-point scale)
    SENTIMENT_SCORE_MAP: {
        'positive': 5.0,
        'neutral': 3.0,
        'negative': 1.0,
    },
    
    // --- Feature Flags (Configurable Entities) ---
    // These should ideally come from a configuration service or DB, but use env vars for simplicity
    FEATURE_FLAGS: {
        driver: process.env.FEATURE_FLAG_DRIVER === 'true',
        trip: process.env.FEATURE_FLAG_TRIP === 'true',
        app: process.env.FEATURE_FLAG_APP === 'true',
        marshal: process.env.FEATURE_FLAG_MARSHAL === 'true',
    }
};

module.exports = config;