import { beforeEach, describe, expect, test } from "bun:test";

// Minimal localStorage + window EventTarget shim for Bun test environment
const store = new Map<string, string>();
const dispatchedEvents: string[] = [];

(globalThis as any).localStorage = {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => {
    store.set(k, String(v));
  },
  removeItem: (k: string) => {
    store.delete(k);
  },
  clear: () => store.clear(),
};

(globalThis as any).CustomEvent = class MockCustomEvent {
  type: string;
  detail: unknown;
  constructor(type: string, init?: { detail?: unknown }) {
    this.type = type;
    this.detail = init?.detail;
  }
};

(globalThis as any).window = {
  dispatchEvent: (ev: { type: string }) => {
    dispatchedEvents.push(ev.type);
    return true;
  },
};

const { apiService, resolveMediaUrl, getDownloadableCvUrl } = await import("./api");

describe("Portfolio Frontend API & Dynamic CMS", () => {
  beforeEach(() => {
    store.clear();
    dispatchedEvents.length = 0;
  });

  test("resolves media URLs safely and upgrades legacy http render links", () => {
    expect(resolveMediaUrl("http://rakibulhr.onrender.com/img.png")).toBe(
      "https://rakibulhr.onrender.com/img.png"
    );
    expect(resolveMediaUrl("https://images.unsplash.com/photo-1", "/fallback.jpg")).toBe(
      "/fallback.jpg"
    );
    expect(
      getDownloadableCvUrl("https://res.cloudinary.com/demo/raw/upload/v1/cv")
    ).toContain("fl_attachment:Rakibul_Hasan_CV.pdf");
  });

  test("updates SiteConfig dynamically and emits portfolio:updated", async () => {
    const updated = await apiService.updateSiteConfig({
      headerRoleTag: "staff mobile engineer",
      ctaTitle: "Need a mobile lead?",
    });

    expect(updated.headerRoleTag).toBe("staff mobile engineer");
    expect(updated.ctaTitle).toBe("Need a mobile lead?");
    expect(apiService.getInitialSiteConfig().headerRoleTag).toBe("staff mobile engineer");
    expect(dispatchedEvents).toContain("portfolio:updated");
  });

  test("saves and retrieves SkillGroups dynamically", async () => {
    const groups = [
      {
        id: "mobile",
        title: "Mobile Engineering",
        description: "Production iOS & Android",
        items: ["Flutter", "Kotlin", "SwiftUI"],
      },
    ];
    await apiService.saveSkillGroups(groups);
    const loaded = await apiService.getSkillGroups();
    expect(loaded.length).toBe(1);
    expect(loaded[0].items).toContain("Kotlin");
    expect(dispatchedEvents).toContain("portfolio:updated");
  });

  test("performs full CRUD on Achievements / Certificates", async () => {
    const created = await apiService.createAchievement("local_preview_token", {
      title: "Google Associate Android Developer",
      issuer: "Google",
      date: "2025",
      credentialId: "AAD-9001",
      credentialUrl: "https://credential.net/aad-9001",
      certificateImage: "data:image/png;base64,abc",
      category: "Certification",
      description: "Official Android engineering credential.",
    });

    expect(created.id).toBeTruthy();
    let all = await apiService.getAchievements();
    expect(all.some((a) => a.title === "Google Associate Android Developer")).toBe(true);

    await apiService.updateAchievement("local_preview_token", created.id!, {
      issuer: "Google Developers",
    });
    all = await apiService.getAchievements();
    expect(all.find((a) => a.id === created.id)?.issuer).toBe("Google Developers");

    await apiService.deleteAchievement("local_preview_token", created.id!);
    all = await apiService.getAchievements();
    expect(all.some((a) => a.id === created.id)).toBe(false);
  });

  test("persists YouTube links on Writing articles and year/subtitle on Work projects", async () => {
    const blog = await apiService.createBlog("local_preview_token", {
      title: "Clean Architecture in Flutter",
      excerpt: "Modular scaling patterns.",
      content: "Full article content.",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      tags: ["Flutter", "Architecture"],
      published: true,
    });
    expect(blog.youtubeUrl).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");

    const proj = await apiService.createProject("local_preview_token", {
      year: "2026",
      title: "FinCore Mobile",
      subtitle: "40% faster release cycle",
      description: "Fintech mobile wallet architecture.",
      technologies: ["Flutter", "NestJS"],
    });
    expect(proj.year).toBe("2026");
    expect(proj.subtitle).toBe("40% faster release cycle");
  });

  test("handles Article Drafts vs Published, Admin listing, slug collision, update, and delete", async () => {
    // 1. Create a published article with a YouTube link
    const first = await apiService.createBlog("local_preview_token", {
      title: "Flutter Isolates Deep Dive",
      excerpt: "Offloading heavy JSON parsing.",
      content: "## Isolates\n1. **Spawn**: Worker isolate.",
      youtubeUrl: "https://youtube.com/shorts/dQw4w9WgXcQ",
      tags: ["Flutter", "Concurrency"],
      published: true,
      readingTime: "4 min read",
    });

    // 2. Create duplicate-titled draft article
    const draft = await apiService.createBlog("local_preview_token", {
      title: "Flutter Isolates Deep Dive",
      excerpt: "Draft revision.",
      content: "Work in progress",
      tags: ["Flutter"],
      published: false,
    });

    expect(draft.slug).not.toBe(first.slug);

    // Public list hides draft; Admin list includes draft
    const publicList = await apiService.getBlogs();
    const adminList = await apiService.getAdminBlogs("local_preview_token");
    expect(publicList.some((b) => b.id === first.id)).toBe(true);
    expect(publicList.some((b) => b.id === draft.id)).toBe(false);
    expect(adminList.some((b) => b.id === draft.id)).toBe(true);

    // Lookup by slug and by ID both work
    expect((await apiService.getBlogBySlug(first.slug!))?.id).toBe(first.id);
    expect((await apiService.getBlogBySlug(first.id!))?.title).toBe("Flutter Isolates Deep Dive");

    // Update article and publish draft
    await apiService.updateBlog("local_preview_token", draft.id!, {
      published: true,
      youtubeUrl: "",
    });
    const publicAfterPublish = await apiService.getBlogs();
    expect(publicAfterPublish.some((b) => b.id === draft.id)).toBe(true);

    // Delete every blog and confirm empty list persists
    for (const item of await apiService.getAdminBlogs("local_preview_token")) {
      await apiService.deleteBlog("local_preview_token", item.id!);
    }
    expect(await apiService.getBlogs()).toEqual([]);
  });

  test("parses YouTube IDs across standard, short, shorts, live, and embed URLs", async () => {
    const { getYouTubeId } = await import("../pages/ArticleDetailPage");
    expect(getYouTubeId("https://www.youtube.com/watch?v=AgC_Wq7aWYU")).toBe("AgC_Wq7aWYU");
    expect(getYouTubeId("https://youtu.be/Aq9es7c7S-0?si=abc")).toBe("Aq9es7c7S-0");
    expect(getYouTubeId("https://www.youtube.com/shorts/ZPHJH1tR864")).toBe("ZPHJH1tR864");
    expect(getYouTubeId("https://www.youtube.com/live/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(getYouTubeId("https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0")).toBe("dQw4w9WgXcQ");
    expect(getYouTubeId("https://example.com/not-youtube")).toBeNull();
  });
});
