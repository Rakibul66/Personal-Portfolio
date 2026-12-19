import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class HeroMetricDto {
  @IsString()
  @IsNotEmpty()
  value: string;

  @IsString()
  @IsNotEmpty()
  caption: string;
}

export class UpdateSiteConfigDto {
  @IsString()
  @IsOptional()
  headerRoleTag?: string;

  @IsString()
  @IsOptional()
  availabilityText?: string;

  @IsString()
  @IsOptional()
  roleCompany?: string;

  @IsString()
  @IsOptional()
  metaExperience?: string;

  @IsString()
  @IsOptional()
  metaDomains?: string;

  @IsString()
  @IsOptional()
  metaStack?: string;

  @IsString()
  @IsOptional()
  metaLocation?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HeroMetricDto)
  @IsOptional()
  heroMetrics?: HeroMetricDto[];

  @IsString()
  @IsOptional()
  careerEyebrow?: string;

  @IsString()
  @IsOptional()
  careerTitle?: string;

  @IsString()
  @IsOptional()
  workEyebrow?: string;

  @IsString()
  @IsOptional()
  workTitle?: string;

  @IsString()
  @IsOptional()
  writingEyebrow?: string;

  @IsString()
  @IsOptional()
  writingTitle?: string;

  @IsString()
  @IsOptional()
  writingSubtitle?: string;

  @IsString()
  @IsOptional()
  achievementsEyebrow?: string;

  @IsString()
  @IsOptional()
  achievementsTitle?: string;

  @IsString()
  @IsOptional()
  ctaTitle?: string;

  @IsString()
  @IsOptional()
  ctaSubtitle?: string;
}

export class SkillGroupItemDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  items: string[];

  @IsInt()
  @IsOptional()
  order?: number;
}

export class SaveSkillGroupsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SkillGroupItemDto)
  groups: SkillGroupItemDto[];
}
