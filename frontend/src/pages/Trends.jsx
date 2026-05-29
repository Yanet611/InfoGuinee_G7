import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, BarChart3, Users, Newspaper, Zap, Activity, Globe, MessageSquare, Flame, Heart, Share2 } from 'lucide-react';
import client from '../api/client';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Trends = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user && (user.role === 'admin' || user.role === 'editor')) {
            navigate('/admin');
        }
    }, [user, navigate]);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await client.get('public/stats/');
                if (response.data.success) {
                    setStats(response.data.stats);
                }
            } catch (error) {
                console.error("Error fetching stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="flex flex-col items-center gap-6">
                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="w-16 h-16 rounded-full border-4 border-guinee-green/30 border-t-guinee-green flex items-center justify-center">
                    <Activity size={24} className="text-guinee-green" />
                </motion.div>
                <span className="text-xs font-black text-text-secondary uppercase tracking-[0.3em]">Analyse des données en cours</span>
            </div>
        </div>
    );

    if (!stats) return <div className="pt-40 text-center text-text-secondary">Les statistiques ne sont pas disponibles pour le moment.</div>;

    return (
        <div className="pt-40 pb-32">
            <div className="container-premium">

                {/* Header Section */}
                <div className="max-w-4xl mb-20 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-4 text-guinee-green font-black text-[10px] uppercase tracking-widest"
                    >
                        <TrendingUp size={14} /> Insights & Performances NoSQL
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-6xl lg:text-7xl font-black text-white leading-tight tracking-tighter"
                    >
                        Le pouls de la <span className="text-guinee-green">Guinée</span> en temps réel.
                    </motion.h1>
                </div>


                {/* Advanced Data Blocks */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

                    {/* Central: Trending Topics */}
                    <div className="lg:col-span-12 space-y-12 h-fit">
                        <div className="card-premium p-12 relative overflow-hidden bg-gradient-to-br from-guinee-green/10 to-transparent">
                            <h3 className="text-2xl font-black text-white mb-12 flex items-center gap-4">
                                <Zap size={24} className="text-guinee-yellow" /> Sujets Brûlants
                            </h3>
                            <div className="flex flex-wrap gap-4">
                                {stats.trends.map((tag, i) => (
                                    <motion.div
                                        key={tag._id}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.05 }}
                                        className={`px-6 py-4 rounded-2xl glass flex items-center gap-4 transition-all hover:border-guinee-green cursor-default ${i === 0 ? 'border-guinee-green/50 bg-guinee-green/5' : 'border-white/5'}`}
                                    >
                                        <span className={`text-sm font-black ${i === 0 ? 'text-guinee-green' : 'text-text-secondary'}`}># {tag._id}</span>
                                        <div className="h-4 w-[1px] bg-white/10" />
                                        <span className="text-[10px] font-black text-white">{tag.count} articles</span>
                                    </motion.div>
                                ))}
                            </div>
                            <div className="mt-12 pt-8 border-t border-white/5">
                                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest leading-relaxed">
                                    Données extraites via l'opérateur MongoDB <strong>$unwind</strong> sur la collection <code>articles</code>.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Trending Articles Section */}
                <div className="mt-32">
                    <div className="flex items-end justify-between mb-16">
                        <div className="space-y-4">
                            <h2 className="text-5xl font-black text-white">Articles les plus <span className="text-guinee-green">Engageants</span></h2>
                            <p className="text-text-secondary max-w-xl">Les 10 actualités les plus commentées et partagées en ce moment.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {stats.engagement.map((item, i) => (
                            <Link key={item.aid} to={`/article/${item.aid}`} className="block">
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="group card-premium p-6 hover:border-guinee-green/30 transition-all flex gap-6 bg-white/5 overflow-hidden"
                                >
                                    {/* Thumbnail */}
                                    <div className="w-32 h-32 rounded-2xl overflow-hidden flex-shrink-0 relative">
                                        <img
                                            src={item.image_url ? `http://localhost:8000${item.image_url}` : `data:image/svg+xml;utf8,<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="%230a0a0c"/><text x="50%" y="50%" font-family="sans-serif" font-size="40" fill="%23009A44" font-weight="800" text-anchor="middle" dominant-baseline="middle">INFO</text></svg>`}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            alt=""
                                        />
                                        <div className="absolute top-2 left-2 w-8 h-8 rounded-lg glass bg-black/40 flex items-center justify-center text-xs font-black text-white border border-white/10">
                                            #{i + 1}
                                        </div>
                                    </div>

                                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-[8px] font-black text-guinee-green uppercase tracking-widest">{item.categorie}</span>
                                            <div className="h-[1px] w-4 bg-white/10" />
                                            <span className="text-[8px] font-black text-text-muted uppercase">Score: {Math.round(item.popularity_score)}</span>
                                        </div>
                                        <h4 className="text-lg font-bold text-white group-hover:text-guinee-green transition-colors line-clamp-2 leading-snug mb-3">
                                            {item.titre}
                                        </h4>
                                        <div className="flex items-center gap-4 opacity-70">
                                            <StatMini icon={Heart} val={item.nb_likes || 0} color="red" />
                                            <StatMini icon={MessageSquare} val={item.nb_commentaires} color="green" />
                                        </div>
                                    </div>
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const BigStatCard = ({ label, value, icon: Icon, color, desc }) => (
    <div className="card-premium p-10 relative group overflow-hidden">
        <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-20 -z-10 bg-guinee-${color}`} />
        <div className="flex justify-between items-start mb-8">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all bg-white/5 text-text-secondary group-hover:bg-guinee-${color} group-hover:text-white`}>
                <Icon size={24} />
            </div>
            <div className="flex flex-col items-end">
                <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">{label}</span>
                <span className="text-4xl font-black text-white mt-1">{value.toLocaleString()}</span>
            </div>
        </div>
        <p className="text-xs font-bold text-text-secondary">{desc}</p>
    </div>
);


const StatMini = ({ icon: Icon, val, color }) => (
    <div className="flex items-center gap-2">
        <Icon size={14} className={`text-guinee-${color}`} />
        <span className="text-xs font-black text-white">{val}</span>
    </div>
);

export default Trends;
