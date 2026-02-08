import { createContext, useState, useEffect } from 'react';
import { getCollection, addToCollection, updateInCollection, deleteFromCollection } from '../utils/localStorage';

export const SesionContext = createContext();

export function SesionProvider({ children }) {
    const [sesiones, setSesiones] = useState([]);
    const [planes, setPlanes] = useState([]);

    // Load data on mount
    useEffect(() => {
        loadSesiones();
        loadPlanes();
    }, []);

    const loadSesiones = () => {
        const data = getCollection('sesiones');
        setSesiones(data);
    };

    const loadPlanes = () => {
        const data = getCollection('planes');
        setPlanes(data);
    };

    // Create sesion
    const createSesion = (sesionData) => {
        const newSesion = {
            id: crypto.randomUUID(),
            ...sesionData,
            completada: false,
            creado_en: new Date().toISOString()
        };

        addToCollection('sesiones', newSesion);
        loadSesiones();
        return newSesion;
    };

    // Update sesion
    const updateSesion = (id, updates) => {
        updateInCollection('sesiones', id, updates);
        loadSesiones();
    };

    // Delete sesion
    const deleteSesion = (id) => {
        deleteFromCollection('sesiones', id);
        loadSesiones();
    };

    // Mark sesion as completed
    const completeSesion = (id, notas = '', pesoRegistrado = null) => {
        updateSesion(id, {
            completada: true,
            notas,
            peso_registrado: pesoRegistrado
        });
    };

    // Get sesiones by cliente
    const getSesionesByCliente = (clienteId) => {
        return sesiones
            .filter(s => s.cliente_id === clienteId)
            .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    };

    // Get upcoming sesiones
    const getUpcomingSesiones = (limit = 5) => {
        const today = new Date().toISOString().split('T')[0];
        return sesiones
            .filter(s => !s.completada && s.fecha >= today)
            .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
            .slice(0, limit);
    };

    // Get sesiones count
    const getSesionesCount = () => {
        return sesiones.length;
    };

    // Get completed sesiones count
    const getCompletedSesionesCount = () => {
        return sesiones.filter(s => s.completada).length;
    };

    // Create plan
    const createPlan = (planData) => {
        const newPlan = {
            id: crypto.randomUUID(),
            ...planData,
            creado_en: new Date().toISOString()
        };

        addToCollection('planes', newPlan);
        loadPlanes();
        return newPlan;
    };

    // Update plan
    const updatePlan = (id, updates) => {
        updateInCollection('planes', id, updates);
        loadPlanes();
    };

    // Delete plan
    const deletePlan = (id) => {
        deleteFromCollection('planes', id);
        loadPlanes();
    };

    // Get plan by ID
    const getPlanById = (id) => {
        return planes.find(p => p.id === id);
    };

    return (
        <SesionContext.Provider value={{
            sesiones,
            planes,
            createSesion,
            updateSesion,
            deleteSesion,
            completeSesion,
            getSesionesByCliente,
            getUpcomingSesiones,
            getSesionesCount,
            getCompletedSesionesCount,
            createPlan,
            updatePlan,
            deletePlan,
            getPlanById,
            loadSesiones,
            loadPlanes
        }}>
            {children}
        </SesionContext.Provider>
    );
}
