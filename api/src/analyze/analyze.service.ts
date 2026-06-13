import { Injectable, Logger } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { PrismaService } from '../prisma.service';
import { AnalysisResult, AnalyzeDto } from './dto';

function stripDataUrl(s: string): { mime: string; data: string } {
  const m = /^data:(image\/[a-zA-Z]+);base64,(.*)$/.exec(s);
  return m ? { mime: m[1], data: m[2] } : { mime: 'image/jpeg', data: s };
}

@Injectable()
export class AnalyzeService {
  private readonly logger = new Logger(AnalyzeService.name);

  constructor(
    private readonly gemini: GeminiService,
    private readonly prisma: PrismaService,
  ) {}

  async analyze(dto: AnalyzeDto): Promise<AnalysisResult> {
    const { mime, data } = stripDataUrl(dto.image);
    const result = await this.gemini.analyze(data, mime);

    // Persist the derived analysis (never the raw photo). Best-effort.
    if (this.prisma.enabled) {
      try {
        await this.prisma.analysis.create({
          data: {
            topFix: result.topFix,
            corrections: result.corrections,
            issues: result.issues,
            summary: result.summary,
            rating: result.rating,
            email: dto.email ?? null,
            sessionId: dto.sessionId ?? null,
          },
        });
      } catch (e) {
        this.logger.warn(`persist failed: ${(e as Error).message}`);
      }
    }
    return result;
  }
}
