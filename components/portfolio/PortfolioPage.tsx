"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import type { CSSProperties } from "react";
import {
  getProjectSlug,
  localizeContent,
  Locale,
  PortfolioContent,
  ProjectItem,
  safeExternalUrl,
  safeLinkUrl
} from "@/lib/portfolio-data";
import { getUi } from "@/lib/i18n";
import { LOCALE_EVENT, readLocale } from "@/lib/locale-client";

// shadcn/ui
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// lucide-react
import {
  MapPin,
  Mail,
  ExternalLink,
  Send,
  ChevronDown,
  GitBranch,
  Download
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";

export default function PortfolioPage({
  initialContent
}: {
  initialContent: PortfolioContent;
}) {
  const [rawContent] = useState<PortfolioContent>(initialContent);
  const [locale, setLocale] = useState<Locale>("id");
  const content = localizeContent(rawContent, locale);
  const copy = getUi(locale);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [contactStatus, setContactStatus] = useState<"idle" | "success" | "error">("idle");
  const [isMobile, setIsMobile] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  function AutoCarousel({
    images,
    height = 180,
    sizes = "(max-width: 768px) 100vw, 320px"
  }: {
    images: string[];
    height?: number;
    sizes?: string;
  }) {
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);
    const [reduceMotion, setReduceMotion] = useState(false);

    useEffect(() => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      const update = () => setReduceMotion(query.matches);

      update();
      query.addEventListener("change", update);
      return () => query.removeEventListener("change", update);
    }, []);

    useEffect(() => {
      if (images.length <= 1 || paused || reduceMotion) return;
      const interval = setInterval(() => {
        setCurrent(prev => (prev + 1) % images.length);
      }, 3000); // ganti angka ini untuk kecepatan slide (ms)
      return () => clearInterval(interval);
    }, [images.length, paused, reduceMotion]);

    return (
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Project images"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        style={{ position: "relative", width: "100%", height, overflow: "hidden" }}
      >
        {images.map((src, idx) => (
          <Image
            key={idx}
            src={src}
            alt={`project-image-${idx}`}
            fill
            sizes={sizes}
            style={{
              objectFit: "cover",
              opacity: idx === current ? 1 : 0,
              transition: "opacity 0.8s ease-in-out",
            }}
          />
        ))}
        {/* Dot indicator */}
        {images.length > 1 && (
          <div style={{
            position: "absolute", bottom: 8, left: 0, right: 0,
            display: "flex", justifyContent: "center", gap: 5
          }}>
            {images.map((_, idx) => (
              <div key={idx} style={{
                width: idx === current ? 16 : 6,
                height: 6,
                borderRadius: 999,
                background: idx === current ? "#fff" : "rgba(255,255,255,0.5)",
                transition: "all 0.3s ease",
              }} />
            ))}
          </div>
        )}
      </div>
    );
  }

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    setLocale(readLocale());

    const onLocaleChange = (event: Event) => {
      const detail = (event as CustomEvent<Locale>).detail;
      if (detail === "id" || detail === "en") {
        setLocale(detail);
      }
    };

    window.addEventListener(LOCALE_EVENT, onLocaleChange);
    return () => window.removeEventListener(LOCALE_EVENT, onLocaleChange);
  }, []);

  // ===== SCROLL REVEAL for experience items =====
  useEffect(() => {
    // Run once items exist in DOM — poll briefly after content loads
    let observer: IntersectionObserver | null = null;

    const attach = () => {
      const items = Array.from(
        document.querySelectorAll<HTMLElement>(".experienceItem")
      );
      if (items.length === 0) return false;

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
      );

      items.forEach((el) => observer!.observe(el));
      return true;
    };

    // Try immediately, then retry up to 10x every 150ms (handles async data load)
    if (!attach()) {
      let tries = 0;
      const interval = setInterval(() => {
        tries++;
        if (attach() || tries >= 10) clearInterval(interval);
      }, 150);
      return () => clearInterval(interval);
    }

    return () => observer?.disconnect();
  }, [content.workExperiences.length, locale]);


  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSending(true);
    setContactStatus("idle");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website }),
      });

      if (!res.ok) throw new Error();

      setContactStatus("success");
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
    } catch {
      setContactStatus("error");
    } finally {
      setIsSending(false);
    }
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <style>{`
        html { scroll-behavior: smooth; }
        :root {
          --saw-yellow: #F5A623;
          --saw-yellow-dark: #D4881A;
          --saw-teal: #4FC3B0;
          --saw-teal-dark: #2FA899;
          --saw-pink: #FF8FAB;
          --saw-pink-dark: #E06080;
          --saw-dark: #1A1A2E;
          --saw-ink: #111111;
          --saw-shadow: 5px 5px 0px var(--saw-ink);
          --saw-shadow-hover: 7px 7px 0px var(--saw-ink);
          --saw-shadow-sm: 3px 3px 0px var(--saw-ink);
        }

        .saw-card {
          background: var(--pg-surface);
          border: 2.5px solid var(--saw-ink);
          border-radius: 16px;
          box-shadow: var(--saw-shadow);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .saw-card:hover {
          transform: translate(-2px, -2px);
          box-shadow: var(--saw-shadow-hover);
        }

        .saw-badge {
          display: inline-block;
          border: 2px solid var(--saw-ink);
          border-radius: 999px;
          padding: 4px 14px;
          font-size: 13px;
          font-weight: 700;
          box-shadow: 2px 2px 0 var(--saw-ink);
          background: var(--pg-surface);
          color: var(--saw-ink);
        }

        .saw-btn {
          display: inline-flex;
          color: var(--saw-ink);
          align-items: center;
          gap: 6px;
          padding: 10px 22px;
          border: 2.5px solid var(--saw-ink);
          border-radius: 12px;
          font-weight: 800;
          font-size: 15px;
          cursor: pointer;
          box-shadow: var(--saw-shadow-sm);
          transition: transform 0.12s ease, box-shadow 0.12s ease;
          text-decoration: none;
        }
        .saw-btn:hover {
          transform: translate(-2px, -2px);
          box-shadow: 5px 5px 0 var(--saw-ink);
        }
        .saw-btn:active {
          transform: translate(1px, 1px);
          box-shadow: 2px 2px 0 var(--saw-ink);
        }
        .saw-btn-yellow { background: var(--saw-yellow); color: var(--saw-ink); }
        .saw-btn-teal   { background: var(--saw-teal);   color: var(--saw-ink); }
        .saw-btn-pink   { background: var(--saw-pink);   color: var(--saw-ink); }
        .saw-btn-white  { background: #fff;              color: var(--saw-ink); }

        .saw-input {
          width: 100%;
          padding: 10px 14px;
          border: 2.5px solid var(--saw-ink);
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          background: var(--pg-surface);
          box-shadow: 3px 3px 0 var(--saw-ink);
          outline: none;
          transition: box-shadow 0.12s;
          box-sizing: border-box;
        }
        .saw-input:focus {
          box-shadow: 5px 5px 0 var(--saw-yellow);
        }

        .saw-section-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: var(--saw-ink);
          color: #fff;
          font-weight: 800;
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 6px 16px;
          border-radius: 8px;
          margin-bottom: 8px;
        }

        .project-card {
          background: var(--pg-surface);
          border: 2.5px solid var(--saw-ink);
          border-radius: 16px;
          box-shadow: var(--saw-shadow);
          display: flex;
          flex-direction: column;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
          overflow: hidden;
          cursor: pointer;
        }
        .project-card:hover {
          transform: translate(-3px, -3px);
          box-shadow: 8px 8px 0px var(--saw-ink);
        }
        .project-card:focus-visible {
          outline: 3px solid var(--saw-teal);
          outline-offset: 3px;
        }

        .hero-social {
          width: 38px;
          height: 38px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--pg-surface);
          color: var(--pg-text);
          border: 2px solid var(--pg-line);
          border-radius: 10px;
          box-shadow: 2px 2px 0 var(--pg-shadow-btn);
          transition: transform 0.12s ease, box-shadow 0.12s ease;
        }
        .hero-social:hover {
          transform: translate(-2px, -2px);
          box-shadow: 4px 4px 0 var(--pg-shadow-btn);
        }
        .hero-social:focus-visible {
          outline: 3px solid var(--saw-teal);
          outline-offset: 2px;
        }

        .skip-link {
          position: absolute;
          left: -9999px;
          top: 0;
          z-index: 100;
          background: var(--saw-yellow);
          color: var(--saw-ink);
          border: 2.5px solid var(--saw-ink);
          border-radius: 10px;
          padding: 10px 18px;
          font-weight: 800;
          text-decoration: none;
        }
        .skip-link:focus {
          left: 16px;
          top: 16px;
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }

        .exp-card {
          background: var(--pg-surface);
          border: 2.5px solid var(--saw-ink);
          border-radius: 16px;
          box-shadow: var(--saw-shadow);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
          padding: 22px 24px;
        }
        .exp-card:hover {
          transform: translate(-3px, -3px);
          box-shadow: 8px 8px 0px var(--saw-ink);
        }

        /* ---- Timeline wrapper ---- */
        .timeline {
          position: relative;
          max-width: 860px;
          margin: 0 auto;
        }

        /* Vertical line — left on mobile, center on desktop */
        .timeline::before {
          content: "";
          position: absolute;
          top: 0; bottom: 0;
          left: 18px;
          width: 3px;
          background: var(--saw-ink);
          border-radius: 4px;
        }

        /* Each row — hidden by default, revealed by JS observer */
        .experienceItem {
          position: relative;
          display: flex;
          justify-content: flex-end;
          padding-left: 52px;
          padding-right: 12px;
          margin-bottom: 32px;
          width: 100%;
          box-sizing: border-box;
          /* slide-from direction set per class below */
          opacity: 0;
          transition: opacity 0.55s ease, transform 0.55s ease;
          transition-delay: var(--reveal-delay, 0ms);
        }

        /* Mobile & default: slide up */
        .experienceItem { transform: translateY(32px); }

        /* Desktop left items: slide in from left */
        @media (min-width: 768px) {
          .experienceItem.left  { transform: translateX(-48px); }
          .experienceItem.right { transform: translateX( 48px); }
        }

        .experienceItem.visible {
          opacity: 1;
          transform: translate(0, 0);
        }

        /* Dot on the line */
        .timeline-dot {
          position: absolute;
          left: 10px;
          top: 22px;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--saw-teal);
          border: 3px solid var(--saw-ink);
          box-shadow: 2px 2px 0 var(--saw-ink);
          z-index: 1;
          flex-shrink: 0;
        }

        /* Card takes full width on mobile */
        .exp-card-wrap {
          width: 100%;
        }

        /* ---- Desktop: zigzag ---- */
        @media (min-width: 768px) {
          .timeline::before {
            left: 50%;
            transform: translateX(-50%);
          }

          /* Even items → card on the LEFT */
          .experienceItem.left {
            justify-content: flex-start;
            padding-left: 12px;
            padding-right: calc(50% + 32px);
          }
          .experienceItem.left .timeline-dot {
            left: auto;
            right: calc(50% - 9px);
          }
          .experienceItem.left .exp-card-wrap {
            width: 100%;
          }

          /* Odd items → card on the RIGHT */
          .experienceItem.right {
            justify-content: flex-end;
            padding-left: calc(50% + 32px);
            padding-right: 12px;
          }
          .experienceItem.right .timeline-dot {
            left: calc(50% - 9px);
          }
          .experienceItem.right .exp-card-wrap {
            width: 100%;
          }
        }

        .hero-bg {
          background: var(--pg-section-a);
          border-bottom: 3px solid var(--saw-ink);
        }

        /* Hero card responsive */
        .hero-card {
          padding: 36px 40px;
          display: flex;
          flex-wrap: nowrap;
          flex-direction: row;
          gap: 36px;
          align-items: center;
        }
        .hero-img-outer {
          flex-shrink: 0;
          width: 260px;
        }
        .hero-img-wrap {
          width: 260px;
          height: 360px;
          border-radius: 20px;
          border: 3px solid var(--saw-ink);
          box-shadow: 5px 5px 0 var(--saw-ink);
          overflow: hidden;
          background: var(--pg-chip);
        }
        @media (max-width: 640px) {
          .hero-card {
            padding: 24px 20px;
            gap: 20px;
            flex-direction: column;
          }
          .hero-img-outer {
            width: 100%;
          }
          .hero-img-wrap {
            width: 100%;
            height: 280px;
          }
        }

        .scroll-bounce {
          animation: bounce 1.5s infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(8px); }
        }
      `}</style>

      <a href="#main" className="skip-link">
        {copy.skip}
      </a>

      <main id="main" style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: "var(--pg-bg)", color: "var(--pg-text)", minHeight: "100vh" }}>

        {/* ===== HERO ===== */}
        <header className="hero-bg" style={{ padding: "60px 24px 48px" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <div className="saw-card hero-card">

              {/* Avatar */}
              <div className="hero-img-outer">
                <div className="hero-img-wrap">
                  <Image
                    src={isMobile ? "/assets/profile_square.JPG" : "/assets/profile.jpg"}
                    alt={`Foto profil ${content.fullName}`}
                    width={260} height={360}
                    style={{ objectFit: "cover", width: "100%", height: "100%" }}
                    priority
                  />
                </div>
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 220 }}>
                <h1 style={{ fontSize: 36, fontWeight: 900, margin: "0 0 4px", lineHeight: 1.1 }}>
                  {content.fullName}
                </h1>
                <p style={{ fontSize: 18, fontWeight: 700, color: "var(--pg-muted)", margin: "0 0 6px" }}>
                  {content.role}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--pg-soft)", fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
                  <MapPin size={14} />
                  {content.location}
                </div>
                {content.availability && (
                  <div style={{ marginBottom: 12 }}>
                    <span style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 7,
                      fontSize: 13,
                      fontWeight: 800,
                      background: "var(--pg-section-b)",
                      border: "2px solid var(--saw-teal)",
                      borderRadius: 999,
                      padding: "3px 12px",
                      boxShadow: "2px 2px 0 var(--pg-shadow-btn)"
                    }}>
                      <span aria-hidden="true" style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: "var(--saw-teal-dark)",
                        display: "inline-block"
                      }} />
                      {content.availability}
                    </span>
                  </div>
                )}
                <p style={{ 
                  fontSize: 15, 
                  lineHeight: 1.65, 
                  color: "var(--pg-muted)", 
                  marginBottom: 16, 
                  maxWidth: 480,
                  whiteSpace: "pre-line"  // ← tambah ini
                }}>
                  {content.summary}
                </p>

                {/* Skills */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
                  {content.skills.map((skill, i) => (
                    <span key={skill} className="saw-badge" style={{
                      background: i % 3 === 0 ? "var(--saw-yellow)" : i % 3 === 1 ? "var(--saw-teal)" : "var(--saw-pink)"
                    }}>
                      {skill}
                    </span>
                  ))}
                </div>

                {/* CTA */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  <a href="#projects" className="saw-btn saw-btn-yellow" onClick={(e) => handleNavClick(e, "projects")}>
                    {copy.viewProjects}
                  </a>
                  <a href="#contact" className="saw-btn saw-btn-teal" onClick={(e) => handleNavClick(e, "contact")}>
                    <Mail size={16} /> {copy.hireMe}
                  </a>
                  {safeLinkUrl(content.cvUrl) && (
                    <a
                      href={safeLinkUrl(content.cvUrl)}
                      className="saw-btn saw-btn-white"
                      target={
                        safeLinkUrl(content.cvUrl)?.startsWith("http")
                          ? "_blank"
                          : undefined
                      }
                      rel="noopener noreferrer"
                      download={
                        safeLinkUrl(content.cvUrl)?.startsWith("http")
                          ? undefined
                          : true
                      }
                    >
                      <Download size={16} /> {copy.downloadCv}
                    </a>
                  )}
                </div>

                {(safeExternalUrl(content.githubUrl) ||
                  safeExternalUrl(content.linkedinUrl)) && (
                  <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                    {safeExternalUrl(content.githubUrl) && (
                      <a
                        className="hero-social"
                        href={safeExternalUrl(content.githubUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub"
                        title="GitHub"
                      >
                        <FaGithub size={18} />
                      </a>
                    )}
                    {safeExternalUrl(content.linkedinUrl) && (
                      <a
                        className="hero-social"
                        href={safeExternalUrl(content.linkedinUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="LinkedIn"
                        title="LinkedIn"
                      >
                        <FaLinkedin size={18} />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* scroll indicator */}
            <div style={{ textAlign: "center", marginTop: 24 }}>
              <span className="scroll-bounce" style={{ display: "inline-block", fontSize: 28 }}>↓</span>
            </div>
          </div>
        </header>

        {/* ===== PROJECTS ===== */}
        <section id="projects" style={{ padding: "64px 24px", background: "var(--pg-section-a)" }}>
          <div style={{ maxWidth: 960, margin: "0 auto" }}>
            <div style={{ marginBottom: 32 }}>
              <span className="saw-section-label">{copy.projectsLabel}</span>
              <h2 style={{ fontSize: 30, fontWeight: 900, margin: "4px 0 0" }}>{copy.projectsTitle}</h2>
              <p style={{ fontSize: 15, color: "var(--pg-muted)", lineHeight: 1.65, maxWidth: 520, margin: 0 }}>
                {copy.projectsDesc}
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
              {content.projects.map((project, i) => {
                const accentBgs = ["#FFF0D6", "#E0F7F4", "#FFE8EF"];
                const accentBorders = ["var(--saw-yellow)", "var(--saw-teal)", "var(--saw-pink)"];
                const accent = accentBorders[i % 3];
                const accentBg = accentBgs[i % 3];

                return (
                  <div
                    key={project.name}
                    className="project-card"
                    role="button"
                    tabIndex={0}
                    aria-haspopup="dialog"
                    aria-label={`View details for ${project.name}`}
                    onClick={() => setSelectedProject(project)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedProject(project);
                      }
                    }}
                  >
                    {/* Auto Carousel */}
                    {project.imageUrls && project.imageUrls.length > 0 && (
                      <AutoCarousel images={project.imageUrls} />
                    )}

                    {/* colored top strip */}
                    <div style={{ height: 10, background: accent }} />
                    <div style={{ padding: "20px 22px 22px", flex: 1, display: "flex", flexDirection: "column" }}>
                      <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>{project.name}</h3>
                      <p style={{ fontSize: 14, color: "var(--pg-muted)", lineHeight: 1.6, flex: 1, marginBottom: 14 }}>
                        {project.description}
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                        {project.stack.map((tech) => (
                          <span key={tech} style={{
                            fontSize: 12, fontWeight: 700,
                            background: accentBg,
                            border: `1.5px solid ${accent}`,
                            borderRadius: 6, padding: "2px 10px",
                            color: "#111"
                          }}>
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===== WORK EXPERIENCE ===== */}
        <section id="experience" style={{ padding: "64px 24px", background: "var(--pg-section-b)" }}>
          <div style={{ maxWidth: 920, margin: "0 auto" }}>
            <div style={{ marginBottom: 40, textAlign: "center" }}>
              <span className="saw-section-label">{copy.experienceLabel}</span>
              <h2 style={{ fontSize: 30, fontWeight: 900, margin: "8px 0 0" }}>{copy.experienceTitle}</h2>
            </div>

            <div className="timeline">
              {(content.workExperiences ?? []).map((experience, index) => (
                <div
                  key={`${experience.companyName}-${experience.yearRange}`}
                  className={`experienceItem ${index % 2 === 0 ? "left" : "right"}`}
                  style={{ "--reveal-delay": `${index * 130}ms` } as CSSProperties}
                >
                  {/* Dot */}
                  <span className="timeline-dot" aria-hidden="true" />

                  {/* Card */}
                  <div className="exp-card-wrap">
                    <div className="exp-card">
                      {/* Year badge */}
                      <div style={{ marginBottom: 8 }}>
                        <span style={{
                          fontSize: 11, fontWeight: 800,
                          background: "var(--saw-teal)",
                          border: "2px solid var(--pg-line)",
                          borderRadius: 7, padding: "3px 12px",
                          color: "#111", boxShadow: "2px 2px 0 var(--pg-shadow-btn)",
                          display: "inline-block"
                        }}>
                          {experience.yearRange}
                        </span>
                      </div>
                      <h3 style={{ fontSize: 17, fontWeight: 900, margin: "0 0 3px" }}>
                        {experience.position}
                      </h3>
                      <p style={{ fontSize: 13, fontWeight: 800, color: "var(--pg-muted)", margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                        {experience.companyName}
                      </p>
                      <div style={{ fontSize: 14, color: "var(--pg-muted)", lineHeight: 1.65, margin: 0 }}>
                        {experience.jobdesk.split("\n").map((line, i) => {
                          const trimmed = line.trim();
                          if (!trimmed) return null;

                          const numberedMatch = trimmed.match(/^(\d+)\.\s+(.+)/);
                          if (numberedMatch) {
                            return (
                              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 4, paddingLeft: 16 }}>
                                <span style={{ fontWeight: 700, minWidth: 18 }}>{numberedMatch[1]}.</span>
                                <span>{numberedMatch[2]}</span>
                              </div>
                            );
                          }

                          const bulletMatch = trimmed.match(/^[-•]\s+(.+)/);
                          if (bulletMatch) {
                            return (
                              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                                <span style={{ fontWeight: 700 }}>–</span>
                                <span>{bulletMatch[1]}</span>
                              </div>
                            );
                          }

                          return (
                            <div key={i} style={{ marginBottom: 6 }}>
                              <span>{trimmed}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== CONTACT ===== */}
        <section id="contact" style={{ padding: "64px 24px", background: "var(--pg-section-c)" }}>
          <div style={{ maxWidth: 520, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <span className="saw-section-label">{copy.contactLabel}</span>
              <h2 style={{ fontSize: 30, fontWeight: 900, margin: "4px 0 8px" }}>{copy.contactTitle}</h2>
              <p style={{ color: "var(--pg-muted)", fontSize: 15 }}>
                {copy.contactIntro}
              </p>
            </div>

            <div className="saw-card" style={{ padding: "32px 28px" }}>
              {/* Success state */}
              {contactStatus === "success" && (
                <div style={{
                  textAlign: "center", padding: "32px 20px",
                  background: "var(--pg-section-b)", border: "2px solid var(--saw-teal)",
                  borderRadius: 12, boxShadow: "3px 3px 0 var(--saw-teal)"
                }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
                  <h3 style={{ fontSize: 20, fontWeight: 900, margin: "0 0 8px" }}>{copy.sentTitle}</h3>
                  <p style={{ color: "var(--pg-muted)", fontSize: 14, marginBottom: 20 }}>
                    {copy.sentText}
                  </p>
                  <button
                    onClick={() => setContactStatus("idle")}
                    className="saw-btn saw-btn-teal"
                    style={{ fontSize: 14, padding: "8px 20px" }}
                  >
                    {copy.sendAgain}
                  </button>
                </div>
              )}

              {/* Form */}
              {contactStatus !== "success" && (
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      left: "-9999px",
                      width: 1,
                      height: 1,
                      overflow: "hidden",
                    }}
                  >
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontWeight: 800, fontSize: 14, marginBottom: 6 }}>
                      {copy.name}
                    </label>
                    <input
                      className="saw-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={copy.namePlaceholder}
                      required
                      disabled={isSending}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontWeight: 800, fontSize: 14, marginBottom: 6 }}>
                      {copy.email}
                    </label>
                    <input
                      className="saw-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={copy.emailPlaceholder}
                      required
                      disabled={isSending}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontWeight: 800, fontSize: 14, marginBottom: 6 }}>
                      {copy.message}
                    </label>
                    <textarea
                      className="saw-input"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={copy.messagePlaceholder}
                      required
                      disabled={isSending}
                      style={{ resize: "vertical" }}
                    />
                  </div>

                  {/* Error alert */}
                  {contactStatus === "error" && (
                    <div style={{
                      padding: "10px 14px", background: "#FFE8EF",
                      border: "2px solid var(--saw-pink)", borderRadius: 8,
                      fontSize: 13, fontWeight: 700, color: "#c0003c",
                      boxShadow: "2px 2px 0 var(--saw-pink)"
                    }}>
                      ❌ {copy.contactError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="saw-btn saw-btn-pink"
                    disabled={isSending}
                    style={{
                      justifyContent: "center", fontSize: 16, padding: "12px 20px",
                      opacity: isSending ? 0.7 : 1,
                      cursor: isSending ? "not-allowed" : "pointer"
                    }}
                  >
                    {isSending ? (
                      <>
                        <span style={{
                          display: "inline-block", width: 16, height: 16,
                          border: "2.5px solid #111", borderTopColor: "transparent",
                          borderRadius: "50%", animation: "spin 0.7s linear infinite"
                        }} />
                        {copy.sending}
                      </>
                    ) : (
                      <><Send size={16} /> {copy.send}</>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ===== FOOTER ===== */}
        <footer style={{
          borderTop: "3px solid var(--pg-line)",
          background: "#111",
          color: "#fff",
          textAlign: "center",
          padding: "20px",
          fontWeight: 700,
          fontSize: 14
        }}>
          © {new Date().getFullYear()} {content.fullName}. {copy.rights}
        </footer>
      </main>

      <Dialog
        open={selectedProject !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedProject(null);
        }}
      >
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto gap-0 p-0">
          {selectedProject && (
            <>
              {selectedProject.imageUrls?.length > 0 && (
                <AutoCarousel
                  images={selectedProject.imageUrls}
                  height={260}
                  sizes="(max-width: 768px) 100vw, 560px"
                />
              )}

              <div style={{ padding: "20px 22px 24px" }}>
                <DialogHeader>
                  <DialogTitle style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.25 }}>
                    {selectedProject.name}
                  </DialogTitle>
                  <DialogDescription
                    style={{ fontSize: 14, lineHeight: 1.7, color: "var(--pg-muted)" }}
                  >
                    {selectedProject.description}
                  </DialogDescription>
                </DialogHeader>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "18px 0 22px" }}>
                  {selectedProject.stack.map((tech) => (
                    <span
                      key={tech}
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        background: "#E0F7F4",
                        border: "1.5px solid var(--saw-teal)",
                        borderRadius: 6,
                        padding: "2px 10px",
                        color: "#111",
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <Link
                      href={`/projects/${getProjectSlug(selectedProject)}`}
                      className="saw-btn saw-btn-yellow"
                      style={{ fontSize: 14, padding: "8px 18px" }}
                    >
                      {copy.viewProjectPage}
                    </Link>
                    {safeExternalUrl(selectedProject.demoUrl) && (
                      <a
                        href={safeExternalUrl(selectedProject.demoUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="saw-btn saw-btn-teal"
                        style={{ fontSize: 14, padding: "8px 18px" }}
                      >
                        <ExternalLink size={15} />
                        {copy.liveDemo}
                      </a>
                    )}
                    {safeExternalUrl(selectedProject.repoUrl) && (
                      <a
                        href={safeExternalUrl(selectedProject.repoUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="saw-btn saw-btn-white"
                        style={{ fontSize: 14, padding: "8px 18px" }}
                      >
                        <FaGithub size={15} />
                        {copy.sourceCode}
                      </a>
                    )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}