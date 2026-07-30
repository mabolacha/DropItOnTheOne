
import React, { useState } from 'react';
import { generateContent } from '../services/geminiService';
import { SparklesIcon } from './icons';
import { Track } from '../types';

interface YouTubeHelperProps {
    tracklist: Track[];
}

// YouTube auto-detects chapter markers from lines starting with a timestamp
// (M:SS or H:MM:SS) — no leading zero on the minutes, no numbering prefix.
const formatTimestamp = (seconds: number): string => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m.toString().padStart(2, '0')}:${s}` : `${m}:${s}`;
};

const YouTubeHelper: React.FC<YouTubeHelperProps> = ({ tracklist }) => {
    const [genre, setGenre] = useState('');
    const [generatedTitle, setGeneratedTitle] = useState('');
    const [generatedDescription, setGeneratedDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        if (!genre) {
            setError('Merci d\'indiquer un genre pour votre mix.');
            return;
        }
        setIsLoading(true);
        setError('');
        setGeneratedTitle('');
        setGeneratedDescription('');

        try {
            const trackTitles = tracklist.map((t) => `${formatTimestamp(t.time)} ${t.title}`);
            const result = await generateContent(genre, trackTitles);
            if (result) {
                setGeneratedTitle(result.title);
                setGeneratedDescription(result.description);
            } else {
                throw new Error('Received an empty response from the AI.');
            }
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'Échec de la génération. Réessayez.');
        } finally {
            setIsLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 text-[var(--console-amber)]">
                <SparklesIcon />
                <h2 className="console-label text-[var(--console-amber)]">Assistant Métadonnées</h2>
            </div>
            <p className="text-xs text-[var(--console-text-faint)]">
                {tracklist.length > 0
                    ? `Tracklist prise en compte (${tracklist.length} morceaux) — précise juste le genre.`
                    : 'Décris le genre du mix (astuce : charge une tracklist pour un résultat plus précis).'}
            </p>

            <div className="space-y-3">
                <div>
                    <label htmlFor="genre" className="console-label block mb-1">Genre(s)</label>
                    <input
                        type="text"
                        id="genre"
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                        placeholder="ex: Deep House, Techno"
                        className="console-screen mt-1 block w-full text-[var(--console-text)] text-sm p-2 outline-none"
                    />
                </div>
                <button
                    onClick={handleGenerate}
                    disabled={isLoading || !genre}
                    className="console-btn is-active w-full flex justify-center items-center gap-2 py-2.5 text-[11px] uppercase disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    {isLoading ? 'Génération...' : 'Générer Titre & Description'}
                </button>
                {error && <p className="text-[var(--console-rec)] text-sm">{error}</p>}
            </div>

            {generatedTitle && (
                <div className="space-y-4 pt-4">
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <h3 className="console-label">Titre généré</h3>
                            <button onClick={() => copyToClipboard(generatedTitle)} className="text-[10px] uppercase text-[var(--console-amber)] hover:brightness-125">Copier</button>
                        </div>
                        <textarea
                            readOnly
                            value={generatedTitle}
                            className="console-screen w-full h-16 p-2 text-sm text-[var(--console-text-dim)] font-mono outline-none"
                        />
                    </div>
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <h3 className="console-label">Description générée</h3>
                            <button onClick={() => copyToClipboard(generatedDescription)} className="text-[10px] uppercase text-[var(--console-amber)] hover:brightness-125">Copier</button>
                        </div>
                        <textarea
                            readOnly
                            value={generatedDescription}
                            className="console-screen w-full h-48 p-2 text-sm text-[var(--console-text-dim)] font-mono outline-none"
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default YouTubeHelper;