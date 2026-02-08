import { useContext, useState } from 'react';
import { SesionContext } from '../context/SesionContext';
import { ClienteContext } from '../context/ClienteContext';
import { Plus, Calendar, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function Sesiones() {
    const { sesiones, createSesion, deleteSesion, completeSesion } = useContext(SesionContext);
    const { clientes, addPeso } = useContext(ClienteContext);
    const [showForm, setShowForm] = useState(false);
    const [showCompleteModal, setShowCompleteModal] = useState(false);
    const [selectedSesion, setSelectedSesion] = useState(null);
    const [completeData, setCompleteData] = useState({
        peso: '',
        notas: '',
    });
    const [formData, setFormData] = useState({
        cliente_id: '',
        fecha: new Date().toISOString().split('T')[0],
        hora: '10:00',
        tipo: 'consulta inicial',
        duracion: 60,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.cliente_id) {
            toast.error('Selecciona un cliente');
            return;
        }
        createSesion(formData);
        toast.success('Sesión creada');
        setShowForm(false);
        setFormData({
            cliente_id: '',
            fecha: new Date().toISOString().split('T')[0],
            hora: '10:00',
            tipo: 'consulta inicial',
            duracion: 60,
        });
    };

    const handleOpenCompleteModal = (sesion) => {
        setSelectedSesion(sesion);
        setShowCompleteModal(true);
        setCompleteData({ peso: '', notas: '' });
    };

    const handleCompleteSubmit = (e) => {
        e.preventDefault();

        // Register weight if provided
        if (completeData.peso && selectedSesion) {
            const pesoNum = parseFloat(completeData.peso);
            if (pesoNum >= 20 && pesoNum <= 300) {
                addPeso(selectedSesion.cliente_id, completeData.peso, selectedSesion.fecha);
            }
        }

        // Complete session with notes
        completeSesion(
            selectedSesion.id,
            completeData.notas,
            completeData.peso ? parseFloat(completeData.peso) : null
        );

        toast.success('Sesión completada');
        setShowCompleteModal(false);
        setSelectedSesion(null);
        setCompleteData({ peso: '', notas: '' });
    };

    const sortedSesiones = [...sesiones].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Sesiones</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Gestiona las sesiones con tus clientes</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowForm(!showForm)}
                    className="btn btn-primary flex items-center space-x-2"
                >
                    <Plus size={20} />
                    <span>Nueva Sesión</span>
                </motion.button>
            </div>

            {showForm && (
                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Nueva Sesión</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="label">Cliente *</label>
                            <select
                                value={formData.cliente_id}
                                onChange={(e) => setFormData({ ...formData, cliente_id: e.target.value })}
                                className="input"
                                required
                            >
                                <option value="">Seleccionar cliente</option>
                                {clientes.map(c => (
                                    <option key={c.id} value={c.id}>{c.nombre}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="label">Tipo *</label>
                            <select
                                value={formData.tipo}
                                onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                                className="input"
                            >
                                <option value="consulta inicial">Consulta Inicial</option>
                                <option value="seguimiento">Seguimiento</option>
                                <option value="evaluación">Evaluación</option>
                            </select>
                        </div>
                        <div>
                            <label className="label">Fecha *</label>
                            <input
                                type="date"
                                value={formData.fecha}
                                onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                                className="input"
                                required
                            />
                        </div>
                        <div>
                            <label className="label">Hora *</label>
                            <input
                                type="time"
                                value={formData.hora}
                                onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
                                className="input"
                                required
                            />
                        </div>
                        <div className="md:col-span-2 flex justify-end space-x-2">
                            <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">
                                Cancelar
                            </button>
                            <button type="submit" className="btn btn-primary">
                                Crear Sesión
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card">
                {sortedSesiones.length > 0 ? (
                    <div className="space-y-3">
                        {sortedSesiones.map(sesion => {
                            const cliente = clientes.find(c => c.id === sesion.cliente_id);
                            return (
                                <div key={sesion.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <div className="flex items-center space-x-4 flex-1">
                                        <Calendar className={sesion.completada ? 'text-success' : 'text-warning'} size={24} />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-800 dark:text-white">
                                                {cliente?.nombre || 'Cliente desconocido'}
                                            </p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                {sesion.tipo} - {formatDate(sesion.fecha)} a las {sesion.hora}
                                            </p>
                                            {sesion.completada && sesion.notas && (
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 italic">
                                                    "{sesion.notas.substring(0, 50)}{sesion.notas.length > 50 ? '...' : ''}"
                                                </p>
                                            )}
                                            {sesion.completada && sesion.peso_registrado && (
                                                <p className="text-xs text-primary font-medium mt-1">
                                                    Peso registrado: {sesion.peso_registrado} kg
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className={`badge ${sesion.completada ? 'badge-success' : 'badge-warning'}`}>
                                            {sesion.completada ? 'Completada' : 'Pendiente'}
                                        </span>
                                        {!sesion.completada && (
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleOpenCompleteModal(sesion)}
                                                className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                                                title="Completar sesión"
                                            >
                                                <Check size={18} />
                                            </motion.button>
                                        )}
                                        <motion.button
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => {
                                                deleteSesion(sesion.id);
                                                toast.success('Sesión eliminada');
                                            }}
                                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                            title="Eliminar sesión"
                                        >
                                            <X size={18} />
                                        </motion.button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-12">No hay sesiones registradas</p>
                )}
            </div>

            {/* Complete Session Modal */}
            <AnimatePresence>
                {showCompleteModal && selectedSesion && (
                    <div className="modal-overlay" onClick={() => setShowCompleteModal(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                            className="modal-content max-w-lg"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-[#404040]">
                                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                                    Completar Sesión
                                </h2>
                                <button
                                    onClick={() => setShowCompleteModal(false)}
                                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleCompleteSubmit} className="p-6 space-y-4">
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                                    <p className="text-sm text-blue-800 dark:text-blue-200">
                                        <strong>Cliente:</strong> {clientes.find(c => c.id === selectedSesion.cliente_id)?.nombre}
                                    </p>
                                    <p className="text-sm text-blue-800 dark:text-blue-200">
                                        <strong>Fecha:</strong> {formatDate(selectedSesion.fecha)} a las {selectedSesion.hora}
                                    </p>
                                    <p className="text-sm text-blue-800 dark:text-blue-200">
                                        <strong>Tipo:</strong> {selectedSesion.tipo}
                                    </p>
                                </div>

                                {/* Weight */}
                                <div>
                                    <label className="label">Peso del Cliente (kg)</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={completeData.peso}
                                        onChange={(e) => setCompleteData({ ...completeData, peso: e.target.value })}
                                        className="input"
                                        placeholder="Ej: 85.5"
                                        min="20"
                                        max="300"
                                    />
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Opcional. Se registrará automáticamente en el historial del cliente.
                                    </p>
                                </div>

                                {/* Notes */}
                                <div>
                                    <label className="label">Notas de la Sesión</label>
                                    <textarea
                                        value={completeData.notas}
                                        onChange={(e) => setCompleteData({ ...completeData, notas: e.target.value })}
                                        className="input"
                                        rows="4"
                                        placeholder="Observaciones, progreso, recomendaciones, etc."
                                    />
                                </div>

                                {/* Buttons */}
                                <div className="flex justify-end space-x-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowCompleteModal(false)}
                                        className="btn btn-outline"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary flex items-center space-x-2"
                                    >
                                        <Check size={18} />
                                        <span>Completar Sesión</span>
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
