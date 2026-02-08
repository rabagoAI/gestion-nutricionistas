import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { motion } from 'framer-motion';

export default function Navbar() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="bg-white dark:bg-[#2D2D2D] border-b border-gray-200 dark:border-[#404040] px-6 py-4 sticky top-0 z-40"
        >
            <div className="flex items-center justify-between">
                <Link to="/dashboard" className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-light rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-xl">N</span>
                    </div>
                    <span className="text-xl font-bold text-gray-800 dark:text-white">
                        Gestor Nutricionistas
                    </span>
                </Link>

                <div className="flex items-center space-x-4">
                    <ThemeToggle />

                    {user && (
                        <>
                            <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700">
                                <User size={18} className="text-gray-600 dark:text-gray-300" />
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                                    {user.nombre}
                                </span>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleLogout}
                                className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-error hover:bg-red-700 text-white transition-colors"
                            >
                                <LogOut size={18} />
                                <span>Salir</span>
                            </motion.button>
                        </>
                    )}
                </div>
            </div>
        </motion.nav>
    );
}
