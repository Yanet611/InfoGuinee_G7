import React, { useState, useEffect, useRef } from 'react';
import {
    BarChart3, Newspaper, Users, MessageSquare,
    Settings, LogOut, Search, Plus, MoreVertical,
    Eye, Edit3, Trash2, CheckCircle, XCircle, ChevronRight, Activity, Shield, ExternalLink, Filter, Check
} from 'lucide-react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    return `http://localhost:8000${url}`;
};

const Admin = () => {
    const [activeTab, setActiveTab] = useState('stats');
    const [stats, setStats] = useState(null);
    const [articles, setArticles] = useState([]);
    const [users, setUsers] = useState([]);
    const [comments, setComments] = useState([]);
    const [sources, setSources] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);
    const [editingArticle, setEditingArticle] = useState(null);
    const [editingUser, setEditingUser] = useState(null);
    const [editingSource, setEditingSource] = useState(null);
    const [userSearchTerm, setUserSearchTerm] = useState('');
    const { logout, user: currentUser, setUser } = useAuth();
    const { showToast } = useToast();
    const adminPhotoInputRef = useRef(null);

    const handleLocalImageUpload = async (file, type) => {
        if (!file) return null;
        if (file.size > 50 * 1024 * 1024) {
            showToast("Le fichier est trop lourd (max 50Mo)", "error");
            return null;
        }
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64String = reader.result;
                try {
                    const res = await client.post('upload/', {
                        image: base64String,
                        type: type
                    });
                    if (res.data.success) {
                        resolve(res.data.url);
                    } else {
                        showToast("Erreur de téléchargement", "error");
                        resolve(null);
                    }
                } catch (err) {
                    console.error(err);
                    showToast("Erreur de téléchargement", "error");
                    resolve(null);
                }
            };
            reader.readAsDataURL(file);
        });
    };

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        try {
            const roleParam = `?role=${currentUser?.role || 'user'}`;

            if (activeTab === 'stats') {
                const res = await client.get(`admin/stats/${roleParam}`);
                setStats(res.data.stats);
            } else if (activeTab === 'articles') {
                const res = await client.get('articles/');
                setArticles(res.data.articles);
            } else if ((activeTab === 'readers' || activeTab === 'editors') && currentUser?.role === 'admin') {
                const res = await client.get(`admin/users/${roleParam}`);
                setUsers(res.data.users);
            } else if (activeTab === 'comments' && currentUser?.role === 'admin') {
                const res = await client.get(`admin/comments/${roleParam}`);
                setComments(res.data.comments);
            } else if (activeTab === 'sources' && currentUser?.role === 'admin') {
                const res = await client.get(`admin/sources/${roleParam}`);
                setSources(res.data.sources);
            }
        } catch (error) {
            console.error("Fetch error:", error);
        }
    };

    const handleDeleteArticle = async (aid) => {
        if (!window.confirm("Supprimer cet article ?")) return;
        try {
            const res = await client.delete(`admin/articles/${aid}/?role=${currentUser?.role || 'admin'}`);
            if (res.data.success) {
                setArticles(articles.filter(a => a.aid !== aid));
                showToast("Article supprimé avec succès.", "success");
            } else {
                showToast("Échec de la suppression.", "error");
            }
        } catch (err) { showToast("Erreur lors de la suppression.", "error"); }
    };

    const handleToggleUser = async (uid, currentStatus) => {
        try {
            const res = await client.post(`admin/users/${uid}/?role=${currentUser?.role || 'admin'}`);
            if (res.data.success) {
                // Update local users list if we have it
                setUsers(prev => prev.map(u => u.uid === uid ? { ...u, actif: res.data.actif } : u));
                showToast(res.data.actif ? "Utilisateur restauré !" : "Utilisateur banni avec succès !", "success");
            } else {
                showToast("Échec de la modification du statut.", "error");
            }
        } catch (err) {
            console.error(err);
            showToast("Erreur lors de la modération de l'utilisateur", "error");
        }
    };

    const handleSaveArticle = async (formData) => {
        if (!formData || !formData.titre || !formData.categorie || !formData.type || !formData.contenu) {
            showToast("Veuillez remplir au moins le titre, la catégorie, le type et le contenu de l'article.", "error");
            return;
        }

        try {
            const roleQuery = `?role=${currentUser?.role || 'admin'}`;
            const url = formData.aid ? `admin/articles/${formData.aid}/${roleQuery}` : `admin/articles/${roleQuery}`;
            const method = formData.aid ? 'put' : 'post';

            const payload = {
                ...formData,
                tags: typeof formData.tags === 'string' ? formData.tags.split(',').map(t => t.trim()) : (formData.tags || [])
            };

            const response = await client[method](url, payload);

            if (response.data.success) {
                showToast(formData.aid ? "Article mis à jour !" : "Article publié avec succès !", "success");
                setIsModalOpen(false);
                setEditingArticle(null);
                fetchData(); // Comprehensive refresh
            }
        } catch (error) {
            console.error("Save failed:", error);
            showToast("Erreur lors de l'enregistrement", "error");
        }
    };

    const handleDeleteComment = async (iid) => {
        if (!confirm("Supprimer ce commentaire ?")) return;
        try {
            const res = await client.delete(`admin/comments/${iid}/?role=${currentUser?.role || 'admin'}`);
            if (res.data.success) {
                setComments(comments.filter(c => c.iid !== iid));
                showToast("Commentaire supprimé.", "success");
            } else {
                showToast("Échec de la suppression du commentaire.", "error");
            }
        } catch (err) { console.error(err); showToast("Erreur lors de la suppression.", "error"); }
    };

    const handleSaveUser = async (formData) => {
        if (!formData || !formData.nom || !formData.email) {
            showToast("Veuillez remplir au minimum le nom et l'email.", "error");
            return;
        }
        try {
            const roleQuery = `?role=${currentUser?.role || 'admin'}`;
            const url = formData.uid ? `admin/users/${formData.uid}/${roleQuery}` : `admin/users/${roleQuery}`;
            const response = await client.post(url, formData);
            if (response.data.success) {
                setIsUserModalOpen(false);
                setEditingUser(null);
                fetchData();
                showToast(formData.uid ? "Utilisateur mis à jour." : "Utilisateur créé avec succès.", "success");
            } else {
                showToast("Échec de l'enregistrement.", "error");
            }
        } catch (error) { 
            console.error("Save User Error:", error, error.response); 
            const errorMsg = error.response?.data?.error || error.message || "Erreur de réseau";
            showToast("Erreur: " + errorMsg, "error"); 
        }
    };

    const handleSaveSource = async (formData) => {
        if (!formData || !formData.nom) {
            showToast("Veuillez remplir au minimum le nom de la source.", "error");
            return;
        }
        try {
            const roleQuery = `?role=${currentUser?.role || 'admin'}`;
            const url = formData.sid ? `admin/sources/${formData.sid}/${roleQuery}` : `admin/sources/${roleQuery}`;
            const method = formData.sid ? 'put' : 'post';
            const response = await client[method](url, formData);
            if (response.data.success) {
                setIsSourceModalOpen(false);
                setEditingSource(null);
                fetchData();
                showToast(formData.sid ? "Source mise à jour." : "Source créée avec succès.", "success");
            } else {
                showToast("Échec de l'enregistrement de la source.", "error");
            }
        } catch (error) { console.error(error); showToast("Erreur lors de l'enregistrement.", "error"); }
    };

    const handleDeleteSource = async (sid) => {
        if (!confirm("Supprimer cette source ?")) return;
        try {
            const res = await client.delete(`admin/sources/${sid}/?role=${currentUser?.role || 'admin'}`);
            if (res.data.success) {
                fetchData();
                showToast("Source supprimée.", "success");
            } else {
                showToast("Échec de la suppression de la source.", "error");
            }
        } catch (err) { console.error(err); showToast("Erreur lors de la suppression.", "error"); }
    };

    return (
        <div className="min-h-screen bg-black text-white flex overflow-hidden">

            {/* Sidebar Executive */}
            <aside className="w-80 glass border-r border-white/5 flex flex-col h-screen sticky top-0 shrink-0 z-40 shadow-2xl">
                <div className="p-10 border-b border-white/5 bg-gradient-to-br from-guinee-green/5 to-transparent">
                    <div className="flex items-center gap-4 group cursor-default">
                        <div className="w-12 h-12 rounded-2xl bg-guinee-green flex items-center justify-center shadow-lg shadow-guinee-green/20">
                            <Shield size={24} className="text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xl font-black tracking-tighter uppercase" style={{ fontFamily: 'var(--font-heading)' }}>IG <span className="text-guinee-green">COMMAND</span></span>
                            <span className="text-[9px] font-bold text-guinee-green uppercase tracking-widest leading-none mt-1" style={{ fontFamily: 'var(--font-main)' }}>Espace de Gestion</span>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
                    <nav className="p-8 space-y-3">
                    <p className="text-[10px] font-black uppercase text-text-muted tracking-[0.3em] mb-6 ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Management</p>
                    <SidebarItem icon={BarChart3} label="Tableau de Bord" active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} />
                    <SidebarItem icon={Newspaper} label="Bibliothèque Articles" active={activeTab === 'articles'} onClick={() => setActiveTab('articles')} />

                    {currentUser?.role === 'admin' && (
                        <>
                            <SidebarItem icon={Users} label="Gestion Lecteurs" active={activeTab === 'readers'} onClick={() => setActiveTab('readers')} />
                            <SidebarItem icon={Shield} label="Gestion Équipes" active={activeTab === 'editors'} onClick={() => setActiveTab('editors')} />
                            <SidebarItem icon={Activity} label="Gestion Sources" active={activeTab === 'sources'} onClick={() => setActiveTab('sources')} />
                            <SidebarItem icon={MessageSquare} label="Modération Centre" active={activeTab === 'comments'} onClick={() => setActiveTab('comments')} />
                        </>
                    )}
                    </nav>

                    <div className="p-10 border-t border-white/5 bg-white/[0.02] mt-auto space-y-8">
                        <div className="flex items-center gap-5 p-5 rounded-[24px] bg-white/5 border border-white/5 group cursor-pointer hover:bg-white/10 transition-all shadow-md" onClick={() => setActiveTab('profile')}>
                            <div className="w-12 h-12 rounded-full bg-guinee-green/20 overflow-hidden flex items-center justify-center border border-guinee-green/30 group-hover:border-guinee-green transition-all shadow-lg shrink-0">
                                {currentUser?.photo_url ? (
                                    <img src={getImageUrl(currentUser.photo_url)} className="w-full h-full object-cover" alt="" />
                                ) : (
                                    <span className="text-guinee-green font-black text-lg" style={{ fontFamily: 'var(--font-heading)' }}>{currentUser?.nom?.[0] || 'A'}</span>
                                )}
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-white line-clamp-1" style={{ fontFamily: 'var(--font-main)' }}>{currentUser?.nom || 'Admin'}</span>
                                <span className="text-[10px] text-guinee-green font-black uppercase tracking-widest mt-0.5" style={{ fontFamily: 'var(--font-heading)' }}>{currentUser?.role === 'admin' ? 'Commandant' : 'Rédacteur'}</span>
                            </div>
                        </div>
                        <button onClick={logout} className="w-full py-5 rounded-2xl glass hover:bg-guinee-red/10 text-text-muted hover:text-guinee-red flex items-center justify-center gap-4 transition-all text-xs font-black uppercase tracking-widest border border-white/5 hover:border-guinee-red/20 group shadow-lg" style={{ fontFamily: 'var(--font-heading)' }}>
                            <LogOut size={18} className="group-hover:rotate-12 transition-transform" /> Quitter la Console
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Workspace */}
            <main className="flex-1 flex flex-col h-screen overflow-y-auto bg-[radial-gradient(circle_at_top_right,rgba(0,154,68,0.05),transparent)]">

                {/* Executive TopBar */}
                <header className="h-24 glass border-b border-white/5 px-10 flex items-center justify-between sticky top-0 z-30 shrink-0">
                    <div className="flex items-center gap-8">
                        <h2 className="text-xl font-black uppercase tracking-tighter text-white" style={{ fontFamily: 'var(--font-heading)' }}>
                            {activeTab === 'stats' ? 'Rapport Global' :
                                activeTab === 'articles' ? 'Gestion Contenu' :
                                    activeTab === 'readers' ? 'Index Lecteurs' :
                                        activeTab === 'editors' ? 'Équipe Éditoriale' :
                                            activeTab === 'sources' ? 'Registres Sources' :
                                                activeTab === 'profile' ? 'Identité Exécutive' : 'Modération Flux'}
                        </h2>
                        <div className="h-6 w-[1px] bg-white/10" />
                        <div className="hidden md:flex items-center gap-3 text-text-muted" style={{ fontFamily: 'var(--font-main)' }}>
                            <Activity size={14} className="text-guinee-green" />
                            <span className="text-[10px] font-black uppercase tracking-widest">En Temps Réel</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        {(activeTab === 'readers' || activeTab === 'editors') && currentUser?.role === 'admin' && (
                            <button onClick={() => { setEditingUser({ role: activeTab === 'readers' ? 'user' : 'editor' }); setIsUserModalOpen(true); }} className="px-8 py-3 bg-white/5 border border-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-3">
                                <Plus size={16} /> {activeTab === 'readers' ? 'Nouveau Lecteur' : 'Nouveau Rédacteur'}
                            </button>
                        )}
                        {activeTab === 'sources' && currentUser?.role === 'admin' && (
                            <button onClick={() => { setEditingSource({}); setIsSourceModalOpen(true); }} className="px-8 py-3 bg-white/5 border border-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-3">
                                <Plus size={16} /> Ajouter Source
                            </button>
                        )}
                        {activeTab === 'articles' && (
                            <button onClick={() => { setEditingArticle({ type: 'Article', tags: [] }); setIsModalOpen(true); }} className="px-8 py-3 bg-guinee-green text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-guinee-green/20 hover:scale-105 transition-all flex items-center gap-3">
                                <Plus size={16} /> Publier
                            </button>
                        )}
                    </div>
                </header>

                {/* Dashboard Pulse */}
                <div className="p-10 lg:p-20 max-w-[1600px] mx-auto w-full">

                    <AnimatePresence mode="wait">
                        {activeTab === 'stats' && stats && (
                            <motion.div key="stats" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-16">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                                    <MetricCard icon={Newspaper} label="Articles" value={stats.totals.articles} trend="+12" color="green" />
                                    {currentUser?.role === 'admin' && (
                                        <>
                                            <MetricCard icon={Users} label="Identités" value={stats.totals.users} trend="+5" color="yellow" />
                                            <MetricCard icon={MessageSquare} label="Interactions" value={stats.totals.comments} trend="+24" color="red" />
                                        </>
                                    )}
                                    <MetricCard icon={Shield} label="Intégrité" value="99%" trend="OK" color="green" />
                                </div>

                                <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
                                    <div className="xl:col-span-7 glass rounded-[48px] p-12 border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent">
                                        <div className="flex justify-between items-center mb-12">
                                            <div>
                                                <h3 className="text-2xl font-black text-white">Segments Populaires</h3>
                                                <p className="text-text-muted text-xs font-bold mt-2">Répartition des publications par catégorie.</p>
                                            </div>
                                            <button className="p-3 bg-white/5 rounded-2xl text-text-muted"><Filter size={18} /></button>
                                        </div>
                                        <div className="space-y-8">
                                            {stats.trends.slice(0, 5).map((t, i) => (
                                                <div key={t._id} className="group cursor-default">
                                                    <div className="flex justify-between items-end mb-4">
                                                        <span className="text-sm font-black text-white group-hover:text-guinee-green transition-colors uppercase tracking-widest">{t._id}</span>
                                                        <span className="text-[10px] font-black bg-guinee-green/10 text-guinee-green px-3 py-1 rounded-lg">{t.count}</span>
                                                    </div>
                                                    <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                                                        <motion.div
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${(t.count / stats.trends[0].count) * 100}%` }}
                                                            className="h-full bg-gradient-to-r from-guinee-green to-guinee-green-deep rounded-full relative"
                                                        >
                                                            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)] animate-[shimmer_2s_infinite]" />
                                                        </motion.div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="xl:col-span-5 space-y-10">
                                        <div className="glass rounded-[48px] p-12 border-white/5">
                                            <h3 className="text-xl font-black text-white mb-10 flex items-center gap-4">
                                                <Activity size={20} className="text-guinee-yellow" /> Poids des Sources
                                            </h3>
                                            <div className="space-y-4">
                                                {stats.sources.slice(0, 4).map(s => (
                                                    <div key={s._id} className="flex justify-between items-center p-6 bg-white/5 rounded-3xl border border-white/5 hover:border-white/10 transition-all">
                                                        <span className="text-xs font-black uppercase text-white">{s._id}</span>
                                                        <span className="text-[10px] font-bold text-text-muted">{s.count} Pubs</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>


                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'articles' && (
                            <motion.div key="articles" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-premium overflow-hidden">
                                <div className="p-10 border-b border-white/5 bg-white/[0.01] flex justify-between items-center">
                                    <div className="flex items-center gap-4 bg-white/5 px-6 py-3 rounded-2xl border border-white/5 w-full max-w-md">
                                        <Search size={18} className="text-text-muted" />
                                        <input className="bg-transparent border-none outline-none text-xs text-white w-full font-bold placeholder:text-text-muted/50" style={{ fontFamily: 'var(--font-main)' }} placeholder="Filtrer par titre ou auteur..." />
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-text-muted border-b border-white/5">
                                            <tr style={{ fontFamily: 'var(--font-heading)' }}>
                                                <th className="px-10 py-6">ID / RÉFÉRENCE</th>
                                                <th className="px-10 py-6">TITRE ÉDITORIAL</th>
                                                <th className="px-10 py-6">SEGMENT</th>
                                                <th className="px-10 py-6">ENGAGEMENT</th>
                                                <th className="px-10 py-6">MODÉRATION</th>
                                                <th className="px-10 py-6 text-right">ACTIONS</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5 text-[11px]" style={{ fontFamily: 'var(--font-main)' }}>
                                            {articles.map(art => (
                                                <tr key={art.aid} className="hover:bg-white/[0.02] transition-colors group">
                                                    <td className="px-10 py-6 font-mono text-[10px] text-text-muted">#{art.aid.slice(-6)}</td>
                                                    <td className="px-10 py-6">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="font-bold text-white uppercase tracking-tight" style={{ fontFamily: 'var(--font-heading)' }}>{art.titre}</span>
                                                            <span className="text-[9px] text-guinee-green font-black uppercase tracking-widest leading-none">{art.source}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-6">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-white font-bold">{art.categorie}</span>
                                                            <span className="text-[9px] text-text-muted uppercase font-black tracking-widest">{art.type}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-6">
                                                        <div className="flex items-center gap-4 text-text-muted font-black">
                                                            <span className="flex items-center gap-1.5"><Eye size={12} /> {art.nb_vues}</span>
                                                            <span className="flex items-center gap-1.5"><Activity size={12} /> {art.nb_interactions || 0}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-6">
                                                        <div className="flex items-center gap-2 text-guinee-green font-black uppercase text-[9px]">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-guinee-green animate-pulse" /> PUBLIÉ
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-6 text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <button onClick={() => { setEditingArticle(art); setIsModalOpen(true); }} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-guinee-green hover:text-white transition-all text-text-muted"><Edit3 size={14} /></button>
                                                            <button onClick={() => handleDeleteArticle(art.aid)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-guinee-red hover:text-white transition-all text-text-muted"><Trash2 size={14} /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                        {(activeTab === 'readers' || activeTab === 'editors') && (
                            <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white/[0.02] p-8 rounded-[40px] border border-white/5 glass">
                                    <div className="flex flex-col gap-1">
                                        <h3 className="text-xl font-black text-white uppercase tracking-tighter" style={{ fontFamily: 'var(--font-heading)' }}>
                                            Base de Données <span className="text-guinee-green">{activeTab === 'readers' ? 'Lecteurs' : 'Rédacteurs & Admins'}</span>
                                        </h3>
                                        <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">
                                            {activeTab === 'readers' ? 'Gérez les accès du public.' : 'Gérez l\'équipe interne de la plateforme.'}
                                        </p>
                                    </div>
                                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                                        <div className="relative w-full sm:w-64 flex-shrink-0">
                                            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                                            <input
                                                type="text"
                                                placeholder="Rechercher par nom ou email..."
                                                value={userSearchTerm}
                                                onChange={(e) => setUserSearchTerm(e.target.value)}
                                                className="w-full h-12 bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 text-white text-xs font-bold focus:outline-none focus:border-guinee-green transition-all"
                                            />
                                        </div>
                                        <button onClick={() => { setEditingUser({ role: activeTab === 'readers' ? 'user' : 'editor' }); setIsUserModalOpen(true); }} className="w-full sm:w-auto px-8 py-4 btn-primary rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-guinee-green/20 hover:scale-[1.02] transition-all whitespace-nowrap" style={{ fontFamily: 'var(--font-heading)' }}>
                                            {activeTab === 'readers' ? 'Nouveau Lecteur' : 'Nouveau Membre'}
                                        </button>
                                    </div>
                                </div>
                                <div className="card-premium overflow-hidden">
                                    <table className="w-full text-left">
                                        <thead className="bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted border-b border-white/5">
                                            <tr style={{ fontFamily: 'var(--font-heading)' }}>
                                                <th className="px-10 py-8">Identité</th>
                                                <th className="px-10 py-8">Statut / Accès</th>
                                                <th className="px-10 py-8 text-right">Commandes</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {users
                                                .filter(u => activeTab === 'readers' ? u.role === 'user' : u.role !== 'user')
                                                .filter(u => userSearchTerm === '' || u.nom.toLowerCase().includes(userSearchTerm.toLowerCase()) || u.email.toLowerCase().includes(userSearchTerm.toLowerCase()))
                                                .map(u => (
                                                <tr key={u.uid} className="hover:bg-white/5 transition-colors group">
                                                    <td className="px-10 py-8">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-12 h-12 rounded-2xl bg-white/5 overflow-hidden flex items-center justify-center text-sm font-black group-hover:scale-105 transition-all border border-white/5">
                                                                {u.photo_url ? (
                                                                    <img src={getImageUrl(u.photo_url)} alt="" className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <span style={{ fontFamily: 'var(--font-heading)' }}>{u.nom[0]}</span>
                                                                )}
                                                            </div>
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-bold text-white uppercase">{u.nom}</span>
                                                                <span className="text-[10px] text-text-muted">{u.email}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className={`text-[10px] font-black uppercase flex items-center gap-2 ${u.actif ? 'text-guinee-green' : 'text-guinee-red'}`} style={{ fontFamily: 'var(--font-heading)' }}>
                                                            <div className={`w-2 h-2 rounded-full ${u.actif ? 'bg-guinee-green shadow-[0_0_8px_rgba(0,154,68,0.5)]' : 'bg-guinee-red shadow-[0_0_8px_rgba(238,30,45,0.5)]'}`} />
                                                            {u.actif ? 'Validé' : 'Suspendu'}
                                                            {u.role === 'admin' && <span className="ml-2 px-2 py-1 bg-guinee-yellow/10 text-guinee-yellow rounded-md text-[8px]">ADMIN</span>}
                                                            {u.role === 'editor' && <span className="ml-2 px-2 py-1 bg-white/10 text-white rounded-md text-[8px]">ÉDITEUR</span>}
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8 text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                onClick={() => { setEditingUser(u); setIsUserModalOpen(true); }}
                                                                className="px-4 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all border bg-white/5 text-text-muted border-white/10 hover:bg-white/10 hover:text-white"
                                                            >
                                                                Éditer
                                                            </button>
                                                            <button
                                                                onClick={() => handleToggleUser(u.uid, u.actif)}
                                                                className={`px-4 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all border ${u.actif ? 'bg-guinee-red/10 text-guinee-red border-guinee-red/20 hover:bg-guinee-red hover:text-white' : 'bg-guinee-green/10 text-guinee-green border-guinee-green/20 hover:bg-guinee-green hover:text-white'}`}
                                                            >
                                                                {u.actif ? 'Révoquer' : 'Restaurer'}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'sources' && (
                            <motion.div key="sources" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                                <div className="flex justify-between items-center bg-white/[0.02] p-8 rounded-[40px] border border-white/5 glass">
                                    <div className="flex flex-col gap-1">
                                        <h3 className="text-xl font-black text-white uppercase tracking-tighter" style={{ fontFamily: 'var(--font-heading)' }}>Registres des <span className="text-guinee-green">Sources Officielles</span></h3>
                                        <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Gérez les médias partenaires et les flux d'information.</p>
                                    </div>
                                    <button onClick={() => { setEditingSource({}); setIsSourceModalOpen(true); }} className="px-10 py-5 btn-primary rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-guinee-green/20 hover:scale-[1.02] transition-all" style={{ fontFamily: 'var(--font-heading)' }}>
                                        Nouvelle Source
                                    </button>
                                </div>
                                <div className="card-premium overflow-hidden">
                                    <table className="w-full text-left">
                                        <thead className="bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-text-muted border-b border-white/5">
                                            <tr style={{ fontFamily: 'var(--font-heading)' }}>
                                                <th className="px-10 py-8">Source Officielle</th>
                                                <th className="px-10 py-8">Site Web / URL</th>
                                                <th className="px-10 py-8 text-right">Commandes</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {sources.map(s => (
                                                <tr key={s.sid} className="hover:bg-white/5 transition-colors group">
                                                    <td className="px-10 py-8">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-12 h-12 rounded-2xl bg-white/10 overflow-hidden flex items-center justify-center border border-white/5">
                                                                <img src={getImageUrl(s.logo_url) || '/placeholder_source.png'} alt={s.nom} className="w-8 h-8 object-contain" />
                                                            </div>
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-black text-white uppercase tracking-wider">{s.nom}</span>
                                                                <span className="text-[9px] text-guinee-green font-bold uppercase">{s.sid}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <span className="text-[10px] font-mono text-text-muted">{s.url}</span>
                                                    </td>
                                                    <td className="px-10 py-8 text-right">
                                                        <div className="flex justify-end gap-3">
                                                            <button onClick={() => { setEditingSource(s); setIsSourceModalOpen(true); }} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-guinee-green transition-all"><Edit3 size={16} /></button>
                                                            <button onClick={() => handleDeleteSource(s.sid)} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-guinee-red transition-all"><Trash2 size={16} /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'profile' && (
                            <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                                <div className="lg:col-span-1 space-y-10">
                                    <div className="card-premium p-10 flex flex-col items-center text-center">
                                        <div className="w-40 h-40 rounded-[48px] bg-white/5 border border-white/10 p-2 mb-8 group relative">
                                            <div className="w-full h-full rounded-[40px] overflow-hidden shadow-2xl">
                                                {currentUser?.photo_url ? (
                                                    <img src={getImageUrl(currentUser.photo_url)} className="w-full h-full object-cover" alt="" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-guinee-green/10 text-4xl font-black text-guinee-green" style={{ fontFamily: 'var(--font-heading)' }}>{currentUser?.nom?.[0] || 'A'}</div>
                                                )}
                                            </div>
                                            <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-guinee-green flex items-center justify-center text-white shadow-lg border-4 border-black">
                                                <Shield size={18} />
                                            </div>
                                        </div>
                                        <h3 className="text-2xl font-black text-white uppercase tracking-tighter" style={{ fontFamily: 'var(--font-heading)' }}>{currentUser?.nom}</h3>
                                        <p className="text-guinee-green font-black uppercase text-[10px] tracking-widest mt-2">{currentUser?.role === 'admin' ? 'Commandant Suprême' : 'Rédacteur Officiel'}</p>

                                        <div className="w-full h-[1px] bg-white/5 my-8" />

                                        <div className="grid grid-cols-2 w-full gap-4">
                                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                                <p className="text-[9px] text-text-muted font-bold uppercase mb-1">Actions</p>
                                                <p className="text-xl font-black text-white" style={{ fontFamily: 'var(--font-heading)' }}>1.2k</p>
                                            </div>
                                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                                <p className="text-[9px] text-text-muted font-bold uppercase mb-1">Impact</p>
                                                <p className="text-xl font-black text-guinee-green" style={{ fontFamily: 'var(--font-heading)' }}>94%</p>
                                            </div>
                                        </div>
                                    </div>

                                    <button onClick={logout} className="w-full py-6 rounded-3xl bg-guinee-red/10 border border-guinee-red/20 text-guinee-red font-black uppercase text-xs tracking-[0.2em] hover:bg-guinee-red hover:text-white transition-all shadow-xl shadow-guinee-red/10" style={{ fontFamily: 'var(--font-heading)' }}>
                                        Terminer la Session
                                    </button>
                                </div>

                                <div className="lg:col-span-2 space-y-10">
                                    <div className="card-premium p-12">
                                        <h4 className="text-lg font-black text-white uppercase mb-8" style={{ fontFamily: 'var(--font-heading)' }}>Paramètres d'Identité</h4>
                                        <div className="space-y-8">
                                            <div className="grid grid-cols-2 gap-8">
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-guinee-green uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Nom Exécutif</label>
                                                    <input className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold" value={currentUser?.nom || ''} readOnly />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-guinee-green uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Email Officiel</label>
                                                    <input className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold" value={currentUser?.email || ''} readOnly />
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-guinee-yellow uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Photo de Profil (Avatar)</label>
                                                <div className="flex gap-4 items-center">
                                                    <input 
                                                        type="file" 
                                                        ref={adminPhotoInputRef} 
                                                        onChange={async (e) => {
                                                            const file = e.target.files[0];
                                                            if (file) {
                                                                const url = await handleLocalImageUpload(file, 'avatar');
                                                                if (url) {
                                                                    try {
                                                                        const res = await client.post('profile/photo/', {
                                                                            uid: currentUser.uid,
                                                                            photo_url: url
                                                                        });
                                                                        if (res.data.success) {
                                                                            setUser({ ...currentUser, photo_url: url });
                                                                            alert("Photo de profil mise à jour !");
                                                                        }
                                                                    } catch (err) {
                                                                        alert("Erreur lors de la mise à jour");
                                                                    }
                                                                }
                                                            }
                                                        }} 
                                                        className="hidden" 
                                                        accept="image/*" 
                                                    />
                                                    <button onClick={() => adminPhotoInputRef.current.click()} className="px-8 py-5 w-full bg-white/5 rounded-2xl text-white font-bold text-[10px] uppercase border border-white/10 hover:border-guinee-yellow transition-all flex justify-center items-center gap-3" style={{ fontFamily: 'var(--font-heading)' }}>
                                                        <Camera size={16} /> Choisir depuis ce PC
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="card-premium p-12 bg-gradient-to-br from-guinee-green/5 to-transparent border-guinee-green/10">
                                        <div className="flex items-start gap-6">
                                            <div className="w-14 h-14 rounded-2xl bg-guinee-green/20 flex items-center justify-center text-guinee-green border border-guinee-green/30">
                                                <Shield size={24} />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="text-lg font-black text-white uppercase tracking-tighter" style={{ fontFamily: 'var(--font-heading)' }}>Sécurité du Niveau de Commande</h4>
                                                <p className="text-text-muted text-sm mt-2 leading-relaxed" style={{ fontFamily: 'var(--font-main)' }}>
                                                    Votre compte dispose des privilèges de niveau Admin (Commandant). Toutes vos actions sont journalisées pour la sécurité de la plateforme InfoGuinée.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'comments' && (
                            <motion.div key="comments" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                                {comments.map(c => (
                                    <div key={c.iid} className="glass p-10 rounded-[48px] border-white/5 bg-gradient-to-br from-white/[0.01] to-transparent">
                                        <div className="flex flex-col md:flex-row gap-10">
                                            <div className="w-16 h-16 rounded-[24px] bg-guinee-red/10 flex items-center justify-center text-guinee-red shrink-0">
                                                <MessageSquare size={28} />
                                            </div>
                                            <div className="flex-1 space-y-6">
                                                <div className="flex flex-wrap items-center justify-between gap-6">
                                                    <span className="text-lg font-black text-white">{c.user_name || 'Anonyme'}</span>
                                                    <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest">{new Date(c.date_interaction).toLocaleString()}</span>
                                                </div>
                                                <p className="text-xl text-white font-medium italic">"{c.contenu}"</p>
                                                <div className="flex gap-4 pt-6">
                                                    <button onClick={() => handleDeleteComment(c.iid)} className="px-8 py-4 bg-guinee-red/20 text-guinee-red text-[10px] font-black uppercase rounded-2xl border border-guinee-red/30 hover:bg-guinee-red hover:text-white transition-all">Supprimer le Commentaire</button>
                                                    <button
                                                        onClick={async () => {
                                                            if (!c.uid) return alert("ID Utilisateur introuvable.");
                                                            if (confirm("Bannir définitivement cet auteur ?")) {
                                                                await handleToggleUser(c.uid, true);
                                                                // Also delete the comment automatically for better UX
                                                                handleDeleteComment(c.iid);
                                                            }
                                                        }}
                                                        className="px-8 py-4 bg-white/5 text-text-muted text-[10px] font-black uppercase rounded-2xl border border-white/10 hover:border-guinee-red hover:text-white hover:bg-guinee-red/10 transition-all"
                                                    >
                                                        Bannir l'Auteur
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <AnimatePresence>
                    {isModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-[#0a0a0c] border border-white/10 w-full max-w-5xl h-[90vh] rounded-[64px] overflow-hidden flex flex-col">
                                <div className="p-12 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
                                    <div className="flex flex-col gap-1">
                                        <h3 className="text-3xl font-black text-white uppercase tracking-tighter" style={{ fontFamily: 'var(--font-heading)' }}>{editingArticle?.aid ? 'Éditer' : 'Créer'} <span className="text-guinee-green">Article</span></h3>
                                        <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest" style={{ fontFamily: 'var(--font-main)' }}>Configuration des métadonnées et du contenu editorial.</p>
                                    </div>
                                    <button onClick={() => setIsModalOpen(false)} className="text-white hover:text-guinee-red transition-colors"><XCircle size={32} /></button>
                                </div>

                                <div className="p-12 overflow-y-auto space-y-12 flex-1 scrollbar-premium">
                                    {/* Primary Info */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-guinee-green uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Titre de l'article</label>
                                            <input className="w-full bg-white/5 border border-white/10 p-6 rounded-3xl text-white font-bold focus:border-guinee-green transition-all" value={editingArticle?.titre || ''} onChange={e => setEditingArticle({ ...editingArticle, titre: e.target.value })} placeholder="Ex: Grand projet à Conakry..." />
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-guinee-green uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Source / Média</label>
                                            <input className="w-full bg-white/5 border border-white/10 p-6 rounded-3xl text-white font-bold focus:border-guinee-green transition-all" value={editingArticle?.source || ''} onChange={e => setEditingArticle({ ...editingArticle, source: e.target.value })} placeholder="Ex: Guinée News, Horoya..." />
                                        </div>
                                    </div>

                                    {/* Category & Type */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-guinee-green uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Catégorie</label>
                                            <select className="w-full bg-white/5 border border-white/10 p-6 rounded-3xl text-white font-bold focus:border-guinee-green appearance-none cursor-pointer" value={editingArticle?.categorie || ''} onChange={e => setEditingArticle({ ...editingArticle, categorie: e.target.value })}>
                                                <option value="" className="bg-[#111] text-white">Sélectionner une catégorie</option>
                                                {["Politique", "Sport", "Économie", "Santé", "Éducation", "Afrique", "Culture", "Technologie", "Justice"].map(c => <option key={c} value={c} className="bg-[#111] text-white">{c}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-guinee-green uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Format Média</label>
                                            <select className="w-full bg-white/5 border border-white/10 p-6 rounded-3xl text-white font-bold focus:border-guinee-green appearance-none cursor-pointer" value={editingArticle?.type || ''} onChange={e => setEditingArticle({ ...editingArticle, type: e.target.value })}>
                                                <option value="Article" className="bg-[#111] text-white">Article Standard</option>
                                                <option value="Vidéo" className="bg-[#111] text-white">Reportage Vidéo</option>
                                                <option value="Podcast" className="bg-[#111] text-white">Podcast Audio</option>
                                            </select>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-guinee-green uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Tags (séparés par des virgules)</label>
                                            <input className="w-full bg-white/5 border border-white/10 p-6 rounded-3xl text-white font-bold focus:border-guinee-green transition-all" value={Array.isArray(editingArticle?.tags) ? editingArticle.tags.join(', ') : (editingArticle?.tags || '')} onChange={e => setEditingArticle({ ...editingArticle, tags: e.target.value })} placeholder="Ex: sport, football, conakry" />
                                        </div>
                                    </div>

                                    {/* Media URLs */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-white/5">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-guinee-yellow uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Image de Couverture</label>
                                            <div className="flex gap-6 items-center bg-white/5 border border-white/10 p-6 rounded-3xl">
                                                <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center relative shrink-0">
                                                    {editingArticle?.image_url ? (
                                                        <img src={getImageUrl(editingArticle.image_url)} alt="Aperçu" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-[10px] text-text-muted">Aperçu</span>
                                                    )}
                                                </div>
                                                <div className="flex-1 space-y-3">
                                                    <input 
                                                        type="file" 
                                                        accept="image/*"
                                                        className="hidden" 
                                                        id="article-cover-upload"
                                                        onChange={async (e) => {
                                                            const file = e.target.files[0];
                                                            if (file) {
                                                                const url = await handleLocalImageUpload(file, 'article');
                                                                if (url) setEditingArticle({ ...editingArticle, image_url: url });
                                                            }
                                                        }}
                                                    />
                                                    <label htmlFor="article-cover-upload" className="inline-block px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-guinee-yellow rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all cursor-pointer">
                                                        Choisir depuis ce PC
                                                    </label>
                                                    <p className="text-[9px] text-text-muted">Format recommandé: PNG, JPG ou WEBP (max. 2Mo)</p>
                                                </div>
                                            </div>
                                        </div>
                                        {editingArticle?.type === 'Vidéo' ? (
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-guinee-red uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Fichier Vidéo (MP4)</label>
                                                <div className="flex gap-6 items-center bg-white/5 border border-white/10 p-6 rounded-3xl">
                                                    <div className="flex-1 space-y-3">
                                                        <input 
                                                            type="file" 
                                                            accept="video/mp4,video/webm"
                                                            className="hidden" 
                                                            id="article-video-upload"
                                                            onChange={async (e) => {
                                                                const file = e.target.files[0];
                                                                if (file) {
                                                                    const url = await handleLocalImageUpload(file, 'video');
                                                                    if (url) setEditingArticle({ ...editingArticle, video_url: url });
                                                                }
                                                            }}
                                                        />
                                                        <label htmlFor="article-video-upload" className="inline-block px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-guinee-red rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all cursor-pointer w-full text-center">
                                                            {editingArticle?.video_url ? "Remplacer la vidéo" : "Choisir la vidéo depuis ce PC"}
                                                        </label>
                                                        {editingArticle?.video_url && <p className="text-[10px] text-guinee-green text-center mt-2">Vidéo importée ✓</p>}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : editingArticle?.type === 'Podcast' ? (
                                            <div className="space-y-4">
                                                <label className="text-[10px] font-black text-guinee-red uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Fichier Audio (MP3)</label>
                                                <div className="flex gap-6 items-center bg-white/5 border border-white/10 p-6 rounded-3xl">
                                                    <div className="flex-1 space-y-3">
                                                        <input 
                                                            type="file" 
                                                            accept="audio/mp3,audio/mpeg"
                                                            className="hidden" 
                                                            id="article-audio-upload"
                                                            onChange={async (e) => {
                                                                const file = e.target.files[0];
                                                                if (file) {
                                                                    const url = await handleLocalImageUpload(file, 'audio');
                                                                    if (url) setEditingArticle({ ...editingArticle, audio_url: url });
                                                                }
                                                            }}
                                                        />
                                                        <label htmlFor="article-audio-upload" className="inline-block px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-guinee-red rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all cursor-pointer w-full text-center">
                                                            {editingArticle?.audio_url ? "Remplacer l'audio" : "Choisir l'audio depuis ce PC"}
                                                        </label>
                                                        {editingArticle?.audio_url && <p className="text-[10px] text-guinee-green text-center mt-2">Audio importé ✓</p>}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : null}
                                    </div>

                                    {/* Content Area */}
                                    <div className="space-y-4 pt-6 border-t border-white/5">
                                        <label className="text-[10px] font-black text-guinee-green uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Résumé (Accroche)</label>
                                        <textarea className="w-full bg-white/5 border border-white/10 p-6 rounded-3xl text-white h-24 focus:border-guinee-green transition-all" value={editingArticle?.resume || ''} onChange={e => setEditingArticle({ ...editingArticle, resume: e.target.value })} placeholder="Court extrait pour le fil d'actualité..." />
                                    </div>

                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-guinee-green uppercase tracking-widest ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Corps de l'Article (Markdown / Plain Text)</label>
                                        <textarea className="w-full bg-white/5 border border-white/10 p-8 rounded-[40px] text-white h-96 focus:border-guinee-green transition-all leading-relaxed" value={editingArticle?.contenu || ''} onChange={e => setEditingArticle({ ...editingArticle, contenu: e.target.value })} placeholder="Rédigez ici le contenu complet de votre article..." />
                                    </div>
                                </div>

                                <div className="p-10 border-t border-white/5 bg-white/[0.01] flex justify-end gap-6">
                                    <button onClick={() => setIsModalOpen(false)} className="px-10 py-5 text-text-muted hover:text-white font-bold transition-all uppercase tracking-widest text-[10px]" style={{ fontFamily: 'var(--font-heading)' }}>Annuler les modifications</button>
                                    <button onClick={() => handleSaveArticle(editingArticle)} className="px-16 py-5 btn-primary rounded-2xl shadow-xl shadow-guinee-green/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-4 text-[11px] font-black uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)' }}>
                                        <Check size={20} /> Valider & Publier l'Edition
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}

                    {/* User Modal */}
                    {isUserModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-[#0a0a0c] border border-white/10 w-full max-w-2xl max-h-[90vh] rounded-[64px] overflow-hidden flex flex-col shadow-2xl">
                                <div className="p-12 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
                                    <h3 className="text-2xl font-black text-white" style={{ fontFamily: 'var(--font-heading)' }}>{editingUser?.uid ? 'Mettre à jour' : 'Nouvel'} Utilisateur</h3>
                                    <button onClick={() => setIsUserModalOpen(false)} className="text-white hover:text-guinee-red transition-colors"><XCircle size={28} /></button>
                                </div>
                                <div className="p-12 space-y-8 overflow-y-auto custom-scrollbar flex-1">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase text-guinee-green ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Nom complet</label>
                                            <input className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold" style={{ fontFamily: 'var(--font-main)' }} value={editingUser?.nom || ''} onChange={e => setEditingUser({ ...editingUser, nom: e.target.value })} />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase text-guinee-green ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Email</label>
                                            <input className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold" style={{ fontFamily: 'var(--font-main)' }} value={editingUser?.email || ''} onChange={e => setEditingUser({ ...editingUser, email: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase text-guinee-green ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Rôle Attribué</label>
                                            <div className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold uppercase tracking-widest text-[11px]" style={{ fontFamily: 'var(--font-heading)' }}>
                                                {editingUser?.role === 'admin' ? 'Administrateur' : editingUser?.role === 'editor' ? 'Rédacteur Officiel' : 'Lecteur Public'}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase text-guinee-green ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Mot de Passe</label>
                                            <input className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold" style={{ fontFamily: 'var(--font-main)' }} type="password" onChange={e => setEditingUser({ ...editingUser, password: e.target.value })} placeholder="Laisser vide pour garder l'ancien" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black uppercase text-guinee-yellow ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Photo de Profil (Avatar)</label>
                                        <div className="flex gap-6 items-center bg-white/5 border border-white/10 p-5 rounded-2xl">
                                            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center relative shrink-0">
                                                {editingUser?.photo_url ? (
                                                    <img src={getImageUrl(editingUser.photo_url)} alt="Aperçu" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-[9px] text-text-muted">Aucune</span>
                                                )}
                                            </div>
                                            <div className="flex-1 space-y-2">
                                                <input 
                                                    type="file" 
                                                    accept="image/*"
                                                    className="hidden" 
                                                    id="user-avatar-upload"
                                                    onChange={async (e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            const url = await handleLocalImageUpload(file, 'avatar');
                                                            if (url) setEditingUser({ ...editingUser, photo_url: url });
                                                        }
                                                    }}
                                                />
                                                <label htmlFor="user-avatar-upload" className="inline-block px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-guinee-yellow rounded-xl text-[9px] font-black text-white uppercase tracking-widest transition-all cursor-pointer">
                                                    Choisir depuis ce PC
                                                </label>
                                                <p className="text-[8px] text-text-muted">PNG ou JPG (max. 2Mo)</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-10 border-t border-white/5 flex justify-end gap-4 bg-white/[0.01]">
                                    <button onClick={() => setIsUserModalOpen(false)} className="px-8 font-bold text-text-muted hover:text-white uppercase text-[10px] tracking-widest" style={{ fontFamily: 'var(--font-heading)' }}>Fermer</button>
                                    <button onClick={() => handleSaveUser(editingUser)} className="px-12 py-4 btn-primary rounded-xl text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-heading)' }}>Enregistrer l'Identité</button>
                                </div>
                            </motion.div>
                        </div>
                    )}

                    {/* Source Modal */}
                    {isSourceModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-[#0a0a0c] border border-white/10 w-full max-w-2xl rounded-[64px] overflow-hidden flex flex-col shadow-2xl">
                                <div className="p-12 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
                                    <h3 className="text-3xl font-black text-white" style={{ fontFamily: 'var(--font-heading)' }}>{editingSource?.sid ? 'Éditer' : 'Nouvelle'} <span className="text-guinee-green">Source</span></h3>
                                    <button onClick={() => setIsSourceModalOpen(false)} className="text-white hover:text-guinee-red transition-colors"><XCircle size={32} /></button>
                                </div>
                                <div className="p-12 space-y-8">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase text-guinee-green ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Nom du Média</label>
                                            <input className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold" style={{ fontFamily: 'var(--font-main)' }} value={editingSource?.nom || ''} onChange={e => setEditingSource({ ...editingSource, nom: e.target.value })} placeholder="Ex: Horoya, Guinée News..." />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase text-guinee-green ml-4" style={{ fontFamily: 'var(--font-heading)' }}>URL du Site Officiel</label>
                                            <input className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white font-bold" style={{ fontFamily: 'var(--font-main)' }} value={editingSource?.url || ''} onChange={e => setEditingSource({ ...editingSource, url: e.target.value })} placeholder="https://..." />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black uppercase text-guinee-yellow ml-4" style={{ fontFamily: 'var(--font-heading)' }}>Logo du Média</label>
                                        <div className="flex gap-6 items-center bg-white/5 border border-white/10 p-5 rounded-2xl">
                                            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center p-2 shrink-0">
                                                {editingSource?.logo_url ? (
                                                    <img src={getImageUrl(editingSource.logo_url)} alt="Aperçu" className="w-full h-full object-contain" />
                                                ) : (
                                                    <span className="text-[9px] text-text-muted">Aucun</span>
                                                )}
                                            </div>
                                            <div className="flex-1 space-y-2">
                                                <input 
                                                    type="file" 
                                                    accept="image/*"
                                                    className="hidden" 
                                                    id="source-logo-upload"
                                                    onChange={async (e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            const url = await handleLocalImageUpload(file, 'source');
                                                            if (url) setEditingSource({ ...editingSource, logo_url: url });
                                                        }
                                                    }}
                                                />
                                                <label htmlFor="source-logo-upload" className="inline-block px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-guinee-yellow rounded-xl text-[9px] font-black text-white uppercase tracking-widest transition-all cursor-pointer">
                                                    Choisir depuis ce PC
                                                </label>
                                                <p className="text-[8px] text-text-muted">PNG ou SVG (max. 50Mo)</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-10 border-t border-white/5 flex justify-end gap-4 bg-white/[0.01]">
                                    <button onClick={() => setIsSourceModalOpen(false)} className="px-8 font-bold text-text-muted hover:text-white uppercase text-[10px] tracking-widest" style={{ fontFamily: 'var(--font-heading)' }}>Fermer</button>
                                    <button onClick={() => handleSaveSource(editingSource)} className="px-12 py-4 btn-primary rounded-xl text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-heading)' }}>Enregistrer la Source</button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-5 px-6 py-5 rounded-3xl transition-all duration-500 relative group ${active
            ? 'bg-gradient-to-r from-guinee-green to-guinee-green-deep text-white shadow-xl shadow-guinee-green/20'
            : 'text-text-muted hover:text-white hover:bg-white/5'
            }`}
    >
        <div className={`p-2 rounded-xl transition-all ${active ? 'bg-white/20' : 'bg-transparent'}`}>
            <Icon size={20} strokeWidth={active ? 2.5 : 2} />
        </div>
        <span className={`text-[11px] font-bold uppercase tracking-[0.15em] ${active ? 'opacity-100' : 'opacity-70 group-hover:opacity-100 transition-opacity'}`} style={{ fontFamily: 'var(--font-heading)' }}>{label}</span>
        {active && (
            <motion.div layoutId="active-nav" className="absolute right-4 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_#fff]" />
        )}
    </button>
);

const MetricCard = ({ icon: Icon, label, value, trend, color }) => (
    <div className="card-premium p-10 relative overflow-hidden group">
        <div className={`absolute -top-10 -right-10 w-40 h-40 bg-guinee-${color}/10 blur-[80px] group-hover:bg-guinee-${color}/20 transition-all duration-700`} />

        <div className="flex justify-between items-start mb-10 relative z-10">
            <div className={`w-14 h-14 rounded-2xl bg-guinee-${color}/10 border border-guinee-${color}/20 flex items-center justify-center text-guinee-${color} shadow-lg`}>
                <Icon size={24} />
            </div>
            <span className={`text-[10px] font-black px-3 py-1 bg-guinee-${color}/10 text-guinee-${color} rounded-full border border-guinee-${color}/20`} style={{ fontFamily: 'var(--font-heading)' }}>
                {trend}
            </span>
        </div>

        <div className="relative z-10">
            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]" style={{ fontFamily: 'var(--font-heading)' }}>{label}</p>
            <p className="text-4xl font-black text-white mt-3 italic tracking-tighter" style={{ fontFamily: 'var(--font-heading)' }}>{value}</p>
        </div>
    </div>
);

export default Admin;
