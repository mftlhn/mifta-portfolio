export type ProjectItem = {
  name: string;
  description: string;
  stack: string[];
  demoUrl: string;
  repoUrl: string;
  imageUrls: string[]; // ← tambahkan ini
  slug?: string;
  nameEn?: string;
  descriptionEn?: string;
  stackEn?: string[];
};

export type WorkExperienceItem = {
  companyName: string;
  yearRange: string;
  position: string;
  jobdesk: string;
  companyNameEn?: string;
  positionEn?: string;
  jobdeskEn?: string;
};

export type PortfolioContent = {
  fullName: string;
  role: string;
  location: string;
  summary: string;
  skills: string[];
  contactEmail: string;
  availability?: string;
  availabilityEn?: string;
  cvUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  fullNameEn?: string;
  roleEn?: string;
  locationEn?: string;
  summaryEn?: string;
  skillsEn?: string[];
  projects: ProjectItem[];
  workExperiences: WorkExperienceItem[];
};

export type Locale = "id" | "en";

export const LOCAL_STORAGE_KEY = "portfolioContent";

export const defaultPortfolioContent: PortfolioContent = {
  fullName: "Nama Anda",
  role: "Fullstack Web Developer",
  location: "Indonesia",
  summary:
    "Saya adalah fullstack web developer yang berfokus membangun produk web modern, scalable, dan user-friendly dari sisi frontend maupun backend.",
  skills: ["PHP", "JavaScript", "Dart", "Flutter", "Laravel", "React.js", "Next.js"],
  contactEmail: "your-email@example.com",
  availability: "",
  cvUrl: "",
  githubUrl: "https://github.com/mftlhn",
  linkedinUrl: "",
  projects: [
    {
      name: "Sistem Manajemen Toko Online",
      description:
        "Aplikasi manajemen produk, pesanan, dan laporan penjualan untuk bisnis retail skala menengah.",
      stack: ["Laravel", "MySQL", "React.js"],
      demoUrl: "https://example.com",
      repoUrl: "https://github.com/username/project-1",
      imageUrls: [],
    },
    {
      name: "Dashboard Analytics Performa Marketing",
      description:
        "Dashboard interaktif untuk memantau metrik campaign dan menghasilkan insight secara real-time.",
      stack: ["Next.js", "TypeScript", "PostgreSQL"],
      demoUrl: "https://example.com",
      repoUrl: "https://github.com/username/project-2",
      imageUrls: [],
    },
    {
      name: "Aplikasi Mobile Booking Service",
      description:
        "Aplikasi mobile cross-platform dengan sistem booking, notifikasi, dan riwayat transaksi.",
      stack: ["Flutter", "Dart", "Laravel API"],
      demoUrl: "https://example.com",
      repoUrl: "https://github.com/username/project-3",
      imageUrls: [],
    }
  ],
  workExperiences: [
    {
      companyName: "PT Digital Inovasi Nusantara",
      yearRange: "2022 - Sekarang",
      position: "Senior Fullstack Web Developer",
      jobdesk:
        "Membangun dan maintain aplikasi web end-to-end menggunakan Laravel dan Next.js, termasuk perancangan API, integrasi payment gateway, serta optimasi performa aplikasi."
    },
    {
      companyName: "CV Solusi Teknologi Kreatif",
      yearRange: "2020 - 2022",
      position: "Fullstack Developer",
      jobdesk:
        "Mengembangkan dashboard admin, fitur manajemen user, dan sistem laporan berbasis data untuk kebutuhan operasional internal dan klien."
    }
  ]
};

export function safeExternalUrl(
  value: string | null | undefined
): string | undefined {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

function normalizeProject(project: ProjectItem): ProjectItem {
  return {
    ...project,
    demoUrl: safeExternalUrl(project.demoUrl) ?? "",
    repoUrl: safeExternalUrl(project.repoUrl) ?? "",
    stack: Array.isArray(project.stack) ? project.stack : [],
    imageUrls: Array.isArray(project.imageUrls) ? project.imageUrls : [],
  };
}

export function safeLinkUrl(
  value: string | null | undefined
): string | undefined {
  if (!value) return undefined;

  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  return safeExternalUrl(trimmed);
}

export function slugifyProjectName(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return slug || "project";
}

export function getProjectSlug(project: ProjectItem): string {
  return project.slug
    ? slugifyProjectName(project.slug)
    : slugifyProjectName(project.name);
}

export function localizeContent(
  content: PortfolioContent,
  locale: Locale
): PortfolioContent {
  if (locale !== "en") return content;

  return {
    ...content,
    fullName: content.fullNameEn || content.fullName,
    role: content.roleEn || content.role,
    location: content.locationEn || content.location,
    summary: content.summaryEn || content.summary,
    availability: content.availabilityEn || content.availability,
    skills: content.skillsEn?.length ? content.skillsEn : content.skills,
    projects: content.projects.map((project) => ({
      ...project,
      slug: project.slug || slugifyProjectName(project.name),
      name: project.nameEn || project.name,
      description: project.descriptionEn || project.description,
      stack: project.stackEn?.length ? project.stackEn : project.stack,
    })),
    workExperiences: content.workExperiences.map((experience) => ({
      ...experience,
      companyName: experience.companyNameEn || experience.companyName,
      position: experience.positionEn || experience.position,
      jobdesk: experience.jobdeskEn || experience.jobdesk,
    })),
  };
}

export function hydratePortfolioContent(input: Partial<PortfolioContent> | null | undefined): PortfolioContent {
  if (!input) return defaultPortfolioContent;

  return {
    ...defaultPortfolioContent,
    ...input,
    availability: input.availability ?? defaultPortfolioContent.availability,
    cvUrl: safeLinkUrl(input.cvUrl) ?? "",
    githubUrl:
      safeExternalUrl(input.githubUrl) ??
      defaultPortfolioContent.githubUrl ??
      "",
    linkedinUrl: safeExternalUrl(input.linkedinUrl) ?? "",
    skills: Array.isArray(input.skills) ? input.skills : defaultPortfolioContent.skills,
    projects: (
      Array.isArray(input.projects) ? input.projects : defaultPortfolioContent.projects
    ).map(normalizeProject),
    workExperiences: Array.isArray(input.workExperiences)
      ? input.workExperiences
      : defaultPortfolioContent.workExperiences
  };
}
