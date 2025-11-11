// components/NavMenu.js
import Link from 'next/link';
import { motion } from 'framer-motion';

const navItems = [
    { name: 'Home/Login', path: '/', icon: '🏠' },
    { name: 'Submit Feedback', path: '/feedback', icon: '📝' },
    { name: 'Admin Dashboard', path: '/dashboard', icon: '📊', adminOnly: true },
    { name: 'About Us', path: '/about', icon: 'ℹ️' },
];

export default function NavMenu({ isAdmin }) {
    return (
        <nav className="p-4 space-y-2">
            {navItems.map((item, index) => {
                if (item.adminOnly && !isAdmin) return null;

                return (
                    <motion.div 
                        key={item.path}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="block"
                    >
                        <Link href={item.path} legacyBehavior>
                            <a className="flex items-center p-3 rounded-lg hover:bg-indigo-600 transition duration-150">
                                <span className="mr-3">{item.icon}</span>
                                {item.name}
                            </a>
                        </Link>
                    </motion.div>
                );
            })}
        </nav>
    );
}