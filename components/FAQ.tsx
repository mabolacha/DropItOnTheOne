import React, { useState } from 'react';
import { ChevronDownIcon } from './icons';

interface FAQProps {
    onClose: () => void;
}

const faqData = [
    {
        question: "Quels formats de fichiers sont pris en charge ?",
        answer: "Vous pouvez téléverser la plupart des formats audio courants (MP3, WAV, FLAC, M4A, etc.), des images pour l'arrière-plan et le logo (JPG, PNG), ainsi qu'un fichier de tracklist au format .txt."
    },
    {
        question: "Comment dois-je formater mon fichier de tracklist (.txt) ?",
        answer: "Chaque morceau doit être sur une nouvelle ligne, en respectant le format `HH:MM:SS - Artiste - Titre`. Si votre mix dure moins d'une heure, vous pouvez utiliser `MM:SS`. Par exemple : `00:00 - Artiste 1 - Titre A`, puis `04:30 - Artiste 2 - Titre B`."
    },
    {
        question: "Pourquoi ma vidéo enregistrée est-elle au format .webm et non .mp4 ?",
        answer: "Le format d'exportation dépend entièrement de ce que votre navigateur prend en charge. L'application essaie toujours d'utiliser le format .mp4 en priorité, mais si ce n'est pas possible, elle se rabat sur le format .webm, qui est également de haute qualité et compatible avec YouTube."
    },
    {
        question: "L'application est lente ou saccadée. Que puis-je faire ?",
        answer: "Le rendu des visuels en temps réel peut être exigeant. Essayez de fermer les autres onglets et applications gourmandes en ressources sur votre ordinateur. L'utilisation d'un navigateur moderne et à jour comme Chrome ou Firefox est également recommandée."
    },
    {
        question: "Mes fichiers (audio, images) sont-ils stockés sur vos serveurs ?",
        answer: "Non, et c'est un point essentiel. Votre vie privée est protégée. Tous les fichiers que vous téléversez sont traités localement dans votre navigateur. Rien n'est envoyé ou stocké sur un serveur externe."
    },
    {
        question: "L'enregistrement semble utiliser beaucoup de mémoire/CPU. Est-ce normal ?",
        answer: "Oui. L'enregistrement combine le flux vidéo du visualiseur et le flux audio en temps réel. C'est un processus intensif qui se déroule entièrement sur votre machine. Pour de longs mix, assurez-vous que votre ordinateur dispose de suffisamment de ressources."
    },
    {
        question: "Puis-je ajouter mon propre logo sur la vidéo ?",
        answer: "Oui, gratuitement. Vous pouvez téléverser votre logo (un fichier PNG avec fond transparent est idéal), puis ajuster sa position, sa taille et son opacité directement dans les contrôles."
    },
    {
        question: "Comment puis-je changer la réactivité des visuels ?",
        answer: "Utilisez le curseur \"Lissage (Réactivité)\". Une valeur faible rendra les visuels très nerveux et réactifs aux moindres changements de la musique (idéal pour la batterie). Une valeur élevée les rendra plus fluides et lents (idéal pour des nappes ambiantes)."
    },
    {
        question: "Comment fonctionne l'assistant YouTube ?",
        answer: "Cet outil utilise l'IA Gemini de Google. En lui donnant simplement le genre de votre mix, il génère un titre et une description optimisés pour le référencement (SEO) sur YouTube, vous faisant gagner un temps précieux."
    },
    {
        question: "L'utilisation de ce service est-elle gratuite ?",
        answer: "Oui, entièrement. Toutes les fonctionnalités actuelles (visualiseur, logo, enregistrement, assistant IA) sont gratuites, sans filigrane ni compte requis."
    }
];


const FAQ: React.FC<FAQProps> = ({ onClose }) => {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const handleToggle = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 transition-opacity"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="console-panel shadow-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
                style={{ borderColor: 'var(--console-amber-dim)' }}
                onClick={(e) => e.stopPropagation()} // Prevent closing modal when clicking inside
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold uppercase tracking-widest text-[var(--console-amber)]">Foire Aux Questions</h2>
                    <button onClick={onClose} className="text-[var(--console-text-faint)] hover:text-[var(--console-text)] text-xl leading-none">&times;</button>
                </div>
                <div className="space-y-4">
                    {faqData.map((item, index) => (
                        <div key={index} className="border-b border-[var(--console-seam)] last:border-b-0">
                            <button
                                className="w-full flex justify-between items-center text-left py-4"
                                onClick={() => handleToggle(index)}
                                aria-expanded={openIndex === index}
                            >
                                <span className="text-sm font-semibold text-[var(--console-text)]">{item.question}</span>
                                <span className={`text-[var(--console-amber)] transform transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''}`}>
                                    <ChevronDownIcon />
                                </span>
                            </button>
                            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${openIndex === index ? 'max-h-96' : 'max-h-0'}`}>
                                <div className="pb-4 pr-6 text-sm text-[var(--console-text-dim)]">
                                    <p>{item.answer}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default FAQ;