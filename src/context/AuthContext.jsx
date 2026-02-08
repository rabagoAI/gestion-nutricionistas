import { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getData, saveData } from '../utils/localStorage';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is logged in
        const data = getData();
        if (data.sesion_actual) {
            const usuario = data.usuarios.find(u => u.id === data.sesion_actual.usuario_id);
            if (usuario) {
                setUser(usuario);
            }
        }
        setLoading(false);
    }, []);

    const login = (email, password) => {
        const data = getData();
        const usuario = data.usuarios.find(
            u => u.email === email && u.password === password
        );

        if (usuario) {
            const sesion = {
                usuario_id: usuario.id,
                token: crypto.randomUUID(),
                fecha_login: new Date().toISOString()
            };

            data.sesion_actual = sesion;
            saveData(data);
            setUser(usuario);
            return { success: true, user: usuario };
        }

        return { success: false, error: 'Credenciales incorrectas' };
    };

    const logout = () => {
        const data = getData();
        data.sesion_actual = null;
        saveData(data);
        setUser(null);
    };

    const isAuthenticated = () => {
        return user !== null;
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated, loading }}>
            {children}
        </AuthContext.Provider>
    );
}
