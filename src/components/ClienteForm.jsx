import { useState, useContext, useEffect } from 'react';
import { ClienteContext } from '../context/ClienteContext';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { validateForm } from '../utils/validators';
import toast from 'react-hot-toast';

export default function ClienteForm({ cliente, onClose }) {
    const { createCliente, updateCliente } = useContext(ClienteContext);
    const isEditing = !!cliente;

    const [formData, setFormData] = useState({
        nombre: '',
        email: '',
        telefono: '',
        edad: '',
        peso_inicial: '',
        altura: '',
        peso_objetivo: '',
        objetivo: 'Perder peso',
        notas: '',
        foto: '',
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (cliente) {
            setFormData({
                nombre: cliente.nombre || '',
                email: cliente.email || '',
                telefono: cliente.telefono || '',
                edad: cliente.edad || '',
                peso_inicial: cliente.peso_inicial || '',
                altura: cliente.altura || '',
                peso_objetivo: cliente.peso_objetivo || '',
                objetivo: cliente.objetivo || 'Perder peso',
                notas: cliente.notas || '',
                foto: cliente.foto || '',
            });
        }
    }, [cliente]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate
        const validation = validateForm(formData, {
            nombre: { required: true, minLength: 2 },
            email: { required: true, email: true },
            telefono: { required: true, phone: true },
            edad: { required: true, number: true, min: 1, max: 120 },
            peso_inicial: { required: !isEditing, number: true, min: 20, max: 300 },
            altura: { required: true, number: true, min: 100, max: 250 },
            peso_objetivo: { number: true, min: 20, max: 300 },
        });

        if (!validation.isValid) {
            setErrors(validation.errors);
            toast.error('Por favor corrige los errores del formulario');
            return;
        }

        // Prepare data
        const clienteData = {
            ...formData,
            edad: parseInt(formData.edad),
            peso_inicial: parseFloat(formData.peso_inicial),
            altura: parseFloat(formData.altura),
            peso_objetivo: formData.peso_objetivo ? parseFloat(formData.peso_objetivo) : null,
        };

        if (isEditing) {
            updateCliente(cliente.id, clienteData);
            toast.success('Cliente actualizado');
        } else {
            createCliente(clienteData);
            toast.success('Cliente creado');
        }

        onClose();
    };

    return (
        <AnimatePresence>
            <div className="modal-overlay" onClick={onClose}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={(e) => e.stopPropagation()}
                    className="modal-content"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-[#404040]">
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                            {isEditing ? 'Editar Cliente' : 'Nuevo Cliente'}
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Nombre */}
                            <div>
                                <label className="label">Nombre completo *</label>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="Juan García"
                                />
                                {errors.nombre && <p className="text-error text-sm mt-1">{errors.nombre}</p>}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="label">Email *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="juan@email.com"
                                />
                                {errors.email && <p className="text-error text-sm mt-1">{errors.email}</p>}
                            </div>

                            {/* Teléfono */}
                            <div>
                                <label className="label">Teléfono *</label>
                                <input
                                    type="tel"
                                    name="telefono"
                                    value={formData.telefono}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="666123456"
                                />
                                {errors.telefono && <p className="text-error text-sm mt-1">{errors.telefono}</p>}
                            </div>

                            {/* Edad */}
                            <div>
                                <label className="label">Edad *</label>
                                <input
                                    type="number"
                                    name="edad"
                                    value={formData.edad}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="35"
                                />
                                {errors.edad && <p className="text-error text-sm mt-1">{errors.edad}</p>}
                            </div>

                            {/* Peso Inicial */}
                            <div>
                                <label className="label">Peso Inicial (kg) {!isEditing && '*'}</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    name="peso_inicial"
                                    value={formData.peso_inicial}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="95.0"
                                    disabled={isEditing}
                                />
                                {errors.peso_inicial && <p className="text-error text-sm mt-1">{errors.peso_inicial}</p>}
                            </div>

                            {/* Altura */}
                            <div>
                                <label className="label">Altura (cm) *</label>
                                <input
                                    type="number"
                                    name="altura"
                                    value={formData.altura}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="180"
                                />
                                {errors.altura && <p className="text-error text-sm mt-1">{errors.altura}</p>}
                            </div>

                            {/* Peso Objetivo */}
                            <div>
                                <label className="label">Peso Objetivo (kg)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    name="peso_objetivo"
                                    value={formData.peso_objetivo}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="80.0"
                                />
                                {errors.peso_objetivo && <p className="text-error text-sm mt-1">{errors.peso_objetivo}</p>}
                            </div>

                            {/* Objetivo */}
                            <div>
                                <label className="label">Objetivo *</label>
                                <select
                                    name="objetivo"
                                    value={formData.objetivo}
                                    onChange={handleChange}
                                    className="input"
                                >
                                    <option value="Perder peso">Perder peso</option>
                                    <option value="Ganar masa muscular">Ganar masa muscular</option>
                                    <option value="Mantenimiento">Mantenimiento</option>
                                    <option value="Mejorar salud">Mejorar salud</option>
                                </select>
                            </div>
                        </div>

                        {/* Notas */}
                        <div>
                            <label className="label">Notas</label>
                            <textarea
                                name="notas"
                                value={formData.notas}
                                onChange={handleChange}
                                className="input"
                                rows="3"
                                placeholder="Alergias, preferencias alimentarias, etc."
                            />
                        </div>

                        {/* Buttons */}
                        <div className="flex justify-end space-x-3 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="btn btn-outline"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                            >
                                {isEditing ? 'Actualizar' : 'Crear Cliente'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
