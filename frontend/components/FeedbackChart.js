// components/FeedbackChart.js
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Data needs to be formatted for Recharts: { time: '...', score: X.X }
const formatData = (history) => history.map(item => ({
    time: new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: item.score,
}));

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="p-2 bg-white border border-gray-300 rounded shadow-md text-sm">
                <p className="font-bold">{label}</p>
                <p>Score: {payload[0].value.toFixed(2)}</p>
            </div>
        );
    }
    return null;
};

export default function FeedbackChart({ data }) {
    const chartData = formatData(data);
    
    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart
                data={chartData}
                margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="time" stroke="#555" />
                <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} stroke="#555" />
                <Tooltip content={<CustomTooltip />} />
                <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#4F46E5" 
                    strokeWidth={2} 
                    dot={{ r: 4 }} 
                    activeDot={{ r: 6 }} 
                />
                {/* Alert Threshold Line */}
                <Line type="monotone" dataKey="threshold" stroke="#F87171" strokeDasharray="5 5" dot={false} />
                
            </LineChart>
        </ResponsiveContainer>
    );
}