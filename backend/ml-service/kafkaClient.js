// ml-service/kafkaClient.js
const { Kafka } = require('kafkajs');
const config = require('../config');

// Initialize Kafka client
const kafka = new Kafka({
    clientId: 'moveinsync-sentiment-app',
    brokers: config.KAFKA_BROKERS,
    retry: {
        initialRetryTime: 100,
        retries: 8
    }
});

// Create and connect Producer
const producer = kafka.producer();

// Create Consumer setup (used in sentimentConsumer.js)
const consumer = kafka.consumer({ groupId: config.KAFKA_GROUP_ID });

const connectProducer = async () => {
    await producer.connect();
    console.log('✅ Kafka Producer connected.');
};

const disconnectProducer = async () => {
    await producer.disconnect();
    console.log('🔌 Kafka Producer disconnected.');
};

// Export the producer instance and the necessary functions
module.exports = {
    kafkaProducer: {
        send: (topic, message) => producer.send({ topic, messages: [{ value: message }] }),
    },
    kafkaConsumer: consumer,
    connectProducer,
    disconnectProducer
};