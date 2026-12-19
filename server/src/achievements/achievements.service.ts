import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAchievementDto, UpdateAchievementDto } from './dto/achievement.dto';

@Injectable()
export class AchievementsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.achievement.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async create(dto: CreateAchievementDto) {
    return this.prisma.achievement.create({ data: dto });
  }

  async update(id: string, dto: UpdateAchievementDto) {
    const existing = await this.prisma.achievement.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Achievement ${id} not found`);
    }
    return this.prisma.achievement.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const existing = await this.prisma.achievement.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Achievement ${id} not found`);
    }
    return this.prisma.achievement.delete({ where: { id } });
  }
}
