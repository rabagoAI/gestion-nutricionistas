import { useContext, useState } from 'react';
import { ClienteContext } from '../context/ClienteContext';
import { SesionContext } from '../context/SesionContext';
import { Download, Users, Calendar, TrendingDown, TrendingUp, ArrowLeft, Activity, Target, Scale } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { exportData } from '../utils/localStorage';
import { formatDate, formatIMC } from '../utils/formatters';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import toast from 'react-hot-toast';

export default function Reportes() {
    const { clientes, getActiveClientesCount, getAverageWeightProgress, getPesoHistorial } = useContext(ClienteContext);
    const { sesiones, getCompletedSesionesCount, getSesionesByCliente } = useContext(SesionContext);
    const [selectedCliente, setSelectedCliente] = useState(null);

    const activeClientes = getActiveClientesCount();
    const avgProgress = getAverageWeightProgress();
    const completedSesiones = getCompletedSesionesCount();
    const totalSesiones = sesiones.length;

    const handleExport = () => {
        exportData();
        toast.success('Datos exportados');
    };

    const getClienteProgress = (cliente) => {
        if (!cliente.peso_objetivo) return 0;
        const totalToLose = cliente.peso_inicial - cliente.peso_objetivo;
        const lostSoFar = cliente.peso_inicial - cliente.peso_actual;
        return totalToLose !== 0 ? (lostSoFar / totalToLose) * 100 : 0;
    };

    const getClienteSesiones = (clienteId) => {
        return getSesionesByCliente(clienteId);
    };

    // Individual Client Dashboard
    if (selectedCliente) {
        const pesoHistorial = getPesoHistorial(selectedCliente.id);
        const clienteSesiones = getClienteSesiones(selectedCliente.id);
        const progress = getClienteProgress(selectedCliente);
        const completedClienteSesiones = clienteSesiones.filter(s => s.completada).length;

        // Prepare weight chart data
        const weightChartData = pesoHistorial
            .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
            .map(p => ({
                fecha: formatDate(p.fecha),
                peso: p.peso,
            }));

        // Sessions by month
        const sesionesData = clienteSesiones.reduce((acc, sesion) => {
            const month = new Date(sesion.fecha).toLocaleDateString('es-ES', { month: 'short' });
            const existing = acc.find(item => item.mes === month);
            if (existing) {
                existing.total += 1;
                if (sesion.completada) existing.completadas += 1;
            } else {
                acc.push({ mes: month, total: 1, completadas: sesion.completada ? 1 : 0 });
            }
            return acc;
        }, []);

        return (
            <div className="p-6 space-y-6">
                {/* Back Button */}
                <button
                    onClick={() => setSelectedCliente(null)}
                    className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-primary transition-colors"
                >
                    <ArrowLeft size={20} />
                    <span>Volver a Reportes</span>
                </button>

                {/* Client Header */}
                <div className="card">
                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{selectedCliente.nombre}</h1>
                            <p className="text-gray-600 dark:text-gray-400 mt-1">{selectedCliente.email}</p>
                            <div className="flex items-center space-x-4 mt-3">
                                <span className="badge badge-info">{selectedCliente.objetivo}</span>
                                <span className="badge badge-success">{selectedCliente.estado}</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-600 dark:text-gray-400">Cliente desde</p>
                            <p className="text-lg font-bold text-gray-800 dark:text-white">
                                {formatDate(selectedCliente.fecha_inicio || selectedCliente.creado_en)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Peso Actual</p>
                                <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{selectedCliente.peso_actual}kg</p>
                            </div>
                            <Scale className="text-primary" size={32} />
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Objetivo</p>
                                <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                                    {selectedCliente.peso_objetivo || '-'}kg
                                </p>
                            </div>
                            <Target className="text-success" size={32} />
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Progreso</p>
                                <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{progress.toFixed(1)}%</p>
                            </div>
                            {progress >= 0 ? (
                                <TrendingDown className="text-warning" size={32} />
                            ) : (
                                <TrendingUp className="text-error" size={32} />
                            )}
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Sesiones</p>
                                <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                                    {completedClienteSesiones}/{clienteSesiones.length}
                                </p>
                            </div>
                            <Calendar className="text-secondary" size={32} />
                        </div>
                    </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Weight Progress Chart */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Evolución de Peso</h2>
                        {weightChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={250}>
                                <LineChart data={weightChartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                                    <XAxis dataKey="fecha" stroke="#888" />
                                    <YAxis stroke="#888" />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#2D2D2D',
                                            border: '1px solid #404040',
                                            borderRadius: '8px',
                                        }}
                                    />
                                    <Line type="monotone" dataKey="peso" stroke="#2E7D32" strokeWidth={2} dot={{ fill: '#2E7D32' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <p className="text-gray-500 text-center py-12">No hay datos de peso registrados</p>
                        )}
                    </div>

                    {/* Sessions Chart */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Sesiones por Mes</h2>
                        {sesionesData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={sesionesData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                                    <XAxis dataKey="mes" stroke="#888" />
                                    <YAxis stroke="#888" />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#2D2D2D',
                                            border: '1px solid #404040',
                                            borderRadius: '8px',
                                        }}
                                    />
                                    <Bar dataKey="total" fill="#1976D2" name="Total" />
                                    <Bar dataKey="completadas" fill="#4CAF50" name="Completadas" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <p className="text-gray-500 text-center py-12">No hay sesiones registradas</p>
                        )}
                    </div>
                </div>

                {/* Detailed Info */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Weight Details */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Detalles de Peso</h2>
                        <div className="space-y-3">
                            <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <span className="text-gray-600 dark:text-gray-400">Peso Inicial</span>
                                <span className="font-bold text-gray-800 dark:text-white">{selectedCliente.peso_inicial} kg</span>
                            </div>
                            <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <span className="text-gray-600 dark:text-gray-400">Peso Actual</span>
                                <span className="font-bold text-gray-800 dark:text-white">{selectedCliente.peso_actual} kg</span>
                            </div>
                            <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <span className="text-gray-600 dark:text-gray-400">Peso Objetivo</span>
                                <span className="font-bold text-gray-800 dark:text-white">
                                    {selectedCliente.peso_objetivo || 'No definido'} {selectedCliente.peso_objetivo && 'kg'}
                                </span>
                            </div>
                            <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <span className="text-gray-600 dark:text-gray-400">Peso Perdido/Ganado</span>
                                <span className={`font-bold ${selectedCliente.peso_inicial - selectedCliente.peso_actual > 0 ? 'text-success' : 'text-error'}`}>
                                    {(selectedCliente.peso_inicial - selectedCliente.peso_actual).toFixed(1)} kg
                                </span>
                            </div>
                            <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <span className="text-gray-600 dark:text-gray-400">IMC Actual</span>
                                <span className="font-bold text-gray-800 dark:text-white">
                                    {selectedCliente.imc?.toFixed(1) || '-'} ({formatIMC(selectedCliente.imc)})
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Recent Sessions */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Últimas Sesiones</h2>
                        <div className="space-y-2">
                            {clienteSesiones.slice(0, 5).map(sesion => (
                                <div key={sesion.id} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-gray-800 dark:text-white">{sesion.tipo}</p>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">{formatDate(sesion.fecha)}</p>
                                        </div>
                                        <span className={`badge ${sesion.completada ? 'badge-success' : 'badge-warning'}`}>
                                            {sesion.completada ? 'Completada' : 'Pendiente'}
                                        </span>
                                    </div>
                                    {sesion.notas && (
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 italic">"{sesion.notas}"</p>
                                    )}
                                </div>
                            ))}
                            {clienteSesiones.length === 0 && (
                                <p className="text-gray-500 text-center py-8">No hay sesiones registradas</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Main Reports View with Client Cards
    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Reportes</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Estadísticas y progreso de tus clientes</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleExport}
                    className="btn btn-primary flex items-center space-x-2"
                >
                    <Download size={20} />
                    <span>Exportar Datos</span>
                </motion.button>
            </div>

            {/* Global Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="card">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Total Clientes</p>
                            <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{clientes.length}</p>
                        </div>
                        <Users className="text-primary" size={32} />
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Clientes Activos</p>
                            <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{activeClientes}</p>
                        </div>
                        <Users className="text-success" size={32} />
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Progreso Promedio</p>
                            <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{avgProgress.toFixed(1)}%</p>
                        </div>
                        <Activity className="text-warning" size={32} />
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Tasa Completitud</p>
                            <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                                {totalSesiones > 0 ? ((completedSesiones / totalSesiones) * 100).toFixed(1) : 0}%
                            </p>
                        </div>
                        <Calendar className="text-secondary" size={32} />
                    </div>
                </div>
            </div>

            {/* Client Cards */}
            <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Clientes</h2>
                {clientes.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {clientes.map((cliente, index) => {
                            const progress = getClienteProgress(cliente);
                            const clienteSesiones = getClienteSesiones(cliente.id);
                            const completedCount = clienteSesiones.filter(s => s.completada).length;

                            return (
                                <motion.div
                                    key={cliente.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    whileHover={{ y: -5 }}
                                    onClick={() => setSelectedCliente(cliente)}
                                    className="card card-hover cursor-pointer"
                                >
                                    {/* Header */}
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{cliente.nombre}</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">{cliente.email}</p>
                                        </div>
                                        <span className={`badge ${cliente.estado === 'activo' ? 'badge-success' : 'badge-warning'}`}>
                                            {cliente.estado}
                                        </span>
                                    </div>

                                    {/* Stats */}
                                    <div className="grid grid-cols-2 gap-3 mb-4">
                                        <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Peso Actual</p>
                                            <p className="text-lg font-bold text-gray-800 dark:text-white">{cliente.peso_actual}kg</p>
                                        </div>
                                        <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Objetivo</p>
                                            <p className="text-lg font-bold text-gray-800 dark:text-white">
                                                {cliente.peso_objetivo || '-'}kg
                                            </p>
                                        </div>
                                        <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Progreso</p>
                                            <p className="text-lg font-bold text-primary">{progress.toFixed(1)}%</p>
                                        </div>
                                        <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                                            <p className="text-xs text-gray-600 dark:text-gray-400">Sesiones</p>
                                            <p className="text-lg font-bold text-gray-800 dark:text-white">
                                                {completedCount}/{clienteSesiones.length}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    {cliente.peso_objetivo && (
                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs text-gray-600 dark:text-gray-400">Progreso hacia objetivo</span>
                                                <span className="text-xs font-bold text-primary">{progress.toFixed(1)}%</span>
                                            </div>
                                            <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                                                <div
                                                    className="bg-primary h-2 rounded-full transition-all"
                                                    style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Objective Badge */}
                                    <div className="mt-4">
                                        <span className="badge badge-info text-xs">{cliente.objetivo}</span>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="card text-center py-12">
                        <p className="text-gray-500 dark:text-gray-400">No hay clientes registrados</p>
                    </div>
                )}
            </div>
        </div>
    );
}
