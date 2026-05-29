import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import client from '../api/client';
import { useToast } from '../context/ToastContext';
import {
    User as UserIcon, Mail, MapPin, Tag, LogOut,
    Shield, ArrowLeft, Bookmark, Activity, Heart, ChevronRight, Check, X, Bell, Camera, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = ["Politique", "Sport", "Économie", "Santé", "Éducation", "Afrique", "Culture", "Technologie", "Justice"];

const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    return `http://localhost:8000${url}`;
};

const Profile = () => {
    const { user, logout, loading, setUser } = useAuth();
    const { showToast } = useToast();
    const [isEditingPrefs, setIsEditingPrefs] = useState(false);
    const [tempPrefs, setTempPrefs] = useState([]);
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [tempProfile, setTempProfile] = useState({ nom: '', email: '', ville: '' });
    const [notifications, setNotifications] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [favLoading, setFavLoading] = useState(true);
    const fileInputRef = useRef(null);

    const fallbackImage = `data:image/svg+xml;utf8,<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="%230a0a0c"/><text x="50%" y="50%" font-family="sans-serif" font-size="40" fill="%23009A44" font-weight="800" text-anchor="middle" dominant-baseline="middle">INFO GUINÉE</text></svg>`;

    useEffect(() => {
        if (user) {
            const fetchData = async () => {
                try {
                    // Fetch Notifications
                    const resNotif = await client.post('articles/notifications/', {
                        preferences: user.preferences || []
                    });
                    if (resNotif.data.success) {
                        setNotifications(resNotif.data.notifications);
                    }

                    // Fetch Favorites
                    const resFav = await client.get(`interactions/favorites/${user.uid}/`);
                    if (resFav.data.success) {
                        setFavorites(resFav.data.favorites);
                    }
                } catch (err) {
                    console.error("Failed to fetch profile data:", err);
                } finally {
                    setFavLoading(false);
                }
            };
            fetchData();
        }
    }, [user]);

    const handlePhotoClick = () => fileInputRef.current.click();

    const handlePhotoChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            return showToast("L'image est trop lourde (max 2Mo)", "error");
        }

        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64String = reader.result;
            try {
                const res = await client.post('profile/photo/', {
                    uid: user.uid,
                    photo_url: base64String
                });
                if (res.data.success) {
                    setUser({ ...user, photo_url: res.data.photo_url });
                    showToast("Photo de profil mise à jour !", "success");
                }
            } catch (err) {
                showToast("Erreur lors de l'envoi de la photo", "error");
            }
        };
        reader.readAsDataURL(file);
    };

    const startEditingProfile = () => {
        setTempProfile({
            nom: user.nom || '',
            email: user.email || '',
            ville: user.ville || 'Conakry'
        });
        setIsEditingProfile(true);
    };

    const saveProfile = async () => {
        if (!tempProfile.nom.trim() || !tempProfile.email.trim() || !tempProfile.ville.trim()) {
            return showToast("Tous les champs sont obligatoires.", "error");
        }
        try {
            const res = await client.post('profile/update/', {
                uid: user.uid,
                nom: tempProfile.nom,
                email: tempProfile.email,
                ville: tempProfile.ville
            });
            if (res.data.success) {
                setUser(res.data.user);
                setIsEditingProfile(false);
                showToast("Informations de profil mises à jour !", "success");
            }
        } catch (err) {
            showToast(err.response?.data?.error || "Erreur lors de la mise à jour", "error");
        }
    };

    if (loading) return null;
    if (!user) return <Navigate to="/login" />;

    const startEditing = () => {
        setTempPrefs(user.preferences || []);
        setIsEditingPrefs(true);
    };

    const togglePref = (pref) => {
        setTempPrefs(prev =>
            prev.includes(pref) ? prev.filter(p => p !== pref) : [...prev, pref]
        );
    };

    const savePrefs = async () => {
        try {
            const res = await client.post('register/step2/', {
                uid: user.uid,
                preferences: tempPrefs
            });
            if (res.data.success) {
                setUser({ ...user, preferences: tempPrefs });
                setIsEditingPrefs(false);
                showToast("Centres d'intérêt mis à jour !", "success");
            }
        } catch (err) {
            showToast("Erreur lors de la mise à jour", "error");
        }
    };

    return (
        <div className="pt-48 pb-32">
            <div className="container-premium max-w-7xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

                    {/* Left: Card Profile */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-4 lg:sticky lg:top-32 glass p-10 rounded-[40px] border-white/10 relative overflow-hidden text-center"
                    >
                        <div className="absolute top-0 right-0 w-48 h-48 bg-guinee-green/10 blur-[60px] rounded-full -z-10" />

                        <div className="relative inline-block mb-10 group cursor-pointer" onClick={handlePhotoClick}>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handlePhotoChange}
                                className="hidden"
                                accept="image/*"
                            />
                            <div className="w-32 h-32 rounded-[40px] bg-gradient-to-tr from-guinee-green to-guinee-green-deep flex items-center justify-center text-white text-5xl font-black shadow-2xl shadow-guinee-green/40 overflow-hidden relative">
                                {user.photo_url ? (
                                    <img src={getImageUrl(user.photo_url)} alt={user.nom} className="w-full h-full object-cover" />
                                ) : (
                                    <span style={{ fontFamily: 'var(--font-heading)' }}>{user.nom?.[0] || 'U'}</span>
                                )}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Camera size={24} className="text-white" />
                                </div>
                            </div>
                            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-guinee-green shadow-xl border-4 border-[#0a0a0c]">
                                <Shield size={20} />
                            </div>
                        </div>

                        {isEditingProfile ? (
                            <div className="space-y-4 mb-10 text-left">
                                <div>
                                    <label className="text-[9px] font-black text-guinee-green uppercase tracking-widest ml-2" style={{ fontFamily: 'var(--font-heading)' }}>Nom complet</label>
                                    <input 
                                        className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold text-sm focus:border-guinee-green outline-none transition-all"
                                        value={tempProfile.nom} 
                                        onChange={e => setTempProfile({ ...tempProfile, nom: e.target.value })} 
                                    />
                                </div>
                                <div>
                                    <label className="text-[9px] font-black text-guinee-green uppercase tracking-widest ml-2" style={{ fontFamily: 'var(--font-heading)' }}>Ville</label>
                                    <select 
                                        className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold text-sm focus:border-guinee-green outline-none transition-all appearance-none"
                                        value={tempProfile.ville} 
                                        onChange={e => setTempProfile({ ...tempProfile, ville: e.target.value })}
                                    >
                                        {["Conakry", "Kindia", "Labé", "Kankan", "Nzérékoré", "Mamou", "Boké", "Faranah", "Siguiri", "Pita"].map(v => (
                                            <option key={v} value={v} className="bg-[#0a0a0c] text-white">{v}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        ) : (
                            <>
                                <h2 className="text-3xl font-black text-white tracking-tighter mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{user.nom}</h2>
                                <p className="text-text-muted text-xs font-black uppercase tracking-widest mb-10 flex items-center justify-center gap-2">
                                    <MapPin size={14} className="text-guinee-red" /> {user.ville}, Guinée
                                </p>
                            </>
                        )}

                        <div className="pt-10 border-t border-white/5" />

                        <button
                            onClick={logout}
                            className="w-full mt-12 py-5 bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-guinee-red hover:border-guinee-red transition-all flex items-center justify-center gap-4 group"
                            style={{ fontFamily: 'var(--font-heading)' }}
                        >
                            <LogOut size={16} /> Déconnexion de la session
                        </button>
                    </motion.div>

                    {/* Right: Info, Preferences, Content */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="lg:col-span-8 space-y-8"
                    >
                        {/* Top Section: Compact Info & Meta */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Account Details */}
                            <div className="card-premium p-10 bg-white/5 h-full">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-sm font-black text-white flex items-center gap-4 uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)' }}>
                                        <UserIcon size={18} className="text-guinee-green" /> Compte
                                    </h3>
                                    {!isEditingProfile ? (
                                        <button onClick={startEditingProfile} className="text-[9px] font-black text-guinee-green uppercase tracking-widest hover:underline">Modifier</button>
                                    ) : (
                                        <div className="flex gap-2">
                                            <button onClick={() => setIsEditingProfile(false)} className="text-[9px] font-black text-text-muted uppercase hover:underline">Annuler</button>
                                            <button onClick={saveProfile} className="text-[9px] font-black text-guinee-green uppercase hover:underline">Sauver</button>
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-6">
                                    {isEditingProfile ? (
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-text-muted uppercase tracking-widest ml-2" style={{ fontFamily: 'var(--font-heading)' }}>Email</label>
                                            <input 
                                                className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold text-xs focus:border-guinee-green outline-none transition-all"
                                                value={tempProfile.email} 
                                                onChange={e => setTempProfile({ ...tempProfile, email: e.target.value })} 
                                            />
                                        </div>
                                    ) : (
                                        <InfoRow label="Email" value={user.email} icon={Mail} compact />
                                    )}
                                    <InfoRow label="Membre depuis" value={new Date(user.date_inscription).toLocaleDateString()} icon={Activity} compact />
                                </div>
                            </div>

                            {/* Preferences Summary */}
                            <div className="card-premium p-10 bg-white/5 h-full">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-sm font-black text-white flex items-center gap-4 uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)' }}>
                                        <Tag size={18} className="text-guinee-yellow" /> Intérêts
                                    </h3>
                                    {!isEditingPrefs && (
                                        <button onClick={startEditing} className="text-[9px] font-black text-guinee-green uppercase tracking-widest hover:underline">Modifier</button>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {!isEditingPrefs ? (
                                        (user.preferences || []).slice(0, 5).map(pref => (
                                            <span key={pref} className="px-3 py-1.5 bg-white/5 border border-white/5 rounded-lg text-[9px] font-black text-text-secondary uppercase tracking-widest">{pref}</span>
                                        ))
                                    ) : (
                                        <div className="flex gap-2">
                                            <button onClick={() => setIsEditingPrefs(false)} className="text-[9px] font-black text-text-muted uppercase">Annuler</button>
                                            <button onClick={savePrefs} className="text-[9px] font-black text-guinee-green uppercase">Sauver</button>
                                        </div>
                                    )}
                                    {!isEditingPrefs && (user.preferences || []).length > 5 && (
                                        <span className="text-[9px] text-text-muted font-bold flex items-center">+{user.preferences.length - 5}</span>
                                    )}
                                </div>
                                {isEditingPrefs && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {CATEGORIES.map(pref => (
                                            <button
                                                key={pref}
                                                onClick={() => togglePref(pref)}
                                                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${tempPrefs.includes(pref) ? 'bg-guinee-green border-guinee-green text-white' : 'border-white/5 text-text-muted hover:border-white/20'}`}
                                            >
                                                {pref}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Middle Section: Favorites (Main Content) */}
                        <div className="card-premium p-10 bg-white/5 relative overflow-hidden">
                            <div className="flex justify-between items-center mb-10 pb-6 border-b border-white/5">
                                <h3 className="text-xl font-black text-white flex items-center gap-4" style={{ fontFamily: 'var(--font-heading)' }}>
                                    <Heart size={22} className="text-guinee-red" /> Ma Bibliothèque <span className="text-xs text-text-muted font-bold bg-white/5 px-3 py-1 rounded-full">{favorites.length}</span>
                                </h3>
                                <Link to="/" className="text-[9px] font-black text-guinee-green uppercase tracking-widest hover:underline">Explorer plus</Link>
                            </div>

                            <div className="grid grid-cols-1 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                {favorites.length > 0 ? (
                                    favorites.map((article) => (
                                        <Link
                                            key={article.aid}
                                            to={`/article/${article.aid}`}
                                            className="flex gap-6 group hover:bg-white/5 p-4 rounded-3xl transition-all border border-transparent hover:border-white/5 items-center"
                                        >
                                            <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 bg-white/5">
                                                <img
                                                    src={article.image_url ? `http://localhost:8000${article.image_url}` : fallbackImage}
                                                    alt=""
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                />
                                            </div>
                                            <div className="flex-1 space-y-2">
                                                <p className="text-[8px] font-black text-guinee-green uppercase tracking-[0.2em]" style={{ fontFamily: 'var(--font-heading)' }}>{article.categorie}</p>
                                                <h4 className="text-sm font-bold text-white group-hover:text-guinee-green transition-colors line-clamp-1 truncate">
                                                    {article.titre}
                                                </h4>
                                                <div className="flex items-center gap-4 text-[9px] text-text-muted font-bold uppercase">
                                                    <span className="flex items-center gap-1.5"><Clock size={10} /> {article.temps_lecture_min || 5} MIN</span>
                                                    <span className="opacity-30">/</span>
                                                    <span>{article.source}</span>
                                                </div>
                                            </div>
                                            <ChevronRight size={16} className="text-text-muted group-hover:text-white group-hover:translate-x-1 transition-all" />
                                        </Link>
                                    ))
                                ) : (
                                    <div className="py-12 text-center space-y-4">
                                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto text-text-muted/20">
                                            <Heart size={20} />
                                        </div>
                                        <p className="text-[11px] text-text-muted italic">Votre bibliothèque est vide pour le moment.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Bottom Section: Notifications & Security */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Notifications Center */}
                            <div className="card-premium p-10 bg-white/5">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-sm font-black text-white flex items-center gap-4 uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)' }}>
                                        <Bell size={18} className="text-guinee-red" /> Alertes
                                    </h3>
                                    {notifications.length > 0 && (
                                        <button onClick={() => setNotifications([])} className="text-[9px] font-black text-text-muted hover:text-guinee-red uppercase">Vider</button>
                                    )}
                                </div>
                                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                    {notifications.length > 0 ? (
                                        notifications.map((notif, i) => (
                                            <div key={notif.id || i} className="p-4 rounded-2xl bg-white/[0.03] space-y-1">
                                                <p className="text-[11px] font-bold text-white line-clamp-1">{notif.title}</p>
                                                <p className="text-[9px] text-text-muted line-clamp-2 leading-relaxed">{notif.desc}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-[10px] text-text-muted italic py-4 text-center">Aucune alerte.</p>
                                    )}
                                </div>
                            </div>

                            {/* Privacy Hint */}
                            <div className="card-premium p-10 border-dashed border-white/10 flex flex-col justify-center gap-6">
                                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-text-muted">
                                    <Shield size={24} />
                                </div>
                                <p className="text-text-muted text-[10px] font-medium leading-relaxed">
                                    Vos données sont protégées selon les normes de confidentialité InfoGuinée. Nous ne partageons jamais vos préférences.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

const InfoRow = ({ icon: Icon, label, value, compact }) => (
    <div className={`flex items-center ${compact ? 'gap-4' : 'gap-6'}`}>
        <div className={`${compact ? 'w-10 h-10 rounded-lg' : 'w-12 h-12 rounded-xl'} bg-white/5 flex items-center justify-center text-text-muted`}>
            <Icon size={compact ? 16 : 20} />
        </div>
        <div>
            <p className="text-[9px] font-black text-text-muted uppercase tracking-widest leading-none mb-1.5">{label}</p>
            <p className={`text-white font-bold ${compact ? 'text-xs' : 'text-sm'}`}>{value}</p>
        </div>
    </div>
);

export default Profile;
