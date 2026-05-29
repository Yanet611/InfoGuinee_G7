import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const { login } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await login(credentials);
            if (res.success) {
                showToast("Bienvenue sur InfoGuinée !", "success");
                navigate('/fil');
            } else {
                showToast(res.message, "error");
            }
        } catch (error) {
            console.error("Login failed:", error);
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
                className="w-full max-w-5xl flex flex-col"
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
                                Vision.<br /><span className="text-guinee-yellow">Précision.</span>
                            </h2>
                            <p className="text-text-muted font-bold text-base leading-relaxed max-w-xs">
                                L'information guinéenne authentique, directement à la source.
                            </p>
                        </div>
                        
                        <div className="relative z-10 flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-white/30">
                            <ShieldCheck size={16} /> Accès Sécurisé
                        </div>
                    </div>

                    {/* Right: Form Side */}
                    <div className="lg:col-span-7 bg-[#0a0a0c] p-8 lg:p-16 flex flex-col justify-center relative shadow-[-20px_0_40px_rgba(0,0,0,0.5)] z-20">
                        <div className="text-center mb-12 space-y-3 lg:hidden">
                            <Link to="/" className="inline-flex items-center gap-3">
                                <div className="w-16 h-16 rounded-3xl bg-guinee-green flex items-center justify-center text-white font-black italic shadow-2xl text-2xl">iG</div>
                            </Link>
                        </div>

                        <div className="mb-12 hidden lg:block">
                            <h3 className="text-4xl font-black text-white tracking-tighter mb-3">Connexion</h3>
                            <p className="text-text-muted font-bold text-xs uppercase tracking-[0.2em]">Renseignez vos identifiants</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-3">
                                <Input
                                    icon={Mail}
                                    type="email"
                                    placeholder="Email"
                                    value={credentials.email}
                                    onChange={v => setCredentials({ ...credentials, email: v })}
                                />
                                <Input
                                    icon={Lock}
                                    type="password"
                                    placeholder="Mot de passe"
                                    value={credentials.password}
                                    onChange={v => setCredentials({ ...credentials, password: v })}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-6 bg-white text-black font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-guinee-yellow transition-all flex items-center justify-center gap-4 group shadow-xl shadow-white/5 mt-4"
                            >
                                {loading ? 'Connexion...' : 'Accéder à mon Espace'} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </form>

                        <div className="mt-10 flex flex-col gap-4 text-center lg:text-left">
                            <p className="text-text-muted text-xs font-bold uppercase tracking-widest">
                                Nouveau sur InfoGuinée ? <Link to="/register" className="text-guinee-green hover:underline">Créer un compte</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

const Input = ({ icon: Icon, type = "text", placeholder, value, onChange }) => (
    <div className="group relative">
        <Icon size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-guinee-green transition-colors" />
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full h-16 bg-white/5 border border-white/5 rounded-2xl pl-14 pr-5 text-white font-bold text-base focus:outline-none focus:border-guinee-green/50 transition-all font-heading"
        />
    </div>
);

export default Login;
