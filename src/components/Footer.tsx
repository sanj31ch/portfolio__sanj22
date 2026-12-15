import { Link } from 'react-router-dom';
import { Github, Linkedin, Lock } from 'lucide-react';
import type { ProfileData, SiteSettings } from '../types/portfolio';

interface FooterProps {
  profile: ProfileData;
  settings: SiteSettings;
}

export function Footer({ profile, settings }: FooterProps) {
  return (
    <footer className="bg-[#1B1316] border-t border-[#C58B86]/15 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-center sm:text-left space-y-1">
          <p className="font-display text-sm font-semibold text-[#FAF4F0]">
            {profile.full_name}
          </p>
          <p className="text-xs text-[#D9AAA2]/85">
            {settings.portfolio_tagline ||
              'Building practical solutions through code, creativity, and continuous learning.'}
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs text-[#D9AAA2]">
          {profile.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#FAF4F0] transition-colors"
            >
              <Linkedin className="w-3.5 h-3.5" />
              <span>LinkedIn</span>
            </a>
          )}
          {profile.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#FAF4F0] transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>
          )}
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-[#C58B86] hover:text-[#FAF4F0] transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
