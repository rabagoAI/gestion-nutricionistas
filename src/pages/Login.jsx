import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, isAuthenticated } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (isAuthenticated()) {
            navigate('/dashboard');
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Simulate API delay
        setTimeout(() => {
            const result = login(email, password);

            if (result.success) {
                toast.success('¡Bienvenido!');
                navigate('/dashboard');
            } else {
                toast.error(result.error);
            }

            setLoading(false);
        }, 500);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary via-primary-light to-secondary flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md"
            >
                <div className="bg-white dark:bg-[#2D2D2D] rounded-2xl shadow-2xl p-8">
                    {/* Logo */}
                    <div className="flex justify-center mb-8">
                        <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary-light rounded-2xl flex items-center justify-center shadow-lg">
                            <span className="text-white font-bold text-4xl">N</span>
                        </div>
                    </div>

                    {/* Title */}
                    <h1 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-2">
                        Gestor Nutricionistas
                    </h1>
                    <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
                        Inicia sesión para continuar
                    </p>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email */}
                        <div>
                            <label className="label">
                                <Mail size={16} className="inline mr-2" />
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input"
                                placeholder="nutricionista@test.com"
                                required
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="label">
                                <Lock size={16} className="inline mr-2" />
                                Contraseña
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input"
                                placeholder="••••••"
                                required
                            />
                        </div>

                        {/* Submit Button */}
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={loading}
                            className="w-full btn btn-primary py-3 text-lg flex items-center justify-center space-x-2"
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <>
                                    <LogIn size={20} />
                                    <span>Iniciar Sesión</span>
                                </>
                            )}
                        </motion.button>
                    </form>

                    {/* Demo credentials */}
                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <p className="text-sm text-blue-800 dark:text-blue-200 font-medium mb-2">
                            Credenciales de prueba:
                        </p>
                        <p className="text-xs text-blue-700 dark:text-blue-300">
                            Email: <span className="font-mono">nutricionista@test.com</span>
                        </p>
                        <p className="text-xs text-blue-700 dark:text-blue-300">
                            Contraseña: <span className="font-mono">demo123</span>
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-white mt-6 text-sm">
                    © 2024 Gestor Nutricionistas. Sistema de gestión profesional.
                </p>
            </motion.div>
        </div>
    );
}
