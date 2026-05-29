import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ArticleDetail from './pages/ArticleDetail';
import Feed from './pages/Feed';
import Trends from './pages/Trends';
import Search from './pages/Search';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import { useAuth } from './context/AuthContext';
import { Navigate } from 'react-router-dom';

function App() {
    const location = useLocation();
    const { user, loading } = useAuth();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [location.pathname]);

    // Strict isolation: if admin/editor, redirect public paths to /admin
    const isPrivileged = user && (user.role === 'admin' || user.role === 'editor');
    const isAuthPage = ['/login', '/register'].includes(location.pathname);
    const isAdminPage = location.pathname === '/admin';

    // Strict isolation: if admin/editor, redirect public paths to /admin
    if (!loading && isPrivileged && !isAdminPage) {
        return <Navigate to="/admin" replace />;
    }

    return (
        <div className="min-h-screen relative">
            {!isAuthPage && !isAdminPage && !isPrivileged && <Navbar />}

            <AnimatePresence mode="wait">
                <Routes location={location} key={location.pathname}>
                    <Route
                        path="/"
                        element={<PageWrapper><Home /></PageWrapper>}
                    />
                    <Route
                        path="/login"
                        element={<PageWrapper><Login /></PageWrapper>}
                    />
                    <Route
                        path="/register"
                        element={<PageWrapper><Register /></PageWrapper>}
                    />
                    <Route
                        path="/article/:aid"
                        element={<PageWrapper><ArticleDetail /></PageWrapper>}
                    />
                    <Route
                        path="/fil"
                        element={<PageWrapper><Feed /></PageWrapper>}
                    />
                    <Route
                        path="/tendances"
                        element={<PageWrapper><Trends /></PageWrapper>}
                    />
                    <Route
                        path="/recherche"
                        element={<PageWrapper><Search /></PageWrapper>}
                    />
                    <Route
                        path="/privacy"
                        element={<PageWrapper><Privacy /></PageWrapper>}
                    />
                    <Route
                        path="/terms"
                        element={<PageWrapper><Terms /></PageWrapper>}
                    />
                    <Route
                        path="/profile"
                        element={<PageWrapper><Profile /></PageWrapper>}
                    />
                    <Route
                        path="/admin"
                        element={
                            <AdminRoute>
                                <PageWrapper><Admin /></PageWrapper>
                            </AdminRoute>
                        }
                    />
                    <Route path="*" element={<Home />} />
                </Routes>
            </AnimatePresence>

            {!isAuthPage && !isAdminPage && <Footer />}
        </div>
    );
}

const PageWrapper = ({ children }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
    >
        {children}
    </motion.div>
);

export default App;

const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) return null;
    if (!user || (user.role !== 'admin' && user.role !== 'editor')) {
        return <Navigate to="/login" replace />;
    }

    return children;
};
