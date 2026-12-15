import { Menu, X, Download } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavbarProps {
  siteTitle: string;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'tech-stack', label: 'Tech Stack' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ siteTitle }: NavbarProps) {
  const [activeId, setActiveId] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      Boolean,
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] },
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    setActiveId(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#C58B86]/20 bg-[#241A1D]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C58B86] rounded"
        >
          <span className="w-8 h-8 rounded-lg bg-[#3B101F] border border-[#C58B86]/50 flex items-center justify-center font-display text-xs font-bold tracking-wider text-[#E8C9B8]">
            SC
          </span>
          <span className="font-display text-base font-semibold tracking-tight text-[#FAF4F0]">
            {siteTitle || 'Sanjana Chinta'}
          </span>
        </a>

        {/* Zone 2: Single-line Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-5 text-[13px] font-medium text-[#D9AAA2]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#C58B86] rounded ${
                  isActive ? 'text-[#FAF4F0]' : 'text-[#D9AAA2]/85 hover:text-[#FAF4F0]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#C58B86] rounded-full" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#download-portfolio"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('download-portfolio');
            }}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#681F3A] hover:bg-[#511B30] border border-[#C58B86]/45 text-xs font-semibold text-[#FAF4F0] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C58B86]"
          >
            <Download className="w-3.5 h-3.5 text-[#E8C9B8]" />
            <span>Download Portfolio</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#C58B86]/30 bg-[#3B101F]/70 text-[#FAF4F0] hover:bg-[#511B30] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#C58B86]/20 bg-[#241A1D]/95 backdrop-blur-md px-4 py-4">
          <nav aria-label="Mobile" className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#3B101F] text-[#FAF4F0] border border-[#C58B86]/40'
                      : 'text-[#D9AAA2] hover:bg-[#3B101F]/50 hover:text-[#FAF4F0]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#download-portfolio"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('download-portfolio');
              }}
              className="col-span-2 mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#681F3A] border border-[#C58B86]/45 text-sm font-semibold text-[#FAF4F0]"
            >
              <Download className="w-4 h-4 text-[#E8C9B8]" />
              <span>Download Portfolio</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
