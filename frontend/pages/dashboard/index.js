// pages/dashboard/index.js
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import AnimatedPage from '../../components/AnimatedPage';
import DriverCard from '../../components/DriverCard'; // Component for each driver in the list

export default function AdminDashboard() {
    const [alertDrivers, setAlertDrivers] = useState([]);
    const [overallPerformance, setOverallPerformance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [threshold, setThreshold] = useState(2.5);
    
    // In a real app, this should be guarded by AuthContext to ensure isAdmin

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Alert List
                const alertRes = await api.get('/drivers/analytics?type=alerts');
                setAlertDrivers(alertRes.data.data);
                setThreshold(alertRes.data.alertThreshold);

                // Fetch Top/Bottom Performance
                const overallRes = await api.get('/drivers/analytics?type=overall');
                setOverallPerformance(overallRes.data.data);
                
                setLoading(false);
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <AnimatedPage><div className="text-center p-8">Loading Analytics...</div></AnimatedPage>;

    return (
        <AnimatedPage>
            <h1 className="text-4xl font-extrabold mb-8 text-gray-800">
                📊 Sentiment Engine Dashboard
            </h1>

            {/* Alert Panel */}
            <motion.div 
                className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 shadow-lg"
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                <h2 className="text-2xl font-bold text-red-700 mb-2">🚨 Drivers Below Alert Threshold ({threshold})</h2>
                {alertDrivers.length === 0 ? (
                    <p className="text-red-600">No drivers currently in alert status. System running smoothly!</p>
                ) : (
                    <p className="text-red-600">Action Required: {alertDrivers.length} drivers need attention.</p>
                )}
            </motion.div>

            {/* Alert List */}
            <h2 className="text-2xl font-bold mb-4 text-gray-700">Alert Drivers List</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {alertDrivers.map((driver) => (
                    <DriverCard key={driver.driverId} driver={driver} isAlert={true} /> // Example component
                ))}
            </div>

            {/* Overall Performance (Top/Bottom) */}
            <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-700">Top 20 Drivers by Score</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {overallPerformance.map((driver) => (
                    <DriverCard key={driver.driverId} driver={driver} isAlert={driver.averageScore < threshold} />
                ))}
            </div>
            {/* The DriverCard component would link to the specific driver details page */}

        </AnimatedPage>
    );
}