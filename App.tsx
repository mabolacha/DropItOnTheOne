import React, { useState, useRef, useCallback, useEffect } from 'react';
import { VisualizerStyle, ColorScheme, Track, LogoPosition, AppSettings } from './types';
import Visualizer from './components/Visualizer';
import Controls from './components/Controls';
import YouTubeHelper from './components/YouTubeHelper';
import FAQ from './components/FAQ';
import LandingPage from './components/LandingPage';
import PlaybackBar from './components/PlaybackBar';
import { QuestionMarkCircleIcon } from './components/icons';
import { MAX_DURATION, MAX_DURATION_MESSAGE, SHOW_WATERMARK } from './config';

// Utility to parse HH:MM:SS or MM:SS into seconds
const parseTime = (timeStr: string): number => {
    const parts = timeStr.split(':').map(Number);
    if (parts.length === 3) { // HH:MM:SS
        return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    if (parts.length === 2) { // MM:SS
        return parts[0] * 60 + parts[1];
    }
    return NaN;
};

// Matches a leading timestamp (MM:SS or HH:MM:SS) followed by the rest of the
// line, with an optional " - " (or just whitespace) separating the two.
// Accepts both "00:00:00 - Artist - Title" and "00:00:00 Artist - Title",
// since real-world tracklist exports commonly omit the dash after the timestamp.
const TRACKLIST_LINE_PATTERN = /^(\d{1,2}(?::\d{2}){1,2})\s*-?\s*(.+)$/;

// Utility to parse a tracklist .txt file
const parseTracklist = (fileContent: string): Track[] => {
    return fileContent
        .split('\n')
        .map(line => line.trim())
        .filter(line => line)
        .map(line => {
            const match = line.match(TRACKLIST_LINE_PATTERN);
            if (!match) return null;
            const [, timeStr, title] = match;
            const time = parseTime(timeStr);
            if (Number.isNaN(time)) return null;
            return { time, title: title.trim() };
        })
        .filter((track): track is Track => track !== null)
        .sort((a, b) => a.time - b.time);
};


function App() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [visualStyle, setVisualStyle] = useState<VisualizerStyle>(VisualizerStyle.BARS);
  const [colorScheme, setColorScheme] = useState<ColorScheme>(ColorScheme.AMBER);
  const [backgroundImage, setBackgroundImage] = useState<string | null>('/DIOTO-default.jpg');
  const [backgroundImageFile, setBackgroundImageFile] = useState<File | null>(null);
  const [volume, setVolume] = useState<number>(0.9);
  const [tracklistFile, setTracklistFile] = useState<File | null>(null);
  const [tracklist, setTracklist] = useState<Track[]>([]);
  const [currentTrack, setCurrentTrack] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [transparentExport, setTransparentExport] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [fileError, setFileError] = useState<string>('');
  
  // Visualizer customization
  const [hueOffset, setHueOffset] = useState<number>(0);
  const [opacity, setOpacity] = useState<number>(0.8);
  const [smoothing, setSmoothing] = useState<number>(0.8);
  const [bassShakeEnabled, setBassShakeEnabled] = useState<boolean>(false);

  // Logo customization
  const [logoImage, setLogoImage] = useState<string | null>(null);
  const [logoImageFile, setLogoImageFile] = useState<File | null>(null);
  const [logoPosition, setLogoPosition] = useState<LogoPosition>('bottom-right');
  const [logoSize, setLogoSize] = useState<number>(15);
  const [logoOpacity, setLogoOpacity] = useState<number>(0.8);

  // FAQ State
  const [isFaqOpen, setIsFaqOpen] = useState<boolean>(false);
  const [view, setView] = useState<'landing' | 'app'>('landing');

  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const streamDestinationRef = useRef<MediaStreamAudioDestinationNode | null>(null);

  // Load settings from localStorage on initial render
  useEffect(() => {
    const savedSettings = localStorage.getItem('visualizerSettings');
    if (savedSettings) {
      try {
        const settings: Partial<AppSettings> = JSON.parse(savedSettings);
        
        if (settings.visualStyle) setVisualStyle(settings.visualStyle);
        if (settings.colorScheme) setColorScheme(settings.colorScheme);
        if (settings.backgroundImage) setBackgroundImage(settings.backgroundImage);
        if (typeof settings.volume === 'number') setVolume(settings.volume);
        if (typeof settings.hueOffset === 'number') setHueOffset(settings.hueOffset);
        if (typeof settings.opacity === 'number') setOpacity(settings.opacity);
        if (typeof settings.smoothing === 'number') setSmoothing(settings.smoothing);
        if (settings.logoImage) setLogoImage(settings.logoImage);
        if (settings.logoPosition) setLogoPosition(settings.logoPosition);
        if (typeof settings.logoSize === 'number') setLogoSize(settings.logoSize);
        if (typeof settings.logoOpacity === 'number') setLogoOpacity(settings.logoOpacity);

      } catch (e) {
        console.error("Failed to parse settings from localStorage", e);
        localStorage.removeItem('visualizerSettings'); // Clear corrupted settings
      }
    }
  }, []); // Empty dependency array ensures this runs only once on mount

  // Keep the audio element's actual volume in sync with the `volume` state,
  // whether it comes from the default, localStorage, or the slider — so the
  // displayed level always matches what's really played (and recorded).
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    const settingsToSave: AppSettings = {
        visualStyle,
        colorScheme,
        backgroundImage,
        volume,
        hueOffset,
        opacity,
        smoothing,
        logoImage,
        logoPosition,
        logoSize,
        logoOpacity,
    };
    
    localStorage.setItem('visualizerSettings', JSON.stringify(settingsToSave));
    
  }, [
    visualStyle,
    colorScheme,
    backgroundImage,
    volume,
    hueOffset,
    opacity,
    smoothing,
    logoImage,
    logoPosition,
    logoSize,
    logoOpacity,
  ]);


  const setupAudioContext = useCallback(() => {
    if (!audioRef.current) return;
    if (audioContextRef.current) {
        if(audioContextRef.current.state === 'suspended') {
            audioContextRef.current.resume();
        }
        return;
    };

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    const source = audioContext.createMediaElementSource(audioRef.current);

    source.connect(analyser);
    analyser.connect(audioContext.destination);

    audioContextRef.current = audioContext;
    analyserRef.current = analyser;
    sourceRef.current = source;
  }, []);
  
  const handlePlayPause = useCallback(() => {
    if (!audioRef.current) return;

    if (!audioContextRef.current) {
        setupAudioContext();
    }
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.error("Playback failed:", e));
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying, setupAudioContext]);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (audioFile && file.name === audioFile.name) {
        if (!window.confirm(`Un fichier nommé "${file.name}" est déjà chargé. Voulez-vous le remplacer ?`)) {
          event.target.value = ''; // Reset input to allow re-selection
          return;
        }
      }

      console.groupCollapsed(`[AudioLoad] Fichier sélectionné : "${file.name}"`);
      console.log('Taille :', (file.size / (1024 * 1024)).toFixed(1), 'Mo');
      console.log('Type MIME :', file.type || '(inconnu)');
      console.groupEnd();

      setFileError(''); // Clear previous errors
      const url = URL.createObjectURL(file);

      // Check file duration before loading it into the main player
      const tempAudio = document.createElement('audio');
      tempAudio.preload = 'metadata';
      tempAudio.src = url;

      let settled = false;
      const watchdog = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        console.error(
          `[AudioLoad] Timeout après 20s pour "${file.name}" — les métadonnées n'ont jamais chargé. ` +
          `readyState=${tempAudio.readyState}, networkState=${tempAudio.networkState}.`
        );
        setFileError(`Le chargement de "${file.name}" prend trop de temps (fichier volumineux ou format non supporté par le navigateur). Essayez un .mp3.`);
        URL.revokeObjectURL(url);
        if (event.target) {
          event.target.value = '';
        }
      }, 20000);

      const finalizeDuration = (fileDuration: number) => {
        settled = true;
        window.clearTimeout(watchdog);
        console.log(`[AudioLoad] Durée retenue pour "${file.name}" : ${fileDuration.toFixed(1)}s (limite : ${MAX_DURATION}s)`);

        if (fileDuration > MAX_DURATION) {
          console.warn(`[AudioLoad] Fichier rejeté : durée ${fileDuration.toFixed(1)}s > limite ${MAX_DURATION}s.`);
          setFileError(MAX_DURATION_MESSAGE);
          URL.revokeObjectURL(url); // Clean up
          if (event.target) {
            event.target.value = ''; // Reset file input
          }
          return;
        }

        // Duration is acceptable, proceed to load the file
        setAudioFile(file);
        setAudioUrl(url);
        if (audioRef.current) {
            audioRef.current.src = url;
            audioRef.current.load();
            if (isPlaying) {
                handlePlayPause(); // Pause if a new file is loaded
            }
        }
      };

      tempAudio.onloadedmetadata = () => {
        if (settled) return;

        const rawDuration = tempAudio.duration;
        console.log(`[AudioLoad] Métadonnées chargées pour "${file.name}" — durée brute : ${rawDuration}`);

        if (Number.isFinite(rawDuration)) {
          finalizeDuration(rawDuration);
          return;
        }

        // Known Chrome/Chromium bug: large MP3s (VBR, no proper Xing/LAME header)
        // report duration as Infinity or NaN until the browser is forced to seek
        // to the end of the stream. Without this, the file "loads" forever.
        console.warn(`[AudioLoad] Durée non finie (${rawDuration}) — application du contournement (seek en fin de flux).`);
        tempAudio.currentTime = 1e101;
        tempAudio.ontimeupdate = () => {
          tempAudio.ontimeupdate = null;
          const correctedDuration = tempAudio.duration;
          console.log(`[AudioLoad] Durée corrigée après seek pour "${file.name}" : ${correctedDuration}`);
          tempAudio.currentTime = 0;

          if (settled) return;

          if (!Number.isFinite(correctedDuration)) {
            settled = true;
            window.clearTimeout(watchdog);
            console.error(`[AudioLoad] Impossible de déterminer la durée de "${file.name}" même après contournement.`);
            setFileError(`Impossible de déterminer la durée de "${file.name}". Le fichier est peut-être corrompu ou dans un format non supporté.`);
            URL.revokeObjectURL(url);
            if (event.target) {
              event.target.value = '';
            }
            return;
          }

          finalizeDuration(correctedDuration);
        };
      };

      tempAudio.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(watchdog);
        console.error(`[AudioLoad] Erreur HTMLMediaElement pour "${file.name}" :`, tempAudio.error);
        setFileError('Impossible de lire les métadonnées du fichier audio.');
        URL.revokeObjectURL(url);
      };

      tempAudio.onstalled = () => console.warn(`[AudioLoad] "stalled" pour "${file.name}" — le navigateur n'arrive plus à récupérer les données.`);
      tempAudio.onsuspend = () => console.log(`[AudioLoad] "suspend" pour "${file.name}" (readyState=${tempAudio.readyState}).`);
      tempAudio.onprogress = () => console.log(`[AudioLoad] "progress" pour "${file.name}" (readyState=${tempAudio.readyState}).`);
    }
  };
  
  const handleBackgroundChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (backgroundImageFile && file.name === backgroundImageFile.name) {
        if (!window.confirm(`Un fichier nommé "${file.name}" est déjà utilisé pour l'arrière-plan. Voulez-vous le remplacer ?`)) {
            event.target.value = '';
            return;
        }
      }
      setBackgroundImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setBackgroundImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoImage(null);
    setLogoImageFile(null);
  };

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        if (logoImageFile && file.name === logoImageFile.name) {
            if (!window.confirm(`Un logo nommé "${file.name}" est déjà chargé. Voulez-vous le remplacer ?`)) {
                event.target.value = '';
                return;
            }
        }
      setLogoImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(event.target.value);
    setVolume(newVolume);
    if(audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const handleTracklistChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        if (tracklistFile && file.name === tracklistFile.name) {
            if (!window.confirm(`Une liste de lecture nommée "${file.name}" est déjà chargée. Voulez-vous la remplacer ?`)) {
                event.target.value = '';
                return;
            }
        }
      setTracklistFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (content) {
          const parsed = parseTracklist(content);
          setTracklist(parsed);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleReset = () => {
    if (isRecording) {
        handleStopRecording();
    }
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
    }
    if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
    }
    setAudioFile(null);
    setAudioUrl(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setTracklistFile(null);
    setTracklist([]);
    setCurrentTrack(null);
    setFileError('');
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
    if (tracklist.length === 0) return;

    const currentTime = audioRef.current.currentTime;
    let activeTrack: string | null = null;
    
    for (let i = tracklist.length - 1; i >= 0; i--) {
        if (currentTime >= tracklist[i].time) {
            activeTrack = tracklist[i].title;
            break;
        }
    }
    
    if (activeTrack !== currentTrack) {
        setCurrentTrack(activeTrack);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = parseFloat(event.target.value);
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleStartRecording = () => {
    if (!canvasRef.current || !audioRef.current) {
        alert("Veuillez charger un fichier audio avant d'enregistrer.");
        return;
    }

    // Ensure audio context is ready
    if (!audioContextRef.current || !sourceRef.current) {
        setupAudioContext();
        // A small delay might be needed for context to be fully ready
        setTimeout(startRecordingProcess, 100); 
    } else {
        startRecordingProcess();
    }
  };
  
  const startRecordingProcess = () => {
      if (!canvasRef.current || !audioRef.current || !audioContextRef.current || !sourceRef.current) {
          alert("Le contexte audio n'a pas pu être initialisé. Veuillez réessayer.");
          return;
      }
      
      // Reset audio to beginning for a clean start
      audioRef.current.currentTime = 0;
      setCurrentTime(0);

      setIsRecording(true);
      recordedChunksRef.current = [];

      const canvasStream = canvasRef.current.captureStream(30);

      const destinationNode = audioContextRef.current.createMediaStreamDestination();
      sourceRef.current.connect(destinationNode);
      streamDestinationRef.current = destinationNode;
      const audioStream = destinationNode.stream;

      const combinedStream = new MediaStream([
          ...canvasStream.getVideoTracks(),
          ...audioStream.getAudioTracks()
      ]);

      // MP4/H.264 has no alpha channel — when exporting with a transparent background,
      // only WebM (VP8/VP9) can actually preserve the transparency, so MP4 is excluded.
      const MimeTypeAndExtension = transparentExport
        ? [
            { mimeType: 'video/webm; codecs=vp9,opus', extension: 'webm' },
            { mimeType: 'video/webm; codecs=vp8,opus', extension: 'webm' },
            { mimeType: 'video/webm', extension: 'webm' },
          ]
        : [
            { mimeType: 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"', extension: 'mp4' },
            { mimeType: 'video/webm; codecs=vp9,opus', extension: 'webm' },
            { mimeType: 'video/webm; codecs=vp8,opus', extension: 'webm' },
            { mimeType: 'video/webm', extension: 'webm' },
          ];

      const supportedFormat = MimeTypeAndExtension.find(format => MediaRecorder.isTypeSupported(format.mimeType));

      if (!supportedFormat) {
          alert(transparentExport
              ? "Votre navigateur ne prend pas en charge l'enregistrement WebM avec transparence."
              : "Votre navigateur ne prend pas en charge les formats d'enregistrement vidéo requis (.mp4 ou .webm).");
          setIsRecording(false);
          return;
      }
      
      const { mimeType, extension } = supportedFormat;

      mediaRecorderRef.current = new MediaRecorder(combinedStream, {
          mimeType,
          videoBitsPerSecond: 8_000_000,
      });

      mediaRecorderRef.current.ondataavailable = (event) => {
          if (event.data.size > 0) {
              recordedChunksRef.current.push(event.data);
          }
      };

      mediaRecorderRef.current.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: mimeType });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          document.body.appendChild(a);
          a.style.display = "none";
          a.href = url;
          const fileName = audioFile?.name.replace(/\.[^/.]+$/, "") || "dj-mix-visualizer";
          a.download = `${fileName}.${extension}`;
          a.click();
          window.URL.revokeObjectURL(url);
          a.remove();

          if (sourceRef.current && streamDestinationRef.current) {
              sourceRef.current.disconnect(streamDestinationRef.current);
              streamDestinationRef.current = null;
          }
      };

      mediaRecorderRef.current.start();
      
      // Start playback at the same time
      audioRef.current.play().catch(e => console.error("Playback failed:", e));
      setIsPlaying(true);
  };

  const handleStopRecording = () => {
      if (mediaRecorderRef.current) {
          mediaRecorderRef.current.stop();
      }
      if (audioRef.current) {
          audioRef.current.pause();
      }
      setIsPlaying(false);
      setIsRecording(false);
  };
  
  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-[var(--console-bg)] text-[var(--console-text)]">
        <LandingPage onEnter={() => setView('app')} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--console-bg)] flex flex-col lg:flex-row text-[var(--console-text)]">
      {isFaqOpen && <FAQ onClose={() => setIsFaqOpen(false)} />}
      <audio
        ref={audioRef}
        onEnded={() => {
            setIsPlaying(false);
            if(isRecording) handleStopRecording();
        }}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        crossOrigin="anonymous"
      />

      <main className="flex-grow relative h-screen w-full lg:w-3/4">
        
          <Visualizer 
            ref={canvasRef}
            analyser={analyserRef.current!}
            visualStyle={visualStyle}
            colorScheme={colorScheme}
            isPlaying={isPlaying}
            isRecording={isRecording}
            transparentExport={transparentExport}
            backgroundImage={backgroundImage}
            currentTrack={currentTrack}
            hueOffset={hueOffset}
            opacity={opacity}
            smoothing={smoothing}
            bassShakeEnabled={bassShakeEnabled}
            showWatermark={SHOW_WATERMARK}
            logoImage={logoImage}
            logoPosition={logoPosition}
            logoSize={logoSize}
            logoOpacity={logoOpacity}
          />
        
        {!audioFile && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60 z-10 backdrop-blur-sm">
            <div className="console-panel text-center p-10 max-w-3xl mx-4" style={{ borderColor: 'var(--console-amber-dim)' }}>
              <h2 className="text-2xl font-bold mb-6 uppercase tracking-widest text-[var(--console-amber)]">
                Donnez vie à votre mix avec DIOTO
              </h2>
              <ul className="text-base text-[var(--console-text-dim)] space-y-3 text-left">
                <li className="flex items-start">
                  <span className="bg-[var(--console-amber)] text-[var(--console-bg)] w-6 h-6 flex items-center justify-center mr-3 font-bold text-sm flex-shrink-0">1</span>
                  <span>Téléversez votre musique.</span>
                </li>
                <li className="flex items-start">
                  <span className="bg-[var(--console-amber)] text-[var(--console-bg)] w-6 h-6 flex items-center justify-center mr-3 font-bold text-sm flex-shrink-0">2</span>
                  <span>Personnalisez l'apparence.</span>
                </li>
                <li className="flex items-start">
                  <span className="bg-[var(--console-amber)] text-[var(--console-bg)] w-6 h-6 flex items-center justify-center mr-3 font-bold text-sm flex-shrink-0">3</span>
                  <span>Appuyez sur lecture pour écouter votre mix.</span>
                </li>
                <li className="flex items-start">
                  <span className="bg-[var(--console-amber)] text-[var(--console-bg)] w-6 h-6 flex items-center justify-center mr-3 font-bold text-sm flex-shrink-0">4</span>
                  <span>Démarrer l'enregistrement pour enregistrer votre mix avec le visualiseur.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        <PlaybackBar
          audioFile={audioFile}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          currentTrack={currentTrack}
          onPlayPause={handlePlayPause}
          onSeek={handleSeek}
        />
      </main>

      <aside className="w-full lg:w-1/4 bg-[var(--console-panel)] border-l border-[var(--console-seam)] p-6 shadow-2xl h-screen overflow-y-auto">
        <div className="flex justify-between items-center mb-6 border-b border-[var(--console-amber-dim)] pb-3">
            <h1 className="text-lg font-bold uppercase tracking-widest text-[var(--console-amber)]">DIOTO</h1>
            <div className="flex items-center gap-4">
              <button
                  onClick={() => setView('landing')}
                  className="console-label text-[var(--console-text-faint)] hover:text-[var(--console-text)] transition-colors"
                  aria-label="Retour à la page d'accueil"
              >
                  ← Accueil
              </button>
              <button
                onClick={() => setIsFaqOpen(true)}
                className="text-[var(--console-text-faint)] hover:text-[var(--console-text)] transition-colors"
                aria-label="Ouvrir la Foire Aux Questions"
            >
                <QuestionMarkCircleIcon />
              </button>
            </div>
        </div>
        <Controls
          audioFile={audioFile}
          tracklistFile={tracklistFile}
          backgroundImageFile={backgroundImageFile}
          visualStyle={visualStyle}
          colorScheme={colorScheme}
          volume={volume}
          isRecording={isRecording}
          transparentExport={transparentExport}
          onTransparentExportChange={setTransparentExport}
          hueOffset={hueOffset}
          opacity={opacity}
          smoothing={smoothing}
          bassShakeEnabled={bassShakeEnabled}
          onBassShakeChange={setBassShakeEnabled}
          fileError={fileError}
          logoImageFile={logoImageFile}
          logoPosition={logoPosition}
          logoSize={logoSize}
          logoOpacity={logoOpacity}
          onFileChange={handleFileChange}
          onTracklistChange={handleTracklistChange}
          onReset={handleReset}
          onBackgroundChange={handleBackgroundChange}
          onLogoChange={handleLogoChange}
          onRemoveLogo={handleRemoveLogo}
          onVisualStyleChange={setVisualStyle}
          onColorSchemeChange={setColorScheme}
          onVolumeChange={handleVolumeChange}
          onStartRecording={handleStartRecording}
          onStopRecording={handleStopRecording}
          onHueChange={(e) => setHueOffset(parseFloat(e.target.value))}
          onOpacityChange={(e) => setOpacity(parseFloat(e.target.value))}
          onSmoothingChange={(e) => setSmoothing(parseFloat(e.target.value))}
          onLogoPositionChange={setLogoPosition}
          onLogoSizeChange={(e) => setLogoSize(parseFloat(e.target.value))}
          onLogoOpacityChange={(e) => setLogoOpacity(parseFloat(e.target.value))}
        />
        <div className="mt-8 pt-6 border-t border-[var(--console-seam)]">
          <YouTubeHelper tracklist={tracklist} />
        </div>
      </aside>
    </div>
  );
}

export default App;