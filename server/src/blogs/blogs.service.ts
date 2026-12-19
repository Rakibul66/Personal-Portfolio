import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlogDto, UpdateBlogDto } from './dto/blog.dto';

@Injectable()
export class BlogsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.blog.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllAdmin() {
    return this.prisma.blog.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(slug: string) {
    let blog = await this.prisma.blog.findUnique({ where: { slug } });
    if (!blog) {
      blog = await this.prisma.blog.findUnique({ where: { id: slug } });
    }
    if (!blog) throw new NotFoundException('Blog post not found');
    return blog;
  }

  private toSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `article-${Date.now()}`;
  }

  async create(data: CreateBlogDto) {
    let baseSlug = data.slug ? this.toSlug(data.slug) : this.toSlug(data.title);
    const existing = await this.prisma.blog.findUnique({ where: { slug: baseSlug } });
    if (existing) {
      baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    return this.prisma.blog.create({
      data: {
        title: data.title,
        slug: baseSlug,
        excerpt: data.excerpt,
        content: data.content,
        coverImage: data.coverImage || null,
        youtubeUrl: data.youtubeUrl || null,
        tags: data.tags || [],
        published: data.published ?? true,
        readingTime: data.readingTime || '5 min read',
      },
    });
  }

  async update(id: string, data: UpdateBlogDto) {
    const existing = await this.prisma.blog.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Blog post not found');

    const updateData: any = { ...data };
    if (data.coverImage === '') updateData.coverImage = null;
    if (data.youtubeUrl === '') updateData.youtubeUrl = null;

    return this.prisma.blog.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.blog.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Blog post not found');

    return this.prisma.blog.delete({
      where: { id },
    });
  }
}
