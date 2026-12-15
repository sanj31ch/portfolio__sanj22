import { ArrowRight, Download, Github, Linkedin } from 'lucide-react';
import { motion } from 'motion/react';
import type { ProfileData } from '../types/portfolio';

interface HeroSectionProps {
  profile: ProfileData;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-[#C58B86]/15 bg-gradient-to-b from-[#3B101F]/55 via-[#241A1D] to-[#241A1D] py-16 sm:py-24 lg:py-28"
    >
      {/* Subtle architectural background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(197, 139, 134, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(197, 139, 134, 0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-10 w-96 h-96 rounded-full bg-[#681F3A]/25 blur-3xl"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Left Column: Typographic Hierarchy */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 space-y-6"
        >
          <p className="text-xs font-mono tracking-[0.22em] text-[#D9AAA2]">
            HELLO, I&apos;M
          </p>

          <div className="space-y-3">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#FAF4F0] leading-[1.08] [text-wrap:balance]">
              {profile.full_name}
            </h1>
            <p className="text-lg sm:text-xl font-medium text-[#E8C9B8] leading-snug max-w-2xl">
              {profile.headline}
            </p>
          </div>

          <p className="text-base sm:text-lg text-[#FAF4F0]/80 leading-relaxed max-w-2xl">
            {profile.hero_subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={scrollToProjects}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] text-[#241A1D] font-semibold text-sm transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FAF4F0]"
            >
              <span>Explore My Projects</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {profile.resume_url ? (
              <a
                href={profile.resume_url}
                download="Sanjana_Chinta_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg border border-[#C58B86]/45 bg-[#3B101F]/70 hover:bg-[#511B30] text-[#FAF4F0] font-semibold text-sm transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C58B86]"
              >
                <Download className="w-4 h-4 text-[#E8C9B8]" />
                <span>Download Resume</span>
              </a>
            ) : null}

            <div className="flex items-center gap-2.5 pl-1">
              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#C58B86]/35 bg-[#3B101F]/60 hover:bg-[#511B30] hover:border-[#C58B86] text-[#E8C9B8] transition-colors focus-visible:outline-2 focus-visible:outline-[#C58B86]"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
              {profile.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#C58B86]/35 bg-[#3B101F]/60 hover:bg-[#511B30] hover:border-[#C58B86] text-[#E8C9B8] transition-colors focus-visible:outline-2 focus-visible:outline-[#C58B86]"
                >
                  <Github className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#C58B86]/15 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#D9AAA2]">
            <span>B.Tech Computer Engineering · AGPIT Solapur</span>
            <span aria-hidden="true">·</span>
            <span>Diploma 90.18% · Government Polytechnic</span>
            <span aria-hidden="true">·</span>
            <span>{profile.location}</span>
          </div>
        </motion.div>

        {/* Right Column: Profile Portrait Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 flex justify-center lg:justify-end"
        >
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-2xl p-2 bg-gradient-to-br from-[#C58B86]/45 via-[#511B30] to-[#3B101F] shadow-2xl shadow-[#3B101F]/60 border border-[#C58B86]/40">
            <div className="w-full h-full rounded-xl overflow-hidden bg-[#241A1D] flex items-center justify-center">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#3B101F] via-[#241A1D] to-[#511B30] flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-24 h-24 rounded-full border border-[#C58B86]/50 bg-[#3B101F]/80 flex items-center justify-center mb-4 shadow-inner">
                    <span className="font-display text-3xl font-bold tracking-wider text-[#E8C9B8]">
                      SC
                    </span>
                  </div>
                  <p className="font-display text-base font-semibold text-[#FAF4F0]">
                    {profile.full_name}
                  </p>
                  <p className="text-xs text-[#D9AAA2] mt-1">
                    Computer Engineering Student
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
