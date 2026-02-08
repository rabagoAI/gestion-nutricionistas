import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ClienteProvider } from './context/ClienteContext';
import { SesionProvider } from './context/SesionContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import ClienteDetail from './components/ClienteDetail';
import Sesiones from './pages/Sesiones';
import Planes from './pages/Planes';
import Reportes from './pages/Reportes';
import './styles/globals.css';

// Protected Route Component
// NOTA: Login deshabilitado temporalmente para demostración
// Para habilitar el login, descomenta las líneas comentadas y comenta la línea "return children;"
function ProtectedRoute({ children }) {
    // const { isAuthenticated, loading } = useContext(AuthContext);

    // if (loading) {
    //     return (
    //         <div className="min-h-screen flex items-center justify-center">
    //             <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    //         </div>
    //     );
    // }

    // return isAuthenticated() ? children : <Navigate to="/login" replace />;

    // Acceso directo sin login (para demostración)
    return children;
}

// Layout Component
function Layout({ children }) {
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#1A1A1A]">
            <Navbar />
            <div className="flex">
                <Sidebar />
                <main className="flex-1 min-h-[calc(100vh-73px)]">
                    {children}
                </main>
            </div>
        </div>
    );
}

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <ClienteProvider>
                    <SesionProvider>
                        <BrowserRouter>
                            <Toaster
                                position="top-right"
                                toastOptions={{
                                    duration: 3000,
                                    style: {
                                        background: '#333',
                                        color: '#fff',
                                    },
                                    success: {
                                        iconTheme: {
                                            primary: '#4CAF50',
                                            secondary: '#fff',
                                        },
                                    },
                                    error: {
                                        iconTheme: {
                                            primary: '#F44336',
                                            secondary: '#fff',
                                        },
                                    },
                                }}
                            />
                            <Routes>
                                {/* Login deshabilitado temporalmente para demostración */}
                                {/* <Route path="/login" element={<Login />} /> */}
                                <Route
                                    path="/"
                                    element={
                                        <ProtectedRoute>
                                            <Navigate to="/dashboard" replace />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/dashboard"
                                    element={
                                        <ProtectedRoute>
                                            <Layout>
                                                <Dashboard />
                                            </Layout>
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/clientes"
                                    element={
                                        <ProtectedRoute>
                                            <Layout>
                                                <Clientes />
                                            </Layout>
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/clientes/:id"
                                    element={
                                        <ProtectedRoute>
                                            <Layout>
                                                <ClienteDetail />
                                            </Layout>
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/sesiones"
                                    element={
                                        <ProtectedRoute>
                                            <Layout>
                                                <Sesiones />
                                            </Layout>
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/planes"
                                    element={
                                        <ProtectedRoute>
                                            <Layout>
                                                <Planes />
                                            </Layout>
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/reportes"
                                    element={
                                        <ProtectedRoute>
                                            <Layout>
                                                <Reportes />
                                            </Layout>
                                        </ProtectedRoute>
                                    }
                                />
                            </Routes>
                        </BrowserRouter>
                    </SesionProvider>
                </ClienteProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
