import { useContext } from 'react';
import { ClienteContext } from '../context/ClienteContext';

export function useClientes() {
    const context = useContext(ClienteContext);

    if (!context) {
        throw new Error('useClientes must be used within a ClienteProvider');
    }

    return context;
}
