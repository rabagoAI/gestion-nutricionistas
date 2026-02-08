import { useContext } from 'react';
import { SesionContext } from '../context/SesionContext';

export function useSesiones() {
    const context = useContext(SesionContext);

    if (!context) {
        throw new Error('useSesiones must be used within a SesionProvider');
    }

    return context;
}
