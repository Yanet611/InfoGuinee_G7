import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import client from '../api/client';
import ArticleCard from '../components/ArticleCard';
import { Rss, Sparkles, Settings2, ArrowRight, UserCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const Feed = () => {
    const { user, loading: authLoading } = useAuth();
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            const fetchFeed = async () => {
                try {
                    const response = await client.post('articles/feed/', {
                        preferences: user.preferences
                    });
                    if (response.data.success) {
                        setArticles(response.data.feed);
                    }
                } catch (error) {
                    console.error("Error fetching feed:", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchFeed();
        }
    }, [user]);

    if (authLoading) return null;
    if (!user) return <Navigate to="/login" />;

    return (
        <div className="pt-40 pb-32">
            <div className="container-premium">

                {/* Header Section */}
                <div className="mb-24">
                    <div className="max-w-4xl space-y-8">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-4 text-guinee-green font-black text-[10px] uppercase tracking-widest"
                        >
                            <Sparkles size={14} /> Intelligence de Curation InfoGuinée
                        </motion.div>
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-6xl font-black text-white leading-tight tracking-tighter"
                        >
                            Bonjour, <span className="text-guinee-green">{user.nom.split(' ')[0]}</span>. Voici votre fil exclusif.
                        </motion.h1>
                        <div className="flex flex-wrap gap-3">
                            {user.preferences.map(pref => (
                                <span key={pref} className="px-5 py-2.5 glass border-guinee-green/30 bg-guinee-green/5 text-guinee-green text-[10px] font-black uppercase tracking-widest rounded-xl">
                                    {pref}
                                </span>
                            ))}
                            <Link to="/profile" className="px-5 py-2.5 glass border-white/10 text-text-muted hover:text-white transition-all text-[10px] font-black uppercase tracking-widest rounded-xl flex items-center gap-2">
                                <Settings2 size={12} /> Ajuster mes centres d'intérêt
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="space-y-12">
                    <div className="flex items-center justify-between">
                        <h2 className="text-3xl font-black text-white flex items-center gap-4">
                            <Rss size={28} className="text-guinee-green" /> Recommandations pour vous
                        </h2>
                        <div className="h-[1px] flex-1 mx-10 bg-white/5" />
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                            {[1, 2, 3].map(i => <div key={i} className="h-96 bg-white/5 rounded-[32px] animate-pulse" />)}
                        </div>
                    ) : articles.length > 0 ? (
                        <motion.div
                            layout
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
                        >
                            {articles.map(art => <ArticleCard key={art.aid} article={art} />)}
                        </motion.div>
                    ) : (
                        <div className="text-center py-40 glass rounded-[64px] border-white/10 border-dashed space-y-6">
                            <p className="text-xl font-bold text-white">Votre fil est en cours de préparation.</p>
                            <p className="text-text-secondary max-w-sm mx-auto">Ajoutez des catégories à vos centres d'intérêt pour commencer à recevoir des recommandations personnalisées.</p>
                            <Link to="/profile" className="btn-primary mt-10 inline-flex">
                                Gérer mes préférences <ArrowRight size={20} />
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Feed;
