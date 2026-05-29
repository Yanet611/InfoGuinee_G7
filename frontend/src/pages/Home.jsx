import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import ArticleCard from '../components/ArticleCard';
import client from '../api/client';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Newspaper, Flame, Zap, ArrowRight, PlayCircle } from 'lucide-react';

const Home = () => {
    const [articles, setArticles] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user && (user.role === 'admin' || user.role === 'editor')) {
            navigate('/admin');
        }
    }, [user, navigate]);

    const fallbackImage = `data:image/svg+xml;utf8,<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="%230a0a0c"/><text x="50%" y="50%" font-family="sans-serif" font-size="40" fill="%23009A44" font-weight="800" text-anchor="middle" dominant-baseline="middle">INFO GUINÉE</text></svg>`;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [artRes, statsRes] = await Promise.all([
                    client.get('articles/'),
                    client.get('public/stats/')
                ]);

                if (artRes.data.success) {
                    setArticles(artRes.data.articles);
                }
                if (statsRes.data.success) {
                    setStats(statsRes.data.stats);
                }
            } catch (error) {
                console.error("Failed to fetch home data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="pb-20">
            {/* Hero Section with the First Article */}
            <Hero featured={articles[0]} />

            <main className="container-premium space-y-32 -mt-10 relative z-20">

                {/* Latest News Grid */}
                <section>
                    <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                        <div>
                            <div className="flex items-center gap-2 text-guinee-green text-[10px] font-black uppercase tracking-widest mb-3">
                                <Newspaper size={14} /> Actualités
                            </div>
                            <h2 className="text-4xl lg:text-5xl font-black text-white leading-none">
                                Les Dernières <span className="text-guinee-green">Révélations</span>
                            </h2>
                        </div>
                        <Link to="/feed" className="px-8 py-4 glass rounded-2xl text-xs font-bold uppercase tracking-widest hover:text-guinee-green transition-all flex items-center gap-3 group">
                            Voir toute l'actu <ArrowRight size={16} className="group-hover:translate-x-1 transition-all" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="h-[450px] bg-white/5 animate-pulse rounded-3xl" />
                            ))}
                        </div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
                        >
                            {articles.slice(1, 7).map((article) => (
                                <ArticleCard key={article.aid} article={article} />
                            ))}
                        </motion.div>
                    )}
                </section>

                {/* Trending & Most Viewed Section */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    <div className="lg:col-span-8">
                        <div className="flex items-center gap-4 mb-12">
                            <h2 className="text-3xl font-black text-white">Société & Culture</h2>
                            <div className="flex-1 h-[1px] bg-white/5" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            {articles.slice(7, 11).map(art => <ArticleCard key={art.aid} article={art} />)}
                        </div>
                    </div>

                    <div className="lg:col-span-4 space-y-12">
                        <div className="glass p-10 rounded-[40px] border-white/5 space-y-10 sticky top-32">
                            <h3 className="text-2xl font-black text-white flex items-center gap-3">
                                <Flame size={24} className="text-guinee-red" /> Populaire
                            </h3>
                            <div className="space-y-8">
                                {(stats?.engagement || articles.slice(11, 16)).map((art, i) => (
                                    <div key={art.aid} className="flex gap-6 group cursor-pointer">
                                        <span className="text-4xl font-black text-white/10 group-hover:text-guinee-green transition-colors">{i + 1}</span>
                                        <div className="space-y-2">
                                            <Link to={`/article/${art.aid}`} className="text-sm font-bold text-white hover:text-guinee-green transition-colors line-clamp-2">
                                                {art.titre}
                                            </Link>
                                            <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">{art.source || art.categorie}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Link to="/tendances" className="w-full py-5 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all text-center block">
                                Explorer les tendances
                            </Link>
                        </div>
                    </div>
                </section>

            </main>
        </div>
    );
};

export default Home;
