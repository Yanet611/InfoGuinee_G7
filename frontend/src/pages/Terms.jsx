import React from 'react';
import { FileText } from 'lucide-react';
import { motion } from 'framer-motion';

const Terms = () => {
    return (
        <div className="pt-40 pb-32 min-h-screen relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-guinee-yellow/5 blur-[150px] rounded-full pointer-events-none -z-10" />
            
            <div className="container-premium max-w-4xl mx-auto">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-16"
                >
                    <div className="flex items-center gap-4 text-guinee-yellow font-black text-xs uppercase tracking-[0.3em] mb-6">
                        <FileText size={16} /> Conformité & Légalité
                    </div>
                    <h1 className="text-5xl lg:text-6xl font-black text-white leading-tight tracking-tighter mb-6">
                        Mentions <br /><span className="text-guinee-yellow">Légales.</span>
                    </h1>
                    <p className="text-text-muted text-lg max-w-2xl font-bold">
                        Informations juridiques et conditions générales d'utilisation applicables à la plateforme InfoGuinée.
                    </p>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="glass p-12 lg:p-16 rounded-[48px] border-white/5 shadow-2xl space-y-12"
                >
                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-white tracking-tight">1. Éditeur de la Plateforme</h2>
                        <p className="text-text-secondary leading-relaxed">
                            Le site <strong className="text-white">InfoGuinée</strong> est édité par le groupe technologique et médiatique indépendant basé en République de Guinée. Son objectif est l'agrégation algorithmique et neutre de l'actualité nationale et internationale pour le public guinéen.
                        </p>
                    </section>

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-white tracking-tight">2. Propriété Intellectuelle</h2>
                        <p className="text-text-secondary leading-relaxed">
                            L'architecture, le code source, le design (Dark Luxe) et les algorithmes d'InfoGuinée sont la propriété exclusive de l'éditeur. Les articles de presse, titres et extraits agrégés appartiennent à leurs auteurs respectifs (les médias sources). InfoGuinée redirige systématiquement le trafic vers le site original de l'éditeur pour la lecture intégrale, respectant ainsi les droits d'auteur des journalistes guinéens.
                        </p>
                    </section>

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-white tracking-tight">3. Responsabilité</h2>
                        <p className="text-text-secondary leading-relaxed">
                            InfoGuinée agit en tant qu'agrégateur neutre. Les opinions exprimées dans les articles relayés sur la plateforme n'engagent que leurs auteurs. Nous nous efforçons d'exclure les fake news via nos algorithmes, mais ne pouvons être tenus responsables du contenu éditorial externe.
                        </p>
                    </section>

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-white tracking-tight">4. Hébergement</h2>
                        <p className="text-text-secondary leading-relaxed">
                            L'infrastructure serveur d'InfoGuinée est déployée sur des serveurs cloud ultra-sécurisés, garantissant une disponibilité maximale (99.9% Uptime) et le respect des normes de sécurité internationales contre les attaques DDoS et la perte de données.
                        </p>
                    </section>

                    <div className="pt-8 border-t border-white/10">
                        <p className="text-sm text-text-muted font-bold tracking-widest uppercase">
                            Dernière mise à jour : Mai 2026
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Terms;
