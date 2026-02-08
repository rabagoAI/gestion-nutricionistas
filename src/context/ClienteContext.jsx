import { createContext, useState, useEffect } from 'react';
import { getCollection, saveCollection, addToCollection, updateInCollection, deleteFromCollection } from '../utils/localStorage';
import { calculateIMC } from '../utils/formatters';

export const ClienteContext = createContext();

export function ClienteProvider({ children }) {
    const [clientes, setClientes] = useState([]);
    const [pesoHistorial, setPesoHistorial] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterObjetivo, setFilterObjetivo] = useState('all');

    // Load data on mount
    useEffect(() => {
        loadClientes();
        loadPesoHistorial();
    }, []);

    const loadClientes = () => {
        const data = getCollection('clientes');
        setClientes(data);
    };

    const loadPesoHistorial = () => {
        const data = getCollection('peso_historial');
        setPesoHistorial(data);
    };

    // Create cliente
    const createCliente = (clienteData) => {
        const newCliente = {
            id: crypto.randomUUID(),
            ...clienteData,
            peso_actual: clienteData.peso_inicial,
            imc: calculateIMC(clienteData.peso_inicial, clienteData.altura),
            fecha_inicio: new Date().toISOString().split('T')[0],
            estado: 'activo',
            creado_en: new Date().toISOString()
        };

        addToCollection('clientes', newCliente);

        // Add initial weight to history
        const pesoInicial = {
            id: crypto.randomUUID(),
            cliente_id: newCliente.id,
            fecha: newCliente.fecha_inicio,
            peso: newCliente.peso_inicial,
            creado_en: new Date().toISOString()
        };
        addToCollection('peso_historial', pesoInicial);

        loadClientes();
        loadPesoHistorial();
        return newCliente;
    };

    // Update cliente
    const updateCliente = (id, updates) => {
        updateInCollection('clientes', id, updates);
        loadClientes();
    };

    // Delete cliente
    const deleteCliente = (id) => {
        deleteFromCollection('clientes', id);
        // Also delete related peso_historial
        const historial = getCollection('peso_historial');
        const filtered = historial.filter(p => p.cliente_id !== id);
        saveCollection('peso_historial', filtered);

        loadClientes();
        loadPesoHistorial();
    };

    // Get cliente by ID
    const getClienteById = (id) => {
        return clientes.find(c => c.id === id);
    };

    // Add peso entry
    const addPeso = (clienteId, peso, fecha = new Date().toISOString().split('T')[0]) => {
        const pesoEntry = {
            id: crypto.randomUUID(),
            cliente_id: clienteId,
            fecha,
            peso: parseFloat(peso),
            creado_en: new Date().toISOString()
        };

        addToCollection('peso_historial', pesoEntry);

        // Update cliente's current weight and IMC
        const cliente = getClienteById(clienteId);
        if (cliente) {
            const imc = calculateIMC(peso, cliente.altura);
            updateCliente(clienteId, { peso_actual: parseFloat(peso), imc });
        }

        loadPesoHistorial();
    };

    // Get peso history for cliente
    const getPesoHistorial = (clienteId) => {
        return pesoHistorial
            .filter(p => p.cliente_id === clienteId)
            .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    };

    // Delete peso entry
    const deletePeso = (pesoId) => {
        deleteFromCollection('peso_historial', pesoId);
        loadPesoHistorial();
    };

    // Filter clientes
    const getFilteredClientes = () => {
        return clientes.filter(cliente => {
            // Search filter
            const matchesSearch = searchTerm === '' ||
                cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                cliente.email.toLowerCase().includes(searchTerm.toLowerCase());

            // Status filter
            const matchesStatus = filterStatus === 'all' || cliente.estado === filterStatus;

            // Objetivo filter
            const matchesObjetivo = filterObjetivo === 'all' || cliente.objetivo === filterObjetivo;

            return matchesSearch && matchesStatus && matchesObjetivo;
        });
    };

    // Get active clientes count
    const getActiveClientesCount = () => {
        return clientes.filter(c => c.estado === 'activo').length;
    };

    // Get average weight progress
    const getAverageWeightProgress = () => {
        const activeClientes = clientes.filter(c => c.estado === 'activo' && c.peso_objetivo);
        if (activeClientes.length === 0) return 0;

        const totalProgress = activeClientes.reduce((sum, cliente) => {
            const totalToLose = cliente.peso_inicial - cliente.peso_objetivo;
            const lostSoFar = cliente.peso_inicial - cliente.peso_actual;
            if (totalToLose === 0) return sum;
            return sum + ((lostSoFar / totalToLose) * 100);
        }, 0);

        return totalProgress / activeClientes.length;
    };

    return (
        <ClienteContext.Provider value={{
            clientes,
            pesoHistorial,
            searchTerm,
            setSearchTerm,
            filterStatus,
            setFilterStatus,
            filterObjetivo,
            setFilterObjetivo,
            createCliente,
            updateCliente,
            deleteCliente,
            getClienteById,
            addPeso,
            getPesoHistorial,
            deletePeso,
            getFilteredClientes,
            getActiveClientesCount,
            getAverageWeightProgress,
            loadClientes
        }}>
            {children}
        </ClienteContext.Provider>
    );
}
