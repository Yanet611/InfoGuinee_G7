import React from 'react';
import { Play, Mic, FileText, ArrowUpRight, Clock, MessageCircle, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const ArticleCard = ({ article }) => {
    const isVideo = article.type === 'Vidéo';
    const isPodcast = article.type === 'Podcast';

    const fallbackImage = `data:image/svg+xml;utf8,<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="%230a0a0c"/><text x="50%" y="50%" font-family="sans-serif" font-size="40" fill="%23009A44" font-weight="800" text-anchor="middle" dominant-baseline="middle">INFO GUINÉE</text></svg>`;


    return (
        <motion.div
            whileHover={{ y: -10 }}
            className="card-premium group relative flex flex-col h-full"
        >
            <Link to={`/article/${article.aid}`} className="absolute inset-0 z-10" />

            {/* Media Overlay */}
            <div className="relative aspect-[16/10] overflow-hidden bg-white/5">
                <img
                    src={article.image_url ? `http://localhost:8000${article.image_url}` : fallbackImage}
                    alt={article.titre}
                    onError={(e) => { e.target.onerror = null; e.target.src = fallbackImage; }}
                    className="w-full h-full object-cover object-center transition-transform duration-1000 group-hover:scale-110 grayscale-[0.2] group-hover:grayscale-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80" />

                {/* Type Badge Floating */}
                <div className="absolute top-5 left-5 flex gap-2">
                    <span className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 glass border-white/10 shadow-2xl`}>
                        {isVideo && <Play size={12} className="text-guinee-red fill-guinee-red" />}
                        {isPodcast && <Mic size={12} className="text-guinee-yellow" />}
                        {!isVideo && !isPodcast && <FileText size={12} className="text-guinee-green" />}
                        {article.type}
                    </span>
                </div>

                {/* Source Badge */}
                <div className="absolute bottom-5 left-5 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-[10px] font-black text-white backdrop-blur-md">
                        {article.source ? article.source[0] : 'I'}
                    </div>
                    <span className="text-[10px] font-black text-white/80 uppercase tracking-widest">{article.source || 'InfoGuinée'}</span>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-8 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black text-guinee-green uppercase tracking-[0.2em]">{article.categorie}</span>
                    <div className="flex items-center gap-2 text-[10px] text-text-muted font-bold">
                        <Clock size={12} /> {article.temps_lecture_min || 5} MIN
                    </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-4 line-clamp-2 leading-snug group-hover:text-guinee-green transition-colors">
                    {article.titre}
                </h3>

                <p className="text-sm text-text-secondary line-clamp-3 mb-8 leading-relaxed">
                    {article.resume}
                </p>

                {/* Interaction Footer */}
                <div className="mt-auto pt-6 border-t border-white/5 flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5">
                            <div className="flex items-center gap-1.5 text-text-muted text-[10px] font-bold">
                                <MessageCircle size={14} className="text-guinee-green" /> {article.nb_commentaires}
                            </div>
                            <div className="flex items-center gap-1.5 text-text-muted text-[10px] font-bold">
                                <Share2 size={14} className="text-guinee-red" /> {article.nb_partages}
                            </div>
                        </div>
                        <div className="text-[10px] font-black text-white/20 uppercase">
                            {new Date(article.date_publication).toLocaleDateString()}
                        </div>
                    </div>
                    <div className="flex items-center justify-between group-hover:translate-x-1 transition-transform">
                        <span className="text-[10px] font-black text-guinee-green uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Lire l'article complèt</span>
                        <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-guinee-green group-hover:border-guinee-green transition-all duration-300">
                            <ArrowUpRight size={20} className="text-white group-hover:rotate-45 transition-transform" />
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default ArticleCard;
