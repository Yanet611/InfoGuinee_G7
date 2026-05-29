import React from 'react';
import {
    Heart, Send, MapPin, Phone, Mail, ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Premium SVG Icons
const FacebookSVG = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
);
const TwitterSVG = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
);
const InstagramSVG = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);
const LinkedinSVG = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
);

const Footer = () => {
    return (
        <footer className="mt-32 pt-24 pb-12 bg-bg-card border-t border-white/5 relative overflow-hidden">
            {/* Background Accent */}
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-guinee-green/5 blur-[120px] rounded-full -z-10" />

            <div className="container-premium">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-16 lg:gap-24 mb-20 max-w-6xl mx-auto">
                    {/* Brand Section */}
                    <div className="space-y-8">
                        <Link to="/" className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-guinee-green flex items-center justify-center shadow-lg">
                                <span className="text-white font-black italic">iG</span>
                            </div>
                            <span className="text-2xl font-black tracking-tighter text-white">
                                INFO<span className="text-guinee-green">GUINÉE</span>
                            </span>
                        </Link>
                        <p className="text-text-secondary text-sm leading-relaxed max-w-xs">
                            InfoGuinée est le premier agrégateur d'actualités en République de Guinée. Une information fiable, neutre et en temps réel pour tous les Guinéens.
                        </p>
                        <div className="flex gap-4">
                            <SocialIcon Icon={FacebookSVG} href="#" />
                            <SocialIcon Icon={TwitterSVG} href="#" />
                            <SocialIcon Icon={InstagramSVG} href="#" />
                            <SocialIcon Icon={LinkedinSVG} href="#" />
                        </div>
                    </div>



                    {/* Categories */}
                    <div>
                        <h4 className="text-white font-bold text-lg mb-8">Catégories</h4>
                        <ul className="space-y-4">
                            <FooterLink to="/recherche?category=Politique" label="Politique & Gouvernance" />
                            <FooterLink to="/recherche?category=Économie" label="Économie & Business" />
                            <FooterLink to="/recherche?category=Sport" label="Syli National & Sports" />
                            <FooterLink to="/recherche?category=Santé" label="Santé & Société" />
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="text-white font-bold text-lg mb-8">Newsletter</h4>
                        <p className="text-text-secondary text-sm mb-6">Abonnez-vous pour recevoir les dernières alertes info.</p>
                        <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1.5 focus-within:border-guinee-green transition-all">
                            <input
                                type="email"
                                placeholder="votre@email.com"
                                className="bg-transparent border-none text-white px-4 py-2 w-full text-sm focus:outline-none"
                            />
                            <button className="bg-guinee-green text-white p-3 rounded-xl hover:bg-guinee-green-deep transition-all">
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-text-muted text-xs font-bold tracking-widest uppercase">
                        © 2025 INFOGUINÉE — TOUS DROITS RÉSERVÉS
                    </div>

                    <div className="flex items-center gap-6">
                        <Link to="/privacy" className="text-text-muted hover:text-white transition-colors text-[10px] font-bold uppercase tracking-widest">Confidentialité</Link>
                        <Link to="/terms" className="text-text-muted hover:text-white transition-colors text-[10px] font-bold uppercase tracking-widest">Mentions Légales</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

const FooterLink = ({ to, label }) => (
    <li>
        <Link to={to} className="text-text-secondary hover:text-guinee-green transition-all flex items-center gap-2 text-sm group">
            <ChevronRight size={14} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-guinee-green" />
            {label}
        </Link>
    </li>
);

const SocialIcon = ({ Icon, href }) => (
    <a
        href={href}
        className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-text-secondary hover:bg-guinee-green hover:text-white hover:border-guinee-green transition-all"
    >
        <Icon />
    </a>
);

export default Footer;
