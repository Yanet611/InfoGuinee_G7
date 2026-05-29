import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate, Link } from 'react-router-dom';
import {
    User, Mail, Lock, MapPin, ArrowRight, Check,
    Sparkles, ShieldCheck, ChevronLeft,
    Landmark, Trophy, TrendingUp, Stethoscope, GraduationCap,
    Globe, Palette, Cpu, Scale
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = [
    { id: "Politique", label: "Politique", color: "#CE1126", icon: Landmark },
    { id: "Sport", label: "Sport", color: "#FCD116", icon: Trophy },
    { id: "Économie", label: "Économie", color: "#009A44", icon: TrendingUp },
    { id: "Santé", label: "Santé", color: "#4FC3F7", icon: Stethoscope },
    { id: "Éducation", label: "Éducation", color: "#9575CD", icon: GraduationCap },
    { id: "Afrique", label: "Afrique", color: "#FF8A65", icon: Globe },
    { id: "Culture", label: "Culture", color: "#F06292", icon: Palette },
    { id: "Technologie", label: "Technologie", color: "#4DB6AC", icon: Cpu },
    { id: "Justice", label: "Justice", color: "#90A4AE", icon: Scale }
];

const Register = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        nom: '', email: '', password: '', ville: '', preferences: []
    });
    const { registerStep1, registerStep2 } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleStep1 = async (e) => {
        e.preventDefault();
        setStep(2);
    };

    const togglePreference = (pref) => {
        setFormData(prev => ({
            ...prev,
            preferences: prev.preferences.includes(pref)
                ? prev.preferences.filter(p => p !== pref)
                : [...prev.preferences, pref]
        }));
    };

    const handleFinalSubmit = async () => {
        if (formData.preferences.length === 0) {
            return showToast("Veuillez choisir au moins une catégorie.", "warning");
        }
        setLoading(true);
        try {
            const res1 = await registerStep1(formData);
            if (res1.success) {
                const res2 = await registerStep2(res1.uid, formData.preferences);
                if (res2.success) {
                    showToast("Compte créé avec succès ! Bienvenue.", "success");
                    navigate('/login');
                } else {
                    showToast(res2.error || "Échec de l'enregistrement des préférences.", "error");
                }
            } else {
                showToast(res1.error || "Cet utilisateur existe déjà.", "error");
            }
        } catch (error) {
            console.error("Registration failed:", error);
            showToast("Une erreur critique est survenue.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#0a0a0c] relative overflow-hidden">
            {/* Ambient Aurora Background */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-guinee-green/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-guinee-red/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-guinee-yellow/5 blur-[100px] rounded-full pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-5xl max-h-[90vh] flex flex-col"
            >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden rounded-[48px] border border-white/10 shadow-2xl flex-1 glass">

                    {/* Left: Brand Side */}
                    <div className="lg:col-span-5 bg-gradient-to-br from-guinee-green/10 via-transparent to-transparent p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden hidden lg:flex">
                        {/* Huge Watermark */}
                        <div className="absolute -bottom-10 -left-10 text-[18rem] font-black italic text-white/[0.03] pointer-events-none select-none leading-none tracking-tighter">
                            iG
                        </div>
                        
                        <div className="absolute top-[-20%] left-[-20%] w-64 h-64 bg-guinee-green/30 blur-[100px] rounded-full pointer-events-none" />

                        <div className="relative z-10">
                            <Link to="/" className="inline-flex items-center gap-4 mb-16 group">
                                <div className="w-12 h-12 rounded-xl bg-guinee-green flex items-center justify-center text-white font-black italic shadow-[0_0_30px_rgba(0,154,68,0.5)] text-lg group-hover:scale-110 transition-transform">iG</div>
                                <span className="text-white font-black text-xl tracking-widest uppercase">InfoGuinée</span>
                            </Link>

                            <h2 className="text-5xl lg:text-6xl font-black text-white leading-[1.1] tracking-tighter mb-6">
                                Création.<br /><span className="text-guinee-yellow">Évolution.</span>
                            </h2>
                            <p className="text-text-muted font-bold text-base leading-relaxed max-w-xs">
                                Rejoignez la révolution de l'information et accédez à une expérience sur-mesure.
                            </p>
                        </div>

                        <div className="relative z-10 flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-white/30">
                            <ShieldCheck size={16} /> Inscription Sécurisée
                        </div>
                    </div>

                    {/* Right: Form Side */}
                    <div className="lg:col-span-7 bg-[#0a0a0c] p-12 lg:p-16 overflow-y-auto custom-scrollbar flex flex-col relative shadow-[-20px_0_40px_rgba(0,0,0,0.5)] z-20">
                        <div className="text-center mb-12 space-y-3 lg:hidden mt-4">
                            <Link to="/" className="inline-flex items-center gap-3">
                                <div className="w-16 h-16 rounded-3xl bg-guinee-green flex items-center justify-center text-white font-black italic shadow-2xl text-2xl">iG</div>
                            </Link>
                        </div>
                        <AnimatePresence mode="wait">
                            {step === 1 ? (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-12"
                                >
                                    <header>
                                        <h3 className="text-3xl font-black text-white mb-2">Inscription — Étape 1</h3>
                                        <p className="text-text-muted font-bold text-sm">Parlez-nous un peu de vous.</p>
                                    </header>

                                    <form onSubmit={handleStep1} className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <Input icon={User} placeholder="Nom Complet" value={formData.nom} onChange={v => setFormData({ ...formData, nom: v })} required />
                                            <Input icon={MapPin} placeholder="Ville (Ex: Conakry)" value={formData.ville} onChange={v => setFormData({ ...formData, ville: v })} required />
                                        </div>
                                        <Input icon={Mail} type="email" placeholder="Email Professionnel" value={formData.email} onChange={v => setFormData({ ...formData, email: v })} required />
                                        <Input icon={Lock} type="password" placeholder="Mot de Passe" value={formData.password} onChange={v => setFormData({ ...formData, password: v })} required />

                                        <div className="flex items-start gap-3 py-2">
                                            <div className="relative flex items-center justify-center mt-0.5">
                                                <input 
                                                    type="checkbox" 
                                                    id="terms" 
                                                    required
                                                    className="peer appearance-none w-5 h-5 border-2 border-white/20 rounded-md bg-white/5 checked:bg-guinee-green checked:border-guinee-green transition-all cursor-pointer"
                                                />
                                                <Check size={14} strokeWidth={4} className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" />
                                            </div>
                                            <label htmlFor="terms" className="text-text-secondary text-xs leading-relaxed cursor-pointer select-none">
                                                J'accepte les <Link to="/terms" target="_blank" className="text-white hover:text-guinee-green underline transition-colors">Conditions Générales d'Utilisation</Link> et certifie avoir lu la <Link to="/privacy" target="_blank" className="text-white hover:text-guinee-green underline transition-colors">Politique de Confidentialité</Link>.
                                            </label>
                                        </div>

                                        <button type="submit" className="w-full py-6 bg-guinee-green text-white font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-guinee-green-deep transition-all flex items-center justify-center gap-4 group mt-2">
                                            Continuer vers les préférences <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </form>

                                    <p className="text-center text-text-muted text-xs font-bold uppercase tracking-widest">
                                        Déjà membre ? <Link to="/login" className="text-guinee-green hover:underline">Se connecter</Link>
                                    </p>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-12"
                                >
                                    <header className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-3xl font-black text-white mb-2">Étape Finale</h3>
                                            <p className="text-text-muted font-bold text-sm">Choisissez vos centres d'intérêt.</p>
                                        </div>
                                        <button onClick={() => setStep(1)} className="text-text-muted hover:text-white transition-colors">
                                            <ChevronLeft size={24} />
                                        </button>
                                    </header>

                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {CATEGORIES.map(cat => {
                                            const CatIcon = cat.icon;
                                            return (
                                                <button
                                                    key={cat.id}
                                                    onClick={() => togglePreference(cat.id)}
                                                    className={`p-6 rounded-3xl border transition-all flex flex-col items-center gap-4 group relative overflow-hidden ${formData.preferences.includes(cat.id) ? 'border-guinee-green bg-guinee-green/5' : 'border-white/5 bg-white/5 hover:border-white/20'}`}
                                                >
                                                    {formData.preferences.includes(cat.id) && (
                                                        <div className="absolute top-3 right-3 text-guinee-green animate-bounce">
                                                            <Check size={16} strokeWidth={4} />
                                                        </div>
                                                    )}
                                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${formData.preferences.includes(cat.id) ? 'bg-guinee-green text-white' : 'bg-white/5 text-text-muted group-hover:text-white'}`}>
                                                        <CatIcon size={24} />
                                                    </div>
                                                    <span className={`text-[10px] font-black uppercase tracking-widest ${formData.preferences.includes(cat.id) ? 'text-white' : 'text-text-muted group-hover:text-white'}`}>
                                                        {cat.label}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <button
                                        onClick={handleFinalSubmit}
                                        disabled={loading}
                                        className="w-full py-6 bg-white text-black font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-guinee-yellow transition-all flex items-center justify-center gap-4 group shadow-2xl shadow-guinee-green/10"
                                    >
                                        {loading ? 'Création du compte...' : 'Finaliser mon Inscription'} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

const Input = ({ icon: Icon, type = "text", placeholder, value, onChange, ...props }) => (
    <div className="group relative">
        <Icon size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-guinee-green transition-colors" />
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            {...props}
            className="w-full h-16 bg-white/5 border border-white/5 rounded-2xl pl-16 pr-6 text-white font-bold text-sm focus:outline-none focus:border-guinee-green/50 transition-all"
        />
    </div>
);

export default Register;
