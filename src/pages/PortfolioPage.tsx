import { useEffect, useState } from 'react';
import { AboutSection } from '../components/AboutSection';
import { CertificationsSection } from '../components/CertificationsSection';
import { ContactSection } from '../components/ContactSection';
import { DownloadPortfolioSection } from '../components/DownloadPortfolioSection';
import { EducationSection } from '../components/EducationSection';
import { ExperienceSection } from '../components/ExperienceSection';
import { Footer } from '../components/Footer';
import { HeroSection } from '../components/HeroSection';
import { Navbar } from '../components/Navbar';
import { ProjectsSection } from '../components/ProjectsSection';
import { TechStackSection } from '../components/TechStackSection';
import { SEED_BUNDLE } from '../data/seedData';
import { fetchPublicPortfolio } from '../lib/dataProvider';
import type { PortfolioBundle } from '../types/portfolio';

export function PortfolioPage() {
  const [data, setData] = useState<PortfolioBundle>(SEED_BUNDLE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetchPublicPortfolio()
      .then((bundle) => {
        if (mounted) {
          setData(bundle);
        }
      })
      .catch(() => {
        // Retain seeded initial portfolio on transient fetch failure
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#241A1D] text-[#FAF4F0]">
      <Navbar siteTitle={data.settings.site_title || data.profile.full_name} />

      <main aria-busy={loading}>
        <HeroSection profile={data.profile} />
        <AboutSection profile={data.profile} />
        <TechStackSection skills={data.skills} />
        <ProjectsSection projects={data.projects} />
        <ExperienceSection experience={data.experience} />
        <EducationSection education={data.education} />
        <CertificationsSection certifications={data.certifications} />
        <DownloadPortfolioSection data={data} />
        <ContactSection profile={data.profile} />
      </main>

      <Footer profile={data.profile} settings={data.settings} />
    </div>
  );
}
