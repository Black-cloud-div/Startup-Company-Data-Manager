import { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import Companies from './pages/Companies';
import Products from './pages/Products';
import CompanyDetail from './pages/CompanyDetail';
import Landing from './pages/Landing';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import { AuthProvider, useAuth } from './contexts/AuthContext';

function Toast({ message, type }) {
    if (!message) return null;
    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className={`toast toast-${type}`}
        >
            {message}
        </motion.div>
    );
}

function ProtectedRoute({ children }) {
    const { isLoggedIn } = useAuth();
    const location = useLocation();

    if (!isLoggedIn) {
        return <Navigate to="/signin" state={{ from: location }} replace />;
    }

    return children;
}

function AnimatedRoutes({ showToast, toast }) {
    const location = useLocation();
    const { isLoggedIn, logout } = useAuth();

    // Hide navbar on landing and auth pages
    const hideNavbar = ['/', '/signin', '/signup'].includes(location.pathname);

    return (
        <>
            {!hideNavbar && (
                <nav className="navbar">
                    <div className="navbar-brand">
                        <NavLink to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'inherit' }}>
                            <div className="logo-icon">🚀</div>
                            Startup Data Manager
                        </NavLink>
                    </div>
                    <div className="navbar-links">
                        <NavLink
                            to="/companies"
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        >
                            🏢 Companies
                        </NavLink>
                        <NavLink
                            to="/products"
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        >
                            📦 Products
                        </NavLink>
                        {isLoggedIn ? (
                            <button className="btn btn-ghost btn-sm" onClick={logout} style={{ marginLeft: '1rem' }}>
                                Sign Out
                            </button>
                        ) : (
                            <NavLink
                                to="/signin"
                                className={({ isActive }) => `btn btn-primary btn-sm ${isActive ? 'active' : ''}`}
                                style={{ marginLeft: '1rem', color: '#fff' }}
                            >
                                Sign In
                            </NavLink>
                        )}
                    </div>
                </nav>
            )}

            <AnimatePresence mode="wait">
                <Routes location={location} key={location.pathname}>
                    <Route path="/" element={<Landing />} />
                    <Route path="/signin" element={<SignIn />} />
                    <Route path="/signup" element={<SignUp />} />

                    {/* Protected Routes */}
                    <Route
                        path="/companies"
                        element={
                            <ProtectedRoute>
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <Companies onToast={showToast} />
                                </motion.div>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/companies/:id"
                        element={
                            <ProtectedRoute>
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <CompanyDetail onToast={showToast} />
                                </motion.div>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/products"
                        element={
                            <ProtectedRoute>
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <Products onToast={showToast} />
                                </motion.div>
                            </ProtectedRoute>
                        }
                    />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AnimatePresence>

            {/* ── Toast Notifications ── */}
            <AnimatePresence>
                {toast.message && <Toast {...toast} />}
            </AnimatePresence>
        </>
    );
}

export default function App() {
    const [toast, setToast] = useState({ message: '', type: 'success' });

    const showToast = useCallback((message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast({ message: '', type: 'success' }), 3000);
    }, []);

    return (
        <AuthProvider>
            <BrowserRouter>
                <div className="app-wrapper">
                    <AnimatedRoutes showToast={showToast} toast={toast} />
                </div>
            </BrowserRouter>
        </AuthProvider>
    );
}
