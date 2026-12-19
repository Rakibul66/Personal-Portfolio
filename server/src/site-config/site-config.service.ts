import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SkillGroupItemDto, UpdateSiteConfigDto } from './dto/site-config.dto';

@Injectable()
export class SiteConfigService {
  constructor(private prisma: PrismaService) {}

  async getSiteConfig() {
    const row = await this.prisma.siteConfig.findUnique({ where: { id: 'default' } });
    return row ? (row.data as Record<string, unknown>) : null;
  }

  async updateSiteConfig(dto: UpdateSiteConfigDto) {
    const existing = await this.prisma.siteConfig.findUnique({ where: { id: 'default' } });
    const merged = {
      ...((existing?.data as Record<string, unknown>) || {}),
      ...dto,
    };

    const saved = await this.prisma.siteConfig.upsert({
      where: { id: 'default' },
      update: { data: merged as any },
      create: { id: 'default', data: merged as any },
    });

    return saved.data;
  }

  async getSkillGroups() {
    return this.prisma.skillGroup.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async saveSkillGroups(groups: SkillGroupItemDto[]) {
    return this.prisma.$transaction(async (tx) => {
      await tx.skillGroup.deleteMany({});
      if (!groups || groups.length === 0) {
        return [];
      }
      const created = [];
      for (let i = 0; i < groups.length; i++) {
        const g = groups[i];
        const row = await tx.skillGroup.create({
          data: {
            title: g.title,
            description: g.description || '',
            items: g.items || [],
            order: typeof g.order === 'number' ? g.order : i,
          },
        });
        created.push(row);
      }
      return created;
    });
  }
}
