import { useState, useContext } from 'react';
import { ClienteContext } from '../context/ClienteContext';
import { Search, Plus, Edit, Trash2, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDate, formatWeight, getInitials } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';
import ClienteForm from '../components/ClienteForm';
import toast from 'react-hot-toast';

export default function Clientes() {
    const {
        getFilteredClientes,
        searchTerm,
        setSearchTerm,
        filterStatus,
        setFilterStatus,
        filterObjetivo,
        setFilterObjetivo,
        deleteCliente,
    } = useContext(ClienteContext);

    const [showForm, setShowForm] = useState(false);
    const [editingCliente, setEditingCliente] = useState(null);
    const navigate = useNavigate();

    const clientes = getFilteredClientes();

    const handleDelete = (id, nombre) => {
        if (window.confirm(`¿Estás seguro de eliminar a ${nombre}?`)) {
            deleteCliente(id);
            toast.success('Cliente eliminado');
        }
    };

    const handleEdit = (cliente) => {
        setEditingCliente(cliente);
        setShowForm(true);
    };

    const handleAdd = () => {
        setEditingCliente(null);
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
        setEditingCliente(null);
    };

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Clientes</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Gestiona tus clientes y su información
                    </p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAdd}
                    className="btn btn-primary flex items-center space-x-2"
                >
                    <Plus size={20} />
                    <span>Nuevo Cliente</span>
                </motion.button>
            </div>

            {/* Filters */}
            <div className="card">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Buscar por nombre o email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input pl-10"
                        />
                    </div>

                    {/* Status Filter */}
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="input"
                    >
                        <option value="all">Todos los estados</option>
                        <option value="activo">Activo</option>
                        <option value="inactivo">Inactivo</option>
                        <option value="suspendido">Suspendido</option>
                    </select>

                    {/* Objetivo Filter */}
                    <select
                        value={filterObjetivo}
                        onChange={(e) => setFilterObjetivo(e.target.value)}
                        className="input"
                    >
                        <option value="all">Todos los objetivos</option>
                        <option value="Perder peso">Perder peso</option>
                        <option value="Ganar masa muscular">Ganar masa muscular</option>
                        <option value="Mantenimiento">Mantenimiento</option>
                        <option value="Mejorar salud">Mejorar salud</option>
                    </select>
                </div>
            </div>

            {/* Clients Table */}
            <div className="card overflow-hidden">
                {clientes.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Cliente</th>
                                    <th>Email</th>
                                    <th>Teléfono</th>
                                    <th>Peso Actual</th>
                                    <th>Objetivo</th>
                                    <th>Estado</th>
                                    <th>Fecha Inicio</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {clientes.map((cliente) => (
                                    <motion.tr
                                        key={cliente.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        onClick={() => navigate(`/clientes/${cliente.id}`)}
                                    >
                                        <td>
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-semibold">
                                                    {getInitials(cliente.nombre)}
                                                </div>
                                                <span className="font-medium">{cliente.nombre}</span>
                                            </div>
                                        </td>
                                        <td>{cliente.email}</td>
                                        <td>{cliente.telefono}</td>
                                        <td>{formatWeight(cliente.peso_actual)}</td>
                                        <td>{cliente.objetivo}</td>
                                        <td>
                                            <span
                                                className={`badge ${cliente.estado === 'activo'
                                                        ? 'badge-success'
                                                        : cliente.estado === 'inactivo'
                                                            ? 'badge-warning'
                                                            : 'badge-error'
                                                    }`}
                                            >
                                                {cliente.estado}
                                            </span>
                                        </td>
                                        <td>{formatDate(cliente.fecha_inicio)}</td>
                                        <td>
                                            <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => navigate(`/clientes/${cliente.id}`)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                                                    title="Ver detalle"
                                                >
                                                    <Eye size={18} />
                                                </motion.button>
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => handleEdit(cliente)}
                                                    className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                                                    title="Editar"
                                                >
                                                    <Edit size={18} />
                                                </motion.button>
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => handleDelete(cliente.id, cliente.nombre)}
                                                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 size={18} />
                                                </motion.button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-gray-500 dark:text-gray-400 text-lg">
                            No se encontraron clientes
                        </p>
                        <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
                            Intenta ajustar los filtros o agrega un nuevo cliente
                        </p>
                    </div>
                )}
            </div>

            {/* Form Modal */}
            {showForm && (
                <ClienteForm
                    cliente={editingCliente}
                    onClose={handleFormClose}
                />
            )}
        </div>
    );
}
