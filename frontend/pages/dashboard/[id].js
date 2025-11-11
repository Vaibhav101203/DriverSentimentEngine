// pages/dashboard/[id].js
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import AnimatedPage from '../../components/AnimatedPage';
import FeedbackChart from '../../components/FeedbackChart'; // Uses Recharts

export default function DriverDetails() {
    const router = useRouter();
    const { id: driverId } = router.query;
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!driverId) return;

        const fetchData = async () => {
            try {
                const res = await api.get(`/drivers/${driverId}/performance`);
                setData(res.data);
                setLoading(false);
            } catch (error) {
                console.error(`Failed to fetch details for ${driverId}:`, error);
                setData(null);
                setLoading(false);
            }
        };
        fetchData();
    }, [driverId]);

    if (loading) return <AnimatedPage><div className="text-center p-8">Loading Driver Details...</div></AnimatedPage>;
    if (!data) return <AnimatedPage><div className="text-center p-8 text-red-500">Driver not found or access denied.</div></AnimatedPage>;

    const { currentMetrics, history } = data;

    return (
        <AnimatedPage>
            <h1 className="text-4xl font-extrabold mb-6 text-indigo-700">Driver {driverId} Performance</h1>

            {/* Metrics Panel */}
            <motion.div 
                className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ staggerChildren: 0.1 }}
            >
                {/* Metric Card 1: Average Score */}
                <motion.div 
                    className={`p-6 rounded-lg shadow-xl text-white ${currentMetrics.averageScore < 2.5 ? 'bg-red-500' : 'bg-green-500'}`}
                    whileHover={{ scale: 1.05 }}
                >
                    <p className="text-sm font-semibold">Average Score</p>
                    <p className="text-4xl font-bold">{currentMetrics.averageScore.toFixed(2)}</p>
                </motion.div>

                {/* Metric Card 2: Feedback Count */}
                <motion.div className="p-6 rounded-lg shadow-xl bg-blue-500 text-white" whileHover={{ scale: 1.05 }}>
                    <p className="text-sm font-semibold">Total Feedback</p>
                    <p className="text-4xl font-bold">{currentMetrics.feedbackCount}</p>
                </motion.div>

                {/* Metric Card 3: Alert Status */}
                <motion.div className={`p-6 rounded-lg shadow-xl text-white ${currentMetrics.alertStatus === 'ALERT' ? 'bg-red-700' : 'bg-gray-500'}`} whileHover={{ scale: 1.05 }}>
                    <p className="text-sm font-semibold">Current Status</p>
                    <p className="text-3xl font-bold">{currentMetrics.alertStatus}</p>
                </motion.div>
            </motion.div>

            {/* Historical Chart (Recharts) */}
            <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-700">Historical Performance Trend</h2>
            <div className="p-4 bg-white shadow-lg rounded-lg">
                <FeedbackChart data={history} />
            </div>

            {/* Raw Feedback Log (Overall Feedbacks utilization) */}
            <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-700">Recent Feedback Log</h2>
            <ul className="space-y-3">
                {history.slice(-5).reverse().map((f, index) => (
                    <motion.li 
                        key={index} 
                        className={`p-3 border-l-4 rounded shadow-sm ${f.sentiment === 'negative' ? 'border-red-500 bg-red-50' : f.sentiment === 'positive' ? 'border-green-500 bg-green-50' : 'border-gray-400 bg-gray-50'}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                    >
                        <span className="font-semibold">{f.sentiment.toUpperCase()} ({f.score})</span>: "{f.feedbackText}" 
                        <span className="block text-xs text-gray-500 mt-1">Submitted: {new Date(f.createdAt).toLocaleDateString()}</span>
                    </motion.li>
                ))}
            </ul>

        </AnimatedPage>
    );
}