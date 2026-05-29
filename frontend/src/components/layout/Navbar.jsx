import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    Menu, X, Search, User, TrendingUp, Home,
    Rss, ShieldCheck, ChevronDown, Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import client from '../../api/client';

const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    return `http://localhost:8000${url}`;
};

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [scrolled, setScrolled] = useState(false);
    const { user } = useAuth();
    const location = useLocation();

    const fetchNotifications = async () => {
        if (!user) return;
        try {
            const res = await client.post('articles/notifications/', {
                preferences: user.preferences || []
            });
            if (res.data.success) {
                setNotifications(res.data.notifications);
            }
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
        }
    };

    useEffect(() => {
        if (showNotifications) fetchNotifications();
    }, [showNotifications]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = (user?.role === 'admin' || user?.role === 'editor')
        ? [{ name: 'Tableau de Bord', path: '/admin', icon: ShieldCheck }]
        : [
            { name: 'Accueil', path: '/', icon: Home },
            { name: 'Mon Fil', path: '/fil', icon: Rss },
            { name: 'Tendances', path: '/tendances', icon: TrendingUp },
            { name: 'Recherche', path: '/recherche', icon: Search },
        ];

    return (
        <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'py-4 glass border-b shadow-2xl' : 'py-8 bg-transparent border-transparent'
            }`}>
            <div className="container-premium flex justify-between items-center">
                {/* SVG Logo InfoGuinée */}
                <Link to="/" className="flex items-center gap-4 group">
                    <div className="relative w-12 h-12 flex items-center justify-center">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 border-2 border-dashed border-guinee-green/30 rounded-2xl"
                        />
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-guinee-green to-guinee-green-deep flex items-center justify-center shadow-lg shadow-guinee-green/20 group-hover:scale-110 transition-transform duration-500">
                            <span className="text-white font-black text-xl italic">iG</span>
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-2xl font-black tracking-tighter text-white leading-none">
                            INFO<span className="text-guinee-green">GUINÉE</span>
                        </span>
                        <span className="text-[10px] font-bold text-text-muted tracking-[0.2em] uppercase mt-1">L'essentiel du pays</span>
                    </div>
                </Link>

                {/* Desktop Links */}
                <div className="hidden lg:flex items-center gap-10">
                    <div className="flex items-center gap-8 px-8 py-3 bg-white/5 rounded-2xl border border-white/5">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`text-xs font-bold uppercase tracking-widest transition-all hover:text-guinee-green flex items-center gap-2 ${location.pathname === link.path ? 'text-guinee-green' : 'text-text-secondary'
                                    }`}
                            >
                                <link.icon size={16} strokeWidth={2.5} />
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    <div className="h-8 w-[1px] bg-white/10" />

                    {user ? (
                        <div className="flex items-center gap-6">
                            <div className="relative">
                                <button
                                    onClick={() => setShowNotifications(!showNotifications)}
                                    className={`transition-colors relative p-2 rounded-xl h-11 w-11 flex items-center justify-center ${showNotifications ? 'bg-guinee-green text-white shadow-lg shadow-guinee-green/20' : 'text-text-secondary hover:text-white hover:bg-white/5'}`}
                                >
                                    <Bell size={22} />
                                    <span className="absolute top-2 right-2 w-2 h-2 bg-guinee-red rounded-full border-2 border-black" />
                                </button>

                                <AnimatePresence>
                                    {showNotifications && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            className="absolute right-0 mt-6 w-96 glass border border-white/10 rounded-[32px] shadow-[0_30px_80px_-20px_rgba(0,154,68,0.25)] p-2 z-[100] flex flex-col"
                                        >
                                            <div className="p-6 pb-4 border-b border-white/5 flex justify-between items-center">
                                                <h5 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-3" style={{ fontFamily: 'var(--font-heading)' }}>
                                                    <Bell size={16} className="text-guinee-red" /> Centre d'Alertes
                                                </h5>
                                                <span className="text-[9px] font-black text-guinee-green bg-guinee-green/10 border border-guinee-green/20 px-3 py-1 rounded-full">{notifications.length} À LIRE</span>
                                            </div>

                                            <div className="p-2 space-y-1 max-h-[400px] overflow-y-auto custom-scrollbar">
                                                {notifications.slice(0, 3).map(notif => (
                                                    <NotificationItem
                                                        key={notif.id}
                                                        title={notif.title}
                                                        desc={notif.desc}
                                                        time={notif.time}
                                                        isNew
                                                    />
                                                ))}
                                                {notifications.length === 0 && (
                                                    <div className="py-12 text-center flex flex-col items-center justify-center">
                                                        <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                                                            <Bell size={20} className="text-text-muted/50" />
                                                        </div>
                                                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Aucune nouvelle alerte</p>
                                                    </div>
                                                )}
                                            </div>

                                            {notifications.length > 3 && (
                                                <Link
                                                    to="/profile"
                                                    onClick={() => setShowNotifications(false)}
                                                    className="block w-full py-4 text-center text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-white hover:bg-white/5 transition-all rounded-xl"
                                                >
                                                    Voir {notifications.length - 3} autres
                                                </Link>
                                            )}

                                            {notifications.length > 0 && (
                                                <button
                                                    onClick={() => setNotifications([])}
                                                    className="mx-4 mb-4 mt-2 py-4 rounded-2xl bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-text-muted hover:text-white hover:bg-guinee-red/10 hover:border-guinee-red/20 transition-all"
                                                >
                                                    Tout marquer comme lu
                                                </button>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <Link to="/profile" className="flex items-center gap-3 bg-white/5 p-1 pr-4 rounded-full border border-white/10 hover:border-guinee-green/50 transition-all">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-guinee-green to-guinee-green-deep flex items-center justify-center text-sm font-black text-white shadow-xl overflow-hidden">
                                    {user.photo_url ? (
                                        <img src={getImageUrl(user.photo_url)} className="w-full h-full object-cover" alt="" />
                                    ) : (
                                        <span>{user.nom?.[0] || 'U'}</span>
                                    )}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold text-white leading-none">{user.nom?.split(' ')[0] || 'User'}</span>
                                    <span className="text-[9px] text-text-muted font-bold uppercase mt-1">Profil</span>
                                </div>
                                <ChevronDown size={14} className="text-text-muted ml-2" />
                            </Link>

                            {user.role === 'admin' && (
                                <Link to="/admin" className="px-6 py-3 bg-guinee-green/10 border border-guinee-green/20 rounded-xl text-guinee-green text-[10px] font-black uppercase tracking-widest hover:bg-guinee-green hover:text-white transition-all flex items-center gap-2">
                                    <ShieldCheck size={16} /> Dashboard
                                </Link>
                            )}
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className="px-8 py-4 bg-white text-black text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-guinee-yellow transition-all duration-300 shadow-xl shadow-white/5"
                        >
                            Espace Lecteur
                        </Link>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button onClick={() => setIsOpen(!isOpen)} className="lg:hidden text-white w-12 h-12 flex items-center justify-center glass rounded-xl">
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="absolute top-full left-0 w-full glass border-b py-10 px-8 flex flex-col gap-8 lg:hidden overflow-hidden"
                    >
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                onClick={() => setIsOpen(false)}
                                className={`text-2xl font-black flex items-center gap-6 ${location.pathname === link.path ? 'text-guinee-green' : 'text-white'
                                    }`}
                            >
                                <link.icon size={30} className={location.pathname === link.path ? 'text-guinee-green' : 'text-text-muted'} />
                                {link.name}
                            </Link>
                        ))}
                        <div className="pt-8 border-t border-white/10">
                            {user ? (
                                <div className="flex flex-col gap-6">
                                    <Link to="/profile" onClick={() => setIsOpen(false)} className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-2xl bg-guinee-green flex items-center justify-center text-xl font-bold overflow-hidden text-white">
                                            {user.photo_url ? (
                                                <img src={getImageUrl(user.photo_url)} className="w-full h-full object-cover" alt="" />
                                            ) : (
                                                <span>{user.nom?.[0] || 'U'}</span>
                                            )}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-xl font-bold">{user.nom}</span>
                                            <span className="text-sm text-text-muted">Gérer mon compte</span>
                                        </div>
                                    </Link>
                                    {user.role === 'admin' && (
                                        <Link to="/admin" onClick={() => setIsOpen(false)} className="w-full py-5 bg-white/5 border border-white/10 text-white text-center font-black uppercase tracking-widest rounded-2xl">
                                            Accéder au Dashboard Admin
                                        </Link>
                                    )}
                                </div>
                            ) : (
                                <Link
                                    to="/login"
                                    onClick={() => setIsOpen(false)}
                                    className="w-full py-5 bg-guinee-green text-white text-center font-black uppercase tracking-widest rounded-2xl"
                                >
                                    Se connecter
                                </Link>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

const NotificationItem = ({ title, desc, time, isNew }) => (
    <div className="group cursor-pointer relative p-4 rounded-2xl hover:bg-white/5 transition-all border border-transparent hover:border-white/5">
        <div className="flex gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${isNew ? 'bg-guinee-green/10 border-guinee-green/20 text-guinee-green' : 'bg-white/5 border-white/10 text-text-muted'}`}>
                <Bell size={16} />
            </div>
            <div className="space-y-1.5 flex-1 pr-4">
                <p className="text-[13px] font-bold text-white group-hover:text-guinee-green transition-colors line-clamp-2 leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>{title}</p>
                <p className="text-[11px] text-text-muted leading-relaxed line-clamp-2">{desc}</p>
                {time && <p className="text-[9px] font-black text-text-muted/40 uppercase tracking-widest mt-2">{time}</p>}
            </div>
        </div>
        {isNew && <div className="absolute top-6 right-6 w-2 h-2 rounded-full bg-guinee-green shadow-[0_0_8px_rgba(0,154,68,0.8)]" />}
    </div>
);

export default Navbar;
