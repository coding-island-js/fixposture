import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AnalyzeService } from './analyze.service';
import { AnalysisResult, AnalyzeDto } from './dto';

@ApiTags('posture')
@Controller()
export class AnalyzeController {
  constructor(private readonly svc: AnalyzeService) {}

  @Get('health')
  health(): { ok: boolean } {
    return { ok: true };
  }

  @Post('analyze')
  @ApiOperation({ summary: 'Analyze posture from a single photo' })
  @ApiOkResponse({ type: AnalysisResult })
  analyze(@Body() dto: AnalyzeDto): Promise<AnalysisResult> {
    return this.svc.analyze(dto);
  }
}
