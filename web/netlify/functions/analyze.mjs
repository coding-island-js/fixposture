import { GoogleGenAI } from '@google/genai';

const PROMPT = `You are an expert physical therapist and posture coach. You are shown ONE photo of a
person, either standing or sitting at a desk. Analyze their posture.

Return ONLY a JSON object (no markdown) with exactly these keys:
- "topFix": string — the single most important posture correction, one short actionable sentence.
- "corrections": string[] — 2 to 3 more quick corrections, each one short sentence.
- "issues": string[] — short tags of what you see (e.g. "forward head", "rounded shoulders", "anterior pelvic tilt").
- "summary": string — one friendly sentence summarizing their posture.
- "rating": number — overall posture score from 1 (poor) to 10 (excellent).

If the image does not clearly show a person's posture, set "topFix" to
"I couldn't see your posture clearly — try a side-on photo of your whole upper body.",
set "rating" to 0, and leave the arrays empty. Be encouraging and specific. Never mention being an AI.`;

function stripDataUrl(s) {
  const m = /^data:(image\/[a-zA-Z]+);base64,(.*)$/.exec(s);
  if (m) return { mime: m[1], data: m[2] };
  return { mime: 'image/jpeg', data: s };
}

function parseJson(text) {
  try { return JSON.parse(text); } catch {}
  const m = text.match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch {} }
  return { topFix: 'Could not read the analysis. Please try another photo.', corrections: [], issues: [], summary: '', rating: 0 };
}

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
  body: JSON.stringify(body),
});

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return json(204, {});
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  try {
    const { image } = JSON.parse(event.body || '{}');
    if (!image) return json(400, { error: 'No image provided' });
    const { mime, data } = stripDataUrl(image);
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const res = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: PROMPT }, { inlineData: { mimeType: mime, data } }] }],
      config: { responseMimeType: 'application/json', temperature: 0.3 },
    });
    return json(200, parseJson(res.text || ''));
  } catch (e) {
    return json(500, { error: 'analysis_failed', detail: String(e?.message || e) });
  }
};
