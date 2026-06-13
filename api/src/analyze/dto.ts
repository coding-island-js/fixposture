import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString } from 'class-validator';

export class AnalyzeDto {
  @ApiProperty({ description: 'Image as a data URL or raw base64 (JPEG/PNG).' })
  @IsString()
  image!: string;

  @ApiPropertyOptional({ description: 'Optional email for follow-up tips.' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Anonymous session id for analytics.' })
  @IsOptional()
  @IsString()
  sessionId?: string;
}

export class AnalysisResult {
  @ApiProperty({ description: 'The single most important posture correction.' })
  topFix!: string;

  @ApiProperty({ type: [String], description: '2-3 additional quick fixes.' })
  corrections!: string[];

  @ApiProperty({ type: [String], description: 'Detected posture issue tags.' })
  issues!: string[];

  @ApiProperty({ description: 'One-sentence friendly summary.' })
  summary!: string;

  @ApiProperty({ description: 'Posture score from 1 (poor) to 10 (excellent).' })
  rating!: number;
}
