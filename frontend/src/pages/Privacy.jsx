import React from 'react';
import { Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const Privacy = () => {
    return (
        <div className="pt-40 pb-32 min-h-screen relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-guinee-green/5 blur-[150px] rounded-full pointer-events-none -z-10" />
            
            <div className="container-premium max-w-4xl mx-auto">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-16"
                >
                    <div className="flex items-center gap-4 text-guinee-green font-black text-xs uppercase tracking-[0.3em] mb-6">
                        <Shield size={16} /> Engagement & Sécurité
                    </div>
                    <h1 className="text-5xl lg:text-6xl font-black text-white leading-tight tracking-tighter mb-6">
                        Politique de <br /><span className="text-guinee-green">Confidentialité.</span>
                    </h1>
                    <p className="text-text-muted text-lg max-w-2xl font-bold">
                        Votre vie privée est une priorité absolue. Découvrez comment InfoGuinée protège, gère et sécurise vos données personnelles selon les standards internationaux.
                    </p>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="glass p-12 lg:p-16 rounded-[48px] border-white/5 shadow-2xl space-y-12"
                >
                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-white tracking-tight">1. Collecte des données</h2>
                        <p className="text-text-secondary leading-relaxed">
                            Nous collectons uniquement les informations nécessaires au bon fonctionnement de votre espace personnel (adresse email, nom d'utilisateur, préférences de lecture). Aucune donnée superflue n'est stockée ni partagée à des tiers à des fins commerciales sans votre consentement explicite.
                        </p>
                    </section>

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-white tracking-tight">2. Utilisation des informations</h2>
                        <p className="text-text-secondary leading-relaxed">
                            Les données recueillies sont utilisées exclusivement pour :
                        </p>
                        <ul className="list-disc pl-5 space-y-3 text-text-secondary">
                            <li>Personnaliser votre fil d'actualité en temps réel.</li>
                            <li>Garantir la sécurité de votre compte (authentification).</li>
                            <li>Vous envoyer des alertes critiques concernant l'actualité guinéenne.</li>
                        </ul>
                    </section>

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-white tracking-tight">3. Protection & Chiffrement</h2>
                        <p className="text-text-secondary leading-relaxed">
                            InfoGuinée utilise des protocoles de chiffrement de bout-en-bout (SSL/TLS) pour sécuriser vos échanges de données. Les mots de passe sont hashés avec des algorithmes de norme industrielle (Bcrypt) avant d'être enregistrés dans nos bases de données sécurisées.
                        </p>
                    </section>

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-white tracking-tight">4. Vos droits d'accès</h2>
                        <p className="text-text-secondary leading-relaxed">
                            Conformément aux normes internationales (RGPD) et aux lois en vigueur, vous disposez d'un droit total d'accès, de rectification, et d'effacement de vos données personnelles. Vous pouvez supprimer définitivement votre compte directement depuis vos paramètres de profil.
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

export default Privacy;
