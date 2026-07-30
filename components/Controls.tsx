import React from 'react';
import { LogoPosition, VisualizerStyle, ColorScheme } from '../types';
import { PlayIcon, PauseIcon, UploadIcon, ImageIcon, ListIcon, RecordIcon, StopIcon } from './icons';

interface ControlsProps {
    audioFile: File | null;
    tracklistFile: File | null;
    backgroundImageFile: File | null;
    logoImageFile: File | null;
    isPlaying: boolean;
    visualStyle: VisualizerStyle;
    colorScheme: ColorScheme;
    volume: number;
    isRecording: boolean;
    currentTime: number;
    duration: number;
    hueOffset: number;
    opacity: number;
    smoothing: number;
    logoPosition: LogoPosition;
    logoSize: number;
    logoOpacity: number;
    fileError: string;
    onPlayPause: () => void;
    onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onTracklistChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onReset: () => void;
    onBackgroundChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onLogoChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onRemoveLogo: () => void;
    onVisualStyleChange: (style: VisualizerStyle) => void;
    onColorSchemeChange: (scheme: ColorScheme) => void;
    onVolumeChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onSeek: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onStartRecording: () => void;
    onStopRecording: () => void;
    onHueChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onOpacityChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onSmoothingChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onLogoPositionChange: (position: LogoPosition) => void;
    onLogoSizeChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onLogoOpacityChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const ControlButton: React.FC<{ onClick?: () => void; children: React.ReactNode; disabled?: boolean; isActive?: boolean }> = ({ onClick, children, disabled, isActive }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`console-btn px-3 py-2 text-[10px] uppercase font-medium ${isActive ? 'is-active' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
        {children}
    </button>
);

const FileInput: React.FC<{ id: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; accept: string; children: React.ReactNode; disabled?: boolean; }> = ({ id, onChange, accept, children, disabled }) => (
    <>
        <label htmlFor={id} className={`console-btn w-full cursor-pointer py-2 px-4 flex items-center justify-center gap-2 text-[10px] uppercase ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
            {children}
        </label>
        <input id={id} type="file" className="hidden" accept={accept} onChange={onChange} disabled={disabled} onClick={(event) => { (event.target as HTMLInputElement).value = '' }} />
    </>
);

const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds === 0) return '00:00';
    const date = new Date(seconds * 1000);
    const hh = date.getUTCHours();
    const mm = date.getUTCMinutes();
    const ss = date.getUTCSeconds().toString().padStart(2, '0');
    if (hh > 0) {
        return `${hh}:${mm.toString().padStart(2, '0')}:${ss}`;
    }
    return `${mm}:${ss}`;
};

const Controls: React.FC<ControlsProps> = ({
    audioFile,
    tracklistFile,
    backgroundImageFile,
    logoImageFile,
    isPlaying,
    visualStyle,
    colorScheme,
    volume,
    isRecording,
    currentTime,
    duration,
    hueOffset,
    opacity,
    smoothing,
    logoPosition,
    logoSize,
    logoOpacity,
    fileError,
    onPlayPause,
    onFileChange,
    onTracklistChange,
    onReset,
    onBackgroundChange,
    onLogoChange,
    onRemoveLogo,
    onVisualStyleChange,
    onColorSchemeChange,
    onVolumeChange,
    onSeek,
    onStartRecording,
    onStopRecording,
    onHueChange,
    onOpacityChange,
    onSmoothingChange,
    onLogoPositionChange,
    onLogoSizeChange,
    onLogoOpacityChange,
}) => {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h3 className="console-label">Fichiers</h3>
                <FileInput id="audio-upload" onChange={onFileChange} accept="audio/*">
                    <UploadIcon />
                    <span>Téléverser le Mix</span>
                </FileInput>
                {fileError && <p className="text-sm text-[var(--console-rec)] mt-1">{fileError}</p>}
                {audioFile && !fileError && <p className="text-xs text-[var(--console-text-dim)] truncate">Mix chargé : {audioFile.name}</p>}

                <FileInput id="tracklist-upload" onChange={onTracklistChange} accept=".txt">
                    <ListIcon />
                    <span>{tracklistFile ? 'Changer la liste' : 'Téléverser la liste (.txt)'}</span>
                </FileInput>
                {tracklistFile && <p className="text-xs text-[var(--console-text-dim)] truncate">Liste de lecture : {tracklistFile.name}</p>}

                <button
                    onClick={onReset}
                    disabled={!audioFile}
                    className="console-btn w-full py-2 px-4 text-[10px] uppercase disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Réinitialiser
                </button>

                 <p className="text-[10px] text-[var(--console-text-faint)] pt-1">Format : `HH:MM:SS - Artiste - Titre`</p>
            </div>

            <div className="flex items-center justify-center space-x-4">
                <button
                  onClick={onPlayPause}
                  disabled={!audioFile}
                  className="console-btn w-12 h-12 rounded-full flex items-center justify-center text-[var(--console-amber)] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    {isPlaying ? <PauseIcon /> : <PlayIcon />}
                </button>
            </div>

            <div>
                <input
                    type="range"
                    min="0"
                    max={duration || 0}
                    value={currentTime}
                    onChange={onSeek}
                    disabled={!audioFile}
                    className="w-full h-1 bg-[var(--console-seam)] rounded-lg appearance-none cursor-pointer accent-[var(--console-amber)] disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <div className="flex justify-between text-[10px] text-[var(--console-text-faint)] mt-1 font-mono">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                </div>
            </div>

            <div>
                <label htmlFor="volume" className="console-label block mb-2">Volume</label>
                <input
                    type="range"
                    id="volume"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={onVolumeChange}
                    list="volume-ticks"
                    className="w-full h-1 bg-[var(--console-seam)] rounded-lg appearance-none cursor-pointer accent-[var(--console-amber)]"
                />
                <datalist id="volume-ticks">
                    <option value="0.25"></option>
                    <option value="0.5"></option>
                    <option value="0.75"></option>
                    <option value="1"></option>
                </datalist>
                <div className="relative h-4 mt-1">
                    {[25, 50, 75, 100].map((pct) => (
                        <span
                            key={pct}
                            className="absolute text-[9px] text-[var(--console-text-faint)] font-mono"
                            style={{ left: `${pct}%`, transform: pct === 100 ? 'translateX(-100%)' : 'translateX(-50%)' }}
                        >
                            {pct}
                        </span>
                    ))}
                </div>
            </div>

            <div className="space-y-2">
                <h3 className="console-label">Enregistrement</h3>
                {!isRecording ? (
                    <button
                        onClick={onStartRecording}
                        disabled={!audioFile}
                        className="console-btn is-danger w-full flex justify-center items-center gap-2 py-2.5 text-[11px] uppercase disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <RecordIcon />
                        <span>Démarrer l'enregistrement</span>
                    </button>
                ) : (
                    <button
                        onClick={onStopRecording}
                        className="console-btn w-full flex justify-center items-center gap-2 py-2.5 text-[11px] uppercase animate-pulse"
                    >
                        <StopIcon />
                        <span>Arrêter l'enregistrement</span>
                    </button>
                )}
                <p className="text-[10px] text-[var(--console-text-faint)] pt-1">Sortie .MP4 / .WEBM selon navigateur.</p>
            </div>

            <div className="space-y-4">
                <h3 className="console-label">Visuels</h3>
                <FileInput id="background-upload" onChange={onBackgroundChange} accept="image/*">
                    <ImageIcon />
                    <span>Téléverser l'arrière-plan</span>
                </FileInput>
                {backgroundImageFile && <p className="text-xs text-[var(--console-text-dim)] truncate">Arrière-plan : {backgroundImageFile.name}</p>}

                <FileInput id="logo-upload" onChange={onLogoChange} accept="image/png,image/jpeg">
                    <ImageIcon />
                    <span>Téléverser un logo</span>
                </FileInput>
                {logoImageFile && (
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-[var(--console-text-dim)] truncate">Logo: {logoImageFile.name}</p>
                        <button
                            onClick={onRemoveLogo}
                            className="text-[10px] uppercase text-[var(--console-rec)] hover:brightness-125 shrink-0"
                        >
                            Retirer
                        </button>
                    </div>
                )}

                {logoImageFile && (
                    <div className="pt-4 space-y-4 border-t border-[var(--console-seam)] mt-4">
                        <div>
                            <label className="console-label block mb-2">Position du logo</label>
                            <div className="grid grid-cols-3 gap-1 console-screen p-1">
                                {(['top-left', 'top-center', 'top-right', 'middle-left', 'center', 'middle-right', 'bottom-left', 'bottom-center', 'bottom-right'] as LogoPosition[]).map((pos) => {
                                    const alignments: { [key in LogoPosition]: string } = {
                                        'top-left': 'items-start justify-start',
                                        'top-center': 'items-start justify-center',
                                        'top-right': 'items-start justify-end',
                                        'middle-left': 'items-center justify-start',
                                        'center': 'items-center justify-center',
                                        'middle-right': 'items-center justify-end',
                                        'bottom-left': 'items-end justify-start',
                                        'bottom-center': 'items-end justify-center',
                                        'bottom-right': 'items-end justify-end',
                                    };
                                    const isActive = logoPosition === pos;
                                    return (
                                        <button
                                            key={pos}
                                            onClick={() => onLogoPositionChange(pos)}
                                            className={`h-9 w-9 rounded-md flex p-1 transition-colors ${isActive ? 'bg-[var(--console-amber-dim)]' : 'bg-[var(--console-panel-2)] hover:bg-[var(--console-metal-hi)]'}`}
                                            aria-label={`Position ${pos}`}
                                        >
                                            <div className={`h-full w-full flex ${alignments[pos]}`}>
                                                <div className={`h-2.5 w-2.5 rounded-sm ${isActive ? 'bg-[var(--console-amber)]' : 'bg-[var(--console-text-faint)]'}`}></div>
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                        <div>
                            <label htmlFor="logoSize" className="console-label block mb-1">Taille du logo</label>
                            <input
                                type="range"
                                id="logoSize"
                                min="5"
                                max="50"
                                step="1"
                                value={logoSize}
                                onChange={onLogoSizeChange}
                                className="w-full h-1 bg-[var(--console-seam)] rounded-lg appearance-none cursor-pointer accent-[var(--console-amber)]"
                            />
                        </div>
                        <div>
                            <label htmlFor="logoOpacity" className="console-label block mb-1">Opacité du logo</label>
                            <input
                                type="range"
                                id="logoOpacity"
                                min="0"
                                max="1"
                                step="0.05"
                                value={logoOpacity}
                                onChange={onLogoOpacityChange}
                                className="w-full h-1 bg-[var(--console-seam)] rounded-lg appearance-none cursor-pointer accent-[var(--console-amber)]"
                            />
                        </div>
                    </div>
                )}


                <p className="text-[10px] text-[var(--console-text-faint)] pt-1">Conseillé : format 16:9 (ex: 1920x1080px), JPG ou PNG.</p>
                <div className="grid grid-cols-3 gap-2 pt-2">
                    <ControlButton onClick={() => onVisualStyleChange(VisualizerStyle.BARS)} isActive={visualStyle === VisualizerStyle.BARS}>Barres</ControlButton>
                    <ControlButton onClick={() => onVisualStyleChange(VisualizerStyle.CIRCLE)} isActive={visualStyle === VisualizerStyle.CIRCLE}>Cercle</ControlButton>
                    <ControlButton onClick={() => onVisualStyleChange(VisualizerStyle.WAVE)} isActive={visualStyle === VisualizerStyle.WAVE}>Vague</ControlButton>
                </div>
                <div>
                    <label className="console-label block mb-2 pt-2">Palette de couleurs</label>
                    <div className="grid grid-cols-2 gap-2">
                        <ControlButton onClick={() => onColorSchemeChange(ColorScheme.AMBER)} isActive={colorScheme === ColorScheme.AMBER}>Ambre</ControlButton>
                        <ControlButton onClick={() => onColorSchemeChange(ColorScheme.RAINBOW)} isActive={colorScheme === ColorScheme.RAINBOW}>Dégradé</ControlButton>
                        <ControlButton onClick={() => onColorSchemeChange(ColorScheme.WHITE)} isActive={colorScheme === ColorScheme.WHITE}>Blanc</ControlButton>
                        <ControlButton onClick={() => onColorSchemeChange(ColorScheme.GREEN)} isActive={colorScheme === ColorScheme.GREEN}>Vert</ControlButton>
                    </div>
                </div>
                 <div className="pt-2 space-y-4">
                    <div>
                        <label htmlFor="hue" className={`console-label block mb-1 ${colorScheme === ColorScheme.RAINBOW ? '' : 'opacity-40'}`}>Décalage de la couleur</label>
                        <input
                            type="range"
                            id="hue"
                            min="0"
                            max="360"
                            value={hueOffset}
                            onChange={onHueChange}
                            disabled={colorScheme !== ColorScheme.RAINBOW}
                            className="w-full h-1 bg-[var(--console-seam)] rounded-lg appearance-none cursor-pointer accent-[var(--console-amber)] disabled:opacity-40 disabled:cursor-not-allowed"
                        />
                    </div>
                    <div>
                        <label htmlFor="opacity" className="console-label block mb-1">Opacité</label>
                        <input
                            type="range"
                            id="opacity"
                            min="0.1"
                            max="1"
                            step="0.05"
                            value={opacity}
                            onChange={onOpacityChange}
                            className="w-full h-1 bg-[var(--console-seam)] rounded-lg appearance-none cursor-pointer accent-[var(--console-amber)]"
                        />
                    </div>
                    <div>
                        <label htmlFor="smoothing" className="console-label block mb-1">Lissage (Réactivité)</label>
                        <input
                            type="range"
                            id="smoothing"
                            min="0"
                            max="0.95"
                            step="0.01"
                            value={smoothing}
                            onChange={onSmoothingChange}
                            className="w-full h-1 bg-[var(--console-seam)] rounded-lg appearance-none cursor-pointer accent-[var(--console-amber)]"
                        />
                        <p className="text-[10px] text-[var(--console-text-faint)] pt-1">Plus la valeur est élevée, plus le visuel est lisse et moins il est réactif.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Controls;
