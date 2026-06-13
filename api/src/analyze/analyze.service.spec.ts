import { Test } from '@nestjs/testing';
import { AnalyzeService } from './analyze.service';
import { GeminiService } from './gemini.service';
import { PrismaService } from '../prisma.service';
import { AnalysisResult } from './dto';

const mockResult: AnalysisResult = {
  topFix: 'Lift your chin and bring your head back over your shoulders.',
  corrections: ['Roll your shoulders down and back.', 'Raise your screen to eye level.'],
  issues: ['forward head', 'rounded shoulders'],
  summary: 'Solid base, just bring the head back.',
  rating: 7,
};

describe('AnalyzeService', () => {
  let service: AnalyzeService;
  const gemini = { analyze: jest.fn().mockResolvedValue(mockResult) };
  const prisma = { enabled: false, analysis: { create: jest.fn() } };

  beforeEach(async () => {
    jest.clearAllMocks();
    const mod = await Test.createTestingModule({
      providers: [
        AnalyzeService,
        { provide: GeminiService, useValue: gemini },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = mod.get(AnalyzeService);
  });

  it('strips the data URL prefix and returns the analysis', async () => {
    const out = await service.analyze({ image: 'data:image/png;base64,AAAA' });
    expect(out).toEqual(mockResult);
    expect(gemini.analyze).toHaveBeenCalledWith('AAAA', 'image/png');
  });

  it('skips persistence when the database is disabled', async () => {
    await service.analyze({ image: 'rawbase64' });
    expect(gemini.analyze).toHaveBeenCalledWith('rawbase64', 'image/jpeg');
    expect(prisma.analysis.create).not.toHaveBeenCalled();
  });
});
