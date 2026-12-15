import { useEffect, useState, type FormEvent } from 'react';
import { pdf } from '@react-pdf/renderer';
import { Check, Download, Eye, Loader2, MailOpen, Trash2, X } from 'lucide-react';
import {
  deleteMessage,
  markMessageRead,
  saveSiteSettings,
} from '../../lib/dataProvider';
import type {
  ContactMessage,
  PdfSectionToggles,
  PortfolioBundle,
  SiteSettings,
} from '../../types/portfolio';
import { PortfolioPdfDocument } from '../PortfolioPdfDocument';

// ---------------------------------------------------------------------------
// 1. CONTACT MESSAGES MANAGER
// ---------------------------------------------------------------------------
interface MessagesManagerProps {
  messages: ContactMessage[];
  token: string | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function MessagesManager({
  messages,
  token,
  onRefresh,
  onNotify,
}: MessagesManagerProps) {
  const handleToggleRead = async (msg: ContactMessage) => {
    await markMessageRead(msg.id, !msg.is_read, token);
    onNotify(msg.is_read ? 'Marked as unread.' : 'Marked as read.');
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    await deleteMessage(id, token);
    onNotify('Message deleted.');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#FAF4F0]">
          Contact Messages
        </h2>
        <p className="text-xs text-[#D9AAA2] mt-1">
          View inquiries submitted through the public contact form, mark read/unread, or delete.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-[#C58B86]/20 bg-[#1B1316] p-10 text-center space-y-2">
          <p className="text-sm font-medium text-[#FAF4F0]">No contact messages yet</p>
          <p className="text-xs text-[#D9AAA2]">
            Messages submitted from your public Contact section will appear here securely.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl border p-5 space-y-3 ${
                msg.is_read
                  ? 'border-[#C58B86]/15 bg-[#1B1316]'
                  : 'border-[#C58B86]/50 bg-[#3B101F]/40'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2.5 text-xs font-mono text-[#D9AAA2]">
                    <span className={msg.is_read ? 'text-[#D9AAA2]' : 'text-[#E8C9B8] font-semibold'}>
                      {msg.is_read ? 'Read' : 'Unread'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(msg.created_at).toLocaleString()}</span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#FAF4F0] mt-1">
                    {msg.subject}
                  </h3>
                  <p className="text-xs text-[#E8C9B8]">
                    From {msg.name} ({msg.email})
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleRead(msg)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C58B86]/30 text-xs text-[#E8C9B8] hover:bg-[#3B101F] cursor-pointer"
                  >
                    {msg.is_read ? (
                      <>
                        <MailOpen className="w-3.5 h-3.5" />
                        <span>Mark Unread</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark Read</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    aria-label="Delete message"
                    className="p-2 rounded-lg border border-rose-400/25 text-rose-300 hover:bg-rose-950/50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#FAF4F0]/90 whitespace-pre-wrap leading-relaxed pt-2 border-t border-[#C58B86]/15">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. WEBSITE SETTINGS MANAGER
// ---------------------------------------------------------------------------
interface WebsiteSettingsManagerProps {
  settings: SiteSettings;
  token: string | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function WebsiteSettingsManager({
  settings,
  token,
  onRefresh,
  onNotify,
}: WebsiteSettingsManagerProps) {
  const [siteTitle, setSiteTitle] = useState(settings.site_title);
  const [tagline, setTagline] = useState(settings.portfolio_tagline);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSiteTitle(settings.site_title);
    setTagline(settings.portfolio_tagline);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(
        {
          ...settings,
          site_title: siteTitle.trim(),
          portfolio_tagline: tagline.trim(),
        },
        token,
      );
      onNotify('Website settings saved.');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#FAF4F0]">
          Website Settings
        </h2>
        <p className="text-xs text-[#D9AAA2] mt-1">
          Configure navigation brand title and footer tagline displayed across the public portfolio.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C58B86]/25 bg-[#1B1316] p-6 space-y-5 max-w-2xl"
      >
        <div className="space-y-1.5">
          <label className="block text-xs text-[#E8C9B8]">Navigation Brand Title</label>
          <input
            type="text"
            required
            value={siteTitle}
            onChange={(e) => setSiteTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs text-[#E8C9B8]">Portfolio Tagline</label>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] text-[#241A1D] text-xs font-semibold cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Website Settings'}
        </button>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. PDF SETTINGS & LIVE GENERATOR MANAGER
// ---------------------------------------------------------------------------
interface PdfSettingsManagerProps {
  portfolioBundle: PortfolioBundle;
  token: string | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const SECTION_LABELS: { key: keyof PdfSectionToggles; label: string }[] = [
  { key: 'about', label: 'About Me' },
  { key: 'education', label: 'Education Timeline' },
  { key: 'experience', label: 'Internship & Experience' },
  { key: 'skills', label: 'Technical Skills' },
  { key: 'projects', label: 'Published Projects' },
  { key: 'certifications', label: 'Certifications & Achievements' },
  { key: 'contact', label: 'Contact & Social Links' },
];

export function PdfSettingsManager({
  portfolioBundle,
  token,
  onRefresh,
  onNotify,
}: PdfSettingsManagerProps) {
  const { settings } = portfolioBundle;
  const [pdfEnabled, setPdfEnabled] = useState(settings.pdf_enabled);
  const [pdfTitle, setPdfTitle] = useState(settings.pdf_title);
  const [sections, setSections] = useState<PdfSectionToggles>(settings.pdf_sections);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    setPdfEnabled(settings.pdf_enabled);
    setPdfTitle(settings.pdf_title);
    setSections(settings.pdf_sections);
  }, [settings]);

  const draftBundle: PortfolioBundle = {
    ...portfolioBundle,
    projects: portfolioBundle.projects.filter((p) => p.is_published),
    skills: portfolioBundle.skills.filter((s) => s.is_visible),
    settings: {
      ...settings,
      pdf_enabled: pdfEnabled,
      pdf_title: pdfTitle,
      pdf_sections: sections,
    },
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(
        {
          ...settings,
          pdf_enabled: pdfEnabled,
          pdf_title: pdfTitle.trim(),
          pdf_sections: sections,
        },
        token,
      );
      onNotify('PDF configuration saved.');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handlePreviewPdf = async () => {
    setGenerating(true);
    try {
      const originUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const blob = await pdf(
        <PortfolioPdfDocument data={draftBundle} originUrl={originUrl} />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = async () => {
    setGenerating(true);
    try {
      const originUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const blob = await pdf(
        <PortfolioPdfDocument data={draftBundle} originUrl={originUrl} />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(portfolioBundle.profile.full_name || 'Sanjana_Chinta').replace(/\s+/g, '_')}_Portfolio.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#FAF4F0]">
          PDF Portfolio Settings
        </h2>
        <p className="text-xs text-[#D9AAA2] mt-1">
          Control public download availability, PDF document title, included sections, and preview the live generated A4 PDF.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#C58B86]/25 bg-[#1B1316] p-6 space-y-6 max-w-2xl"
      >
        <label className="flex items-center justify-between gap-4 p-4 rounded-xl border border-[#C58B86]/20 bg-[#241A1D] cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#FAF4F0]">
              Enable Public Portfolio PDF Download
            </p>
            <p className="text-xs text-[#D9AAA2] mt-0.5">
              Allow visitors to generate and download the A4 portfolio PDF from the public site.
            </p>
          </div>
          <input
            type="checkbox"
            checked={pdfEnabled}
            onChange={(e) => setPdfEnabled(e.target.checked)}
            className="w-5 h-5 accent-[#C58B86]"
          />
        </label>

        <div className="space-y-1.5">
          <label className="block text-xs text-[#E8C9B8]">PDF Document Title</label>
          <input
            type="text"
            required
            value={pdfTitle}
            onChange={(e) => setPdfTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-medium text-[#E8C9B8]">Sections Included in PDF</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SECTION_LABELS.map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-[#C58B86]/20 bg-[#241A1D] text-xs text-[#FAF4F0] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={sections[item.key]}
                  onChange={(e) =>
                    setSections({ ...sections, [item.key]: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#C58B86]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] text-[#241A1D] text-xs font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save PDF Settings'}
          </button>

          <button
            type="button"
            onClick={handlePreviewPdf}
            disabled={generating}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#C58B86]/40 text-xs font-semibold text-[#FAF4F0] hover:bg-[#3B101F] cursor-pointer"
          >
            {generating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-[#E8C9B8]" />
            )}
            <span>Preview PDF</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={generating}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#C58B86]/40 bg-[#511B30]/70 text-xs font-semibold text-[#FAF4F0] hover:bg-[#681F3A] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#E8C9B8]" />
            <span>Generate &amp; Download Latest PDF</span>
          </button>
        </div>
      </form>

      {previewUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-4xl h-[86vh] rounded-2xl border border-[#C58B86]/40 bg-[#241A1D] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#C58B86]/20 bg-[#3B101F]/70">
              <span className="text-xs font-mono text-[#E8C9B8]">
                A4 PORTFOLIO PDF PREVIEW
              </span>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                }}
                className="p-1.5 rounded-lg border border-[#C58B86]/30 text-[#FAF4F0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <iframe
              src={previewUrl}
              title="Portfolio PDF Preview"
              className="flex-1 w-full bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
