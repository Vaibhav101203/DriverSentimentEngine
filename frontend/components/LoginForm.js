// components/LoginForm.js
import { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import AuthContext from '../context/AuthContext';

export default function LoginForm() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login, loading, error } = useContext(AuthContext); // Assuming login function is in context

    const handleLocalLogin = (e) => {
        e.preventDefault();
        login(username, password);
    };
    
    // Google OAuth redirection trigger
    const handleGoogleLogin = () => {
        // Redirect to your backend's Google authentication endpoint
        window.location.href = 'http://localhost:5000/api/v1/auth/google';
    };

    return (
        <motion.div 
            className="max-w-md mx-auto p-8 bg-white shadow-2xl rounded-xl"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 100 }}
        >
            <h1 className="text-3xl font-bold mb-6 text-center text-indigo-700">Driver Sentiment Login</h1>
            
            {error && <p className="p-3 mb-4 text-red-700 bg-red-100 rounded">{error}</p>}

            <form onSubmit={handleLocalLogin} className="space-y-4">
                <input
                    type="text"
                    placeholder="Username (e.g., admin)"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    required
                />
                
                <motion.button
                    type="submit"
                    className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition duration-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={loading}
                >
                    {loading ? 'Logging in...' : 'Login'}
                </motion.button>
            </form>

            <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">OR</span>
                </div>
            </div>

            <motion.button
                onClick={handleGoogleLogin}
                className="w-full py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg shadow-sm hover:bg-gray-50 transition duration-200 flex items-center justify-center"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
            >
                <img src="/google-logo.png" alt="Google" className="w-5 h-5 mr-3" />
                Sign in with Google
            </motion.button>
        </motion.div>
    );
}