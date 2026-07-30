import express from 'express';
import { GoogleGenAI, Type } from '@google/genai';

// Deliberately not named PORT: some dev/hosting environments set a generic
// PORT env var for the main web process, which would collide with Vite's own port.
const PORT = process.env.GEMINI_PROXY_PORT || 8787;
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('[server] GEMINI_API_KEY is not set — /api/generate-content will fail until it is configured in .env.local');
}

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const app = express();
app.use(express.json());

app.post('/api/generate-content', async (req, res) => {
  const genre = typeof req.body?.genre === 'string' ? req.body.genre.trim() : '';
  const trackTitles = Array.isArray(req.body?.trackTitles)
    ? req.body.trackTitles.filter((t) => typeof t === 'string' && t.trim()).slice(0, 200).map((t) => t.trim())
    : [];

  if (!genre) {
    return res.status(400).json({ error: 'Le champ "genre" est requis.' });
  }

  if (!ai) {
    return res.status(500).json({ error: "GEMINI_API_KEY n'est pas configurée côté serveur." });
  }

  try {
    const TRACKLIST_PLACEHOLDER = '[TRACKLIST]';
    // Gemini is only told the tracklist for *context* (to write a better intro/title) —
    // it never has to reproduce it. LLMs regenerate long lists from understanding rather
    // than copying them character-for-character, so they drift (typos, dropped/altered
    // timestamps, even invented tracks) on anything more than a few lines. The real
    // tracklist is inserted programmatically below instead, guaranteeing it's exact.
    const tracklistSection = trackTitles.length > 0
      ? `\n            Tracklist réelle du mix, pour contexte uniquement (dans l'ordre) :\n${trackTitles.map((t) => `            ${t}`).join('\n')}\n`
      : '';

    const prompt = `
            Agis comme un expert marketing pour DJs de musique électronique. Ton objectif est de générer un titre YouTube accrocheur et optimisé SEO, ainsi qu'une description détaillée, pour un nouveau mix DJ.

            Réponds entièrement en français.

            Détails du mix :
            - Genre(s) : ${genre}
${tracklistSection}
            Instructions :
            1.  **Titre :** Crée un titre percutant et incitant au clic. Il doit être concis et refléter le genre${trackTitles.length > 0 ? ', en t\'inspirant éventuellement des morceaux ou artistes les plus marquants de la tracklist' : ''}.
            2.  **Description :** Rédige une description bien structurée.
                - Commence par un paragraphe engageant sur le mix.
                - Inclus l'emplacement exact "${TRACKLIST_PLACEHOLDER}" à l'endroit où la tracklist doit apparaître. N'écris JAMAIS la tracklist toi-même, même si elle t'a été donnée pour contexte ci-dessus — laisse uniquement cet emplacement, elle sera insérée automatiquement après coup.
                - Ajoute une section "Suivez-moi" avec des emplacements pour les liens vers les réseaux sociaux.
                - Termine par une série de hashtags pertinents et populaires (environ 10 à 15).
        `;

    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: 'The catchy YouTube title for the mix.',
            },
            description: {
              type: Type.STRING,
              description: 'The full, well-structured YouTube description, including placeholders and hashtags.',
            },
          },
          required: ['title', 'description'],
        },
      },
    });

    const parsed = JSON.parse(response.text.trim());

    // Substitute the real, verbatim tracklist ourselves — never trust the model to have
    // copied it correctly (see comment above).
    if (trackTitles.length > 0 && typeof parsed.description === 'string') {
      const realTracklistBlock = trackTitles.join('\n');
      parsed.description = parsed.description.includes(TRACKLIST_PLACEHOLDER)
        ? parsed.description.replace(TRACKLIST_PLACEHOLDER, realTracklistBlock)
        : `${parsed.description}\n\n${realTracklistBlock}`;
    }

    res.json(parsed);
  } catch (error) {
    console.error('[server] Gemini API error:', error);
    res.status(502).json({ error: 'Échec de la génération de contenu via Gemini.' });
  }
});

app.listen(PORT, () => {
  console.log(`[server] Gemini proxy listening on http://localhost:${PORT}`);
});
