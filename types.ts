export enum VisualizerStyle {
    BARS = 'BARS',
    CIRCLE = 'CIRCLE',
    WAVE = 'WAVE',
}

export enum ColorScheme {
    RAINBOW = 'RAINBOW',
    WHITE = 'WHITE',
    GREEN = 'GREEN',
    AMBER = 'AMBER',
}

export interface Track {
    time: number; // in seconds
    title: string;
}

export type LogoPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface AppSettings {
    visualStyle: VisualizerStyle;
    colorScheme: ColorScheme;
    backgroundImage: string | null;
    volume: number;
    hueOffset: number;
    opacity: number;
    smoothing: number;
    logoImage: string | null;
    logoPosition: LogoPosition;
    logoSize: number;
    logoOpacity: number;
}
