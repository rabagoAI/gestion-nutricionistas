import { useContext, useState } from 'react';
import { SesionContext } from '../context/SesionContext';
import { ClienteContext } from '../context/ClienteContext';
import { Plus, Utensils, Trash2, UserPlus, Users, TrendingDown, TrendingUp, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

// Predefined diet templates
const DIET_TEMPLATES = [
    {
        nombre: 'Pérdida de Peso',
        descripcion: 'Dieta hipocalórica diseñada para perder peso de forma saludable y sostenible',
        objetivo: 'Perder peso',
        calorias_objetivo: 1600,
        proteina_g: 120,
        carbohidratos_g: 150,
        grasas_g: 50,
        icon: TrendingDown,
        color: 'bg-red-500',
        colorLight: 'bg-red-50 dark:bg-red-900/20',
        colorBorder: 'border-red-200 dark:border-red-800',
    },
    {
        nombre: 'Ganancia Muscular',
        descripcion: 'Dieta hipercalórica rica en proteínas para aumentar masa muscular',
        objetivo: 'Ganar músculo',
        calorias_objetivo: 2800,
        proteina_g: 180,
        carbohidratos_g: 320,
        grasas_g: 85,
        icon: TrendingUp,
        color: 'bg-blue-500',
        colorLight: 'bg-blue-50 dark:bg-blue-900/20',
        colorBorder: 'border-blue-200 dark:border-blue-800',
    },
    {
        nombre: 'Mantenimiento',
        descripcion: 'Dieta equilibrada para mantener el peso actual y estilo de vida saludable',
        objetivo: 'Mantener peso',
        calorias_objetivo: 2200,
        proteina_g: 140,
        carbohidratos_g: 250,
        grasas_g: 70,
        icon: Activity,
        color: 'bg-green-500',
        colorLight: 'bg-green-50 dark:bg-green-900/20',
        colorBorder: 'border-green-200 dark:border-green-800',
    },
    {
        nombre: 'Definición',
        descripcion: 'Dieta moderada en calorías para reducir grasa manteniendo músculo',
        objetivo: 'Perder peso',
        calorias_objetivo: 1900,
        proteina_g: 160,
        carbohidratos_g: 180,
        grasas_g: 55,
        icon: Activity,
        color: 'bg-purple-500',
        colorLight: 'bg-purple-50 dark:bg-purple-900/20',
        colorBorder: 'border-purple-200 dark:border-purple-800',
    },
    {
        nombre: 'Volumen Limpio',
        descripcion: 'Dieta alta en calorías con alimentos de calidad para ganar músculo sin exceso de grasa',
        objetivo: 'Ganar músculo',
        calorias_objetivo: 2600,
        proteina_g: 170,
        carbohidratos_g: 300,
        grasas_g: 75,
        icon: TrendingUp,
        color: 'bg-indigo-500',
        colorLight: 'bg-indigo-50 dark:bg-indigo-900/20',
        colorBorder: 'border-indigo-200 dark:border-indigo-800',
    },
    {
        nombre: 'Bajo en Carbohidratos',
        descripcion: 'Dieta baja en carbohidratos y alta en proteínas y grasas saludables',
        objetivo: 'Perder peso',
        calorias_objetivo: 1700,
        proteina_g: 130,
        carbohidratos_g: 80,
        grasas_g: 95,
        icon: TrendingDown,
        color: 'bg-orange-500',
        colorLight: 'bg-orange-50 dark:bg-orange-900/20',
        colorBorder: 'border-orange-200 dark:border-orange-800',
    },
];

export default function Planes() {
    const { planes, createPlan, deletePlan } = useContext(SesionContext);
    const { clientes, updateCliente } = useContext(ClienteContext);
    const [showForm, setShowForm] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [selectedClients, setSelectedClients] = useState([]);
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        objetivo: '',
        calorias_objetivo: '',
        proteina_g: '',
        carbohidratos_g: '',
        grasas_g: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        createPlan({
            ...formData,
            calorias_objetivo: parseInt(formData.calorias_objetivo),
            proteina_g: parseInt(formData.proteina_g),
            carbohidratos_g: parseInt(formData.carbohidratos_g),
            grasas_g: parseInt(formData.grasas_g),
        });
        toast.success('Plan personalizado creado');
        setShowForm(false);
        setFormData({
            nombre: '',
            descripcion: '',
            objetivo: '',
            calorias_objetivo: '',
            proteina_g: '',
            carbohidratos_g: '',
            grasas_g: '',
        });
    };

    const handleUseTemplate = (template) => {
        setFormData({
            nombre: template.nombre,
            descripcion: template.descripcion,
            objetivo: template.objetivo,
            calorias_objetivo: template.calorias_objetivo.toString(),
            proteina_g: template.proteina_g.toString(),
            carbohidratos_g: template.carbohidratos_g.toString(),
            grasas_g: template.grasas_g.toString(),
        });
        setShowForm(true);
        toast.success('Plantilla cargada. Puedes personalizarla antes de guardar.');
    };

    const handleOpenAssignModal = (template) => {
        setSelectedTemplate(template);
        setSelectedClients([]);
        setShowAssignModal(true);
    };

    const toggleClientSelection = (clienteId) => {
        setSelectedClients(prev =>
            prev.includes(clienteId)
                ? prev.filter(id => id !== clienteId)
                : [...prev, clienteId]
        );
    };

    const handleAssignToClients = () => {
        if (selectedClients.length === 0) {
            toast.error('Selecciona al menos un cliente');
            return;
        }

        // Create the plan
        const newPlan = createPlan({
            nombre: selectedTemplate.nombre,
            descripcion: selectedTemplate.descripcion,
            objetivo: selectedTemplate.objetivo,
            calorias_objetivo: selectedTemplate.calorias_objetivo,
            proteina_g: selectedTemplate.proteina_g,
            carbohidratos_g: selectedTemplate.carbohidratos_g,
            grasas_g: selectedTemplate.grasas_g,
        });

        // Assign to selected clients
        selectedClients.forEach(clienteId => {
            updateCliente(clienteId, { plan_id: newPlan.id });
        });

        toast.success(`Dieta "${selectedTemplate.nombre}" asignada a ${selectedClients.length} cliente(s)`);
        setShowAssignModal(false);
        setSelectedTemplate(null);
        setSelectedClients([]);
    };

    // Get clients assigned to each plan
    const getClientsForPlan = (planId) => {
        return clientes.filter(c => c.plan_id === planId);
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Planes de Comidas</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Dietas predefinidas y planes personalizados</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowForm(!showForm)}
                    className="btn btn-primary flex items-center space-x-2"
                >
                    <Plus size={20} />
                    <span>Plan Personalizado</span>
                </motion.button>
            </div>

            {/* Custom Plan Form */}
            {showForm && (
                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Crear Plan Personalizado</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="label">Nombre del Plan *</label>
                                <input
                                    type="text"
                                    value={formData.nombre}
                                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                    className="input"
                                    placeholder="Ej: Plan personalizado para Juan"
                                    required
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="label">Descripción</label>
                                <textarea
                                    value={formData.descripcion}
                                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                                    className="input"
                                    rows="2"
                                    placeholder="Descripción del plan..."
                                />
                            </div>
                            <div>
                                <label className="label">Objetivo</label>
                                <select
                                    value={formData.objetivo}
                                    onChange={(e) => setFormData({ ...formData, objetivo: e.target.value })}
                                    className="input"
                                >
                                    <option value="">Seleccionar objetivo</option>
                                    <option value="Perder peso">Perder peso</option>
                                    <option value="Ganar músculo">Ganar músculo</option>
                                    <option value="Mantener peso">Mantener peso</option>
                                    <option value="Mejorar salud">Mejorar salud</option>
                                </select>
                            </div>
                            <div>
                                <label className="label">Calorías Objetivo *</label>
                                <input
                                    type="number"
                                    value={formData.calorias_objetivo}
                                    onChange={(e) => setFormData({ ...formData, calorias_objetivo: e.target.value })}
                                    className="input"
                                    placeholder="1800"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Proteína (g) *</label>
                                <input
                                    type="number"
                                    value={formData.proteina_g}
                                    onChange={(e) => setFormData({ ...formData, proteina_g: e.target.value })}
                                    className="input"
                                    placeholder="120"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Carbohidratos (g) *</label>
                                <input
                                    type="number"
                                    value={formData.carbohidratos_g}
                                    onChange={(e) => setFormData({ ...formData, carbohidratos_g: e.target.value })}
                                    className="input"
                                    placeholder="180"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Grasas (g) *</label>
                                <input
                                    type="number"
                                    value={formData.grasas_g}
                                    onChange={(e) => setFormData({ ...formData, grasas_g: e.target.value })}
                                    className="input"
                                    placeholder="60"
                                    required
                                />
                            </div>
                        </div>
                        <div className="flex justify-end space-x-2">
                            <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">
                                Cancelar
                            </button>
                            <button type="submit" className="btn btn-primary">
                                Crear Plan
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Predefined Diet Templates */}
            <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Dietas Predefinidas</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {DIET_TEMPLATES.map((template, index) => {
                        const Icon = template.icon;
                        return (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ y: -5 }}
                                className={`card card-hover border-2 ${template.colorBorder}`}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`w-12 h-12 ${template.colorLight} rounded-lg flex items-center justify-center`}>
                                        <Icon className={template.color.replace('bg-', 'text-')} size={24} />
                                    </div>
                                    <span className={`badge ${template.colorLight} ${template.color.replace('bg-', 'text-')} border ${template.colorBorder}`}>
                                        {template.objetivo}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{template.nombre}</h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 min-h-[40px]">{template.descripcion}</p>

                                {/* Macros */}
                                <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">
                                        <p className="text-gray-600 dark:text-gray-400 text-xs">Calorías</p>
                                        <p className="font-bold text-gray-800 dark:text-white">{template.calorias_objetivo}</p>
                                    </div>
                                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">
                                        <p className="text-gray-600 dark:text-gray-400 text-xs">Proteína</p>
                                        <p className="font-bold text-gray-800 dark:text-white">{template.proteina_g}g</p>
                                    </div>
                                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">
                                        <p className="text-gray-600 dark:text-gray-400 text-xs">Carbos</p>
                                        <p className="font-bold text-gray-800 dark:text-white">{template.carbohidratos_g}g</p>
                                    </div>
                                    <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">
                                        <p className="text-gray-600 dark:text-gray-400 text-xs">Grasas</p>
                                        <p className="font-bold text-gray-800 dark:text-white">{template.grasas_g}g</p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => handleOpenAssignModal(template)}
                                        className="flex-1 btn btn-primary text-sm py-2 flex items-center justify-center space-x-1"
                                    >
                                        <UserPlus size={16} />
                                        <span>Asignar</span>
                                    </button>
                                    <button
                                        onClick={() => handleUseTemplate(template)}
                                        className="flex-1 btn btn-outline text-sm py-2"
                                    >
                                        Personalizar
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* Custom Plans */}
            {planes.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Planes Personalizados</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {planes.map(plan => {
                            const assignedClients = getClientsForPlan(plan.id);
                            return (
                                <motion.div
                                    key={plan.id}
                                    whileHover={{ y: -5 }}
                                    className="card card-hover"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                                            <Utensils className="text-primary" size={24} />
                                        </div>
                                        <button
                                            onClick={() => {
                                                deletePlan(plan.id);
                                                toast.success('Plan eliminado');
                                            }}
                                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{plan.nombre}</h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{plan.descripcion}</p>

                                    {/* Assigned Clients */}
                                    {assignedClients.length > 0 && (
                                        <div className="mb-4 p-2 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                            <div className="flex items-center space-x-2 text-sm text-blue-800 dark:text-blue-200">
                                                <Users size={16} />
                                                <span>{assignedClients.length} cliente(s) asignado(s)</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">
                                            <p className="text-gray-600 dark:text-gray-400">Calorías</p>
                                            <p className="font-bold text-gray-800 dark:text-white">{plan.calorias_objetivo}</p>
                                        </div>
                                        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">
                                            <p className="text-gray-600 dark:text-gray-400">Proteína</p>
                                            <p className="font-bold text-gray-800 dark:text-white">{plan.proteina_g}g</p>
                                        </div>
                                        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">
                                            <p className="text-gray-600 dark:text-gray-400">Carbos</p>
                                            <p className="font-bold text-gray-800 dark:text-white">{plan.carbohidratos_g}g</p>
                                        </div>
                                        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded">
                                            <p className="text-gray-600 dark:text-gray-400">Grasas</p>
                                            <p className="font-bold text-gray-800 dark:text-white">{plan.grasas_g}g</p>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Assign Modal */}
            <AnimatePresence>
                {showAssignModal && selectedTemplate && (
                    <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                            className="modal-content max-w-2xl"
                        >
                            <div className="p-6 border-b border-gray-200 dark:border-[#404040]">
                                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                                    Asignar Dieta: {selectedTemplate.nombre}
                                </h2>
                                <p className="text-gray-600 dark:text-gray-400 mt-1">
                                    Selecciona los clientes a los que quieres asignar esta dieta
                                </p>
                            </div>

                            <div className="p-6 max-h-96 overflow-y-auto">
                                {clientes.length > 0 ? (
                                    <div className="space-y-2">
                                        {clientes.map(cliente => (
                                            <label
                                                key={cliente.id}
                                                className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedClients.includes(cliente.id)}
                                                    onChange={() => toggleClientSelection(cliente.id)}
                                                    className="w-5 h-5 text-primary rounded focus:ring-2 focus:ring-primary"
                                                />
                                                <div className="ml-3 flex-1">
                                                    <p className="font-medium text-gray-800 dark:text-white">{cliente.nombre}</p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        {cliente.objetivo} • {cliente.peso_actual}kg
                                                    </p>
                                                </div>
                                                {cliente.plan_id && (
                                                    <span className="badge badge-info text-xs">Ya tiene plan</span>
                                                )}
                                            </label>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500 text-center py-8">No hay clientes registrados</p>
                                )}
                            </div>

                            <div className="p-6 border-t border-gray-200 dark:border-[#404040] flex justify-between items-center">
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {selectedClients.length} cliente(s) seleccionado(s)
                                </p>
                                <div className="flex space-x-3">
                                    <button
                                        onClick={() => setShowAssignModal(false)}
                                        className="btn btn-outline"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={handleAssignToClients}
                                        className="btn btn-primary flex items-center space-x-2"
                                        disabled={selectedClients.length === 0}
                                    >
                                        <UserPlus size={18} />
                                        <span>Asignar Dieta</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
