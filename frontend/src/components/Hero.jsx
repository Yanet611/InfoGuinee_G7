import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Mic, FileText, ArrowRight, TrendingUp, Zap, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Hero = ({ featured }) => {
    const navigate = useNavigate();
    const { user } = useAuth();

    if (!featured) return null;

    const fallbackImage = `data:image/svg+xml;utf8,<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="%230a0a0c"/><text x="50%" y="50%" font-family="sans-serif" font-size="40" fill="%23009A44" font-weight="800" text-anchor="middle" dominant-baseline="middle">INFO GUINÉE</text></svg>`;


    return (
        <section className="relative pt-32 pb-20 overflow-hidden">
            {/* Dynamic Background Elements */}
            <div className="absolute top-20 right-[-10%] w-[600px] h-[600px] bg-guinee-green/10 blur-[140px] rounded-full pointer-events-none" />
            <div className="absolute bottom-10 left-[-5%] w-[400px] h-[400px] bg-guinee-red/5 blur-[100px] rounded-full pointer-events-none" />

            <div className="container-premium relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">

                    {/* Text Content */}
                    <div className="lg:col-span-7 space-y-10">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-wrap items-center gap-4"
                        >
                            <span className="px-5 py-2.5 bg-guinee-green/10 border border-guinee-green/20 rounded-2xl text-guinee-green text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl shadow-guinee-green/10">
                                <span className="w-2 h-2 bg-guinee-green rounded-full animate-pulse shadow-[0_0_8px_rgba(0,154,68,1)]" />
                                LIVE UPDATES
                            </span>
                            <span className="px-5 py-2.5 bg-guinee-yellow/10 border border-guinee-yellow/30 rounded-2xl text-guinee-yellow text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 shadow-xl shadow-guinee-yellow/5">
                                <Sparkles size={14} className="fill-current" />
                                PREMIUM ACCESS
                            </span>
                            <div className="h-[1px] w-12 bg-white/10 hidden md:block" />
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-6xl lg:text-8xl font-black text-white leading-[1.05] tracking-tighter"
                        >
                            L'actu <span className="text-guinee-green underline decoration-white/10 decoration-solid underline-offset-[12px]">Guinéenne</span> réinventée.
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-lg text-text-secondary max-w-xl leading-relaxed"
                        >
                            Vivez l'expérience InfoGuinée : Reportages exclusifs, podcasts immersifs et vidéos haute définition. La plateforme d'information la plus premium du pays.
                        </motion.p>

                    </div>

                    {/* Featured Card Wrapper */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-5 relative cursor-pointer"
                        onClick={() => navigate(`/article/${featured.aid}`)}
                    >
                        <div className="card-premium group border-white/10 shadow-2xl overflow-hidden">
                            <div className="relative aspect-[4/5]">
                                <img
                                    src={featured.image_url ? `http://localhost:8000${featured.image_url}` : fallbackImage}
                                    alt={featured.titre}
                                    onError={(e) => { e.target.onerror = null; e.target.src = fallbackImage; }}
                                    className="w-full h-full object-contain object-center transition-all duration-1000 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                                <div className="absolute bottom-0 left-0 p-10 space-y-4">
                                    <span className="px-3 py-1 bg-white text-black text-[9px] font-black uppercase tracking-widest rounded-lg">
                                        {featured.categorie}
                                    </span>
                                    <h3 className="text-3xl font-black text-white hover:text-guinee-green transition-colors leading-tight">
                                        {featured.titre}
                                    </h3>
                                    <div className="flex items-center gap-4 text-white/50 text-[10px] font-bold uppercase tracking-widest">
                                        <span className="flex items-center gap-1.5"><Play size={12} className="text-guinee-green" /> {featured.type}</span>
                                        <span>•</span>
                                        <span>{featured.date_publication.split('T')[0]}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Floating Info Stats */}
                        <div className="absolute -right-8 -bottom-8 glass p-6 rounded-3xl border-guinee-green/20 hidden xl:block animate-bounce shadow-2xl">
                            <p className="text-[9px] font-black uppercase tracking-widest text-guinee-green mb-1">En Direct</p>
                            <p className="text-xl font-black text-white">500+ Articles</p>
                            <p className="text-[10px] text-text-muted font-bold">Mis à jour instantanément</p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
