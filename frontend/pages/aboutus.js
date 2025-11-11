// pages/about.js
import { motion } from 'framer-motion';
import AnimatedPage from '../components/AnimatedPage';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15,
        },
    },
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
};

export default function AboutUs() {
    return (
        <AnimatedPage>
            <motion.div 
                className="max-w-4xl mx-auto p-6 bg-white shadow-2xl rounded-xl"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <h1 className="text-4xl font-extrabold mb-6 text-purple-700">About the Driver Sentiment Engine 💜</h1>

                <motion.section variants={itemVariants} className="mb-8">
                    <h2 className="text-2xl font-semibold mb-3 border-b pb-1 text-gray-800">Our Mission</h2>
                    <p className="text-lg text-gray-600">
                        MoveInSync's core mission is to ensure the highest standards of safety and comfort for all employees during transit. The Driver Sentiment Engine is a crucial tool in this effort, allowing us to move from reactive complaint handling to **proactive driver management** and intervention.
                    </p>
                </motion.section>

                <motion.section variants={itemVariants} className="mb-8">
                    <h2 className="text-2xl font-semibold mb-3 border-b pb-1 text-gray-800">Technology Stack</h2>
                    <ul className="list-disc list-inside space-y-2 text-gray-600">
                        <li>**Backend:** Node.js (Express) with real-time data streaming via **Kafka** for resilience and performance.</li>
                        <li>**Database:** MongoDB for flexible, high-speed storage of driver metrics and feedback logs.</li>
                        <li>**Frontend:** Next.js for server-rendered speed, enhanced with **Framer Motion** for a smooth user experience.</li>
                        <li>**Analytics:** **Recharts JS** for clear, actionable visualization of performance trends.</li>
                    </ul>
                </motion.section>

                <motion.section variants={itemVariants} className="mb-8">
                    <h2 className="text-2xl font-semibold mb-3 border-b pb-1 text-gray-800">How It Works</h2>
                    <p className="text-gray-600">
                        Feedback submitted by employees is instantly queued. A dedicated Kafka Consumer (ML Service) performs sentiment analysis and atomically updates the driver's rolling average score in the database. If the score crosses a critical threshold, a system alert is triggered immediately, allowing the operations team to address the issue before customer satisfaction drops significantly.
                    </p>
                </motion.section>
            </motion.div>
        </AnimatedPage>
    );
}