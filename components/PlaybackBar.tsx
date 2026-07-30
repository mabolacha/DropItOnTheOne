import React from 'react';
import { PlayIcon, PauseIcon } from './icons';

interface PlaybackBarProps {
    audioFile: File | null;
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    currentTrack: string | null;
    onPlayPause: () => void;
    onSeek: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds === 0) return '00:00';
    const date = new Date(seconds * 1000);
    const hh = date.getUTCHours();
    const mm = date.getUTCMinutes();
    const ss = date.getUTCSeconds().toString().padStart(2, '0');
    if (hh > 0) {
        return `${hh}:${mm.toString().padStart(2, '0')}:${ss}`;
    }
    return `${mm.toString().padStart(2, '0')}:${ss}`;
};

const PlaybackBar: React.FC<PlaybackBarProps> = ({ audioFile, isPlaying, currentTime, duration, currentTrack, onPlayPause, onSeek }) => {
    if (!audioFile) return null;

    return (
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/85 to-black/0 pt-10 pb-4 px-6">
            <div className="flex items-center gap-4">
                <button
                    onClick={onPlayPause}
                    className="console-btn is-active w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                    aria-label={isPlaying ? 'Pause' : 'Lecture'}
                >
                    {isPlaying ? <PauseIcon /> : <PlayIcon />}
                </button>

                <div className="flex-grow min-w-0">
                    <div className="flex items-center justify-between mb-1">
                        <div className="min-w-0">
                            <p className="console-label text-[var(--console-amber)]">{isPlaying ? 'LECTURE' : 'CHARGÉ'}</p>
                            <p className="text-sm font-semibold text-white truncate">{currentTrack || audioFile.name}</p>
                        </div>
                        <span className="text-[10px] font-mono text-[var(--console-text-faint)] flex-shrink-0 ml-4">
                            {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max={duration || 0}
                        value={currentTime}
                        onChange={onSeek}
                        className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[var(--console-amber)]"
                    />
                </div>
            </div>
        </div>
    );
};

export default PlaybackBar;
