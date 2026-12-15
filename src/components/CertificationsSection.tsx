import { useState } from 'react';
import { motion } from 'motion/react';
import { Award, Eye, FileText, X } from 'lucide-react';
import type { CertificationItem } from '../types/portfolio';

interface CertificationsSectionProps {
  certifications: CertificationItem[];
}

export function CertificationsSection({ certifications }: CertificationsSectionProps) {
  const [activeCert, setActiveCert] = useState<CertificationItem | null>(null);

  if (certifications.length === 0) return null;

  return (
    <section
      id="certifications"
      className="py-20 sm:py-24 border-b border-[#C58B86]/15 bg-[#1B1316]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 mb-12">
          <p className="text-xs font-mono tracking-[0.18em] text-[#C58B86]">
            CREDENTIALS &amp; PARTICIPATION
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FAF4F0]">
              Certifications &amp; Achievements
            </h2>
            <p className="text-sm text-[#D9AAA2] max-w-md">
              Verified certifications, internship credentials, and technical quiz achievements.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {certifications.map((cert, index) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.25) }}
              className="rounded-xl border border-[#C58B86]/20 bg-[#241A1D]/95 hover:border-[#C58B86]/50 p-6 flex flex-col justify-between gap-5 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-lg bg-[#3B101F] border border-[#C58B86]/30 flex items-center justify-center shrink-0">
                    {cert.file_type === 'pdf' ? (
                      <FileText className="w-4 h-4 text-[#E8C9B8]" />
                    ) : (
                      <Award className="w-4 h-4 text-[#E8C9B8]" />
                    )}
                  </div>
                  <span className="text-xs font-mono text-[#C58B86]">
                    {cert.category}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-base font-semibold text-[#FAF4F0] leading-snug">
                    {cert.title}
                  </h3>
                  <p className="text-xs font-medium text-[#D9AAA2]">
                    {cert.issuer}
                  </p>
                </div>

                {cert.description && (
                  <p className="text-sm text-[#FAF4F0]/75 leading-relaxed">
                    {cert.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#C58B86]/15 flex items-center justify-between">
                {cert.file_url ? (
                  <button
                    type="button"
                    onClick={() => setActiveCert(cert)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#E8C9B8] hover:text-[#FAF4F0] transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View Certificate</span>
                  </button>
                ) : (
                  <span className="text-xs text-[#D9AAA2]/65">
                    Document upload available via Admin
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Certificate Viewer Modal */}
      {activeCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.title}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-3xl rounded-2xl border border-[#C58B86]/35 bg-[#241A1D] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#C58B86]/20 bg-[#3B101F]/70">
              <div>
                <h3 className="font-display text-base font-semibold text-[#FAF4F0]">
                  {activeCert.title}
                </h3>
                <p className="text-xs text-[#D9AAA2]">{activeCert.issuer}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close certificate preview"
                className="w-9 h-9 rounded-lg border border-[#C58B86]/30 flex items-center justify-center text-[#FAF4F0] hover:bg-[#511B30] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 max-h-[75vh] overflow-auto flex items-center justify-center bg-[#1B1316]">
              {activeCert.file_type === 'pdf' || activeCert.file_url.endsWith('.pdf') ? (
                <div className="w-full space-y-4">
                  <iframe
                    src={activeCert.file_url}
                    title={activeCert.title}
                    className="w-full h-[58vh] rounded-lg border border-[#C58B86]/20"
                  />
                  <div className="flex justify-end">
                    <a
                      href={activeCert.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-lg bg-[#C58B86] text-[#241A1D] text-xs font-semibold"
                    >
                      Open PDF in New Tab
                    </a>
                  </div>
                </div>
              ) : (
                <img
                  src={activeCert.file_url}
                  alt={activeCert.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[65vh] rounded-lg object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
