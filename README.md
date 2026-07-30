# DIOTO — Drop It On The One (Audio Visualizer)

Application web pour transformer un mix DJ en vidéo visuellement animée (canvas + Web Audio API), avec assistant Gemini pour générer titre/description YouTube.

## Architecture

- **Frontend** : React + TypeScript + Vite + Tailwind CSS, servi sur `http://localhost:3000`.
- **Backend** : petit serveur Express (`server/index.js`) sur `http://localhost:8787`, qui fait le seul appel à l'API Gemini. La clé API **ne quitte jamais le serveur** — le frontend appelle `/api/generate-content`, proxifié par Vite vers le backend.

## Run Locally

**Prérequis :** Node.js (LTS)

1. Installer les dépendances :
   `npm install`
2. Renseigner `GEMINI_API_KEY` dans [.env.local](.env.local) avec votre clé Gemini (le fichier est ignoré par git).
3. Lancer frontend + backend ensemble :
   `npm run dev`

L'app est alors disponible sur http://localhost:3000. Sans clé Gemini valide, tout fonctionne sauf l'assistant YouTube (qui renverra une erreur explicite).
