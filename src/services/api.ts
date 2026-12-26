// Dynamic API Client connected to NestJS + PostgreSQL
import {
  initialProfile,
  initialProjects,
  initialExperiences,
  initialVentures,
  initialBlogs,
  initialShowcases,
  initialReferences,
  initialSiteConfig,
  initialSkillGroups,
  initialAchievements,
} from "../data/initialData";

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').trim();
const hasRemoteApi = API_BASE_URL.length > 0;

// Timeout helper: prevents slow Render cold starts or offline backends from freezing the app
async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 5000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

import defaultProjectThumb from "../assets/images/project_showcase_fallback_1797314007230.jpg";
import defaultBlogThumb from "../assets/images/article_mobile_arch_1797314007084.jpg";

// Default high-quality local assets for mobile/web apps and tech articles
export const DEFAULT_PROJECT_THUMBNAIL = defaultProjectThumb;
export const DEFAULT_BLOG_THUMBNAIL = defaultBlogThumb;

export function resolveMediaUrl(url?: string | null, fallback?: string): string {
  if (!url || typeof url !== 'string' || !url.trim()) return fallback || '';
  let cleanUrl = url.trim();
  if (cleanUrl.includes('images.unsplash.com')) {
    return fallback || DEFAULT_PROJECT_THUMBNAIL;
  }
  if (cleanUrl.startsWith('http://rakibulhr.onrender.com')) {
    cleanUrl = cleanUrl.replace('http://', 'https://');
  }
  // If the image was saved with localhost:4000 during local dev, replace with the live API URL in production
  if (cleanUrl.includes('localhost:4000') && API_BASE_URL && !API_BASE_URL.includes('localhost')) {
    return cleanUrl.replace('http://localhost:4000', API_BASE_URL);
  }
  return cleanUrl;
}

export function getDownloadableCvUrl(url?: string | null): string {
  if (!url) return '';
  let clean = resolveMediaUrl(url);
  // If it's a Cloudinary raw upload missing an extension in the path, tell Cloudinary to attach attachment flag
  if (clean.includes('cloudinary.com') && clean.includes('/raw/upload/')) {
    if (!clean.endsWith('.pdf')) {
      clean = clean.replace('/raw/upload/', '/raw/upload/fl_attachment:Rakibul_Hasan_CV.pdf/');
    }
  }
  return clean;
}

export interface ProjectData {
  id?: string;
  year?: string;
  title: string;
  subtitle?: string;
  description: string;
  technologies: string[];
  category?: string;
  projectType?: string;
  scope?: string;
  problemSolved?: string;
  features?: string[];
  imageUrl?: string;
  images?: string[];
  githubUrl?: string;
  liveUrl?: string;
  playStoreUrl?: string;
  appStoreUrl?: string;
  featured?: boolean;
  order?: number;
}

export interface VentureData {
  id?: string;
  title: string;
  tagline?: string;
  description: string;
  category?: string;
  imageUrl?: string;
  linkUrl: string;
  linkText?: string;
  status?: string;
  revenue?: string;
  order?: number;
}

export interface BlogData {
  id?: string;
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  youtubeUrl?: string;
  tags: string[];
  published?: boolean;
  readingTime?: string;
  createdAt?: string;
}

export interface HeroMetricItem {
  value: string;
  caption: string;
}

export interface SiteConfigData {
  headerRoleTag: string;
  availabilityText: string;
  roleCompany: string;
  metaExperience: string;
  metaDomains: string;
  metaStack: string;
  metaLocation: string;
  heroMetrics: HeroMetricItem[];
  careerEyebrow: string;
  careerTitle: string;
  workEyebrow: string;
  workTitle: string;
  writingEyebrow: string;
  writingTitle: string;
  writingSubtitle: string;
  achievementsEyebrow: string;
  achievementsTitle: string;
  ctaTitle: string;
  ctaSubtitle: string;
}

export interface SkillGroupData {
  id: string;
  title: string;
  description: string;
  items: string[];
  order?: number;
}

export interface AchievementData {
  id?: string;
  title: string;
  issuer: string;
  date: string;
  credentialId?: string;
  credentialUrl?: string;
  certificateImage?: string;
  category?: string;
  description: string;
  order?: number;
}

export interface ExperienceData {
  id?: string;
  role: string;
  company: string;
  location?: string;
  period: string;
  details: string[];
  type: 'EXPERIENCE' | 'EDUCATION' | 'FREELANCE';
}

export interface ReferenceData {
  id?: string;
  name: string;
  role: string;
  company: string;
  email?: string;
  phone?: string;
  feedback?: string;
  avatarUrl?: string;
  rating?: number;
  videoUrl?: string;
  videoType?: 'YOUTUBE' | 'DEVICE' | 'NONE';
  order?: number;
}

export interface ShowcaseVideoData {
  id?: string;
  title: string;
  description?: string;
  youtubeUrl?: string;
  videoFile?: string;
  thumbnail?: string;
  category?: string;
  order?: number;
}

export interface ProfileData {
  name: string;
  title: string;
  headline: string;
  bio?: string;
  avatarUrl?: string;
  resumeUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  codecanyonUrl?: string;
  facebookUrl?: string;
  twitterUrl?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  introVideoUrl?: string;
  location?: string;
  hobbies: string[];
}

export interface ContactMessagePayload {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

// Memory and LocalStorage Cache Helpers for Instant Loading
const CACHE_PREFIX = 'rakibulhr_cache_';

function getCached<T>(key: string): T | null {
  try {
    const item = localStorage.getItem(CACHE_PREFIX + key);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
}

function setCache<T>(key: string, data: T): void {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(data));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('portfolio:updated', { detail: { key } }));
    }
  } catch {}
}

let idCounter = 0;
function uniqueId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now()}_${idCounter}`;
}

export const apiService = {
  // Synchronous Initial Getters: Render entire UI within 0.1s (instant loading without blank frames)
  getInitialProfile(): ProfileData {
    return getCached<ProfileData>('profile') || initialProfile;
  },

  getInitialProjects(): ProjectData[] {
    const cached = getCached<ProjectData[]>('projects');
    return cached && cached.length > 0 ? cached : initialProjects;
  },

  getInitialExperiences(type?: string): ExperienceData[] {
    const cacheKey = `experiences_${type || 'all'}`;
    const cached = getCached<ExperienceData[]>(cacheKey);
    if (cached && cached.length > 0) return cached;
    if (type) return initialExperiences.filter((e) => e.type === type);
    return initialExperiences;
  },

  getInitialVentures(): VentureData[] {
    const cached = getCached<VentureData[]>('ventures');
    return cached && cached.length > 0 ? cached : initialVentures;
  },

  getInitialBlogs(): BlogData[] {
    const cached = getCached<BlogData[]>('blogs');
    return cached !== null ? cached : initialBlogs;
  },

  getInitialShowcase(): ShowcaseVideoData[] {
    const cached = getCached<ShowcaseVideoData[]>('showcase');
    return cached && cached.length > 0 ? cached : initialShowcases;
  },

  getInitialReferences(): ReferenceData[] {
    const cached = getCached<ReferenceData[]>('references');
    return cached && cached.length > 0 ? cached : initialReferences;
  },

  getInitialProjectById(id?: string): ProjectData | null {
    if (!id) return null;
    const all = this.getInitialProjects();
    return all.find((p) => p.id === id || p.title.toLowerCase() === id.toLowerCase()) || null;
  },

  getInitialBlogBySlug(slug?: string): BlogData | null {
    if (!slug) return null;
    const all = this.getInitialBlogs();
    return all.find((b) => b.slug === slug || b.id === slug) || null;
  },

  getInitialSiteConfig(): SiteConfigData {
    const cached = getCached<Partial<SiteConfigData>>('site_config');
    return cached ? { ...initialSiteConfig, ...cached } : initialSiteConfig;
  },

  getInitialSkillGroups(): SkillGroupData[] {
    const cached = getCached<SkillGroupData[]>('skill_groups');
    return cached && cached.length > 0 ? cached : initialSkillGroups;
  },

  getInitialAchievements(): AchievementData[] {
    const cached = getCached<AchievementData[]>('achievements');
    return cached && cached.length > 0 ? cached : initialAchievements;
  },

  getInitialVisitCount(): number {
    try {
      const cached = localStorage.getItem('rakibulhr_cached_visits');
      return cached ? parseInt(cached, 10) : 0;
    } catch {
      return 0;
    }
  },

  // Public Data Fetching with Stale-While-Revalidate & Resilient Fallbacks
  async getProfile(): Promise<ProfileData> {
    const fallback = getCached<ProfileData>('profile') || initialProfile;
    if (!hasRemoteApi) return fallback;
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/profile`, {}, 5000);
      if (res.ok) {
        const data = await res.json();
        if (data && data.name) {
          setCache('profile', data);
          return data;
        }
      }
    } catch {}
    return fallback;
  },

  async getProjects(): Promise<ProjectData[]> {
    const cached = getCached<ProjectData[]>('projects');
    const fallback = cached && cached.length > 0 ? cached : initialProjects;
    if (!hasRemoteApi) return fallback;
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/projects`, {}, 5000);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setCache('projects', data);
          return data;
        }
      }
    } catch {}
    return fallback;
  },

  async getProjectById(id: string): Promise<ProjectData | null> {
    if (hasRemoteApi) {
      try {
        const res = await fetchWithTimeout(`${API_BASE_URL}/projects/${id}`, {}, 5000);
        if (res.ok) {
          return await res.json();
        }
      } catch {}
    }
    // Fallback to searching loaded projects list
    const projects = await this.getProjects();
    return projects.find((p) => p.id === id || p.title.toLowerCase() === id.toLowerCase()) || this.getInitialProjectById(id);
  },

  async getVentures(): Promise<VentureData[]> {
    const cached = getCached<VentureData[]>('ventures');
    const fallback = cached && cached.length > 0 ? cached : initialVentures;
    if (!hasRemoteApi) return fallback;
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/ventures`, {}, 5000);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setCache('ventures', data);
          return data;
        }
      }
    } catch {}
    return fallback;
  },

  async getBlogs(): Promise<BlogData[]> {
    const cached = getCached<BlogData[]>('blogs');
    const fallback = cached !== null ? cached : initialBlogs;
    if (!hasRemoteApi) return fallback.filter((b) => b.published !== false);
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/blogs`, {}, 5000);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          return data;
        }
      }
    } catch {}
    return fallback.filter((b) => b.published !== false);
  },

  async getAdminBlogs(token: string): Promise<BlogData[]> {
    const cached = getCached<BlogData[]>('blogs');
    const fallback = cached !== null ? cached : initialBlogs;
    if (!hasRemoteApi) return fallback;
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/blogs/admin/all`, {
        headers: { Authorization: `Bearer ${token}` },
      }, 5000);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setCache('blogs', data);
          return data;
        }
      }
    } catch {}
    return fallback;
  },

  async getBlogBySlug(slug: string): Promise<BlogData | null> {
    if (hasRemoteApi) {
      try {
        const res = await fetchWithTimeout(`${API_BASE_URL}/blogs/${slug}`, {}, 5000);
        if (res.ok) {
          return await res.json();
        }
      } catch {}
    }
    // Fallback search through all cached/public blogs if direct slug fails
    const cached = getCached<BlogData[]>('blogs');
    const pool = cached !== null ? cached : initialBlogs;
    const foundLocal = pool.find((b) => b.slug === slug || b.id === slug);
    if (foundLocal) return foundLocal;
    const all = await this.getBlogs();
    return all.find((b) => b.slug === slug || b.id === slug) || this.getInitialBlogBySlug(slug);
  },

  async getExperiences(type?: string): Promise<ExperienceData[]> {
    const cacheKey = `experiences_${type || 'all'}`;
    const cached = getCached<ExperienceData[]>(cacheKey);
    const allCached = getCached<ExperienceData[]>('experiences_all');
    const fallback =
      cached && cached.length > 0
        ? cached
        : allCached && allCached.length > 0
        ? (type ? allCached.filter((e) => e.type === type) : allCached)
        : type
        ? initialExperiences.filter((e) => e.type === type)
        : initialExperiences;
    if (!hasRemoteApi) return fallback;
    try {
      const url = type ? `${API_BASE_URL}/profile/experiences?type=${type}` : `${API_BASE_URL}/profile/experiences`;
      const res = await fetchWithTimeout(url, {}, 5000);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setCache(cacheKey, data);
          return data;
        }
      }
    } catch {}
    return fallback;
  },

  async getReferences(): Promise<ReferenceData[]> {
    const cached = getCached<ReferenceData[]>('references');
    const fallback = cached && cached.length > 0 ? cached : initialReferences;
    if (!hasRemoteApi) return fallback;
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/profile/references`, {}, 5000);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setCache('references', data);
          return data;
        }
      }
    } catch {}
    return fallback;
  },

  async getShowcase(): Promise<ShowcaseVideoData[]> {
    const cached = getCached<ShowcaseVideoData[]>('showcase');
    const fallback = cached && cached.length > 0 ? cached : initialShowcases;
    if (!hasRemoteApi) return fallback;
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/showcase`, {}, 5000);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setCache('showcase', data);
          return data;
        }
      }
    } catch {}
    return fallback;
  },

  async getSiteConfig(): Promise<SiteConfigData> {
    const fallback = this.getInitialSiteConfig();
    if (!hasRemoteApi) return fallback;
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/site-config`, {}, 5000);
      if (res.ok) {
        const text = await res.text();
        if (text) {
          const data = JSON.parse(text);
          if (data && typeof data === 'object' && Object.keys(data).length > 0) {
            const merged = { ...initialSiteConfig, ...data };
            setCache('site_config', merged);
            return merged;
          }
        }
      }
    } catch {}
    return fallback;
  },

  async updateSiteConfig(data: Partial<SiteConfigData>, token?: string): Promise<SiteConfigData> {
    const current = this.getInitialSiteConfig();
    const updated = { ...current, ...data };
    if (hasRemoteApi && token) {
      const res = await fetch(`${API_BASE_URL}/site-config`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updated),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Failed to save site configuration');
      }
      const saved = await res.json();
      const merged = { ...initialSiteConfig, ...saved };
      setCache('site_config', merged);
      return merged;
    }
    setCache('site_config', updated);
    return updated;
  },

  async getSkillGroups(): Promise<SkillGroupData[]> {
    const cached = getCached<SkillGroupData[]>('skill_groups');
    const fallback = cached && cached.length > 0 ? cached : initialSkillGroups;
    if (!hasRemoteApi) return fallback;
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/site-config/skills`, {}, 5000);
      if (res.ok) {
        const groups = await res.json();
        if (Array.isArray(groups) && groups.length > 0) {
          setCache('skill_groups', groups);
          return groups;
        }
      }
    } catch {}
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/meta/skills`, {}, 5000);
      if (res.ok) {
        const rows: Array<{ id: string; name: string; category: string; order?: number }> = await res.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const grouped = new Map<string, string[]>();
          rows.forEach((r) => {
            const list = grouped.get(r.category) || [];
            list.push(r.name);
            grouped.set(r.category, list);
          });
          const mapped: SkillGroupData[] = Array.from(grouped.entries()).map(([title, items], idx) => ({
            id: `skill-${idx}`,
            title,
            description: "Production systems & delivery.",
            items,
            order: idx,
          }));
          setCache('skill_groups', mapped);
          return mapped;
        }
      }
    } catch {}
    return fallback;
  },

  async saveSkillGroups(groups: SkillGroupData[], token?: string): Promise<SkillGroupData[]> {
    if (hasRemoteApi && token) {
      const res = await fetch(`${API_BASE_URL}/site-config/skills`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          groups: groups.map((g, idx) => ({
            title: g.title,
            description: g.description || '',
            items: g.items || [],
            order: idx,
          })),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Failed to save skills matrix');
      }
      const saved = await res.json();
      setCache('skill_groups', saved);
      return saved;
    }
    setCache('skill_groups', groups);
    return groups;
  },

  async getAchievements(): Promise<AchievementData[]> {
    const cached = getCached<AchievementData[]>('achievements');
    const fallback = cached && cached.length > 0 ? cached : initialAchievements;
    if (!hasRemoteApi) return fallback;
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/achievements`, {}, 5000);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setCache('achievements', data);
          return data;
        }
      }
    } catch {}
    return fallback;
  },

  async createAchievement(token: string, item: AchievementData): Promise<AchievementData> {
    const list = getCached<AchievementData[]>('achievements') || initialAchievements;
    const created: AchievementData = { ...item, id: item.id || uniqueId('ach') };
    if (!hasRemoteApi) {
      setCache('achievements', [created, ...list]);
      return created;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/achievements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(item),
      });
      if (res.ok) {
        const saved = await res.json();
        setCache('achievements', [saved, ...list]);
        return saved;
      }
    } catch {}
    setCache('achievements', [created, ...list]);
    return created;
  },

  async updateAchievement(token: string, id: string, item: Partial<AchievementData>): Promise<AchievementData | undefined> {
    const list = getCached<AchievementData[]>('achievements') || initialAchievements;
    if (hasRemoteApi) {
      try {
        const res = await fetch(`${API_BASE_URL}/achievements/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(item),
        });
        if (res.ok) {
          const saved = await res.json();
          setCache('achievements', list.map((a) => (a.id === id ? saved : a)));
          return saved;
        }
      } catch {}
    }
    const updated = list.map((a) => (a.id === id ? { ...a, ...item } : a));
    setCache('achievements', updated);
    return updated.find((a) => a.id === id);
  },

  async deleteAchievement(token: string, id: string) {
    const list = getCached<AchievementData[]>('achievements') || initialAchievements;
    if (hasRemoteApi) {
      try {
        await fetch(`${API_BASE_URL}/achievements/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {}
    }
    setCache('achievements', list.filter((a) => a.id !== id));
    return { deleted: true };
  },

  async submitMessage(payload: ContactMessagePayload): Promise<{ success: boolean; message: string }> {
    if (!hasRemoteApi) {
      const existing = getCached<any[]>('messages') || [];
      const newMsg = {
        id: uniqueId('msg'),
        ...payload,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setCache('messages', [newMsg, ...existing]);
      return { success: true, message: 'Message saved locally in preview mode!' };
    }
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }, 7000);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to send message');
      }
      return { success: true, message: 'Message sent successfully!' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error, please try again.' };
    }
  },

  async recordVisit(): Promise<number> {
    if (!hasRemoteApi) {
      const today = new Date().toISOString().slice(0, 10);
      const lastRecordedDate = localStorage.getItem('rakibulhr_visit_recorded_date');
      let count = this.getInitialVisitCount();
      if (lastRecordedDate !== today) {
        count = count + 1;
        localStorage.setItem('rakibulhr_visit_recorded_date', today);
        localStorage.setItem('rakibulhr_cached_visits', String(count));
      }
      return count;
    }
    try {
      // 1. Filter out headless browsers / automated bots client-side
      const isBot = navigator.webdriver || /bot|crawler|spider|headless/i.test(navigator.userAgent);
      if (isBot) {
        const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/visit`, { method: 'GET' }, 4000);
        if (res.ok) {
          const data = await res.json();
          return data.visits;
        }
        return this.getInitialVisitCount();
      }

      // 2. Persistent unique device identifier (stored in localStorage)
      let visitorId = localStorage.getItem('rakibulhr_visitor_id');
      if (!visitorId) {
        visitorId = 'vis_' + Math.random().toString(36).substring(2, 12) + '_' + Date.now().toString(36);
        localStorage.setItem('rakibulhr_visitor_id', visitorId);
      }

      // 3. Prevent duplicate hits within the same day/session
      const today = new Date().toISOString().slice(0, 10);
      const lastRecordedDate = localStorage.getItem('rakibulhr_visit_recorded_date');
      const isAlreadyRecordedToday = lastRecordedDate === today;

      const method = isAlreadyRecordedToday ? 'GET' : 'POST';
      const options: RequestInit = {
        method,
        headers: { 'Content-Type': 'application/json' },
      };
      if (method === 'POST') {
        options.body = JSON.stringify({ visitorId });
      }

      const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/visit`, options, 4000);
      if (res.ok) {
        const data = await res.json();
        if (method === 'POST') {
          localStorage.setItem('rakibulhr_visit_recorded_date', today);
        }
        if (typeof data.visits === 'number') {
          localStorage.setItem('rakibulhr_cached_visits', String(data.visits));
          return data.visits;
        }
      }
    } catch {}
    return this.getInitialVisitCount();
  },

  // Upload image/media/document file from local device to Cloudinary via NestJS server (or local data URL in preview)
  async uploadFile(token: string, file: File): Promise<{ url: string; filename: string }> {
    if (!hasRemoteApi) {
      const url = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      return { url, filename: file.name };
    }

    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to upload file');
    }

    return response.json();
  },

  // Alias for backward compatibility
  async uploadImage(token: string, file: File): Promise<{ url: string; filename: string }> {
    return this.uploadFile(token, file);
  },

  // Admin Auth
  async login(email: string, password: string) {
    if (!hasRemoteApi) {
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      return {
        access_token: 'local_preview_token',
        user: { id: 'local-admin', email, name: 'Admin' },
      };
    }
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Invalid email or password');
    }
    return response.json();
  },

  // Admin Operations (Protected by JWT when remote API is configured, persisted locally in preview mode)
  async updateProfile(token: string, data: Partial<ProfileData>) {
    if (!hasRemoteApi) {
      const current = getCached<ProfileData>('profile') || initialProfile;
      const updated = { ...current, ...data };
      setCache('profile', updated);
      return updated;
    }
    const res = await fetch(`${API_BASE_URL}/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update profile');
    const saved = await res.json();
    setCache('profile', saved);
    return saved;
  },

  async createProject(token: string, project: ProjectData) {
    if (!hasRemoteApi) {
      const list = getCached<ProjectData[]>('projects') || initialProjects;
      const created = { ...project, id: project.id || uniqueId('proj') };
      setCache('projects', [created, ...list]);
      return created;
    }
    const cleanProject: any = {};
    Object.keys(project).forEach((k) => {
      const val = (project as any)[k];
      if (val !== '' && val !== null && val !== undefined) {
        cleanProject[k] = val;
      }
    });

    const response = await fetch(`${API_BASE_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(cleanProject),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Failed to create project');
    }
    const saved = await response.json();
    const list = getCached<ProjectData[]>('projects') || initialProjects;
    setCache('projects', [saved, ...list]);
    return saved;
  },

  async updateProject(token: string, id: string, project: Partial<ProjectData>) {
    if (!hasRemoteApi) {
      const list = getCached<ProjectData[]>('projects') || initialProjects;
      const updated = list.map((p) => (p.id === id ? { ...p, ...project } : p));
      setCache('projects', updated);
      return updated.find((p) => p.id === id);
    }
    const cleanProject: any = {};
    Object.keys(project).forEach((k) => {
      const val = (project as any)[k];
      if (val !== '' && val !== null && val !== undefined) {
        cleanProject[k] = val;
      }
    });

    const res = await fetch(`${API_BASE_URL}/projects/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(cleanProject),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Failed to update project');
    }
    const saved = await res.json();
    const list = getCached<ProjectData[]>('projects') || initialProjects;
    setCache('projects', list.map((p) => (p.id === id ? saved : p)));
    return saved;
  },

  async deleteProject(token: string, id: string) {
    if (!hasRemoteApi) {
      const list = getCached<ProjectData[]>('projects') || initialProjects;
      setCache('projects', list.filter((p) => p.id !== id));
      return { deleted: true };
    }
    const res = await fetch(`${API_BASE_URL}/projects/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to delete project');
    const list = getCached<ProjectData[]>('projects') || initialProjects;
    setCache('projects', list.filter((p) => p.id !== id));
    return res.json();
  },

  // Ventures CRUD
  async createVenture(token: string, venture: VentureData) {
    if (!hasRemoteApi) {
      const list = getCached<VentureData[]>('ventures') || initialVentures;
      const created = { ...venture, id: venture.id || uniqueId('venture') };
      setCache('ventures', [created, ...list]);
      return created;
    }
    const cleanVenture: any = {};
    Object.keys(venture).forEach((k) => {
      const val = (venture as any)[k];
      if (val !== '' && val !== null && val !== undefined) {
        cleanVenture[k] = val;
      }
    });

    const res = await fetch(`${API_BASE_URL}/ventures`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(cleanVenture),
    });
    if (!res.ok) throw new Error('Failed to create venture');
    const saved = await res.json();
    const list = getCached<VentureData[]>('ventures') || initialVentures;
    setCache('ventures', [saved, ...list]);
    return saved;
  },

  async updateVenture(token: string, id: string, venture: Partial<VentureData>) {
    if (!hasRemoteApi) {
      const list = getCached<VentureData[]>('ventures') || initialVentures;
      const updated = list.map((v) => (v.id === id ? { ...v, ...venture } : v));
      setCache('ventures', updated);
      return updated.find((v) => v.id === id);
    }
    const res = await fetch(`${API_BASE_URL}/ventures/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(venture),
    });
    if (!res.ok) throw new Error('Failed to update venture');
    const saved = await res.json();
    const list = getCached<VentureData[]>('ventures') || initialVentures;
    setCache('ventures', list.map((v) => (v.id === id ? saved : v)));
    return saved;
  },

  async deleteVenture(token: string, id: string) {
    if (!hasRemoteApi) {
      const list = getCached<VentureData[]>('ventures') || initialVentures;
      setCache('ventures', list.filter((v) => v.id !== id));
      return { deleted: true };
    }
    const res = await fetch(`${API_BASE_URL}/ventures/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to delete venture');
    const list = getCached<VentureData[]>('ventures') || initialVentures;
    setCache('ventures', list.filter((v) => v.id !== id));
    return res.json();
  },

  // Blogs CRUD
  async createBlog(token: string, blog: BlogData) {
    if (!hasRemoteApi) {
      const cached = getCached<BlogData[]>('blogs');
      const list = cached !== null ? cached : initialBlogs;
      let baseSlug =
        (blog.slug || blog.title)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || `article-${Date.now()}`;
      if (list.some((b) => b.slug === baseSlug)) {
        baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
      }
      const created: BlogData = {
        ...blog,
        id: blog.id || uniqueId('blog'),
        slug: baseSlug,
        published: blog.published ?? true,
        readingTime: blog.readingTime || '5 min read',
        createdAt: new Date().toISOString(),
      };
      setCache('blogs', [created, ...list]);
      return created;
    }
    const cleanBlog: any = { ...blog };
    if (cleanBlog.coverImage === '') delete cleanBlog.coverImage;
    if (cleanBlog.youtubeUrl === '') delete cleanBlog.youtubeUrl;
    const res = await fetch(`${API_BASE_URL}/blogs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(cleanBlog),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Failed to create blog');
    }
    const saved = await res.json();
    const cached = getCached<BlogData[]>('blogs');
    const list = cached !== null ? cached : initialBlogs;
    setCache('blogs', [saved, ...list]);
    return saved;
  },

  async updateBlog(token: string, id: string, blog: Partial<BlogData>) {
    if (!hasRemoteApi) {
      const cached = getCached<BlogData[]>('blogs');
      const list = cached !== null ? cached : initialBlogs;
      const updated = list.map((b) => (b.id === id ? { ...b, ...blog } : b));
      setCache('blogs', updated);
      return updated.find((b) => b.id === id);
    }
    const res = await fetch(`${API_BASE_URL}/blogs/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(blog),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Failed to update blog');
    }
    const saved = await res.json();
    const cached = getCached<BlogData[]>('blogs');
    const list = cached !== null ? cached : initialBlogs;
    setCache('blogs', list.map((b) => (b.id === id ? saved : b)));
    return saved;
  },

  async deleteBlog(token: string, id: string) {
    if (!hasRemoteApi) {
      const cached = getCached<BlogData[]>('blogs');
      const list = cached !== null ? cached : initialBlogs;
      setCache('blogs', list.filter((b) => b.id !== id));
      return { deleted: true };
    }
    const res = await fetch(`${API_BASE_URL}/blogs/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to delete blog');
    const cached = getCached<BlogData[]>('blogs');
    const list = cached !== null ? cached : initialBlogs;
    setCache('blogs', list.filter((b) => b.id !== id));
    return res.json();
  },

  async createExperience(token: string, exp: ExperienceData) {
    if (!hasRemoteApi) {
      const all = getCached<ExperienceData[]>('experiences_all') || initialExperiences;
      const created = { ...exp, id: exp.id || uniqueId('exp') };
      const nextAll = [created, ...all];
      setCache('experiences_all', nextAll);
      setCache(`experiences_${exp.type}`, nextAll.filter((e) => e.type === exp.type));
      return created;
    }
    const cleanExp: any = {};
    Object.keys(exp).forEach((k) => {
      const val = (exp as any)[k];
      if (val !== '' && val !== null && val !== undefined) {
        cleanExp[k] = val;
      }
    });

    const res = await fetch(`${API_BASE_URL}/profile/experiences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(cleanExp),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to save experience');
    }
    const saved = await res.json();
    const all = getCached<ExperienceData[]>('experiences_all') || initialExperiences;
    const nextAll = [saved, ...all];
    setCache('experiences_all', nextAll);
    setCache(`experiences_${saved.type}`, nextAll.filter((e) => e.type === saved.type));
    return saved;
  },

  async updateExperience(token: string, id: string, exp: Partial<ExperienceData>) {
    if (!hasRemoteApi) {
      const all = getCached<ExperienceData[]>('experiences_all') || initialExperiences;
      const nextAll = all.map((e) => (e.id === id ? { ...e, ...exp } : e));
      setCache('experiences_all', nextAll);
      setCache('experiences_EXPERIENCE', nextAll.filter((e) => e.type === 'EXPERIENCE'));
      setCache('experiences_EDUCATION', nextAll.filter((e) => e.type === 'EDUCATION'));
      setCache('experiences_FREELANCE', nextAll.filter((e) => e.type === 'FREELANCE'));
      return nextAll.find((e) => e.id === id);
    }
    const cleanExp: any = {};
    Object.keys(exp).forEach((k) => {
      const val = (exp as any)[k];
      if (val !== '' && val !== null && val !== undefined) {
        cleanExp[k] = val;
      }
    });

    const res = await fetch(`${API_BASE_URL}/profile/experiences/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(cleanExp),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to update experience');
    }
    const saved = await res.json();
    const all = getCached<ExperienceData[]>('experiences_all') || initialExperiences;
    const nextAll = all.map((e) => (e.id === id ? saved : e));
    setCache('experiences_all', nextAll);
    setCache('experiences_EXPERIENCE', nextAll.filter((e) => e.type === 'EXPERIENCE'));
    setCache('experiences_EDUCATION', nextAll.filter((e) => e.type === 'EDUCATION'));
    setCache('experiences_FREELANCE', nextAll.filter((e) => e.type === 'FREELANCE'));
    return saved;
  },

  async deleteExperience(token: string, id: string) {
    if (!hasRemoteApi) {
      const all = getCached<ExperienceData[]>('experiences_all') || initialExperiences;
      const nextAll = all.filter((e) => e.id !== id);
      setCache('experiences_all', nextAll);
      setCache('experiences_EXPERIENCE', nextAll.filter((e) => e.type === 'EXPERIENCE'));
      setCache('experiences_EDUCATION', nextAll.filter((e) => e.type === 'EDUCATION'));
      setCache('experiences_FREELANCE', nextAll.filter((e) => e.type === 'FREELANCE'));
      return { deleted: true };
    }
    const res = await fetch(`${API_BASE_URL}/profile/experiences/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to delete experience');
    const all = getCached<ExperienceData[]>('experiences_all') || initialExperiences;
    const nextAll = all.filter((e) => e.id !== id);
    setCache('experiences_all', nextAll);
    setCache('experiences_EXPERIENCE', nextAll.filter((e) => e.type === 'EXPERIENCE'));
    setCache('experiences_EDUCATION', nextAll.filter((e) => e.type === 'EDUCATION'));
    setCache('experiences_FREELANCE', nextAll.filter((e) => e.type === 'FREELANCE'));
    return res.json();
  },

  async createReference(token: string, ref: ReferenceData) {
    if (!hasRemoteApi) {
      const list = getCached<ReferenceData[]>('references') || initialReferences;
      const created = { ...ref, id: ref.id || uniqueId('ref') };
      setCache('references', [created, ...list]);
      return created;
    }
    const cleanRef: any = {};
    Object.keys(ref).forEach((k) => {
      const val = (ref as any)[k];
      if (val !== '' && val !== null && val !== undefined) {
        cleanRef[k] = val;
      }
    });

    const res = await fetch(`${API_BASE_URL}/profile/references`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(cleanRef),
    });
    if (!res.ok) throw new Error('Failed to create client review');
    const saved = await res.json();
    const list = getCached<ReferenceData[]>('references') || initialReferences;
    setCache('references', [saved, ...list]);
    return saved;
  },

  async updateReference(token: string, id: string, ref: ReferenceData) {
    if (!hasRemoteApi) {
      const list = getCached<ReferenceData[]>('references') || initialReferences;
      const updated = list.map((r) => (r.id === id ? { ...r, ...ref } : r));
      setCache('references', updated);
      return updated.find((r) => r.id === id);
    }
    const cleanRef: any = {};
    Object.keys(ref).forEach((k) => {
      const val = (ref as any)[k];
      if (val !== '' && val !== null && val !== undefined) {
        cleanRef[k] = val;
      }
    });

    const res = await fetch(`${API_BASE_URL}/profile/references/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(cleanRef),
    });
    if (!res.ok) throw new Error('Failed to update client review');
    const saved = await res.json();
    const list = getCached<ReferenceData[]>('references') || initialReferences;
    setCache('references', list.map((r) => (r.id === id ? saved : r)));
    return saved;
  },

  async deleteReference(token: string, id: string) {
    if (!hasRemoteApi) {
      const list = getCached<ReferenceData[]>('references') || initialReferences;
      setCache('references', list.filter((r) => r.id !== id));
      return { deleted: true };
    }
    const res = await fetch(`${API_BASE_URL}/profile/references/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to delete reference');
    const list = getCached<ReferenceData[]>('references') || initialReferences;
    setCache('references', list.filter((r) => r.id !== id));
    return res.json();
  },

  // Showcase API
  async createShowcase(token: string, data: ShowcaseVideoData) {
    if (!hasRemoteApi) {
      const list = getCached<ShowcaseVideoData[]>('showcase') || initialShowcases;
      const created = { ...data, id: data.id || uniqueId('show') };
      setCache('showcase', [created, ...list]);
      return created;
    }
    const cleanData: any = {};
    Object.keys(data).forEach((k) => {
      const val = (data as any)[k];
      if (val !== '' && val !== null && val !== undefined) {
        cleanData[k] = val;
      }
    });

    const res = await fetch(`${API_BASE_URL}/showcase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(cleanData),
    });
    if (!res.ok) throw new Error('Failed to create showcase item');
    return res.json();
  },

  async updateShowcase(token: string, id: string, data: ShowcaseVideoData) {
    if (!hasRemoteApi) {
      const list = getCached<ShowcaseVideoData[]>('showcase') || initialShowcases;
      const updated = list.map((s) => (s.id === id ? { ...s, ...data } : s));
      setCache('showcase', updated);
      return updated.find((s) => s.id === id);
    }
    const cleanData: any = {};
    Object.keys(data).forEach((k) => {
      const val = (data as any)[k];
      if (val !== '' && val !== null && val !== undefined) {
        cleanData[k] = val;
      }
    });

    const res = await fetch(`${API_BASE_URL}/showcase/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(cleanData),
    });
    if (!res.ok) throw new Error('Failed to update showcase item');
    return res.json();
  },

  async deleteShowcase(token: string, id: string) {
    if (!hasRemoteApi) {
      const list = getCached<ShowcaseVideoData[]>('showcase') || initialShowcases;
      setCache('showcase', list.filter((s) => s.id !== id));
      return { deleted: true };
    }
    const res = await fetch(`${API_BASE_URL}/showcase/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to delete showcase item');
    return res.json();
  },

  async getMessages(token: string) {
    if (!hasRemoteApi) {
      return getCached<any[]>('messages') || [];
    }
    const response = await fetch(`${API_BASE_URL}/messages`, {
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('Failed to fetch messages');
    return response.json();
  },

  async deleteMessage(token: string, id: string) {
    if (!hasRemoteApi) {
      const list = getCached<any[]>('messages') || [];
      setCache('messages', list.filter((m) => m.id !== id));
      return { deleted: true };
    }
    const response = await fetch(`${API_BASE_URL}/messages/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('Failed to delete message');
    return response.json();
  },
};
