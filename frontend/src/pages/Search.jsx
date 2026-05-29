import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, Filter, X, ChevronDown, SlidersHorizontal, MapPin, Tag as TagIcon, ArrowRight } from 'lucide-react';
import client from '../api/client';
import ArticleCard from '../components/ArticleCard';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = ["Politique", "Sport", "Économie", "Santé", "Éducation", "Afrique", "Culture", "Technologie", "Justice"];
const PAYS = ["Guinée", "Sénégal", "Mali", "Côte d'Ivoire"];

const Search = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({ category: '', country: '' });
    const [showFilters, setShowFilters] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        const catParam = searchParams.get('category');
        if (catParam) {
            setFilters(prev => ({ ...prev, category: catParam }));
            setShowFilters(true); // Open filters if a category is selected
        }
    }, [searchParams]);

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        if (!query.trim() && !filters.category && !filters.country) {
            setResults([]);
            return;
        }
        setLoading(true);
        try {
            const params = { q: query };
            if (filters.category) params.category = filters.category;
            if (filters.country) params.country = filters.country;

            const response = await client.get('articles/search/', { params });
            if (response.data.success) {
                setResults(response.data.results);
            }
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (!query.trim() && !filters.category && !filters.country) {
                setResults([]);
                setLoading(false);
                return;
            }
            handleSearch();
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [query, filters]);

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
                        <SearchIcon size={14} /> Moteur de Recherche Premium
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-6xl font-black text-white leading-tight tracking-tighter"
                    >
                        Trouvez l'information qui <span className="text-guinee-green">compte</span>.
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-text-secondary text-lg max-w-2xl leading-relaxed"
                    >
                        Explorez notre base de données de plus de 500 articles. Utilisez les filtres avancés pour cibler vos sujets préférés.
                    </motion.p>
                </div>

                {/* Search Bar + Filters Trigger */}
                <div className="flex flex-col gap-6 mb-16">
                    <form onSubmit={handleSearch} className="group relative w-full">
                        <SearchIcon className="absolute left-8 top-1/2 -translate-y-1/2 text-text-muted/50 group-focus-within:text-guinee-green transition-colors" size={28} />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Sujet, Ville, Tag, Syli National..."
                            className="w-full h-24 bg-[#0a0a0c] border border-white/5 rounded-[32px] pl-20 pr-8 text-2xl font-bold text-white focus:outline-none focus:border-guinee-green/50 transition-all shadow-2xl focus:shadow-guinee-green/5"
                        />
                        <button type="submit" className="absolute right-4 top-4 bottom-4 px-10 bg-white text-black font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-guinee-green hover:text-white transition-all z-20">
                            Lancer la recherche
                        </button>
                    </form>

                    <div className="flex items-center justify-between px-6">
                        <div className="flex items-center gap-4 flex-wrap">
                            {filters.category && (
                                <FilterBadge label={filters.category} onClear={() => setFilters({ ...filters, category: '' })} />
                            )}
                            {filters.country && (
                                <FilterBadge label={filters.country} onClear={() => setFilters({ ...filters, country: '' })} />
                            )}
                            {(filters.category || filters.country) && (
                                <button onClick={() => setFilters({ category: '', country: '' })} className="text-[10px] font-black text-guinee-red uppercase tracking-widest hover:underline">Tout effacer</button>
                            )}
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-3 px-6 py-3 rounded-xl border transition-all text-xs font-black uppercase tracking-widest ${showFilters ? 'bg-guinee-green border-guinee-green text-white' : 'glass border-white/10 text-text-secondary hover:text-white'}`}
                        >
                            <SlidersHorizontal size={16} /> Filtres Avancés
                        </button>
                    </div>
                </div>

                {/* Filters Drawer */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden mb-16"
                        >
                            <div className="glass p-12 rounded-[40px] border-white/5 grid grid-cols-1 md:grid-cols-2 gap-16">
                                <FilterGroup
                                    title="Catégories Thématiques"
                                    Icon={TagIcon}
                                    options={CATEGORIES}
                                    active={filters.category}
                                    onSelect={(val) => setFilters({ ...filters, category: val })}
                                />
                                <FilterGroup
                                    title="Zone Géographique"
                                    Icon={MapPin}
                                    options={PAYS}
                                    active={filters.country}
                                    onSelect={(val) => setFilters({ ...filters, country: val })}
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Results Section */}
                {(!query.trim() && !filters.category && !filters.country && results.length === 0) ? (
                    <div className="text-center py-20">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 border border-white/10">
                            <SearchIcon size={32} className="text-text-muted" />
                        </div>
                        <p className="text-lg font-bold text-text-secondary">Saisissez un mot-clé ou appliquez un filtre pour commencer.</p>
                    </div>
                ) : (
                    <div className="space-y-12">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-black text-white">
                                {loading ? 'Recherche en cours...' : `${results.length} Résultat(s) trouvés`}
                            </h2>
                            <div className="h-[1px] flex-1 mx-10 bg-white/5" />
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                                {[1, 2, 3].map(i => <div key={i} className="h-96 bg-white/5 rounded-[32px] animate-pulse" />)}
                            </div>
                        ) : results.length > 0 ? (
                            <motion.div
                                layout
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
                            >
                                {results.map(r => <ArticleCard key={r.aid} article={r} />)}
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center py-40 glass rounded-[64px] border-white/10 border-dashed space-y-6"
                            >
                                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-10">
                                    <SearchIcon size={32} className="text-text-muted" />
                                </div>
                                <p className="text-xl font-bold text-white">Aucun article ne correspond à votre recherche.</p>
                                <p className="text-text-secondary max-w-sm mx-auto">Essayez des termes plus larges ou vérifiez l'orthographe des mots-clés.</p>
                                <button
                                    onClick={() => { setQuery(''); setFilters({ category: '', country: '' }) }}
                                    className="btn-primary mt-10"
                                >
                                    Réinitialiser le moteur
                                </button>
                            </motion.div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const FilterBadge = ({ label, onClear }) => (
    <div className="flex items-center gap-3 px-4 py-2 bg-guinee-green/10 border border-guinee-green/20 rounded-xl text-guinee-green text-[10px] font-black uppercase tracking-widest">
        {label}
        <X size={14} className="cursor-pointer hover:text-white transition-colors" onClick={onClear} />
    </div>
);

const FilterGroup = ({ title, Icon, options, active, onSelect }) => (
    <div className="space-y-6">
        <h4 className="text-xs font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
            <Icon size={16} className="text-guinee-green" /> {title}
        </h4>
        <div className="flex flex-wrap gap-3">
            {options.map(opt => (
                <button
                    key={opt}
                    onClick={() => onSelect(active === opt ? '' : opt)}
                    className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${active === opt ? 'bg-guinee-green border-guinee-green text-white shadow-xl shadow-guinee-green/20' : 'bg-white/5 border-white/5 text-text-secondary hover:border-white/20'}`}
                >
                    {opt}
                </button>
            ))}
        </div>
    </div>
)

export default Search;
