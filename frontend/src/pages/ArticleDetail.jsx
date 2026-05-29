import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import {
    Calendar, User, Clock, Share2, MessageCircle,
    PlayCircle, Mic, ArrowLeft, Bookmark, Heart, CheckCircle, Send
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import ArticleCard from '../components/ArticleCard';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';

const ArticleDetail = () => {
    const { aid } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const commentRef = useRef(null);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [commentText, setCommentText] = useState("");
    const [showCommentField, setShowCommentField] = useState(false);
    const [liked, setLiked] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);
    const { showToast } = useToast();

    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    const handleLike = async () => {
        if (!user) return showToast("Connectez-vous pour aimer cet article", "info");
        try {
            const newLiked = !liked;
            setLiked(newLiked);
            setData(prev => ({
                ...prev,
                article: { ...prev.article, nb_likes: (prev.article.nb_likes || 0) + (newLiked ? 1 : -1) }
            }));
            await client.post('interactions/', {
                aid,
                uid: user.uid,
                type: 'Like'
            });
            showToast(newLiked ? "Ajouté aux favoris !" : "Retiré des favoris", "success");
        } catch (error) {
            setLiked(!liked); // Rollback
            console.error("Like toggle failed:", error);
        }
    };

    const handleFollowSource = async () => {
        if (!user || !data?.article) return showToast("Connectez-vous pour suivre cette source", "info");
        const sourceName = data.article.source;
        try {
            const newFollowing = !isFollowing;
            setIsFollowing(newFollowing);

            await client.post('interactions/', {
                uid: user.uid,
                type: 'Follow',
                source: sourceName
            });

            showToast(newFollowing ? `Vous suivez désormais ${sourceName}` : `Vous ne suivez plus ${sourceName}`, "success");
        } catch (error) {
            setIsFollowing(!isFollowing); // Rollback
            console.error("Follow toggle failed:", error);
        }
    };

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setData(prev => ({
                ...prev,
                article: { ...prev.article, nb_partages: (prev.article.nb_partages || 0) + 1 }
            }));
            client.post('interactions/', {
                aid,
                uid: user?.uid || 'GUEST',
                type: 'Partage',
                plateforme: 'Clipboard'
            });
            showToast("Lien de l'article copié dans le presse-papier !", "success");
        } catch (err) {
            showToast("Erreur lors de la copie du lien", "error");
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!user) return showToast("Connectez-vous pour commenter", "info");
        if (!commentText.trim()) return;

        try {
            const newComment = {
                uid: user.uid,
                nom: user.nom,
                contenu: commentText,
                date_interaction: new Date().toISOString()
            };

            setData(prev => ({
                ...prev,
                article: { ...prev.article, nb_commentaires: (prev.article.nb_commentaires || 0) + 1 },
                comments: [newComment, ...(prev.comments || [])]
            }));

            await client.post('interactions/', {
                aid,
                uid: user.uid,
                type: 'Commentaire',
                contenu: commentText
            });

            setCommentText("");
            setShowCommentField(false);
            showToast("Votre commentaire a été publié !", "success");
        } catch (error) {
            console.error("Comment failed:", error);
        }
    };

    const toggleCommentField = () => {
        const newState = !showCommentField;
        setShowCommentField(newState);
        if (newState) {
            setTimeout(() => {
                commentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
        }
    };

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const params = user ? { uid: user.uid } : {};
                const response = await client.get(`articles/${aid}/`, { params });
                if (response.data.success) {
                    setData(response.data);
                    setLiked(response.data.user_has_liked);
                    setIsFollowing(response.data.user_is_following);
                }
            } catch (error) {
                console.error("Error fetching detail:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
        window.scrollTo(0, 0);
    }, [aid, user]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-guinee-green border-t-transparent rounded-full"
            />
        </div>
    );

    if (!data) return <div className="pt-40 text-center text-text-secondary">L'article n'existe pas ou a été supprimé.</div>;

    const { article, similar } = data;

    const fallbackImage = `data:image/svg+xml;utf8,<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="%230a0a0c"/><text x="50%" y="50%" font-family="sans-serif" font-size="40" fill="%23009A44" font-weight="800" text-anchor="middle" dominant-baseline="middle">INFO GUINÉE</text></svg>`;

    return (
        <div className="relative">
            {/* Reading Progress Bar */}
            <motion.div className="fixed top-0 left-0 right-0 h-1 bg-guinee-green z-[100] origin-left" style={{ scaleX }} />

            <div className="pt-32 pb-32">
                <div className="container-premium max-w-7xl">

                    {/* Back Button */}
                    <button
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-2 text-text-muted hover:text-white transition-colors mb-12 font-bold text-xs uppercase tracking-widest group bg-transparent border-none outline-none cursor-pointer"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Retour à la navigation
                    </button>

                    {/* Header Section */}
                    <header className="max-w-4xl mb-16 space-y-10">
                        <div className="flex items-center gap-4">
                            <span className="px-4 py-2 bg-guinee-green/10 text-guinee-green rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border border-guinee-green/20">
                                {article.categorie}
                            </span>
                            <div className="h-[1px] w-12 bg-white/10" />
                            <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest">{article.type}</span>
                        </div>

                        <h1 className="text-5xl lg:text-7xl font-black text-white leading-tight tracking-tighter">
                            {article.titre}
                        </h1>

                        <div className="flex flex-wrap items-center gap-10 text-text-secondary text-sm font-bold border-b border-white/5 pb-10">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"><User size={18} className="text-guinee-green" /></div>
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-white text-xs leading-none">{article.auteur}</span>
                                        <CheckCircle size={12} className="text-guinee-green fill-guinee-green/20" />
                                    </div>
                                    <span className="text-[10px] text-text-muted uppercase mt-1">Journaliste Vérifié</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Calendar size={18} className="text-text-muted" />
                                <span className="text-xs uppercase tracking-widest">{new Date(article.date_publication).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Clock size={18} className="text-text-muted" />
                                <span className="text-xs uppercase tracking-widest">{article.temps_lecture_min || 5} MIN DE LECTURE</span>
                            </div>
                        </div>
                    </header>

                    {/* Multimedia Cover */}
                    <div className="mb-24 rounded-[48px] overflow-hidden shadow-2xl relative">
                        {article.type === 'Vidéo' ? (
                            <div className="aspect-video bg-black relative group">
                                <video controls className="w-full h-full object-cover">
                                    <source src={`http://localhost:8000${article.video_url}`} type="video/mp4" />
                                    Votre navigateur ne supporte pas la vidéo.
                                </video>
                                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/40 to-transparent" />
                            </div>
                        ) : article.type === 'Podcast' ? (
                            <div className="p-20 bg-gradient-to-br from-[#1a1a1c] to-black flex flex-col items-center gap-12 text-center border border-white/5">
                                <motion.div
                                    animate={{ scale: [1, 1.05, 1] }}
                                    transition={{ duration: 4, repeat: Infinity }}
                                    className="w-48 h-48 rounded-[40px] bg-guinee-yellow flex items-center justify-center shadow-[0_0_80px_-10px_rgba(252,209,22,0.3)]"
                                >
                                    <Mic size={80} className="text-black" />
                                </motion.div>
                                <div className="space-y-4">
                                    <h3 className="text-3xl font-black text-white">Saison {article.saison} — Épisode {article.episode}</h3>
                                    <p className="text-text-secondary text-sm font-bold uppercase tracking-widest">Écoutez le podcast complet</p>
                                </div>
                                <audio controls className="w-full max-w-2xl accent-guinee-green">
                                    <source src={`http://localhost:8000${article.audio_url}`} type="audio/mpeg" />
                                </audio>
                            </div>
                        ) : (
                            <div className="aspect-[21/9] bg-white/5">
                                <img
                                    src={article.image_url ? `http://localhost:8000${article.image_url}` : fallbackImage}
                                    alt={article.titre}
                                    onError={(e) => { e.target.onerror = null; e.target.src = fallbackImage; }}
                                    className="w-full h-full object-contain object-center transition-all duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                            </div>
                        )}
                    </div>

                    {/* Article Main Content */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">

                        {/* Sidebar Left: Interactivity */}
                        <aside className="lg:col-span-1 hidden lg:block sticky top-32 h-fit space-y-10">
                            <div className="flex flex-col items-center gap-8">
                                <button
                                    onClick={handleLike}
                                    className={`flex flex-col items-center gap-2 group transition-all ${liked ? 'text-guinee-red' : ''}`}
                                >
                                    <div className={`w-14 h-14 rounded-2xl glass flex items-center justify-center transition-all ${liked ? 'bg-guinee-red/20 border-guinee-red text-guinee-red' : 'text-text-muted group-hover:text-guinee-red group-hover:border-guinee-red'}`}>
                                        <Heart size={24} fill={liked ? "currentColor" : "none"} />
                                    </div>
                                    <span className="text-[10px] font-black">{article.nb_likes || 0}</span>
                                </button>
                                <button
                                    onClick={toggleCommentField}
                                    className={`flex flex-col items-center gap-2 group transition-all ${showCommentField ? 'text-guinee-green' : ''}`}
                                >
                                    <div className={`w-14 h-14 rounded-2xl glass flex items-center justify-center transition-all ${showCommentField ? 'bg-guinee-green/20 border-guinee-green text-guinee-green' : 'text-text-muted group-hover:text-guinee-green group-hover:border-guinee-green'}`}>
                                        <MessageCircle size={24} />
                                    </div>
                                    <span className="text-[10px] font-black">{article.nb_commentaires}</span>
                                </button>
                                <button
                                    onClick={handleShare}
                                    className="flex flex-col items-center gap-2 group"
                                >
                                    <div className="w-14 h-14 rounded-2xl glass flex items-center justify-center text-text-muted group-hover:text-guinee-green group-hover:border-guinee-green transition-all">
                                        <Share2 size={24} />
                                    </div>
                                    <span className="text-[10px] font-black">{article.nb_partages}</span>
                                </button>
                                <div className="h-20 w-[1px] bg-white/5" />
                                <button className="text-text-muted hover:text-white transition-colors">
                                    <Bookmark size={24} />
                                </button>
                            </div>
                        </aside>

                        {/* Body */}
                        <div className="lg:col-span-7">
                            <article className="prose prose-invert max-w-none">
                                <p className="text-2xl text-white font-bold mb-12 leading-relaxed italic border-l-8 border-guinee-green pl-10 py-4 bg-white/5 rounded-r-3xl">
                                    {article.resume}
                                </p>
                                <div className="text-text-secondary leading-[2] text-lg lg:text-xl space-y-8 whitespace-pre-line">
                                    {article.contenu}
                                </div>
                            </article>

                            {/* Comment Section (Dynamic Field) */}
                            <AnimatePresence>
                                {showCommentField && (
                                    <motion.div
                                        ref={commentRef}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="mt-16 p-10 glass rounded-[40px] border-guinee-green/20"
                                    >
                                        <h4 className="text-xl font-black text-white mb-8 flex items-center gap-4">
                                            <MessageCircle size={24} className="text-guinee-green" /> Laissez un commentaire
                                        </h4>
                                        <form onSubmit={handleCommentSubmit} className="space-y-6">
                                            <textarea
                                                value={commentText}
                                                onChange={(e) => setCommentText(e.target.value)}
                                                placeholder="Partagez votre avis sur cette actualité..."
                                                className="w-full h-40 bg-white/5 border border-white/10 rounded-3xl p-6 text-white focus:outline-none focus:border-guinee-green/50 transition-all resize-none"
                                            />
                                            <div className="flex justify-end">
                                                <button
                                                    type="submit"
                                                    className="px-10 py-4 bg-guinee-green text-white font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-white hover:text-black transition-all flex items-center gap-3"
                                                >
                                                    Publier <Send size={14} />
                                                </button>
                                            </div>
                                        </form>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Recent Comments List */}
                            {data.comments && data.comments.length > 0 && (
                                <div className="mt-20 space-y-10">
                                    <h3 className="text-2xl font-black text-white flex items-center gap-4">
                                        Commentaires Récents <span className="text-guinee-green text-sm">({article.nb_commentaires})</span>
                                    </h3>
                                    <div className="space-y-8">
                                        {data.comments.map((c, i) => (
                                            <div key={i} className="p-8 glass rounded-[32px] border-white/5 space-y-4">
                                                <div className="flex justify-between items-center">
                                                    <span className="font-bold text-guinee-green">{c.nom || 'Anonyme'}</span>
                                                    <span className="text-[10px] text-text-muted font-black uppercase">{new Date(c.date_interaction).toLocaleDateString()}</span>
                                                </div>
                                                <p className="text-text-secondary italic">"{c.contenu}"</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Tags Section */}
                            <div className="mt-20 pt-10 border-t border-white/5 flex flex-wrap gap-4">
                                {article.tags.map(tag => (
                                    <span key={tag} className="px-6 py-3 bg-white/5 border border-white/5 rounded-2xl text-[10px] font-black text-text-muted uppercase tracking-widest hover:text-white hover:border-white/10 transition-all cursor-pointer">
                                        # {tag}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Sidebar Right: Author & Stats */}
                        <aside className="lg:col-span-4 space-y-16">
                            <div className="glass p-10 rounded-[40px] border-white/5">
                                <h3 className="text-lg font-black text-white mb-8">Source de l'article</h3>
                                <div className="flex items-center gap-6 mb-8 p-4 bg-white/5 rounded-3xl">
                                    <div className="w-16 h-16 bg-guinee-green rounded-2xl flex items-center justify-center text-2xl font-black italic">
                                        {article.source ? article.source[0] : 'I'}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xl font-bold text-white">{article.source || 'InfoGuinée'}</span>
                                        <span className="text-[10px] font-black text-guinee-green uppercase tracking-widest">Média Partenaire</span>
                                    </div>
                                </div>
                                <button
                                    onClick={handleFollowSource}
                                    className={`w-full py-5 font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all border ${isFollowing ? 'bg-white/5 text-white border-white/20' : 'bg-white text-black hover:bg-guinee-yellow border-white'}`}
                                >
                                    {isFollowing ? 'Abonné' : 'Suivre cette source'}
                                </button>
                            </div>

                            <div className="space-y-8">
                                <h3 className="text-lg font-black text-white">Dans la même catégorie</h3>
                                <div className="space-y-6">
                                    {similar.slice(0, 2).map(s => (
                                        <Link key={s.aid} to={`/article/${s.aid}`} className="flex gap-6 group">
                                            <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 bg-white/5">
                                                <img
                                                    src={s.image_url ? `http://localhost:8000${s.image_url}` : fallbackImage}
                                                    onError={(e) => { e.target.onerror = null; e.target.src = fallbackImage; }}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                />
                                            </div>
                                            <div className="flex flex-col justify-center gap-2">
                                                <p className="text-[9px] font-black text-guinee-green uppercase tracking-widest">{s.categorie}</p>
                                                <h4 className="text-sm font-bold text-white group-hover:text-guinee-green transition-colors line-clamp-2">{s.titre}</h4>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>

                {/* Global Footer Recommendation Section */}
                {similar.length > 2 && (
                    <div className="mt-40 container-premium">
                        <div className="flex items-center justify-between mb-16">
                            <h2 className="text-4xl font-black text-white">Continuer la <span className="text-guinee-green">Lecture</span></h2>
                            <div className="flex gap-2">
                                <button className="w-14 h-14 glass rounded-full flex items-center justify-center text-white hover:bg-white/5 transition-all outline-none">←</button>
                                <button className="w-14 h-14 glass rounded-full flex items-center justify-center text-white hover:bg-white/5 transition-all outline-none">→</button>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                            {similar.slice(2, 5).map(s => <ArticleCard key={s.aid} article={s} />)}
                        </div>
                    </div>
                )}
            </div>

            {/* Mobile Interaction Bar (Fixed Bottom) */}
            <div className="lg:hidden fixed bottom-10 left-10 right-10 z-50">
                <div className="glass p-6 rounded-[32px] border-white/20 flex items-center justify-around shadow-2xl backdrop-blur-2xl">
                    <button onClick={handleLike} className={`p-4 rounded-2xl transition-all ${liked ? 'text-guinee-red bg-guinee-red/10' : 'text-white bg-white/5'}`}>
                        <Heart size={20} fill={liked ? "currentColor" : "none"} />
                    </button>
                    <button onClick={toggleCommentField} className={`p-4 rounded-2xl transition-all ${showCommentField ? 'text-guinee-green bg-guinee-green/10' : 'text-white bg-white/5'}`}>
                        <MessageCircle size={20} />
                    </button>
                    <button onClick={handleShare} className="p-4 rounded-2xl text-white bg-white/5">
                        <Share2 size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ArticleDetail;
