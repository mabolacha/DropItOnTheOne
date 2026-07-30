import React from 'react';

interface LandingPageProps {
    onEnter: () => void;
}

interface Feature {
    tag: string;
    title: string;
    description: string;
    badge?: string;
}

const FEATURES: Feature[] = [
    {
        tag: 'VISUALISEUR',
        title: '3 styles, 4 palettes.',
        description: 'Barres, Cercle, Vague — combinés à des palettes Ambre, Dégradé, Blanc ou Vert phosphore. Réagit en temps réel à votre mix.',
    },
    {
        tag: 'RÉACTIVITÉ',
        title: 'Tremble sur chaque grosse caisse.',
        description: "L'effet Bass Shake fait vibrer toute la scène au rythme des basses fréquences, avec de l'inertie pour un rendu naturel.",
    },
    {
        tag: 'TRACKLIST',
        title: 'Chapitres YouTube automatiques.',
        description: 'Chargez votre tracklist : les titres s\'affichent en direct, et les horodatages sont prêts pour la détection automatique de chapitres YouTube.',
    },
    {
        tag: 'ASSISTANT IA',
        title: 'Titre et description en un clic.',
        description: 'Gemini rédige un titre et une description optimisés, enrichis par votre tracklist réelle — jamais inventée, toujours exacte.',
        badge: 'PRO',
    },
    {
        tag: 'EXPORT',
        title: 'Vidéo, avec ou sans fond.',
        description: 'Exportez en .mp4 ou .webm, fond transparent inclus (alpha) pour incruster la vidéo où vous voulez.',
    },
    {
        tag: 'BRANDING',
        title: 'Votre logo, votre image.',
        description: 'Superposez votre logo (position, taille, opacité) et une image de fond personnalisée.',
    },
    {
        tag: 'CONFIDENTIALITÉ',
        title: 'Rien ne quitte votre navigateur.',
        description: "Votre audio, vos images et votre logo sont traités localement. Seul le texte envoyé à l'assistant IA transite par notre serveur.",
    },
];

const STATS: { value: string; label: string }[] = [
    { value: '1H', label: 'Durée max. par mix' },
    { value: '4', label: 'Palettes de couleurs' },
    { value: 'α', label: 'Export avec transparence' },
    { value: '0', label: 'Installation, compte, frais' },
];

const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
    return (
        <div className="min-h-screen">
            {/* Hero */}
            <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
                <p className="console-label text-[var(--console-amber)] mb-4">LOCAL · GRATUIT · SANS COMPTE</p>
                <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-widest text-[var(--console-amber)] mb-6">DIOTO</h1>
                <h2 className="text-xl md:text-2xl font-semibold text-[var(--console-text)] mb-6" style={{ textWrap: 'balance' as any }}>
                    Donnez à votre mix l'image qu'il mérite.
                </h2>
                <p className="text-sm md:text-base text-[var(--console-text-dim)] max-w-2xl mx-auto mb-10 leading-relaxed">
                    Transformez un mix DJ en vidéo animée directement dans votre navigateur : visualiseur audio, branding personnalisé,
                    tracklist synchronisée et assistant IA pour vos métadonnées YouTube. Rien ne quitte votre ordinateur.
                </p>
                <button onClick={onEnter} className="console-btn is-active px-8 py-3 text-sm uppercase tracking-wider">
                    Lancer l'application →
                </button>

                <div className="flex flex-wrap items-center justify-center gap-3 mt-10">
                    {['3 STYLES', "MIX JUSQU'À 1H", 'TRACKLIST SYNCHRONISÉE', 'EXPORT VIDÉO'].map((badge) => (
                        <span key={badge} className="console-label border border-[var(--console-seam)] rounded-full px-3 py-1.5">
                            {badge}
                        </span>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section className="max-w-5xl mx-auto px-6 py-16 border-t border-[var(--console-seam)]">
                <p className="console-label text-[var(--console-amber)] mb-2">FONCTIONNALITÉS</p>
                <h3 className="text-xl md:text-2xl font-semibold mb-3" style={{ textWrap: 'balance' as any }}>
                    Pensé pour les DJs qui soignent chaque détail.
                </h3>
                <p className="text-sm text-[var(--console-text-dim)] max-w-2xl mb-12">
                    DIOTO tourne entièrement dans votre navigateur — pas d'installation, pas de compte, pas de fichier envoyé à un serveur.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {FEATURES.map((f) => (
                        <div key={f.tag} className="console-panel p-5 relative">
                            {f.badge && (
                                <span className="absolute top-4 right-4 console-label text-[var(--console-amber)]">{f.badge}</span>
                            )}
                            <p className="console-label text-[var(--console-text-faint)] mb-2">{f.tag}</p>
                            <h4 className="text-base font-semibold text-[var(--console-text)] mb-2">{f.title}</h4>
                            <p className="text-xs text-[var(--console-text-dim)] leading-relaxed">{f.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Stats strip */}
            <section className="border-t border-[var(--console-seam)]">
                <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    {STATS.map((s) => (
                        <div key={s.label}>
                            <p className="text-2xl md:text-3xl font-bold text-[var(--console-amber)]">{s.value}</p>
                            <p className="console-label text-[var(--console-text-faint)] mt-1">{s.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Final CTA */}
            <section className="max-w-2xl mx-auto px-6 py-20 text-center border-t border-[var(--console-seam)]">
                <h3 className="text-xl md:text-2xl font-semibold mb-3" style={{ textWrap: 'balance' as any }}>
                    Prêt à donner vie à votre mix ?
                </h3>
                <p className="text-sm text-[var(--console-text-dim)] mb-8">
                    Pas d'inscription. Pas de téléchargement. Juste votre mix.
                </p>
                <button onClick={onEnter} className="console-btn is-active px-8 py-3 text-sm uppercase tracking-wider">
                    Lancer l'application
                </button>
            </section>

            <footer className="text-center py-8 text-[10px] text-[var(--console-text-faint)] console-label">
                DIOTO — Drop It On The One
            </footer>
        </div>
    );
};

export default LandingPage;
