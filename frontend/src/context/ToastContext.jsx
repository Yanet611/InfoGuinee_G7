import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'info') => {
        const id = Math.random().toString(36).substr(2, 9);
        setToasts(prev => {
            const next = [...prev, { id, message, type }];
            return next.slice(-2); // Limit to maximum 2 notifications
        });
        setTimeout(() => removeToast(id), 5000);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed bottom-10 right-10 z-[9999] flex flex-col gap-4 w-full max-w-[380px] pointer-events-none">
                <AnimatePresence mode="popLayout">
                    {toasts.map(toast => (
                        <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
};

const Toast = ({ message, type, onClose }) => {
    const icons = {
        success: <CheckCircle className="text-guinee-green" size={24} />,
        error: <XCircle className="text-guinee-red" size={24} />,
        warning: <AlertTriangle className="text-guinee-yellow" size={24} />,
        info: <Info className="text-blue-400" size={24} />,
    };

    const titles = {
        success: 'Succès',
        error: 'Erreur',
        warning: 'Attention',
        info: 'Information',
    };

    const bgColors = {
        success: 'border-guinee-green/30 bg-guinee-green/10 shadow-[0_10px_40px_rgba(0,154,68,0.2)]',
        error: 'border-guinee-red/30 bg-guinee-red/10 shadow-[0_10px_40px_rgba(206,17,38,0.2)]',
        warning: 'border-guinee-yellow/30 bg-guinee-yellow/10 shadow-[0_10px_40px_rgba(252,209,22,0.2)]',
        info: 'border-blue-400/30 bg-blue-400/10 shadow-[0_10px_40px_rgba(96,165,250,0.2)]',
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto relative p-5 rounded-[24px] border flex items-start gap-4 backdrop-blur-2xl ${bgColors[type]}`}
        >
            <div className="flex-shrink-0 mt-1">
                {icons[type]}
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-1">
                <p className="text-white font-black text-sm uppercase tracking-widest">{titles[type]}</p>
                <p className="text-white/80 font-bold text-xs leading-relaxed">{message}</p>
            </div>
            <button
                onClick={onClose}
                className="text-white/20 hover:text-white transition-colors p-1"
            >
                <X size={16} />
            </button>
            <div className="absolute bottom-0 left-0 h-1 bg-white/10 w-full overflow-hidden rounded-full">
                <motion.div
                    initial={{ width: "100%" }}
                    animate={{ width: "0%" }}
                    transition={{ duration: 5, ease: "linear" }}
                    className={`h-full ${type === 'success' ? 'bg-guinee-green' : type === 'error' ? 'bg-guinee-red' : 'bg-white'}`}
                />
            </div>
        </motion.div>
    );
};

export const useToast = () => useContext(ToastContext);
