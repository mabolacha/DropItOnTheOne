// Everything currently in the app is free for all users — no watermark, no
// feature gating. Future features may become Pro-only, but nothing that
// exists today is restricted.

// Generous technical ceiling (memory/recording stability for very long
// exports), not a monetization limit.
export const MAX_DURATION = 3600; // 1 heure
export const MAX_DURATION_MESSAGE = 'Fichier trop long : la durée maximale prise en charge est de 1 heure.';
export const SHOW_WATERMARK = false;
