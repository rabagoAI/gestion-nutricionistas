import { useContext } from 'react';
import { ClienteContext } from '../context/ClienteContext';
import { SesionContext } from '../context/SesionContext';
import { Users, Calendar, TrendingDown, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { formatDate, formatWeight } from '../utils/formatters';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
};

export default function Dashboard() {
    const { clientes, getActiveClientesCount, getAverageWeightProgress, pesoHistorial } = useContext(ClienteContext);
    const { getUpcomingSesiones, getCompletedSesionesCount, sesiones } = useContext(SesionContext);

    const activeClientes = getActiveClientesCount();
    const upcomingSesiones = getUpcomingSesiones();
    const avgProgress = getAverageWeightProgress();
    const completedSesiones = getCompletedSesionesCount();

    // Get inactive clients (no session in last 30 days)
    const getInactiveClients = () => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        return clientes.filter(cliente => {
            const clienteSesiones = sesiones.filter(s => s.cliente_id === cliente.id);
            if (clienteSesiones.length === 0) return true;

            const lastSesion = clienteSesiones.sort((a, b) => new Date(b.fecha) - new Date(a.fecha))[0];
            return new Date(lastSesion.fecha) < thirtyDaysAgo;
        });
    };

    const inactiveClients = getInactiveClients();

    // Sessions activity chart data (last 7 days)
    const getSessionsActivityData = () => {
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            last7Days.push(date.toISOString().split('T')[0]);
        }

        return last7Days.map(date => {
            const daySesiones = sesiones.filter(s => s.fecha === date);
            const completed = daySesiones.filter(s => s.completada).length;
            const pending = daySesiones.filter(s => !s.completada).length;

            return {
                fecha: formatDate(date, 'dd/MM'),
                completadas: completed,
                pendientes: pending,
            };
        });
    };

    const sessionsActivityData = getSessionsActivityData();

    // Client distribution by objective
    const getObjectiveData = () => {
        const objectives = {};
        clientes.forEach(cliente => {
            const obj = cliente.objetivo || 'Sin objetivo';
            objectives[obj] = (objectives[obj] || 0) + 1;
        });

        return Object.entries(objectives).map(([name, value]) => ({
            name,
            clientes: value,
        }));
    };

    const objectiveData = getObjectiveData();

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Resumen general de tu práctica nutricional
                </p>
            </motion.div>

            {/* Stats Cards */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
                {/* Active Clients */}
                <motion.div variants={itemVariants} className="card card-hover">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Clientes Activos</p>
                            <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                                {activeClientes}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Users className="text-primary" size={24} />
                        </div>
                    </div>
                </motion.div>

                {/* Upcoming Sessions */}
                <motion.div variants={itemVariants} className="card card-hover">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Próximas Sesiones</p>
                            <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                                {upcomingSesiones.length}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                            <Calendar className="text-secondary" size={24} />
                        </div>
                    </div>
                </motion.div>

                {/* Average Progress */}
                <motion.div variants={itemVariants} className="card card-hover">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Progreso Promedio</p>
                            <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                                {avgProgress.toFixed(1)}%
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                            <TrendingDown className="text-success" size={24} />
                        </div>
                    </div>
                </motion.div>

                {/* Completed Sessions */}
                <motion.div variants={itemVariants} className="card card-hover">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Sesiones Completadas</p>
                            <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                                {completedSesiones}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                            <Calendar className="text-warning" size={24} />
                        </div>
                    </div>
                </motion.div>
            </motion.div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sessions Activity Chart */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="card"
                >
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                        Actividad de Sesiones (Últimos 7 días)
                    </h2>
                    {sessionsActivityData.some(d => d.completadas > 0 || d.pendientes > 0) ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={sessionsActivityData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                                <XAxis dataKey="fecha" stroke="#6B7280" />
                                <YAxis stroke="#6B7280" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1F2937',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: '#fff',
                                    }}
                                />
                                <Bar dataKey="completadas" fill="#4CAF50" name="Completadas" radius={[8, 8, 0, 0]} />
                                <Bar dataKey="pendientes" fill="#FF9800" name="Pendientes" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400 text-center py-12">
                            No hay sesiones registradas en los últimos 7 días
                        </p>
                    )}
                </motion.div>

                {/* Clients by Objective */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="card"
                >
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                        Clientes por Objetivo
                    </h2>
                    {objectiveData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={objectiveData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                                <XAxis dataKey="name" stroke="#6B7280" />
                                <YAxis stroke="#6B7280" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1F2937',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: '#fff',
                                    }}
                                />
                                <Bar dataKey="clientes" fill="#1976D2" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400 text-center py-12">
                            No hay clientes registrados
                        </p>
                    )}
                </motion.div>
            </div>

            {/* Upcoming Sessions & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Upcoming Sessions */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="card"
                >
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                        Próximas Sesiones
                    </h2>
                    {upcomingSesiones.length > 0 ? (
                        <div className="space-y-3">
                            {upcomingSesiones.map(sesion => {
                                const cliente = clientes.find(c => c.id === sesion.cliente_id);
                                return (
                                    <div
                                        key={sesion.id}
                                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                                    >
                                        <div>
                                            <p className="font-medium text-gray-800 dark:text-white">
                                                {cliente?.nombre || 'Cliente desconocido'}
                                            </p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                {sesion.tipo}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-gray-800 dark:text-white">
                                                {formatDate(sesion.fecha)}
                                            </p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                {sesion.hora}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                            No hay sesiones próximas
                        </p>
                    )}
                </motion.div>

                {/* Inactive Clients Alert */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="card"
                >
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center">
                        <AlertCircle className="text-warning mr-2" size={24} />
                        Clientes Inactivos
                    </h2>
                    {inactiveClients.length > 0 ? (
                        <div className="space-y-3">
                            {inactiveClients.slice(0, 5).map(cliente => (
                                <div
                                    key={cliente.id}
                                    className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800"
                                >
                                    <div>
                                        <p className="font-medium text-gray-800 dark:text-white">
                                            {cliente.nombre}
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Sin sesión en más de 30 días
                                        </p>
                                    </div>
                                    <span className="badge badge-warning">Inactivo</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                            ¡Todos los clientes están activos! 🎉
                        </p>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
