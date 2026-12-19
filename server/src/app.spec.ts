import { describe, expect, test } from "bun:test";
import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { AchievementsService } from "./achievements/achievements.service";
import { CreateAchievementDto } from "./achievements/dto/achievement.dto";
import { CreateProjectDto } from "./projects/dto/project.dto";
import { SaveSkillGroupsDto, UpdateSiteConfigDto } from "./site-config/dto/site-config.dto";
import { SiteConfigService } from "./site-config/site-config.service";
import { BlogsService } from "./blogs/blogs.service";

describe("NestJS Backend Services & DTO Validation", () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  });

  test("validates CreateProjectDto with year and rejects unknown fields", async () => {
    const valid = await pipe.transform(
      {
        year: "2026",
        title: "Enterprise Wallet",
        subtitle: "95% code reuse",
        description: "Multi-currency mobile wallet.",
        technologies: ["Flutter", "NestJS"],
      },
      { type: "body", metatype: CreateProjectDto }
    );
    expect(valid.year).toBe("2026");

    await expect(
      pipe.transform(
        {
          title: "Enterprise Wallet",
          description: "Valid desc",
          technologies: ["Flutter"],
          unexpectedHackField: true,
        },
        { type: "body", metatype: CreateProjectDto }
      )
    ).rejects.toThrow();
  });

  test("validates CreateAchievementDto, UpdateSiteConfigDto, and SaveSkillGroupsDto", async () => {
    const ach = await pipe.transform(
      {
        title: "AWS Solutions Architect",
        issuer: "Amazon Web Services",
        date: "2025",
        description: "Cloud systems design.",
      },
      { type: "body", metatype: CreateAchievementDto }
    );
    expect(ach.title).toBe("AWS Solutions Architect");

    const cfg = await pipe.transform(
      {
        headerRoleTag: "mobile lead",
        heroMetrics: [{ value: "8+ yrs", caption: "in production" }],
      },
      { type: "body", metatype: UpdateSiteConfigDto }
    );
    expect(cfg.heroMetrics[0].value).toBe("8+ yrs");

    const skills = await pipe.transform(
      {
        groups: [
          {
            title: "Mobile",
            description: "Cross-platform & native",
            items: ["Flutter", "Kotlin"],
            order: 0,
          },
        ],
      },
      { type: "body", metatype: SaveSkillGroupsDto }
    );
    expect(skills.groups[0].items).toEqual(["Flutter", "Kotlin"]);
  });

  test("SiteConfigService merges partial updates and replaces SkillGroups transactionally", async () => {
    let storedData: Record<string, unknown> | null = {
      headerRoleTag: "mobile architect",
      ctaTitle: "Building a mobile team?",
    };
    const storedSkills: any[] = [];

    const mockPrisma: any = {
      siteConfig: {
        findUnique: async () => (storedData ? { id: "default", data: storedData } : null),
        upsert: async ({ update }: any) => {
          storedData = update.data;
          return { id: "default", data: storedData };
        },
      },
      skillGroup: {
        findMany: async () => storedSkills,
      },
      $transaction: async (cb: any) =>
        cb({
          skillGroup: {
            deleteMany: async () => {
              storedSkills.length = 0;
            },
            create: async ({ data }: any) => {
              const row = { id: `sg_${storedSkills.length + 1}`, ...data };
              storedSkills.push(row);
              return row;
            },
          },
        }),
    };

    const service = new SiteConfigService(mockPrisma);
    const updatedCfg: any = await service.updateSiteConfig({ ctaTitle: "Let's ship mobile" });
    expect(updatedCfg.headerRoleTag).toBe("mobile architect");
    expect(updatedCfg.ctaTitle).toBe("Let's ship mobile");

    const savedGroups = await service.saveSkillGroups([
      { title: "Backend", description: "APIs", items: ["NestJS", "PostgreSQL"] },
    ]);
    expect(savedGroups.length).toBe(1);
    expect(savedGroups[0].items).toEqual(["NestJS", "PostgreSQL"]);
  });

  test("AchievementsService CRUD handles creation, update, and missing record errors", async () => {
    const rows: any[] = [];
    const mockPrisma: any = {
      achievement: {
        findMany: async () => rows,
        findUnique: async ({ where }: any) => rows.find((r) => r.id === where.id) || null,
        create: async ({ data }: any) => {
          const item = { id: `ach_${rows.length + 1}`, ...data };
          rows.push(item);
          return item;
        },
        update: async ({ where, data }: any) => {
          const idx = rows.findIndex((r) => r.id === where.id);
          rows[idx] = { ...rows[idx], ...data };
          return rows[idx];
        },
        delete: async ({ where }: any) => {
          const idx = rows.findIndex((r) => r.id === where.id);
          return rows.splice(idx, 1)[0];
        },
      },
    };

    const service = new AchievementsService(mockPrisma);
    const created = await service.create({
      title: "Dean's List Honor",
      issuer: "RUET",
      date: "2023",
      description: "Top academic cohort.",
    });
    expect(created.id).toBe("ach_1");

    const updated = await service.update("ach_1", { issuer: "RUET CSE" });
    expect(updated.issuer).toBe("RUET CSE");

    await expect(service.remove("non_existent")).rejects.toThrow("Achievement non_existent not found");
  });

  test("BlogsService validates DTOs, deduplicates slugs, clears empty youtubeUrl, and handles lookup/delete", async () => {
    const validBlog = await pipe.transform(
      {
        title: "Clean Flutter",
        excerpt: "Summary",
        content: "Body",
        youtubeUrl: "https://youtu.be/AgC_Wq7aWYU",
        tags: ["Flutter"],
        published: true,
        readingTime: "6 min read",
      },
      { type: "body", metatype: (await import("./blogs/dto/blog.dto")).CreateBlogDto }
    );
    expect(validBlog.youtubeUrl).toBe("https://youtu.be/AgC_Wq7aWYU");

    const rows: any[] = [];
    const mockPrisma: any = {
      blog: {
        findMany: async ({ where }: any = {}) =>
          where?.published ? rows.filter((r) => r.published) : rows,
        findUnique: async ({ where }: any) =>
          rows.find((r) => (where.slug ? r.slug === where.slug : r.id === where.id)) || null,
        create: async ({ data }: any) => {
          const item = { id: `blog_${rows.length + 1}`, ...data };
          rows.push(item);
          return item;
        },
        update: async ({ where, data }: any) => {
          const idx = rows.findIndex((r) => r.id === where.id);
          rows[idx] = { ...rows[idx], ...data };
          return rows[idx];
        },
        delete: async ({ where }: any) => {
          const idx = rows.findIndex((r) => r.id === where.id);
          return rows.splice(idx, 1)[0];
        },
      },
    };

    const service = new BlogsService(mockPrisma);
    const created1 = await service.create({
      title: "Clean Flutter",
      excerpt: "First",
      content: "Body 1",
      youtubeUrl: "https://youtu.be/AgC_Wq7aWYU",
      published: true,
    });
    const created2 = await service.create({
      title: "Clean Flutter",
      excerpt: "Draft",
      content: "Body 2",
      published: false,
    });

    expect(created1.slug).toBe("clean-flutter");
    expect(created2.slug).not.toBe("clean-flutter");
    expect((await service.findAll()).length).toBe(1);
    expect((await service.findAllAdmin()).length).toBe(2);
    expect(await service.findOne("clean-flutter")).toEqual(created1);
    expect(await service.findOne(created1.id)).toEqual(created1);

    const updated = await service.update(created1.id, { youtubeUrl: "" });
    expect(updated.youtubeUrl).toBeNull();

    await service.remove(created1.id);
    expect((await service.findAllAdmin()).length).toBe(1);
    await expect(service.findOne("missing")).rejects.toThrow("Blog post not found");
  });
});
