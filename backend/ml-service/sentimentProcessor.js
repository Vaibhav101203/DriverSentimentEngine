// ml-service/sentimentProcessor.js
const Driver = require('../models/Driver');
const Feedback = require('../models/Feedback');
const config = require('../config');

// --- 1. CLASSIFICATION LOGIC ---
const classifySentiment = (text) => {
    // Simple, cost-efficient rule-based classification (as per prompt)
    const textLower = text.toLowerCase();
    
    const positiveKeywords = ["great", "excellent", "clean", "safe", "friendly", "fast", "polite", "awesome", "loved", "5/5"];
    const negativeKeywords = ["late", "rude", "dirty", "unsafe", "slow", "bad", "terrible", "smell", "wait", "1/5", "never again"];
    
    let posCount = positiveKeywords.filter(k => textLower.includes(k)).length;
    let negCount = negativeKeywords.filter(k => textLower.includes(k)).length;
    
    let sentiment;
    if (posCount > negCount && posCount > 0) {
        sentiment = 'positive';
    } else if (negCount > posCount && negCount > 0) {
        sentiment = 'negative';
    } else {
        sentiment = 'neutral';
    }
    
    let score = config.SENTIMENT_SCORE_MAP[sentiment];
    
    // Add small random variance to simulate real-world score noise
    score += (Math.random() * 0.4) - 0.2; 
    score = Math.round(Math.max(1.0, Math.min(5.0, score)) * 100) / 100; // Clamp and round
    
    return { sentiment, score };
};

// --- 2. ALERTING LOGIC ---
const checkAndTriggerAlert = async (driverId, currentMetrics) => {
    const { averageScore, lastAlertTimestamp } = currentMetrics;
    const currentTime = Date.now();
    const alertThreshold = config.ALERT_THRESHOLD;
    
    const isAlertable = (averageScore < alertThreshold);
    const isDebounced = (currentTime - lastAlertTimestamp) > config.ALERT_DEBOUNCE_PERIOD_MS;

    if (isAlertable && isDebounced) {
        // !!! Trigger Alert Action Here !!!
        console.log(`\n🚨 ALERT TRIGGERED for Driver ${driverId}! Score: ${averageScore.toFixed(2)}`);
        // In production: Send email, Slack message, or push to an Admin Notification Service
        
        // Update the driver model with new alert status and timestamp
        await Driver.updateOne(
            { driverId },
            { $set: { alertStatus: 'ALERT', lastAlertTimestamp: currentTime } }
        );
        return true;
    } else if (isAlertable && !isDebounced) {
        // Alert condition met, but suppressed due to debounce period
        console.log(`[Info] Alert condition met for Driver ${driverId} (${averageScore.toFixed(2)}), but suppressed.`);
        return false;
    } else if (!isAlertable && currentMetrics.alertStatus === 'ALERT') {
        // Clear alert if score is now OK
        await Driver.updateOne(
            { driverId },
            { $set: { alertStatus: 'OK' } }
        );
        console.log(`[Info] Alert cleared for Driver ${driverId}. Score: ${averageScore.toFixed(2)}.`);
    }
    return false;
};

// --- 3. CORE PROCESSING PIPELINE ---
exports.processFeedback = async ({ feedbackId, entityId, feedbackText }) => {
    
    // 1. Idempotency Check & Lock
    const feedbackRecord = await Feedback.findById(feedbackId);

    if (!feedbackRecord) {
        console.warn(`Feedback ID ${feedbackId} not found. Skipping.`);
        return;
    }
    if (feedbackRecord.isProcessed) {
        console.log(`Feedback ID ${feedbackId} already processed. Skipping.`);
        return;
    }

    // 2. Classify Sentiment
    const { sentiment, score } = classifySentiment(feedbackText);
    
    // 3. Update Driver Metrics Atomically (using MongoDB's findOneAndUpdate)
    const newMetrics = await Driver.findOneAndUpdate(
        { driverId: entityId },
        {
            $inc: { 
                totalScoreSum: score, // Increment sum
                feedbackCount: 1     // Increment count
            },
            $setOnInsert: { // Create if not exists
                driverId: entityId,
                alertStatus: 'OK',
                lastAlertTimestamp: 0
            }
        },
        { 
            new: true, 
            upsert: true,
            rawResult: true // Get the raw result for accurate calculation
        }
    );
    
    const doc = newMetrics.value;

    // Calculate the new average score
    const newAverageScore = doc.totalScoreSum / doc.feedbackCount;
    
    // Save the new average score back and mark feedback as processed
    await Driver.updateOne(
        { driverId: entityId },
        { $set: { averageScore: Math.round(newAverageScore * 100) / 100 } }
    );
    
    // 4. Update the Feedback Record (mark as processed)
    await Feedback.updateOne(
        { _id: feedbackId },
        { $set: { sentiment, score, isProcessed: true } }
    );
    
    // 5. Check for Alert Condition
    const updatedDriverMetrics = await Driver.findOne({ driverId: entityId });
    await checkAndTriggerAlert(entityId, updatedDriverMetrics);

    console.log(`[Processed] Driver ${entityId} | Avg Score: ${updatedDriverMetrics.averageScore.toFixed(2)} | Sentiment: ${sentiment}`);
};