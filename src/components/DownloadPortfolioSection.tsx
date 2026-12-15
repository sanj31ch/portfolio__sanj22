import { useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { Download, FileText, Loader2 } from 'lucide-react';
import type { PortfolioBundle } from '../types/portfolio';
import { PortfolioPdfDocument } from './PortfolioPdfDocument';

interface DownloadPortfolioSectionProps {
  data: PortfolioBundle;
}

export function DownloadPortfolioSection({ data }: DownloadPortfolioSectionProps) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownloadPortfolioPdf = async () => {
    if (!data.settings.pdf_enabled) return;
    setError(null);
    setGenerating(true);
    try {
      const originUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const blob = await pdf(
        <PortfolioPdfDocument data={data} originUrl={originUrl} />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName = (data.profile.full_name || 'Sanjana_Chinta').replace(/\s+/g, '_');
      a.download = `${safeName}_Portfolio.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate PDF right now. Please try again.',
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <section
      id="download-portfolio"
      className="py-20 sm:py-24 border-b border-[#C58B86]/15 bg-[#241A1D]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#C58B86]/35 bg-gradient-to-br from-[#3B101F] via-[#511B30]/75 to-[#241A1D] p-8 sm:p-12 text-center space-y-6 shadow-2xl shadow-[#3B101F]/40">
          <p className="text-xs font-mono tracking-[0.2em] text-[#D9AAA2]">
            DOWNLOAD PORTFOLIO
          </p>

          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FAF4F0] [text-wrap:balance]">
            Take a Closer Look at My Profile
          </h2>

          <p className="text-sm sm:text-base text-[#E8C9B8]/90 max-w-2xl mx-auto leading-relaxed">
            Explore my technical skills, projects, education, experience, and professional journey in a downloadable portfolio.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            {data.settings.pdf_enabled ? (
              <button
                type="button"
                onClick={handleDownloadPortfolioPdf}
                disabled={generating}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] disabled:opacity-60 text-[#241A1D] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {generating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>
                  {generating ? 'Generating Portfolio PDF...' : 'Download My Portfolio'}
                </span>
              </button>
            ) : (
              <span className="text-xs text-[#D9AAA2] px-4 py-2 rounded-lg border border-[#C58B86]/25 bg-[#241A1D]/60">
                Portfolio PDF download is currently paused by the administrator.
              </span>
            )}

            {data.profile.resume_url && (
              <a
                href={data.profile.resume_url}
                download="Sanjana_Chinta_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg border border-[#C58B86]/50 bg-[#241A1D]/75 hover:bg-[#3B101F] text-[#FAF4F0] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <FileText className="w-4 h-4 text-[#E8C9B8]" />
                <span>Download My Resume</span>
              </a>
            )}
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-300 pt-2">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
