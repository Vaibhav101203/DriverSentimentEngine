// pages/feedback.js
import { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import AnimatedPage from '../components/AnimatedPage';

const ENTITY_OPTIONS = [
    { type: 'driver', label: 'Driver (e.g., D-101)', enabled: true },
    { type: 'trip', label: 'Trip (e.g., T-54321)', enabled: false }, // Simulating a disabled flag
    { type: 'app', label: 'Mobile App', enabled: true },
    { type: 'marshal', label: 'Marshal Staff', enabled: false },
];

export default function FeedbackForm() {
    const [formData, setFormData] = useState({ entity_type: 'driver', entity_id: '', feedback_text: '' });
    const [status, setStatus] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('Submitting...');
        
        // Basic validation
        if (!formData.entity_id || !formData.feedback_text) {
             return setStatus('Error: Please fill all fields.');
        }

        try {
            const res = await api.post('/feedback', formData);
            setStatus(`Success! Feedback Queued. ID: ${res.data.feedbackId}`);
            setFormData({ ...formData, feedback_text: '' }); // Clear text area
        } catch (error) {
            setStatus(`Error: ${error.response?.data?.message || 'Failed to submit.'}`);
        }
    };

    const isEnabled = ENTITY_OPTIONS.find(opt => opt.type === formData.entity_type)?.enabled;

    return (
        <AnimatedPage>
            <div className="max-w-xl mx-auto p-6 bg-white shadow-xl rounded-lg">
                <h1 className="text-3xl font-bold mb-6 text-indigo-700">Submit Trip Feedback</h1>
                <p className="text-sm text-gray-500 mb-6">Your feedback is processed by our real-time sentiment engine.</p>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Entity Type</label>
                        <select
                            name="entity_type"
                            value={formData.entity_type}
                            onChange={(e) => setFormData({ ...formData, entity_type: e.target.value })}
                            className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            {ENTITY_OPTIONS.map(opt => (
                                <option key={opt.type} value={opt.type} disabled={!opt.enabled}>
                                    {opt.label} {!opt.enabled && "(Disabled)"}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Entity ID (e.g., Driver ID)</label>
                        <input
                            type="text"
                            name="entity_id"
                            value={formData.entity_id}
                            onChange={(e) => setFormData({ ...formData, entity_id: e.target.value.toUpperCase() })}
                            className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="D-101 or T-54321"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Feedback Text</label>
                        <textarea
                            name="feedback_text"
                            rows="4"
                            value={formData.feedback_text}
                            onChange={(e) => setFormData({ ...formData, feedback_text: e.target.value })}
                            className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="The driver was very polite and the car was clean."
                            required
                        />
                    </div>

                    <motion.button
                        type="submit"
                        className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white ${
                            isEnabled ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={!isEnabled}
                    >
                        Submit Feedback
                    </motion.button>
                </form>
                
                {status && (
                    <motion.p 
                        initial={{ opacity: 0, y: 10 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className={`mt-4 p-3 rounded ${status.startsWith('Success') ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}
                    >
                        {status}
                    </motion.p>
                )}
            </div>
        </AnimatedPage>
    );
}