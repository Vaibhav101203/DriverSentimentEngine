// ml-service/sentimentConsumer.js
const { kafkaConsumer } = require('./kafkaClient');
const { processFeedback } = require('./sentimentProcessor');
const config = require('../config');

// Connect to MongoDB
require('mongoose').connect(config.MONGO_URI, { 
    useNewUrlParser: true, 
    useUnifiedTopology: true
}).then(() => {
    console.log('✅ MongoDB connected for Consumer Service.');
}).catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
});

const runConsumer = async () => {
    await kafkaConsumer.connect();
    console.log(`✅ Kafka Consumer connected and running on topic: ${config.KAFKA_TOPIC_FEEDBACK}`);

    await kafkaConsumer.subscribe({ topic: config.KAFKA_TOPIC_FEEDBACK, fromBeginning: false });

    await kafkaConsumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                const messageValue = message.value.toString();
                const data = JSON.parse(messageValue);
                
                if (data.entityId.startsWith('D-')) { // Only process driver-related events for metric update
                    await processFeedback(data);
                } else {
                    // For non-driver entities (trip, app, marshal), 
                    // a simpler classification/storage logic might apply here 
                    // or in a separate consumer group.
                    console.log(`[Info] Storing feedback for non-driver entity ${data.entityId}.`);
                }

            } catch (error) {
                console.error(`❌ Error processing Kafka message from ${topic}:${partition}:`, error);
                // Note: Implement proper dead-letter queue (DLQ) or retry logic in production
            }
        },
    });
};

module.exports = { runConsumer };

// Run the consumer service (in a separate process/container)
// runConsumer().catch(console.error);