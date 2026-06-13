import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { AnalysisResult } from './dto';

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

const FALLBACK: AnalysisResult = {
  topFix: 'Could not read the analysis. Please try another photo.',
  corrections: [],
  issues: [],
  summary: '',
  rating: 0,
};

@Injectable()
export class GeminiService {
  private readonly ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  async analyze(imageBase64: string, mimeType = 'image/jpeg'): Promise<AnalysisResult> {
    const res = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: PROMPT }, { inlineData: { mimeType, data: imageBase64 } }],
        },
      ],
      config: { responseMimeType: 'application/json', temperature: 0.3 },
    });
    return this.parse(res.text ?? '');
  }

  private parse(text: string): AnalysisResult {
    try {
      return { ...FALLBACK, ...(JSON.parse(text) as Partial<AnalysisResult>) };
    } catch {
      const m = text.match(/\{[\s\S]*\}/);
      if (m) {
        try {
          return { ...FALLBACK, ...(JSON.parse(m[0]) as Partial<AnalysisResult>) };
        } catch {
          /* fall through */
        }
      }
      return FALLBACK;
    }
  }
}
