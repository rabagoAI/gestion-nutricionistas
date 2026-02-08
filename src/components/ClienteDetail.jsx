import { useContext, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ClienteContext } from '../context/ClienteContext';
import { SesionContext } from '../context/SesionContext';
import { ArrowLeft, Edit, Trash2, Plus, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDate, formatWeight, formatIMC, getIMCCategory, getIMCColor, calculateWeightProgress } from '../utils/formatters';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

export default function ClienteDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { getClienteById, getPesoHistorial, addPeso, deletePeso, deleteCliente } = useContext(ClienteContext);
    const { getSesionesByCliente } = useContext(SesionContext);

    const cliente = getClienteById(id);
    const pesoHistorial = getPesoHistorial(id);
    const sesiones = getSesionesByCliente(id);

    const [newPeso, setNewPeso] = useState('');
    const [newPesoFecha, setNewPesoFecha] = useState(new Date().toISOString().split('T')[0]);

    if (!cliente) {
        return (
            <div className="p-6">
                <p className="text-gray-500">Cliente no encontrado</p>
                <button onClick={() => navigate('/clientes')} className="btn btn-primary mt-4">
                    Volver a Clientes
                </button>
            </div>
        );
    }

    const handleAddPeso = (e) => {
        e.preventDefault();
        if (!newPeso || parseFloat(newPeso) < 20 || parseFloat(newPeso) > 300) {
            toast.error('Peso inválido');
            return;
        }
        addPeso(id, newPeso, newPesoFecha);
        toast.success('Peso registrado');
        setNewPeso('');
    };

    const handleDelete = () => {
        if (window.confirm(`¿Estás seguro de eliminar a ${cliente.nombre}?`)) {
            deleteCliente(id);
            toast.success('Cliente eliminado');
            navigate('/clientes');
        }
    };

    const progress = calculateWeightProgress(cliente.peso_inicial, cliente.peso_actual, cliente.peso_objetivo);

    const chartData = pesoHistorial.map(p => ({
        fecha: formatDate(p.fecha, 'dd/MM'),
        peso: p.peso,
    }));

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => navigate('/clientes')}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{cliente.nombre}</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Cliente desde {formatDate(cliente.fecha_inicio)}
                        </p>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <button className="btn btn-outline flex items-center space-x-2">
                        <Edit size={18} />
                        <span>Editar</span>
                    </button>
                    <button onClick={handleDelete} className="btn btn-danger flex items-center space-x-2">
                        <Trash2 size={18} />
                        <span>Eliminar</span>
                    </button>
                </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="card">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Peso Actual</p>
                    <p className="text-2xl font-bold text-gray-800 dark:text-white mt-2">
                        {formatWeight(cliente.peso_actual)}
                    </p>
                </div>
                <div className="card">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Peso Objetivo</p>
                    <p className="text-2xl font-bold text-gray-800 dark:text-white mt-2">
                        {cliente.peso_objetivo ? formatWeight(cliente.peso_objetivo) : 'N/A'}
                    </p>
                </div>
                <div className="card">
                    <p className="text-sm text-gray-600 dark:text-gray-400">IMC</p>
                    <p className={`text-2xl font-bold mt-2 text-${getIMCColor(cliente.imc)}-600`}>
                        {formatIMC(cliente.imc)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{getIMCCategory(cliente.imc)}</p>
                </div>
                <div className="card">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Progreso</p>
                    <p className="text-2xl font-bold text-primary mt-2">
                        {progress.toFixed(1)}%
                    </p>
                </div>
            </div>

            {/* Weight Chart */}
            <div className="card">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Evolución de Peso</h2>
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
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
                            <Line
                                type="monotone"
                                dataKey="peso"
                                stroke="#2E7D32"
                                strokeWidth={3}
                                dot={{ fill: '#2E7D32', r: 5 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="text-gray-500 text-center py-12">No hay datos de peso</p>
                )}
            </div>

            {/* Add Weight */}
            <div className="card">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Registrar Peso</h2>
                <form onSubmit={handleAddPeso} className="flex space-x-4">
                    <input
                        type="date"
                        value={newPesoFecha}
                        onChange={(e) => setNewPesoFecha(e.target.value)}
                        className="input"
                    />
                    <input
                        type="number"
                        step="0.1"
                        value={newPeso}
                        onChange={(e) => setNewPeso(e.target.value)}
                        placeholder="Peso (kg)"
                        className="input"
                    />
                    <button type="submit" className="btn btn-primary flex items-center space-x-2">
                        <Plus size={18} />
                        <span>Agregar</span>
                    </button>
                </form>
            </div>

            {/* Weight History */}
            <div className="card">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Historial de Peso</h2>
                {pesoHistorial.length > 0 ? (
                    <div className="space-y-2">
                        {pesoHistorial.slice().reverse().map(p => (
                            <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-800 dark:text-white">{formatWeight(p.peso)}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">{formatDate(p.fecha)}</p>
                                </div>
                                <button
                                    onClick={() => {
                                        deletePeso(p.id);
                                        toast.success('Peso eliminado');
                                    }}
                                    className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8">No hay registros de peso</p>
                )}
            </div>

            {/* Sessions */}
            <div className="card">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Sesiones</h2>
                {sesiones.length > 0 ? (
                    <div className="space-y-2">
                        {sesiones.slice(0, 5).map(sesion => (
                            <div key={sesion.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-800 dark:text-white">{sesion.tipo}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {formatDate(sesion.fecha)} - {sesion.hora}
                                    </p>
                                </div>
                                <span className={`badge ${sesion.completada ? 'badge-success' : 'badge-warning'}`}>
                                    {sesion.completada ? 'Completada' : 'Pendiente'}
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8">No hay sesiones registradas</p>
                )}
            </div>

            {/* Notes */}
            {cliente.notas && (
                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Notas</h2>
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{cliente.notas}</p>
                </div>
            )}
        </div>
    );
}
