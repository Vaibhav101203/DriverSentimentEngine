// server.js
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const passport = require('passport');
const session = require('express-session'); // Required for Passport session management
const helmet = require('helmet'); // Security middleware
const cors = require('cors'); // CORS policy

// Load Configuration and Environment Variables
dotenv.config();
const config = require('./config');

// Initialize Express App
const app = express();

// --- 1. Database Connection (MongoDB/Mongoose) ---
const connectDB = async () => {
    try {
        await mongoose.connect(config.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            // useCreateIndex: true, // Deprecated in recent Mongoose versions
            // useFindAndModify: false // Deprecated in recent Mongoose versions
        });
        console.log('✅ MongoDB Connected successfully.');
    } catch (err) {
        console.error(`❌ MongoDB connection error: ${err.message}`);
        // Exit process with failure
        process.exit(1);
    }
};
connectDB();

// --- 2. Middleware Setup ---

// Security headers
app.use(helmet()); 

// Enable CORS for frontend communication
app.use(cors());

// Body parser to accept JSON data
app.use(express.json());

// Session setup (required by Passport for OAuth)
app.use(session({
    secret: config.JWT_SECRET, // Use the same secret for simplicity
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using HTTPS
}));

// Passport initialization
require('./config/passport')(passport); // Pass passport object to config file
app.use(passport.initialize());
app.use(passport.session());

// --- 3. Kafka Producer Initialization ---
const { connectProducer } = require('./ml-service/kafkaClient');
connectProducer().catch(err => console.error('❌ Failed to connect Kafka Producer:', err));

// --- 4. Routes ---
const authRoutes = require('./routes/authRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const driverRoutes = require('./routes/driverRoutes');

// Health Check Route
app.get('/', (req, res) => res.send('Driver Sentiment Engine API is running!'));

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/feedback', feedbackRoutes);
app.use('/api/v1/drivers', driverRoutes);

// --- 5. Start Kafka Consumer Service (Run in background or as a separate process) ---
// NOTE: For robust deployment (e.g., Docker/Kubernetes), the consumer 
// should run in a separate container/process. Here, we run it in the background.
const { runConsumer } = require('./ml-service/sentimentConsumer');
runConsumer().catch(err => console.error('❌ Failed to run Kafka Consumer:', err));


// --- 6. Start Server ---
const PORT = config.PORT;

const server = app.listen(
    PORT,
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`)
);

// Graceful shutdown on unhandled rejections
process.on('unhandledRejection', (err, promise) => {
    console.error(`Error: ${err.message}`);
    // Close server & exit process
    server.close(() => process.exit(1));
});