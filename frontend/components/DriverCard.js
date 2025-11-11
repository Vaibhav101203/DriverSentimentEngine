// components/DriverCard.js
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function DriverCard({ driver, isAlert }) {
    const statusColor = isAlert ? 'bg-red-100 border-red-500 text-red-800' : 'bg-green-100 border-green-500 text-green-800';
    const linkPath = `/dashboard/${driver.driverId}`;

    return (
        <Link href={linkPath} legacyBehavior>
            <motion.a
                className={`block p-4 rounded-lg border-2 shadow-md hover:shadow-xl transition duration-300 cursor-pointer ${statusColor}`}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
            >
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">{driver.driverId}</h3>
                    <span className={`text-sm font-semibold px-2 py-1 rounded-full ${isAlert ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                        {isAlert ? 'ALERT' : 'OK'}
                    </span>
                </div>
                <div className="mt-2">
                    <p className="text-4xl font-extrabold">{driver.averageScore.toFixed(2)}</p>
                    <p className="text-sm font-medium">Average Score (1-5)</p>
                </div>
                <p className="mt-3 text-sm text-gray-600">
                    Total Feedbacks: {driver.feedbackCount}
                </p>
            </motion.a>
        </Link>
    );
}