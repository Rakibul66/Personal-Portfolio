import React, { useState, useEffect } from "react";
import {
  FolderGit2,
  Briefcase,
  GraduationCap,
  Users,
  Heart,
  Globe,
  Mail,
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  Search,
  CheckCircle2,
  TrendingUp,
  LayoutDashboard,
  LogOut,
  Save,
  ArrowUpRight,
  ShieldCheck,
  Calendar,
  Layers,
  X,
  ArrowLeft,
  Eye,
  Filter,
  Upload,
  Loader2,
  Image as ImageIcon,
  Flame,
  DollarSign,
  Building2,
  Video,
  Star,
  Quote,
  Award,
  Sliders,
  Youtube,
  Cpu,
} from "lucide-react";
import {
  apiService,
  ProjectData,
  ExperienceData,
  ReferenceData,
  ProfileData,
  BlogData,
  VentureData,
  ShowcaseVideoData,
  SiteConfigData,
  SkillGroupData,
  AchievementData,
} from "../services/api";
import TechSelector from "./TechSelector";

interface AdminDashboardProps {
  onClose: () => void;
}

type Tab =
  | "dashboard"
  | "site"
  | "ventures"
  | "projects"
  | "showcase"
  | "blogs"
  | "companies"
  | "education"
  | "skills"
  | "achievements"
  | "references"
  | "hobbies"
  | "links"
  | "messages";

export default function AdminDashboard({ onClose }: AdminDashboardProps) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("admin_token"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("projects");
  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Sub-view mode for clean list -> full create/edit screen flow
  const [viewMode, setViewMode] = useState<"list" | "create" | "edit">("list");

  // Search filter query
  const [searchQuery, setSearchQuery] = useState("");

  // Data Collections
  const [profile, setProfile] = useState<ProfileData>({
    name: "",
    title: "",
    headline: "",
    bio: "",
    avatarUrl: "",
    resumeUrl: "",
    githubUrl: "",
    linkedinUrl: "",
    codecanyonUrl: "",
    facebookUrl: "",
    twitterUrl: "",
    email: "",
    phone: "",
    whatsapp: "",
    location: "",
    hobbies: [],
  });
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [ventures, setVentures] = useState<VentureData[]>([]);
  const [editingVentureId, setEditingVentureId] = useState<string | null>(null);
  const [uploadingVentureImage, setUploadingVentureImage] = useState(false);

  const [ventureForm, setVentureForm] = useState<VentureData>({
    title: "",
    tagline: "",
    description: "",
    category: "In-House Venture",
    imageUrl: "",
    linkUrl: "",
    linkText: "Visit Venture",
    status: "ACTIVE",
    revenue: "$1.5k/mo",
  });

  // Upload handler for Ventures
  const handleVentureFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingVentureImage(true);
    try {
      const res = await apiService.uploadImage(token, file);
      setVentureForm((prev) => ({ ...prev, imageUrl: res.url }));
      showToast("Venture image uploaded!");
    } catch (err: any) {
      showError("Upload failed: " + err.message);
    } finally {
      setUploadingVentureImage(false);
    }
  };
  const [blogs, setBlogs] = useState<BlogData[]>([]);
  const [experiences, setExperiences] = useState<ExperienceData[]>([]);
  const [educationList, setEducationList] = useState<ExperienceData[]>([]);
  const [references, setReferences] = useState<ReferenceData[]>([]);
  const [showcases, setShowcases] = useState<ShowcaseVideoData[]>([]);
  const [achievements, setAchievements] = useState<AchievementData[]>([]);
  const [skillGroups, setSkillGroups] = useState<SkillGroupData[]>(() =>
    apiService.getInitialSkillGroups()
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(() =>
    apiService.getInitialSiteConfig()
  );
  const [messages, setMessages] = useState<any[]>([]);

  // Editing Item IDs
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingShowcaseId, setEditingShowcaseId] = useState<string | null>(null);
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [editingExperienceId, setEditingExperienceId] = useState<string | null>(null);
  const [editingEducationId, setEditingEducationId] = useState<string | null>(null);
  const [editingReferenceId, setEditingReferenceId] = useState<string | null>(null);
  const [editingAchievementId, setEditingAchievementId] = useState<string | null>(null);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingBlogImage, setUploadingBlogImage] = useState(false);
  const [uploadingShowcaseVideo, setUploadingShowcaseVideo] = useState(false);
  const [uploadingReviewVideo, setUploadingReviewVideo] = useState(false);
  const [uploadingReviewAvatar, setUploadingReviewAvatar] = useState(false);
  const [uploadingCertImage, setUploadingCertImage] = useState(false);

  // File upload handler for Projects
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingImage(true);
    try {
      const res = await apiService.uploadImage(token, file);
      setProjectForm((prev) => ({ ...prev, imageUrl: res.url }));
      showToast("Cover image uploaded!");
    } catch (err: any) {
      showError("Upload failed: " + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const [uploadingScreenshots, setUploadingScreenshots] = useState(false);

  const handleScreenshotsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !token) return;
    setUploadingScreenshots(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const res = await apiService.uploadImage(token, file);
        if (res.url) uploadedUrls.push(res.url);
      }
      setProjectForm((prev) => ({
        ...prev,
        images: [...(prev.images || []), ...uploadedUrls],
      }));
      showToast(`${uploadedUrls.length} screenshot${uploadedUrls.length > 1 ? "s" : ""} uploaded!`);
    } catch (err: any) {
      showError("Screenshot upload failed: " + err.message);
    } finally {
      setUploadingScreenshots(false);
      e.target.value = "";
    }
  };

  // File upload handler for Blogs
  const handleBlogFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingBlogImage(true);
    try {
      const res = await apiService.uploadImage(token, file);
      setBlogForm((prev) => ({ ...prev, coverImage: res.url }));
      showToast("Article cover image uploaded from device!");
    } catch (err: any) {
      showError("Upload failed: " + err.message);
    } finally {
      setUploadingBlogImage(false);
    }
  };

  // Form States
  const [projectForm, setProjectForm] = useState<ProjectData>({
    year: "2025",
    title: "",
    subtitle: "",
    description: "",
    technologies: ["Flutter", "Dart", "NestJS", "PostgreSQL"],
    category: "Mobile Application",
    projectType: "App",
    scope: "Client",
    problemSolved: "",
    features: [],
    imageUrl: "",
    githubUrl: "",
    liveUrl: "",
    playStoreUrl: "",
    appStoreUrl: "",
    featured: true,
    order: 0,
  });

  const [blogForm, setBlogForm] = useState<BlogData>({
    title: "",
    excerpt: "",
    content: "",
    coverImage: "",
    youtubeUrl: "",
    tags: ["Flutter", "Architecture"],
    published: true,
    readingTime: "5 min read",
  });
  const [blogTagsInput, setBlogTagsInput] = useState("Flutter, Architecture");

  const [achievementForm, setAchievementForm] = useState<AchievementData>({
    title: "",
    issuer: "",
    date: "2025",
    credentialId: "",
    credentialUrl: "",
    certificateImage: "",
    category: "Certification",
    description: "",
  });

  const handleAchievementImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingCertImage(true);
    try {
      const res = await apiService.uploadImage(token, file);
      setAchievementForm((prev) => ({ ...prev, certificateImage: res.url }));
      showToast("Certificate image uploaded!");
    } catch (err: any) {
      showError("Upload failed: " + err.message);
    } finally {
      setUploadingCertImage(false);
    }
  };

  const [companyForm, setCompanyForm] = useState<ExperienceData>({
    role: "",
    company: "",
    location: "",
    period: "",
    details: [],
    type: "EXPERIENCE",
  });
  const [companyDetailsInput, setCompanyDetailsInput] = useState("");

  const [educationForm, setEducationForm] = useState<ExperienceData>({
    role: "B.Sc. in Computer Science & Engineering",
    company: "",
    location: "",
    period: "",
    details: [],
    type: "EDUCATION",
  });

  const [referenceForm, setReferenceForm] = useState<ReferenceData>({
    name: "",
    role: "",
    company: "",
    email: "",
    phone: "",
    feedback: "",
    avatarUrl: "",
    rating: 5,
    videoUrl: "",
    videoType: "YOUTUBE",
  });

  const [showcaseForm, setShowcaseForm] = useState<ShowcaseVideoData>({
    title: "",
    description: "",
    youtubeUrl: "",
    videoFile: "",
    thumbnail: "",
    category: "Product Demo",
  });

  // Showcase Video upload handler
  const handleShowcaseVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingShowcaseVideo(true);
    try {
      const res = await apiService.uploadImage(token, file);
      setShowcaseForm((prev) => ({ ...prev, videoFile: res.url }));
      showToast("Showcase video uploaded from device!");
    } catch (err: any) {
      showError("Upload failed: " + err.message);
    } finally {
      setUploadingShowcaseVideo(false);
    }
  };

  // Review Video upload handler
  const handleReviewVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingReviewVideo(true);
    try {
      const res = await apiService.uploadImage(token, file);
      setReferenceForm((prev) => ({ ...prev, videoUrl: res.url, videoType: "DEVICE" }));
      showToast("Client review video uploaded from device!");
    } catch (err: any) {
      showError("Upload failed: " + err.message);
    } finally {
      setUploadingReviewVideo(false);
    }
  };

  // Review Avatar upload handler
  const handleReviewAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingReviewAvatar(true);
    try {
      const res = await apiService.uploadImage(token, file);
      setReferenceForm((prev) => ({ ...prev, avatarUrl: res.url }));
      showToast("Client avatar uploaded!");
    } catch (err: any) {
      showError("Upload failed: " + err.message);
    } finally {
      setUploadingReviewAvatar(false);
    }
  };

  const [newHobbyInput, setNewHobbyInput] = useState("");

  // Upload Progress & Modal Feedback States
  const [cvUploading, setCvUploading] = useState(false);
  const [cvProgress, setCvProgress] = useState(0);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoProgress, setPhotoProgress] = useState(0);

  // Success Dialog State
  const [successDialog, setSuccessDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
  }>({
    open: false,
    title: "",
    message: "",
  });

  const showToast = (msg: string) => {
    setErrorToast(null);
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const showError = (msg: string) => {
    setToast(null);
    setErrorToast(msg);
    setTimeout(() => setErrorToast(null), 5000);
  };

  const requestConfirm = (
    title: string,
    message: string,
    onConfirm: () => Promise<void> | void
  ) => {
    setConfirmDialog({ open: true, title, message, onConfirm });
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [prof, projs, vnts, blgs, allExps, refs, shws, achs, skls, cfg, msgs] = await Promise.all([
        apiService.getProfile(),
        apiService.getProjects(),
        apiService.getVentures(),
        token ? apiService.getAdminBlogs(token) : apiService.getBlogs(),
        apiService.getExperiences(),
        apiService.getReferences(),
        apiService.getShowcase(),
        apiService.getAchievements(),
        apiService.getSkillGroups(),
        apiService.getSiteConfig(),
        token ? apiService.getMessages(token) : [],
      ]);
      if (prof) setProfile(prof);
      setProjects(projs);
      setVentures(vnts);
      setBlogs(blgs);
      setExperiences((allExps || []).filter((e) => e.type !== "EDUCATION"));
      setEducationList((allExps || []).filter((e) => e.type === "EDUCATION"));
      setReferences(refs);
      setShowcases(shws);
      setAchievements(achs || []);
      setSkillGroups(skls || []);
      if (cfg) setSiteConfig(cfg);
      setMessages(msgs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  // Tab switch resets view mode to list
  const switchTab = (tab: Tab) => {
    setActiveTab(tab);
    setViewMode("list");
    setSearchQuery("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiService.login(email, password);
      localStorage.setItem("admin_token", res.access_token);
      setToken(res.access_token);
      setEmail("");
      setPassword("");
      showToast("Signed in successfully");
    } catch (err: any) {
      showError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken(null);
  };

  // --- VENTURES CRUD ---
  const openNewVentureForm = () => {
    setEditingVentureId(null);
    setVentureForm({
      title: "",
      tagline: "",
      description: "",
      category: "In-House Venture",
      imageUrl: "",
      linkUrl: "",
      linkText: "Visit Venture",
      status: "ACTIVE",
      revenue: "$1.5k/mo",
    });
    setViewMode("create");
  };

  const openEditVentureForm = (v: VentureData) => {
    setEditingVentureId(v.id || null);
    setVentureForm({
      title: v.title,
      tagline: v.tagline || "",
      description: v.description,
      category: v.category || "In-House Venture",
      imageUrl: v.imageUrl || "",
      linkUrl: v.linkUrl,
      linkText: v.linkText || "Visit Venture",
      status: v.status || "ACTIVE",
      revenue: v.revenue || "",
    });
    setViewMode("edit");
  };

  const handleSaveVenture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      if (editingVentureId) {
        await apiService.updateVenture(token, editingVentureId, ventureForm);
        showToast("Venture updated successfully");
      } else {
        await apiService.createVenture(token, ventureForm);
        showToast("Venture added to database");
      }
      setViewMode("list");
      const updated = await apiService.getVentures();
      setVentures(updated);
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleDeleteVenture = (id: string) => {
    if (!token) return;
    requestConfirm("Delete Venture", "Remove this venture from your portfolio?", async () => {
      await apiService.deleteVenture(token, id);
      setVentures((prev) => prev.filter((v) => v.id !== id));
      showToast("Venture removed");
    });
  };

  // --- PROJECT CRUD ---
  const openNewProjectForm = () => {
    setEditingProjectId(null);
    setProjectForm({
      year: "2025",
      title: "",
      subtitle: "",
      description: "",
      technologies: ["Flutter", "Dart"],
      category: "Mobile Application",
      projectType: "App",
      scope: "Client",
      problemSolved: "",
      features: [],
      imageUrl: "",
      githubUrl: "",
      liveUrl: "",
      playStoreUrl: "",
      appStoreUrl: "",
      featured: true,
      order: 0,
    });
    setViewMode("create");
  };

  const openEditProjectForm = (p: ProjectData) => {
    setEditingProjectId(p.id || null);
    setProjectForm({
      year: p.year || "2025",
      title: p.title,
      subtitle: p.subtitle || "",
      description: p.description,
      technologies: p.technologies || [],
      category: p.category || "Mobile Application",
      projectType: p.projectType || (p.category?.toLowerCase().includes("web") ? "Web" : "App"),
      scope: p.scope || "Client",
      problemSolved: p.problemSolved || "",
      features: p.features || [],
      imageUrl: p.imageUrl || "",
      images: p.images || [],
      githubUrl: p.githubUrl || "",
      liveUrl: p.liveUrl || "",
      playStoreUrl: p.playStoreUrl || "",
      appStoreUrl: p.appStoreUrl || "",
      featured: p.featured ?? true,
      order: p.order ?? 0,
    });
    setViewMode("edit");
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      if (editingProjectId) {
        await apiService.updateProject(token, editingProjectId, projectForm);
        showToast("Project updated successfully");
      } else {
        await apiService.createProject(token, projectForm);
        showToast("Project saved successfully");
      }
      setViewMode("list");
      const updated = await apiService.getProjects();
      setProjects(updated);
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleDeleteProject = (id: string) => {
    if (!token) return;
    requestConfirm("Delete Project", "Are you sure you want to delete this project?", async () => {
      await apiService.deleteProject(token, id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      showToast("Project deleted");
    });
  };

  // --- BLOG CRUD ---
  const openNewBlogForm = () => {
    setEditingBlogId(null);
    setBlogForm({
      title: "",
      excerpt: "",
      content: "",
      coverImage: "",
      youtubeUrl: "",
      tags: ["Flutter", "Engineering"],
      published: true,
      readingTime: "5 min read",
    });
    setBlogTagsInput("Flutter, Engineering");
    setViewMode("create");
  };

  const openEditBlogForm = (b: BlogData) => {
    setEditingBlogId(b.id || null);
    setBlogForm({
      title: b.title,
      excerpt: b.excerpt,
      content: b.content,
      coverImage: b.coverImage || "",
      youtubeUrl: b.youtubeUrl || "",
      tags: b.tags || [],
      published: b.published ?? true,
      readingTime: b.readingTime || "5 min read",
    });
    setBlogTagsInput((b.tags || []).join(", "));
    setViewMode("edit");
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      const tags = blogTagsInput.split(",").map((t) => t.trim()).filter(Boolean);
      if (editingBlogId) {
        await apiService.updateBlog(token, editingBlogId, { ...blogForm, tags });
        showToast("Article updated successfully");
      } else {
        await apiService.createBlog(token, { ...blogForm, tags });
        showToast("Article published successfully");
      }
      setViewMode("list");
      const updated = await apiService.getAdminBlogs(token);
      setBlogs(updated);
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleDeleteBlog = (id: string) => {
    if (!token) return;
    requestConfirm("Delete Article", "Are you sure you want to remove this article?", async () => {
      await apiService.deleteBlog(token, id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
      showToast("Article removed");
    });
  };

  // --- ACHIEVEMENTS / CERTIFICATES CRUD ---
  const openNewAchievementForm = () => {
    setEditingAchievementId(null);
    setAchievementForm({
      title: "",
      issuer: "",
      date: String(new Date().getFullYear()),
      credentialId: "",
      credentialUrl: "",
      certificateImage: "",
      category: "Certification",
      description: "",
    });
    setViewMode("create");
  };

  const openEditAchievementForm = (a: AchievementData) => {
    setEditingAchievementId(a.id || null);
    setAchievementForm({
      title: a.title,
      issuer: a.issuer,
      date: a.date,
      credentialId: a.credentialId || "",
      credentialUrl: a.credentialUrl || "",
      certificateImage: a.certificateImage || "",
      category: a.category || "Certification",
      description: a.description,
    });
    setViewMode("edit");
  };

  const handleSaveAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      if (editingAchievementId) {
        await apiService.updateAchievement(token, editingAchievementId, achievementForm);
        showToast("Certificate / achievement updated");
      } else {
        await apiService.createAchievement(token, achievementForm);
        showToast("Certificate / achievement published");
      }
      setViewMode("list");
      const updated = await apiService.getAchievements();
      setAchievements(updated);
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleDeleteAchievement = (id: string) => {
    if (!token) return;
    requestConfirm("Delete Certificate", "Remove this certificate or achievement?", async () => {
      await apiService.deleteAchievement(token, id);
      setAchievements((prev) => prev.filter((a) => a.id !== id));
      showToast("Achievement removed");
    });
  };

  // --- SITE CONFIG & SKILLS SAVE ---
  const handleSaveSiteConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.updateSiteConfig(siteConfig, token || undefined);
      setSuccessDialog({
        open: true,
        title: "Site Settings Saved!",
        message: "Hero metrics, metadata strip, section titles, and footer CTA are now updated live.",
      });
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleSaveSkillGroups = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.saveSkillGroups(skillGroups, token || undefined);
      showToast("Skills matrix saved & synced live");
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  // --- COMPANY / EXPERIENCE CRUD ---
  const openNewCompanyForm = () => {
    setEditingExperienceId(null);
    setCompanyForm({ role: "", company: "", location: "", period: "", details: [], type: "EXPERIENCE" });
    setCompanyDetailsInput("");
    setViewMode("create");
  };

  const openEditCompanyForm = (exp: ExperienceData) => {
    setEditingExperienceId(exp.id || null);
    setCompanyForm({
      role: exp.role,
      company: exp.company,
      location: exp.location || "",
      period: exp.period,
      details: exp.details || [],
      type: exp.type === "FREELANCE" ? "FREELANCE" : "EXPERIENCE",
    });
    setCompanyDetailsInput((exp.details || []).join("\n"));
    setViewMode("edit");
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      const details = companyDetailsInput.split("\n").map((d) => d.trim()).filter(Boolean);
      const payload: ExperienceData = {
        ...companyForm,
        details,
        type: companyForm.type === "FREELANCE" ? "FREELANCE" : "EXPERIENCE",
      };
      if (editingExperienceId) {
        await apiService.updateExperience(token, editingExperienceId, payload);
        showToast("Experience updated");
      } else {
        await apiService.createExperience(token, payload);
        showToast("Experience saved");
      }
      setViewMode("list");
      const updatedAll = await apiService.getExperiences();
      setExperiences((updatedAll || []).filter((ex) => ex.type !== "EDUCATION"));
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleDeleteExperience = (id: string) => {
    if (!token) return;
    requestConfirm("Delete Entry", "Remove this career or education entry?", async () => {
      await apiService.deleteExperience(token, id);
      setExperiences((prev) => prev.filter((e) => e.id !== id));
      setEducationList((prev) => prev.filter((e) => e.id !== id));
      showToast("Entry removed");
    });
  };

  // --- EDUCATION CRUD ---
  const openNewEducationForm = () => {
    setEditingEducationId(null);
    setEducationForm({
      role: "B.Sc. in Computer Science & Engineering",
      company: "",
      location: "",
      period: "",
      details: [],
      type: "EDUCATION",
    });
    setViewMode("create");
  };

  const openEditEducationForm = (edu: ExperienceData) => {
    setEditingEducationId(edu.id || null);
    setEducationForm({
      role: edu.role,
      company: edu.company,
      location: edu.location || "",
      period: edu.period,
      details: edu.details || [],
      type: "EDUCATION",
    });
    setViewMode("edit");
  };

  const handleSaveEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      if (editingEducationId) {
        await apiService.updateExperience(token, editingEducationId, {
          ...educationForm,
          type: "EDUCATION",
          details: educationForm.details || [],
        });
        showToast("Education record updated");
      } else {
        await apiService.createExperience(token, {
          ...educationForm,
          type: "EDUCATION",
          details: educationForm.details || [],
        });
        showToast("Education record saved");
      }
      setSuccessDialog({
        open: true,
        title: editingEducationId ? "Degree Updated!" : "Degree Added Successfully!",
        message: "Your academic qualification has been saved and is now live on your portfolio.",
      });
      setViewMode("list");
      const updated = await apiService.getExperiences("EDUCATION");
      setEducationList(updated);
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  // --- SHOWCASE (VIDEO DEMOS) CRUD ---
  const openNewShowcaseForm = () => {
    setEditingShowcaseId(null);
    setShowcaseForm({
      title: "",
      description: "",
      youtubeUrl: "",
      videoFile: "",
      thumbnail: "",
      category: "Product Demo",
    });
    setViewMode("create");
  };

  const openEditShowcaseForm = (s: ShowcaseVideoData) => {
    setEditingShowcaseId(s.id || null);
    setShowcaseForm({
      title: s.title,
      description: s.description || "",
      youtubeUrl: s.youtubeUrl || "",
      videoFile: s.videoFile || "",
      thumbnail: s.thumbnail || "",
      category: s.category || "Product Demo",
      order: s.order || 0,
    });
    setViewMode("edit");
  };

  const handleSaveShowcase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      if (editingShowcaseId) {
        await apiService.updateShowcase(token, editingShowcaseId, showcaseForm);
        showToast("Showcase video updated successfully");
      } else {
        await apiService.createShowcase(token, showcaseForm);
        showToast("Showcase video added");
      }
      setViewMode("list");
      const updated = await apiService.getShowcase();
      setShowcases(updated);
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleDeleteShowcase = (id: string) => {
    if (!token) return;
    requestConfirm("Delete Showcase", "Delete this showcase item?", async () => {
      await apiService.deleteShowcase(token, id);
      setShowcases((prev) => prev.filter((s) => s.id !== id));
      showToast("Showcase video removed");
    });
  };

  // --- CLIENT REVIEWS / REFERENCES CRUD ---
  const openNewReferenceForm = () => {
    setEditingReferenceId(null);
    setReferenceForm({
      name: "",
      role: "",
      company: "",
      email: "",
      phone: "",
      feedback: "",
      avatarUrl: "",
      rating: 5,
      videoUrl: "",
      videoType: "YOUTUBE",
    });
    setViewMode("create");
  };

  const openEditReferenceForm = (r: ReferenceData) => {
    setEditingReferenceId(r.id || null);
    setReferenceForm({
      name: r.name,
      role: r.role,
      company: r.company,
      email: r.email || "",
      phone: r.phone || "",
      feedback: r.feedback || "",
      avatarUrl: r.avatarUrl || "",
      rating: r.rating || 5,
      videoUrl: r.videoUrl || "",
      videoType: r.videoType || "YOUTUBE",
    });
    setViewMode("edit");
  };

  const handleSaveReference = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      if (editingReferenceId) {
        await apiService.updateReference(token, editingReferenceId, referenceForm);
        showToast("Review updated successfully");
      } else {
        await apiService.createReference(token, referenceForm);
        showToast("Client review saved");
      }
      setViewMode("list");
      const updated = await apiService.getReferences();
      setReferences(updated);
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const handleDeleteReference = (id: string) => {
    if (!token) return;
    requestConfirm("Delete Review", "Remove this client review?", async () => {
      await apiService.deleteReference(token, id);
      setReferences((prev) => prev.filter((r) => r.id !== id));
      showToast("Review removed");
    });
  };

  // --- HOBBIES ---
  const handleAddHobby = async () => {
    if (!newHobbyInput.trim() || !token) return;
    const updated = [...(profile.hobbies || []), newHobbyInput.trim()];
    setProfile({ ...profile, hobbies: updated });
    setNewHobbyInput("");
    await apiService.updateProfile(token, { hobbies: updated });
    showToast("Hobby saved");
  };

  const handleRemoveHobby = async (hobby: string) => {
    if (!token) return;
    const updated = (profile.hobbies || []).filter((h) => h !== hobby);
    setProfile({ ...profile, hobbies: updated });
    await apiService.updateProfile(token, { hobbies: updated });
    showToast("Hobby removed");
  };

  // --- PROFILE & SOCIAL LINKS ---
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      await apiService.updateProfile(token, profile);
      setSuccessDialog({
        open: true,
        title: "Saved Successfully!",
        message: "Your profile information, bio, CV, and social links have been updated and are live.",
      });
      showToast("Profile & Links saved");
    } catch (err: any) {
      showError("Error: " + err.message);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  // --- MESSAGES ---
  const handleDeleteMessage = async (id: string) => {
    if (!token) return;
    await apiService.deleteMessage(token, id);
    setMessages(messages.filter((m) => m.id !== id));
    showToast("Message deleted");
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#121518] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans text-zinc-100">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="flex justify-center items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#b4c6ff] flex items-center justify-center text-[#10141c] font-black text-2xl">
              R
            </div>
            <span className="display-title text-2xl font-bold tracking-tight text-zinc-50">
              RakibulHR.Studio
            </span>
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-zinc-50">
            Admin Authentication
          </h2>
          <p className="mt-2 text-center text-sm text-zinc-400">
            Full-Control Portfolio CMS
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-[#181c22] py-8 px-6 rounded-2xl sm:px-10 border border-white/[0.08]">
            {errorToast && (
              <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-950/40 px-4 py-2.5 text-xs font-medium text-rose-300">
                {errorToast}
              </div>
            )}
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-mono font-bold tracking-wider uppercase text-zinc-400">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rakibulhr.dev"
                  className="mt-1.5 block w-full rounded-xl bg-[#121518] border border-white/10 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-[#b4c6ff] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold tracking-wider uppercase text-zinc-400">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="mt-1.5 block w-full rounded-xl bg-[#121518] border border-white/10 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-[#b4c6ff] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 rounded-full text-sm font-semibold text-[#10141c] bg-[#b4c6ff] hover:bg-[#c8d6ff] focus:outline-none transition-colors disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Sign in to Dashboard"}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full text-center text-xs text-zinc-400 hover:text-zinc-200 font-medium"
              >
                ← Back to Public Website
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-[#121518] flex text-zinc-100 font-sans antialiased selection:bg-[#b4c6ff]/30">
      {/* Sidebar Navigation (Fixed height, menu scrolls internally only if needed) */}
      <aside className="h-screen w-64 bg-[#181c22] border-r border-white/[0.08] flex flex-col justify-between shrink-0 z-20 overflow-hidden">
        <div className="flex flex-col flex-1 min-h-0">
          {/* Brand Header */}
          <div className="h-20 shrink-0 flex items-center justify-between px-6 border-b border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#b4c6ff] flex items-center justify-center text-[#10141c] font-black text-lg">
                R
              </div>
              <div>
                <span className="font-bold text-zinc-50 text-base tracking-tight block">RakibulHR</span>
                <span className="text-[10px] font-mono text-[#b4c6ff] block -mt-0.5">Control Studio</span>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-400" title="Synced" />
          </div>

          {/* Navigation Links */}
          <div className="flex-1 overflow-y-auto p-4 space-y-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-500 px-3.5 mb-2 block">
              Menu
            </span>
            {[
              { id: "companies", label: "Career Arc", icon: Briefcase },
              { id: "education", label: "Education", icon: GraduationCap },
              { id: "projects", label: "Projects", icon: FolderGit2 },
              { id: "achievements", label: "Achievements", icon: Award },
              { id: "links", label: "Profile & Links", icon: Globe },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => switchTab(item.id as Tab)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? "bg-[#b4c6ff] text-[#10141c] font-semibold"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                  }`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar Bottom Controls */}
        <div className="p-4 border-t border-white/[0.08] space-y-2">
          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold text-zinc-100 bg-white/[0.06] hover:bg-white/[0.1] rounded-xl transition-all"
          >
            <ArrowUpRight size={14} className="text-[#b4c6ff]" /> View Live Website
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-rose-400 hover:bg-rose-950/30 rounded-xl transition-colors"
          >
            <LogOut size={14} /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Panel Content Area (Top bar fixed, only content scrolls) */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header Navbar */}
        <header className="h-20 shrink-0 bg-[#181c22]/95 backdrop-blur-md border-b border-white/[0.08] flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-3">
            {viewMode !== "list" && activeTab !== "dashboard" && activeTab !== "links" && activeTab !== "hobbies" && activeTab !== "site" && activeTab !== "skills" && (
              <button
                onClick={() => setViewMode("list")}
                className="flex items-center gap-1.5 text-xs font-bold text-[#b4c6ff] hover:text-zinc-100 mr-2 py-1.5 px-3 rounded-lg bg-[#b4c6ff]/10 border border-[#b4c6ff]/30"
              >
                <ArrowLeft size={14} /> Back to List
              </button>
            )}
            <h1 className="text-xl font-bold text-zinc-50 capitalize tracking-tight">
              {viewMode === "create"
                ? `Create New ${activeTab.slice(0, -1)}`
                : viewMode === "edit"
                ? `Edit ${activeTab.slice(0, -1)}`
                : activeTab}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {toast && (
              <div className="flex items-center gap-2 px-3.5 py-1.5 bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-bold">
                <CheckCircle2 size={15} />
                <span>{toast}</span>
              </div>
            )}
            {errorToast && (
              <div className="flex items-center gap-2 px-3.5 py-1.5 bg-rose-950/80 border border-rose-500/40 text-rose-300 rounded-xl text-xs font-bold">
                <X size={15} />
                <span>{errorToast}</span>
              </div>
            )}
            <div className="flex items-center gap-3 border-l border-white/[0.08] pl-4">
              <div className="w-9 h-9 rounded-full bg-[#b4c6ff] text-[#10141c] flex items-center justify-center text-xs font-black">
                RH
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-50">Rakibul Hasan</p>
                <p className="text-[10px] text-[#b4c6ff] font-mono">Super Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content Body Container */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-8 space-y-8 max-w-7xl mx-auto w-full">
          {/* Shimmer / Circular Loader while initial data loads */}
          {initialLoading ? (
            <div className="space-y-6 animate-pulse">
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <Loader2 size={18} className="animate-spin text-[#b4c6ff]" />
                <span className="font-mono text-xs uppercase tracking-wider">Loading data...</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-32 rounded-2xl bg-[#181c22] border border-white/[0.06]" />
                ))}
              </div>
              <div className="h-64 rounded-2xl bg-[#181c22] border border-white/[0.06]" />
            </div>
          ) : null}

          {/* TAB 3: PROJECTS */}
          {!initialLoading && activeTab === "projects" && (
            <div className="space-y-6">
              {viewMode === "list" ? (
                <>
                  {/* Top Header with Add Button */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f172a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
                    <div>
                      <h3 className="text-lg font-black text-white tracking-tight">Portfolio Projects</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Manage case studies, store links, and technology stacks</p>
                    </div>
                    <button
                      onClick={openNewProjectForm}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-cyan-400/20"
                    >
                      <Plus size={16} /> Add New Project
                    </button>
                  </div>

                  {/* List / Table of Projects */}
                  <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#131d33] border-b border-slate-800 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                          <th className="py-4 px-6">Project Title</th>
                          <th className="py-4 px-6">Category</th>
                          <th className="py-4 px-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-xs">
                        {projects.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="py-12 text-center text-slate-500">
                              No projects found. Click "Add New Project" above to create one.
                            </td>
                          </tr>
                        ) : (
                          projects.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                              <td className="py-4 px-6">
                                <span className="font-extrabold text-white text-sm block">{p.title}</span>
                              </td>
                              <td className="py-4 px-6">
                                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-cyan-300 font-mono text-[11px] font-semibold">
                                  {p.category}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => openEditProjectForm(p)}
                                    className="p-2 text-slate-400 hover:text-cyan-300 hover:bg-slate-800 rounded-lg transition-colors"
                                    title="Edit Project"
                                  >
                                    <Edit2 size={16} />
                                  </button>
                                  <button
                                    onClick={() => p.id && handleDeleteProject(p.id)}
                                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors"
                                    title="Delete Project"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                /* CREATE / EDIT PROJECT FULL SCREEN VIEW */
                <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-8 shadow-2xl space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-5">
                    <div>
                      <h3 className="text-xl font-black text-white">
                        {editingProjectId ? "Edit Project Details" : "Create New Project"}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">Configure project titles, technology tags, and marketplace URLs</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <form onSubmit={handleSaveProject} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      <div className="lg:col-span-2">
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          Project Title *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Evacado - Envato Sales Master"
                          value={projectForm.title}
                          onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          Impact Metric / Highlight
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 95% shared code or 20k+ users"
                          value={projectForm.subtitle || ""}
                          onChange={(e) => setProjectForm({ ...projectForm, subtitle: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          Year
                        </label>
                        <input
                          type="text"
                          placeholder="2025"
                          value={projectForm.year || ""}
                          onChange={(e) => setProjectForm({ ...projectForm, year: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          Project Type *
                        </label>
                        <select
                          value={projectForm.projectType || "App"}
                          onChange={(e) => setProjectForm({ ...projectForm, projectType: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        >
                          <option value="App">App</option>
                          <option value="Web">Web</option>
                          <option value="Both">Both (App &amp; Web)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          Made For / Scope *
                        </label>
                        <select
                          value={projectForm.scope || "Client"}
                          onChange={(e) => setProjectForm({ ...projectForm, scope: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        >
                          <option value="Client">Client</option>
                          <option value="Office">Office</option>
                          <option value="Personal">Personal</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          Priority (1 = Top)
                        </label>
                        <input
                          type="number"
                          min={0}
                          placeholder="e.g. 1 (0 = default)"
                          value={projectForm.order ?? 0}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              order: Math.max(0, parseInt(e.target.value || "0", 10) || 0),
                            })
                          }
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                        Description *
                      </label>
                      <textarea
                        required
                        rows={5}
                        placeholder="Describe the project, problem solved, key features, and architecture..."
                        value={projectForm.description}
                        onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                        className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    {/* Tech Selector */}
                    <div>
                      <TechSelector
                        selected={projectForm.technologies}
                        onChange={(techs) => setProjectForm({ ...projectForm, technologies: techs })}
                      />
                    </div>

                    {/* Media Uploads: 1 Cover Image + Multiple Screenshots */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* 1 Cover Image */}
                      <div className="p-5 rounded-2xl bg-[#090d16] border border-slate-800 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <label className="block text-xs font-mono font-bold text-slate-300 uppercase">
                              Cover Image (1)
                            </label>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Main card thumbnail
                            </p>
                          </div>
                          {projectForm.imageUrl && (
                            <button
                              type="button"
                              onClick={() => setProjectForm({ ...projectForm, imageUrl: "" })}
                              className="text-[10px] font-mono font-bold text-rose-400 hover:underline"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        {projectForm.imageUrl ? (
                          <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-700 bg-[#0d1322]">
                            <img
                              src={projectForm.imageUrl}
                              alt="Cover preview"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <label
                            htmlFor="project-cover-upload"
                            className="cursor-pointer border border-dashed border-slate-700 hover:border-cyan-400/60 rounded-xl p-6 flex flex-col items-center justify-center text-center bg-[#0d1322]/50 transition-colors gap-2"
                          >
                            <div className="p-3 rounded-full bg-cyan-950/40 text-cyan-400 border border-cyan-800/60">
                              {uploadingImage ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
                            </div>
                            <span className="text-xs font-bold text-white">
                              {uploadingImage ? "Uploading..." : "Upload Cover Image"}
                            </span>
                            <span className="text-[10px] text-slate-500">PNG, JPG, WEBP up to 10MB</span>
                          </label>
                        )}
                        <input
                          type="file"
                          id="project-cover-upload"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </div>

                      {/* Multiple Screenshots */}
                      <div className="p-5 rounded-2xl bg-[#090d16] border border-slate-800 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <label className="block text-xs font-mono font-bold text-slate-300 uppercase">
                              Screenshots (Multiple)
                            </label>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Upload app or web screenshots
                            </p>
                          </div>
                          <label
                            htmlFor="project-screenshots-upload"
                            className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-[11px] font-bold transition-colors"
                          >
                            {uploadingScreenshots ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                            <span>{uploadingScreenshots ? "Uploading..." : "Add"}</span>
                          </label>
                        </div>

                        <input
                          type="file"
                          id="project-screenshots-upload"
                          accept="image/*"
                          multiple
                          onChange={handleScreenshotsUpload}
                          className="hidden"
                        />

                        {(projectForm.images || []).length > 0 ? (
                          <div className="grid grid-cols-3 gap-2">
                            {(projectForm.images || []).map((imgUrl, idx) => (
                              <div key={idx} className="relative group aspect-video rounded-lg overflow-hidden border border-slate-700 bg-[#0d1322]">
                                <img src={imgUrl} alt={`Screenshot ${idx + 1}`} className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setProjectForm((prev) => ({
                                      ...prev,
                                      images: (prev.images || []).filter((_, i) => i !== idx),
                                    }))
                                  }
                                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 text-white hover:bg-rose-600 flex items-center justify-center text-xs leading-none"
                                  aria-label="Remove screenshot"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <label
                            htmlFor="project-screenshots-upload"
                            className="cursor-pointer border border-dashed border-slate-700 hover:border-cyan-400/60 rounded-xl p-6 flex flex-col items-center justify-center text-center bg-[#0d1322]/50 transition-colors gap-2"
                          >
                            <div className="p-3 rounded-full bg-cyan-950/40 text-cyan-400 border border-cyan-800/60">
                              {uploadingScreenshots ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
                            </div>
                            <span className="text-xs font-bold text-white">
                              {uploadingScreenshots ? "Uploading..." : "Upload Screenshots"}
                            </span>
                            <span className="text-[10px] text-slate-500">Select one or more images</span>
                          </label>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          GitHub Repository URL
                        </label>
                        <input
                          type="text"
                          placeholder="https://github.com/..."
                          value={projectForm.githubUrl || ""}
                          onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          Google Play Store URL
                        </label>
                        <input
                          type="text"
                          placeholder="https://play.google.com/..."
                          value={projectForm.playStoreUrl || ""}
                          onChange={(e) => setProjectForm({ ...projectForm, playStoreUrl: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          Live / Apple App Store URL
                        </label>
                        <input
                          type="text"
                          placeholder="https://..."
                          value={projectForm.liveUrl || ""}
                          onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-7 py-3 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-cyan-400/20"
                      >
                        {editingProjectId ? "Save Changes" : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("list")}
                        className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB: SHOWCASE VIDEOS (LAUNCH ARCHIVE) */}
          {activeTab === "showcase" && (
            <div className="space-y-6">
              {viewMode === "list" ? (
                <>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f172a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
                    <div>
                      <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                        <Video className="text-cyan-400" size={20} />
                        Launch Archive & Showcase Demos
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Manage project walkthroughs, YouTube product videos, and uploaded device MP4 clips
                      </p>
                    </div>
                    <button
                      onClick={openNewShowcaseForm}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-cyan-400/20"
                    >
                      <Plus size={16} /> Add Showcase Video
                    </button>
                  </div>

                  {/* List / Table of Showcase Videos */}
                  <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#131d33] border-b border-slate-800 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                          <th className="py-4 px-6">Video / Title</th>
                          <th className="py-4 px-6">Category</th>
                          <th className="py-4 px-6">Source Type</th>
                          <th className="py-4 px-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-xs">
                        {showcases.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-12 text-center text-slate-500">
                              No showcase videos found. Click "Add Showcase Video" to add one.
                            </td>
                          </tr>
                        ) : (
                          showcases.map((s) => (
                            <tr key={s.id} className="hover:bg-slate-800/30 transition-colors">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  {s.thumbnail ? (
                                    <img
                                      src={s.thumbnail}
                                      alt={s.title}
                                      className="w-12 h-8 rounded-lg object-cover border border-slate-700 bg-slate-900 shrink-0"
                                    />
                                  ) : (
                                    <div className="w-12 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-300 shrink-0">
                                      <Video size={16} />
                                    </div>
                                  )}
                                  <div>
                                    <span className="font-extrabold text-white text-sm block">{s.title}</span>
                                    <span className="text-slate-400 text-xs block line-clamp-1">{s.description}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-6">
                                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-cyan-300 font-mono text-[11px]">
                                  {s.category || "Demo"}
                                </span>
                              </td>
                              <td className="py-4 px-6">
                                {s.videoFile ? (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20">
                                    Device Upload (MP4)
                                  </span>
                                ) : (
                                  <a
                                    href={s.youtubeUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-rose-400 hover:underline flex items-center gap-1 font-mono text-xs"
                                  >
                                    YouTube Link <ExternalLink size={12} />
                                  </a>
                                )}
                              </td>
                              <td className="py-4 px-6 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => openEditShowcaseForm(s)}
                                    className="p-2 text-slate-400 hover:text-cyan-300 hover:bg-slate-800 rounded-lg transition-colors"
                                    title="Edit Video"
                                  >
                                    <Edit2 size={16} />
                                  </button>
                                  <button
                                    onClick={() => s.id && handleDeleteShowcase(s.id)}
                                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors"
                                    title="Delete Video"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                /* CREATE / EDIT SHOWCASE VIDEO */
                <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-8 shadow-2xl space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-5">
                    <div>
                      <h3 className="text-xl font-black text-white flex items-center gap-2">
                        <Video className="text-cyan-400" size={22} />
                        {editingShowcaseId ? "Edit Showcase Video" : "Add Showcase Video"}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Add project title, category, and attach a YouTube link or upload directly from device
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <form onSubmit={handleSaveShowcase} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          Project / Video Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={showcaseForm.title}
                          onChange={(e) => setShowcaseForm({ ...showcaseForm, title: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                          placeholder="e.g. jahkno Radio App Demo, FitPulse Walkthrough"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          Category / Tag
                        </label>
                        <input
                          type="text"
                          value={showcaseForm.category || "Product Demo"}
                          onChange={(e) => setShowcaseForm({ ...showcaseForm, category: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                          placeholder="e.g. Mobile Demo, Clean Architecture"
                        />
                      </div>
                    </div>

                    {/* YouTube URL or Direct Upload */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          YouTube URL or ID
                        </label>
                        <input
                          type="text"
                          value={showcaseForm.youtubeUrl || ""}
                          onChange={(e) => setShowcaseForm({ ...showcaseForm, youtubeUrl: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                          placeholder="https://www.youtube.com/watch?v=... or AgC_Wq7aWYU"
                        />
                      </div>

                      {/* Device Video Upload */}
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                          OR Upload Video From Device (MP4/WebM)
                        </label>
                        <div className="flex items-center gap-3">
                          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors border border-slate-700">
                            {uploadingShowcaseVideo ? (
                              <>
                                <Loader2 size={16} className="animate-spin text-cyan-400" />
                                Uploading Video...
                              </>
                            ) : (
                              <>
                                <Upload size={16} className="text-cyan-400" />
                                Select Video File
                              </>
                            )}
                            <input
                              type="file"
                              accept="video/*"
                              disabled={uploadingShowcaseVideo}
                              onChange={handleShowcaseVideoUpload}
                              className="hidden"
                            />
                          </label>
                          {showcaseForm.videoFile && (
                            <span className="text-xs font-mono text-emerald-400 truncate max-w-xs">
                              Video Ready!
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                        Description / Walkthrough Summary
                      </label>
                      <textarea
                        rows={3}
                        value={showcaseForm.description || ""}
                        onChange={(e) => setShowcaseForm({ ...showcaseForm, description: e.target.value })}
                        className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        placeholder="Brief overview of features demonstrated in this video..."
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-7 py-3 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-cyan-400/20"
                      >
                        {editingShowcaseId ? "Save Changes" : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("list")}
                        className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: COMPANIES */}
          {activeTab === "companies" && (
            <div className="space-y-6">
              {viewMode === "list" ? (
                <>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f172a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
                    <div>
                      <h3 className="text-lg font-black text-white tracking-tight">Work Experience & Companies</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Past and current organizational roles</p>
                    </div>
                    <button
                      onClick={openNewCompanyForm}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-cyan-400/20"
                    >
                      <Plus size={16} /> Add Experience
                    </button>
                  </div>

                  <div className="space-y-3">
                    {experiences.length === 0 ? (
                      <div className="bg-[#0f172a] border border-slate-800/80 p-12 text-center text-slate-500 rounded-2xl">
                        No work experience added yet.
                      </div>
                    ) : (
                      experiences.map((exp) => (
                        <div key={exp.id} className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-5 flex justify-between items-center shadow-xl">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-extrabold text-white text-base">
                                {exp.role} <span className="text-cyan-400 font-normal">at {exp.company}</span>
                              </h4>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-800 text-slate-300">
                                {exp.type === "FREELANCE" ? "Consulting" : "Full-Time"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 font-mono mt-0.5">{exp.period}{exp.location ? ` • ${exp.location}` : ""}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditCompanyForm(exp)}
                              className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-cyan-950/30 rounded-lg transition-colors"
                              title="Edit experience"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => exp.id && handleDeleteExperience(exp.id)}
                              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors"
                              title="Delete experience"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-8 shadow-2xl space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-5">
                    <div>
                      <h3 className="text-xl font-black text-white">
                        {editingExperienceId ? "Edit Work Experience" : "Add Work Experience"}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">Specify role responsibilities, employment type, and timeline duration</p>
                    </div>
                    <button onClick={() => setViewMode("list")} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800">
                      <X size={20} />
                    </button>
                  </div>

                  <form onSubmit={handleSaveCompany} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Role / Title *</label>
                        <input
                          type="text"
                          required
                          placeholder="Lead Mobile Engineer"
                          value={companyForm.role}
                          onChange={(e) => setCompanyForm({ ...companyForm, role: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Company Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Bponi Technologies"
                          value={companyForm.company}
                          onChange={(e) => setCompanyForm({ ...companyForm, company: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Track Type *</label>
                        <select
                          value={companyForm.type}
                          onChange={(e) => setCompanyForm({ ...companyForm, type: e.target.value as "EXPERIENCE" | "FREELANCE" })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        >
                          <option value="EXPERIENCE">Full-Time Role</option>
                          <option value="FREELANCE">Consulting / Freelance</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Period *</label>
                        <input
                          type="text"
                          required
                          placeholder="2023 - Present"
                          value={companyForm.period}
                          onChange={(e) => setCompanyForm({ ...companyForm, period: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Location</label>
                        <input
                          type="text"
                          placeholder="Dhaka, Bangladesh"
                          value={companyForm.location || ""}
                          onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                        Key Responsibilities (One line each)
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Architected mobile apps using Bloc&#10;Integrated REST API and payment gateways"
                        value={companyDetailsInput}
                        onChange={(e) => setCompanyDetailsInput(e.target.value)}
                        className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 font-mono"
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-7 py-3 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-cyan-400/20"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("list")}
                        className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: EDUCATION */}
          {activeTab === "education" && (
            <div className="space-y-6">
              {viewMode === "list" ? (
                <>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f172a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
                    <div>
                      <h3 className="text-lg font-black text-white tracking-tight">Education & Degrees</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Academic qualifications and certifications</p>
                    </div>
                    <button
                      onClick={openNewEducationForm}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-cyan-400/20"
                    >
                      <Plus size={16} /> Add Degree
                    </button>
                  </div>

                  <div className="space-y-3">
                    {educationList.length === 0 ? (
                      <div className="bg-[#0f172a] border border-slate-800/80 p-12 text-center text-slate-500 rounded-2xl">
                        No education records found.
                      </div>
                    ) : (
                      educationList.map((edu) => (
                        <div key={edu.id} className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-5 flex justify-between items-center shadow-xl">
                          <div>
                            <h4 className="font-extrabold text-white text-base">{edu.role}</h4>
                            <p className="text-xs text-slate-400 font-mono mt-0.5">{edu.company} ({edu.period})</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditEducationForm(edu)}
                              className="text-slate-400 hover:text-cyan-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                              title="Edit Degree"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => edu.id && handleDeleteExperience(edu.id)}
                              className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-950/30 transition-colors"
                              title="Delete Degree"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-8 shadow-2xl space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-5">
                    <div>
                      <h3 className="text-xl font-black text-white">Add Academic Qualification</h3>
                      <p className="text-xs text-slate-400 mt-1">Specify degree and institution name</p>
                    </div>
                    <button onClick={() => setViewMode("list")} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800">
                      <X size={20} />
                    </button>
                  </div>

                  <form onSubmit={handleSaveEducation} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Degree / Program *</label>
                        <input
                          type="text"
                          required
                          value={educationForm.role}
                          onChange={(e) => setEducationForm({ ...educationForm, role: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">University / Institution *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. University of Dhaka"
                          value={educationForm.company}
                          onChange={(e) => setEducationForm({ ...educationForm, company: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Passing Year / Period *</label>
                        <input
                          type="text"
                          required
                          placeholder="2019 - 2023"
                          value={educationForm.period}
                          onChange={(e) => setEducationForm({ ...educationForm, period: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Location</label>
                        <input
                          type="text"
                          placeholder="Dhaka, Bangladesh"
                          value={educationForm.location || ""}
                          onChange={(e) => setEducationForm({ ...educationForm, location: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-7 py-3 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-cyan-400/20"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("list")}
                        className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB 8: PROFILE & SOCIAL LINKS */}
          {activeTab === "links" && (
            <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-8 shadow-xl space-y-6">
              <div>
                <h3 className="text-lg font-black text-white">Profile, Bio & Social Links</h3>
                <p className="text-xs text-slate-400 mt-1">Configure your personal brand, bio, and social media presence</p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Full Name</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Professional Title</label>
                    <input
                      type="text"
                      value={profile.title}
                      onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                      className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Headline / Elevator Pitch</label>
                  <input
                    type="text"
                    value={profile.headline}
                    onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                    className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="p-5 rounded-2xl border border-slate-800 bg-[#090d16]/70 space-y-4">
                  <div>
                    <label className="block text-xs font-mono font-bold text-cyan-400 uppercase">Contact Wheel Links</label>
                    <p className="text-[11px] text-slate-400 mt-0.5">These 6 values power the animated circular wheel on the Contact page.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">WhatsApp (e.g. +8801315861003)</label>
                      <input
                        type="text"
                        placeholder="+8801..."
                        value={profile.whatsapp || ""}
                        onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Phone Number</label>
                      <input
                        type="tel"
                        placeholder="+880 1315861003"
                        value={profile.phone || ""}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Email Address</label>
                      <input
                        type="email"
                        placeholder="contact@rakibulhr.dev"
                        value={profile.email || ""}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">LinkedIn URL</label>
                      <input
                        type="url"
                        placeholder="https://www.linkedin.com/in/..."
                        value={profile.linkedinUrl || ""}
                        onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">GitHub URL</label>
                      <input
                        type="url"
                        placeholder="https://github.com/..."
                        value={profile.githubUrl || ""}
                        onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">CodeCanyon URL</label>
                      <input
                        type="url"
                        placeholder="https://codecanyon.net/user/..."
                        value={profile.codecanyonUrl || ""}
                        onChange={(e) => setProfile({ ...profile, codecanyonUrl: e.target.value })}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">Location</label>
                  <input
                    type="text"
                    value={profile.location || ""}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Developer Intro Video (YouTube Link) */}
                <div className="p-5 rounded-2xl border border-slate-800 bg-[#090d16]/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-mono font-bold text-cyan-400 uppercase">Developer Intro Video (YouTube Link)</label>
                      <p className="text-[11px] text-slate-400 mt-0.5">Paste your personal developer introduction speech or demo YouTube video URL</p>
                    </div>
                    {profile.introVideoUrl && (
                      <a
                        href={profile.introVideoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-mono"
                      >
                        <ExternalLink size={12} />
                        Watch Video
                      </a>
                    )}
                  </div>
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                    value={profile.introVideoUrl || ""}
                    onChange={(e) => setProfile({ ...profile, introVideoUrl: e.target.value })}
                    className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* CV / Resume Upload & Direct URL */}
                <div className="p-5 rounded-2xl border border-slate-800 bg-[#090d16]/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-mono font-bold text-cyan-400 uppercase">CV / Resume Document</label>
                      <p className="text-[11px] text-slate-400 mt-0.5">Upload a PDF/Word CV or enter an external document URL</p>
                    </div>
                    {profile.resumeUrl && (
                      <a
                        href={profile.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-mono"
                      >
                        <ExternalLink size={12} />
                        View Current CV
                      </a>
                    )}
                  </div>

                  {/* Animated Progress Bar during upload */}
                  {cvUploading && (
                    <div className="space-y-1.5 p-3 rounded-xl bg-slate-900/90 border border-cyan-500/30">
                      <div className="flex items-center justify-between text-xs font-mono text-cyan-300">
                        <span className="flex items-center gap-1.5">
                          <Loader2 size={13} className="animate-spin text-cyan-400" />
                          Uploading CV to Cloudinary...
                        </span>
                        <span className="font-bold">{cvProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-2 rounded-full transition-all duration-200"
                          style={{ width: `${cvProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="Paste PDF link or upload via button ->"
                      value={profile.resumeUrl || ""}
                      onChange={(e) => setProfile({ ...profile, resumeUrl: e.target.value })}
                      className="flex-1 bg-black/40 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                    <label className={`cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold transition-all shrink-0 ${cvUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                      {cvUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                      <span>{cvUploading ? "Uploading..." : "Upload CV (PDF)"}</span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        disabled={cvUploading}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file || !token) return;
                          setCvUploading(true);
                          setCvProgress(15);
                          const progressTimer = setInterval(() => {
                            setCvProgress((prev) => (prev < 90 ? prev + 12 : prev));
                          }, 180);
                          try {
                            const res = await apiService.uploadFile(token, file);
                            clearInterval(progressTimer);
                            setCvProgress(100);
                            setProfile((prev) => ({ ...prev, resumeUrl: res.url }));
                            setTimeout(() => {
                              setCvUploading(false);
                              setCvProgress(0);
                              setSuccessDialog({
                                open: true,
                                title: "Upload Complete!",
                                message: "Your CV document has been successfully uploaded to cloud storage and linked to your profile.",
                              });
                            }, 400);
                          } catch (err: any) {
                            clearInterval(progressTimer);
                            setCvUploading(false);
                            setCvProgress(0);
                            showError("CV Upload Failed: " + err.message);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Profile Photo / Avatar Upload */}
                <div className="p-5 rounded-2xl border border-slate-800 bg-[#090d16]/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-mono font-bold text-cyan-400 uppercase">Profile Photo / Avatar</label>
                      <p className="text-[11px] text-slate-400 mt-0.5">Upload your headshot image or paste an image URL</p>
                    </div>
                    {profile.avatarUrl && (
                      <img
                        src={profile.avatarUrl}
                        alt="Avatar Preview"
                        className="w-10 h-10 rounded-full object-cover border border-cyan-400"
                      />
                    )}
                  </div>

                  {/* Animated Progress Bar during upload */}
                  {photoUploading && (
                    <div className="space-y-1.5 p-3 rounded-xl bg-slate-900/90 border border-cyan-500/30">
                      <div className="flex items-center justify-between text-xs font-mono text-cyan-300">
                        <span className="flex items-center gap-1.5">
                          <Loader2 size={13} className="animate-spin text-cyan-400" />
                          Uploading image to Cloudinary...
                        </span>
                        <span className="font-bold">{photoProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-cyan-500 to-indigo-400 h-2 rounded-full transition-all duration-200"
                          style={{ width: `${photoProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="Paste image link or upload via button ->"
                      value={profile.avatarUrl || ""}
                      onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })}
                      className="flex-1 bg-black/40 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                    <label className={`cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold transition-all shrink-0 ${photoUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                      {photoUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                      <span>{photoUploading ? "Uploading..." : "Upload Photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={photoUploading}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file || !token) return;
                          setPhotoUploading(true);
                          setPhotoProgress(15);
                          const progressTimer = setInterval(() => {
                            setPhotoProgress((prev) => (prev < 90 ? prev + 12 : prev));
                          }, 180);
                          try {
                            const res = await apiService.uploadFile(token, file);
                            clearInterval(progressTimer);
                            setPhotoProgress(100);
                            setProfile((prev) => ({ ...prev, avatarUrl: res.url }));
                            setTimeout(() => {
                              setPhotoUploading(false);
                              setPhotoProgress(0);
                              setSuccessDialog({
                                open: true,
                                title: "Upload Complete!",
                                message: "Your profile photo has been successfully uploaded to Cloudinary.",
                              });
                            }, 400);
                          } catch (err: any) {
                            clearInterval(progressTimer);
                            setPhotoUploading(false);
                            setPhotoProgress(0);
                            showError("Photo Upload Failed: " + err.message);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-7 py-3 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-cyan-400/20"
                >
                  Save
                </button>
              </form>
            </div>
          )}

          {/* TAB: ACHIEVEMENTS & CERTIFICATES */}
          {activeTab === "achievements" && (
            <div className="space-y-6">
              {viewMode === "list" ? (
                <>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f172a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
                    <div>
                      <h3 className="text-lg font-black text-white tracking-tight">Achievements &amp; Certificates</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Post certificates, honors, awards, and verification details</p>
                    </div>
                    <button
                      onClick={openNewAchievementForm}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-cyan-400/20"
                    >
                      <Plus size={16} /> Add Certificate / Award
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {achievements.length === 0 ? (
                      <div className="sm:col-span-2 lg:col-span-3 bg-[#0f172a] border border-slate-800/80 p-12 text-center text-slate-500 rounded-2xl">
                        No certificates or achievements posted yet.
                      </div>
                    ) : (
                      achievements.map((ach) => (
                        <div
                          key={ach.id}
                          className="bg-[#0f172a] border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xl"
                        >
                          <div className="p-2.5 pb-0">
                            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#090d16] border border-slate-800 flex items-center justify-center">
                              {ach.certificateImage ? (
                                <img
                                  src={ach.certificateImage}
                                  alt={ach.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="flex flex-col items-center gap-1 text-slate-600">
                                  <Award size={28} />
                                  <span className="text-[10px] font-mono uppercase">No Image</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                            <div className="space-y-1">
                              <h4 className="font-extrabold text-white text-sm leading-snug">{ach.title}</h4>
                              <p className="text-xs text-slate-400">{ach.issuer}</p>
                              <p className="text-xs text-slate-400/90 line-clamp-2 pt-0.5">{ach.description}</p>
                            </div>

                            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                              <span className="text-[10px] font-mono uppercase text-slate-400">{ach.date}</span>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => openEditAchievementForm(ach)}
                                  className="p-1.5 text-slate-400 hover:text-cyan-400 hover:bg-cyan-950/30 rounded-lg"
                                  title="Edit"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  onClick={() => ach.id && handleDeleteAchievement(ach.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg"
                                  title="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-5">
                    <div>
                      <h3 className="text-xl font-black text-white">
                        {editingAchievementId ? "Edit Achievement Card" : "Add Achievement Card"}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">Fill in image, title, issuer, description, date, and optional verify link</p>
                    </div>
                    <button onClick={() => setViewMode("list")} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800">
                      <X size={20} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <form onSubmit={handleSaveAchievement} className="lg:col-span-7 space-y-5">
                      {/* 1. Card Image */}
                      <div className="p-4 rounded-2xl bg-[#090d16] border border-slate-800 space-y-3">
                        <label className="block text-xs font-mono font-bold text-cyan-400 uppercase">
                          1. Achievement / Certificate Image
                        </label>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            type="text"
                            placeholder="Paste image URL or upload ->"
                            value={achievementForm.certificateImage || ""}
                            onChange={(e) => setAchievementForm({ ...achievementForm, certificateImage: e.target.value })}
                            className="flex-1 bg-[#0f172a] border border-slate-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                          />
                          <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold shrink-0">
                            {uploadingCertImage ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                            <span>{uploadingCertImage ? "Uploading..." : "Upload Image"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={uploadingCertImage}
                              onChange={handleAchievementImageUpload}
                            />
                          </label>
                        </div>
                      </div>

                      {/* 2. Title & Issuer */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">2. Title *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Google Play Academy Certification"
                            value={achievementForm.title}
                            onChange={(e) => setAchievementForm({ ...achievementForm, title: e.target.value })}
                            className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">3. Issuer / Source *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Google / Intel / Kaler Kontho"
                            value={achievementForm.issuer}
                            onChange={(e) => setAchievementForm({ ...achievementForm, issuer: e.target.value })}
                            className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      {/* 4. Description */}
                      <div>
                        <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">4. Short Description *</label>
                        <textarea
                          rows={3}
                          required
                          placeholder="e.g. Certified by Google Play Academy."
                          value={achievementForm.description}
                          onChange={(e) => setAchievementForm({ ...achievementForm, description: e.target.value })}
                          className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      {/* 5. Date & Verify URL */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">5. Date (Shown Bottom Left) *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. August 2026"
                            value={achievementForm.date}
                            onChange={(e) => setAchievementForm({ ...achievementForm, date: e.target.value })}
                            className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">6. Verify URL (Shown Bottom Right)</label>
                          <input
                            type="url"
                            placeholder="https://www.credential.net/..."
                            value={achievementForm.credentialUrl || ""}
                            onChange={(e) => setAchievementForm({ ...achievementForm, credentialUrl: e.target.value })}
                            className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      {/* Optional Category & ID */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-mono font-bold text-slate-400 mb-1.5 uppercase">Category (Optional)</label>
                          <select
                            value={achievementForm.category || "Certification"}
                            onChange={(e) => setAchievementForm({ ...achievementForm, category: e.target.value })}
                            className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                          >
                            <option value="Certification">Certification</option>
                            <option value="Award">Award</option>
                            <option value="Featured">Featured / Press</option>
                            <option value="Academic Distinction">Academic Distinction</option>
                            <option value="Scholarship">Scholarship</option>
                            <option value="Engineering Milestone">Engineering Milestone</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-mono font-bold text-slate-400 mb-1.5 uppercase">Credential ID (Optional)</label>
                          <input
                            type="text"
                            placeholder="CERT-2025-01"
                            value={achievementForm.credentialId || ""}
                            onChange={(e) => setAchievementForm({ ...achievementForm, credentialId: e.target.value })}
                            className="w-full bg-[#090d16] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-7 py-3 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl text-xs transition-all"
                        >
                          Save Achievement
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode("list")}
                          className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>

                    {/* Live Card Preview */}
                    <div className="lg:col-span-5 space-y-3">
                      <p className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
                        Live Card Preview
                      </p>
                      <div className="rounded-2xl border border-white/[0.08] bg-[#181c22] overflow-hidden flex flex-col shadow-xl">
                        <div className="p-2.5 pb-0">
                          <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#121518] border border-white/[0.06] flex items-center justify-center">
                            {achievementForm.certificateImage ? (
                              <img
                                src={achievementForm.certificateImage}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="flex flex-col items-center gap-1.5 text-zinc-600">
                                <Award size={32} className="text-[#b4c6ff]/50" />
                                <span className="font-mono text-[10px] uppercase tracking-widest">
                                  Image Preview
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="p-5 space-y-4">
                          <div className="space-y-1.5">
                            <h4 className="font-display text-lg font-bold text-zinc-50 leading-snug">
                              {achievementForm.title || "Achievement Title"}
                            </h4>
                            <p className="text-xs font-medium text-zinc-400">
                              {achievementForm.issuer || "Issuer / Organization"}
                            </p>
                            <p className="text-sm text-zinc-400/90 leading-relaxed pt-1 line-clamp-3">
                              {achievementForm.description || "Short description of your certificate, award, or feature."}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
                            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-zinc-500">
                              {achievementForm.date || "AUGUST 2026"}
                            </span>
                            {achievementForm.credentialUrl ? (
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#b4c6ff]">
                                <span>Verify</span>
                                <ExternalLink size={12} />
                              </span>
                            ) : (
                              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                                Details
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          </div>
        </main>
      </div>

      {/* In-App Confirmation Modal */}
      {confirmDialog?.open && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setConfirmDialog(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="bg-[#181c22] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h4 className="text-lg font-bold text-zinc-50">{confirmDialog.title}</h4>
              <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                {confirmDialog.message}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-lg border border-white/10 text-xs font-semibold text-zinc-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  await fn();
                }}
                className="px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modern Feedback Dialog (Upload Complete & Saved Successfully) */}
      {successDialog.open && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#181c22] border border-[#b4c6ff]/30 rounded-2xl p-6 sm:p-8 max-w-sm w-full shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <CheckCircle2 size={28} />
            </div>
            <div>
              <h4 className="text-xl font-bold text-zinc-50">{successDialog.title}</h4>
              <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">
                {successDialog.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSuccessDialog({ open: false, title: "", message: "" })}
              className="w-full py-2.5 rounded-full bg-[#b4c6ff] hover:bg-[#c8d6ff] text-[#10141c] font-semibold text-xs transition-colors"
            >
              Okay
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
