import React, { useRef, useEffect, useCallback, forwardRef } from 'react';
import { VisualizerStyle, ColorScheme, LogoPosition } from '../types';

interface VisualizerProps {
    analyser: AnalyserNode;
    visualStyle: VisualizerStyle;
    colorScheme: ColorScheme;
    isPlaying: boolean;
    isRecording: boolean;
    transparentExport: boolean;
    backgroundImage: string | null;
    currentTrack: string | null;
    hueOffset: number;
    opacity: number;
    smoothing: number;
    bassShakeEnabled: boolean;
    showWatermark: boolean;
    logoImage: string | null;
    logoPosition: LogoPosition;
    logoSize: number;
    logoOpacity: number;
}

const Visualizer = forwardRef<HTMLCanvasElement, VisualizerProps>(
    ({ analyser, visualStyle, colorScheme, isPlaying, isRecording, transparentExport, backgroundImage, currentTrack, hueOffset, opacity, smoothing, bassShakeEnabled, showWatermark, logoImage, logoPosition, logoSize, logoOpacity }, ref) => {
    // FIX: Initialize useRef with null to provide an initial value, resolving "Expected 1 arguments, but got 0" error.
    const animationFrameRef = useRef<number | null>(null);
    // FIX: Initialize useRef with null to provide an initial value, resolving "Expected 1 arguments, but got 0" error.
    const dataArrayRef = useRef<Uint8Array | null>(null);
    const bgImageRef = useRef<HTMLImageElement | null>(null);
    const logoImageRef = useRef<HTMLImageElement | null>(null);

    useEffect(() => {
        if (backgroundImage) {
            const img = new Image();
            img.src = backgroundImage;
            img.onload = () => {
                bgImageRef.current = img;
                // The image loads asynchronously; without this, the canvas can be stuck
                // showing the frame drawn before it finished (e.g. on first mount, when
                // nothing else happens to trigger a redraw).
                draw();
            }
        } else {
            bgImageRef.current = null;
        }
        // Not depending on `draw` here: `draw` is declared later in this component, so
        // referencing it in this array would throw (temporal dead zone). The callback
        // above only calls draw() asynchronously (after image load), by which point it's
        // defined — see the draw() calls inside onload.
    }, [backgroundImage]);

    useEffect(() => {
        if (logoImage) {
            const img = new Image();
            img.src = logoImage;
            img.onload = () => {
                logoImageRef.current = img;
                draw();
            }
        } else {
            logoImageRef.current = null;
        }
    }, [logoImage]);

    useEffect(() => {
        if (analyser) {
            analyser.smoothingTimeConstant = smoothing;
        }
    }, [analyser, smoothing]);

    const draw = useCallback(() => {
        const canvas = (ref as React.RefObject<HTMLCanvasElement>)?.current;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);

        // Bass Shake: optional subtle screen shake driven by low-frequency energy, applied
        // to the whole frame (background + visualizer + logo + text) so it reads as camera
        // shake rather than just the spectrum bars moving. Combinable with any visual style —
        // off by default, toggled independently via bassShakeEnabled.
        let shakeX = 0;
        let shakeY = 0;
        if (analyser && dataArrayRef.current) {
            analyser.getByteFrequencyData(dataArrayRef.current);
            if (bassShakeEnabled) {
                const bassData = dataArrayRef.current;
                const bassBinCount = Math.max(1, Math.floor(bassData.length * 0.02)); // sub-bass/bass range
                let bassSum = 0;
                for (let i = 0; i < bassBinCount; i++) {
                    bassSum += bassData[i];
                }
                const bassIntensity = (bassSum / bassBinCount) / 255; // 0..1
                const shakeMagnitude = Math.pow(bassIntensity, 3) * 8; // punchy: only strong bass shakes noticeably
                shakeX = (Math.random() - 0.5) * 2 * shakeMagnitude;
                shakeY = (Math.random() - 0.5) * 2 * shakeMagnitude;
            }
        }
        ctx.save();
        ctx.translate(shakeX, shakeY);

        // Draw background — skipped entirely while recording with transparent export
        // enabled, so the canvas (and therefore the exported WebM) has real per-pixel
        // alpha instead of an opaque fill. Live preview (not recording) always shows the
        // normal background, so the user can still compose the shot.
        const isTransparentExportFrame = isRecording && transparentExport;
        if (!isTransparentExportFrame) {
            if (bgImageRef.current) {
                const img = bgImageRef.current;
                const hRatio = width / img.width;
                const vRatio = height / img.height;
                const ratio = Math.max(hRatio, vRatio);
                const centerShift_x = (width - img.width * ratio) / 2;
                const centerShift_y = (height - img.height * ratio) / 2;
                ctx.drawImage(img, 0, 0, img.width, img.height, centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);
            } else {
                ctx.fillStyle = 'rgb(17, 24, 39)'; // bg-gray-900
                ctx.fillRect(0, 0, width, height);
            }
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(0, 0, width, height);
        }

        // Draw visualizer if analyser is ready (frequency data already sampled above for Bass Shake)
        if (analyser && dataArrayRef.current) {
            const dataArray = dataArrayRef.current;
            const bufferLength = analyser.frequencyBinCount;
            const barWidth = (width / bufferLength) * 2.5;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const barHeight = dataArray[i];
                const intensity = barHeight / 255;

                let hue: number;
                let saturation: number;
                let lightness: number;

                switch (colorScheme) {
                    case ColorScheme.WHITE:
                        hue = 0;
                        saturation = 0;
                        lightness = 45 + intensity * 55; // 45% -> 100%
                        break;
                    case ColorScheme.GREEN:
                        hue = 135; // phosphor/CRT oscilloscope green
                        saturation = 85;
                        lightness = 35 + intensity * 45; // 35% -> 80%
                        break;
                    case ColorScheme.AMBER:
                        hue = 36; // matches the "Console" theme's VU-meter amber
                        saturation = 80;
                        lightness = 38 + intensity * 42; // 38% -> 80%
                        break;
                    case ColorScheme.RAINBOW:
                    default:
                        hue = ((i / bufferLength) * 360 + hueOffset) % 360;
                        saturation = 100;
                        lightness = 60;
                        break;
                }

                ctx.fillStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, ${opacity})`;

                switch(visualStyle) {
                    case VisualizerStyle.BARS:
                        ctx.fillRect(x, height - barHeight, barWidth, barHeight);
                        x += barWidth + 1;
                        break;
                    case VisualizerStyle.CIRCLE:
                        // Skip near-silent bins: at low/zero amplitude, hundreds of consecutive
                        // dots land on the same base radius and, packed at a sub-pixel angular
                        // step, visually merge into a solid line instead of a speckled ring.
                        if (barHeight > 10) {
                            const radius = 100 + barHeight * 0.5;
                            const angle = (i / bufferLength) * 2 * Math.PI;
                            const circleX = width / 2 + Math.cos(angle) * radius;
                            const circleY = height / 2 + Math.sin(angle) * radius;
                            ctx.beginPath();
                            ctx.arc(circleX, circleY, 2, 0, 2 * Math.PI);
                            ctx.fill();
                        }
                        break;
                    case VisualizerStyle.WAVE:
                        const y = height / 2 + (barHeight - 128);
                        ctx.fillRect(x, y, barWidth, 2);
                        x += barWidth;
                        break;
                }
            }
        }

        // Draw logo
        if (logoImageRef.current) {
            const logo = logoImageRef.current;
            
            const logoDrawWidth = width * (logoSize / 100);
            const logoAspectRatio = logo.height / logo.width;
            const logoDrawHeight = logoDrawWidth * logoAspectRatio;
            const padding = 40;

            let x: number, y: number;

            // Horizontal position
            switch (logoPosition) {
                case 'top-left': case 'middle-left': case 'bottom-left':
                    x = padding;
                    break;
                case 'top-center': case 'center': case 'bottom-center':
                    x = (width - logoDrawWidth) / 2;
                    break;
                case 'top-right': case 'middle-right': case 'bottom-right':
                    x = width - logoDrawWidth - padding;
                    break;
            }

            // Vertical position
            switch (logoPosition) {
                case 'top-left': case 'top-center': case 'top-right':
                    y = padding;
                    break;
                case 'middle-left': case 'center': case 'middle-right':
                    y = (height - logoDrawHeight) / 2;
                    break;
                case 'bottom-left': case 'bottom-center': case 'bottom-right':
                    y = height - logoDrawHeight - padding;
                    break;
            }

            ctx.globalAlpha = logoOpacity;
            ctx.drawImage(logo, x, y, logoDrawWidth, logoDrawHeight);
            ctx.globalAlpha = 1.0;
        }

        // Draw current track title
        if (currentTrack) {
            const fontSize = Math.max(20, width * 0.02);
            ctx.font = `bold ${fontSize}px sans-serif`;
            ctx.textAlign = 'left'; // Align left for bottom-left position
            ctx.textBaseline = 'middle';

            const textPaddingHorizontal = 30;
            const textPaddingVertical = 20;
            const textMetrics = ctx.measureText(currentTrack);
            const textWidth = textMetrics.width;

            const boxWidth = textWidth + textPaddingHorizontal * 2;
            const boxHeight = fontSize + textPaddingVertical * 2;
            
            const edgePadding = 40;
            const boxX = edgePadding;
            const boxY = height - boxHeight - edgePadding;
            const cornerRadius = 10;

            // Draw background with rounded corners
            ctx.fillStyle = 'rgba(248, 249, 250, 0.9)'; // Off-white (blanc cassé)
            
            ctx.beginPath();
            ctx.moveTo(boxX + cornerRadius, boxY);
            ctx.lineTo(boxX + boxWidth - cornerRadius, boxY);
            ctx.quadraticCurveTo(boxX + boxWidth, boxY, boxX + boxWidth, boxY + cornerRadius);
            ctx.lineTo(boxX + boxWidth, boxY + boxHeight - cornerRadius);
            ctx.quadraticCurveTo(boxX + boxWidth, boxY + boxHeight, boxX + boxWidth - cornerRadius, boxY + boxHeight);
            ctx.lineTo(boxX + cornerRadius, boxY + boxHeight);
            ctx.quadraticCurveTo(boxX, boxY + boxHeight, boxX, boxY + boxHeight - cornerRadius);
            ctx.lineTo(boxX, boxY + cornerRadius);
            ctx.quadraticCurveTo(boxX, boxY, boxX + cornerRadius, boxY);
            ctx.closePath();
            ctx.fill();

            // Draw text
            ctx.fillStyle = '#212529'; // Black text
            const textX = boxX + textPaddingHorizontal;
            const textY = boxY + boxHeight / 2;
            ctx.fillText(currentTrack, textX, textY);
        }

        // Draw watermark
        if (showWatermark) {
            const watermarkFontSize = Math.max(12, width * 0.015);
            ctx.font = `${watermarkFontSize}px sans-serif`;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            ctx.fillText('Drop It On The One', width - 20, height - 20);
        }

        ctx.restore(); // undo the Bass Shake translate

    }, [analyser, visualStyle, colorScheme, currentTrack, ref, hueOffset, opacity, showWatermark, logoImage, logoPosition, logoSize, logoOpacity, isRecording, transparentExport, bassShakeEnabled]);

    const animate = useCallback(() => {
        draw();
        animationFrameRef.current = requestAnimationFrame(animate);
    }, [draw]);

    useEffect(() => {
        if (analyser) {
            dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
        }

        if (isPlaying) {
            animate();
        } else {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
            draw();
        }

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [isPlaying, animate, analyser, draw]);

    useEffect(() => {
        const resizeCanvas = () => {
            const canvas = (ref as React.RefObject<HTMLCanvasElement>)?.current;
            if (canvas && canvas.parentElement) {
                canvas.width = canvas.parentElement.clientWidth;
                canvas.height = canvas.parentElement.clientHeight;
                draw();
            }
        };
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        return () => window.removeEventListener('resize', resizeCanvas);
    }, [draw, ref]);
    
    return <canvas ref={ref} className="w-full h-full" />;
});
Visualizer.displayName = "Visualizer";

export default Visualizer;