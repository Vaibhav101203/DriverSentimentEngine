// components/Layout.js
import React, { useContext } from 'react';
import NavMenu from './NavMenu';
import AuthContext from '../context/AuthContext'; // Assuming context is set up

export default function Layout({ children }) {
    const { user } = useContext(AuthContext);
    const isAdmin = user?.role === 'admin';
    
    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar/Navigation */}
            <div className="w-64 bg-gray-800 text-white shadow-2xl">
                <div className="p-6 text-2xl font-bold border-b border-gray-700 text-indigo-400">
                    Sentiment Engine
                </div>
                <NavMenu isAdmin={isAdmin} />
                <div className="p-4 text-xs text-gray-500 absolute bottom-0">
                    Logged in as: {user ? user.username : 'Guest'}
                </div>
            </div>

            {/* Main Content Area */}
            <main className="flex-1 p-8 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}