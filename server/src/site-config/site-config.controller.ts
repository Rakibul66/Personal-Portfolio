import { Body, Controller, Get, Patch, Put, UseGuards } from '@nestjs/common';
import { SiteConfigService } from './site-config.service';
import { SaveSkillGroupsDto, UpdateSiteConfigDto } from './dto/site-config.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('site-config')
export class SiteConfigController {
  constructor(private readonly siteConfigService: SiteConfigService) {}

  @Get()
  getSiteConfig() {
    return this.siteConfigService.getSiteConfig();
  }

  @Patch()
  @UseGuards(JwtAuthGuard)
  updateSiteConfig(@Body() dto: UpdateSiteConfigDto) {
    return this.siteConfigService.updateSiteConfig(dto);
  }

  @Get('skills')
  getSkillGroups() {
    return this.siteConfigService.getSkillGroups();
  }

  @Put('skills')
  @UseGuards(JwtAuthGuard)
  saveSkillGroups(@Body() dto: SaveSkillGroupsDto) {
    return this.siteConfigService.saveSkillGroups(dto.groups);
  }
}
