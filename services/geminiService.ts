
interface YouTubeContent {
    title: string;
    description: string;
}

export async function generateContent(genre: string, trackTitles: string[] = []): Promise<YouTubeContent | null> {
    const response = await fetch('/api/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ genre, trackTitles }),
    });

    if (!response.ok) {
        const body = await response.json().catch(() => null);
        console.error('Error calling Gemini proxy:', body?.error || response.statusText);
        throw new Error(body?.error || 'Failed to generate content from Gemini API.');
    }

    return response.json();
}
