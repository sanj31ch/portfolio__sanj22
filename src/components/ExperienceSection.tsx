import { motion } from 'motion/react';
import { Briefcase, Check, FileText } from 'lucide-react';
import type { ExperienceItem } from '../types/portfolio';

interface ExperienceSectionProps {
  experience: ExperienceItem[];
}

export function ExperienceSection({ experience }: ExperienceSectionProps) {
  if (experience.length === 0) return null;

  return (
    <section
      id="experience"
      className="py-20 sm:py-24 border-b border-[#C58B86]/15 bg-[#1B1316]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 mb-12">
          <p className="text-xs font-mono tracking-[0.18em] text-[#C58B86]">
            PRACTICAL EXPOSURE
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FAF4F0]">
            Internship &amp; Experience
          </h2>
        </div>

        <div className="space-y-6">
          {experience.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="rounded-2xl border border-[#C58B86]/25 bg-gradient-to-br from-[#3B101F]/55 to-[#241A1D] p-6 sm:p-8"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-[#C58B86]/15">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#511B30] border border-[#C58B86]/35 flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5 text-[#E8C9B8]" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#FAF4F0]">
                      {item.organization}
                    </h3>
                    <p className="text-sm sm:text-base font-medium text-[#E8C9B8] mt-0.5">
                      {item.role}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#D9AAA2]">
                  <span>{item.duration}</span>
                  {item.work_mode && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.work_mode}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="pt-6 space-y-5">
                <p className="text-sm sm:text-base text-[#FAF4F0]/85 leading-relaxed">
                  {item.description}
                </p>

                {item.highlights && item.highlights.length > 0 && (
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {item.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5 text-sm text-[#D9AAA2]"
                      >
                        <Check className="w-4 h-4 text-[#C58B86] shrink-0 mt-0.5" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {item.certificate_url && (
                  <div className="pt-2">
                    <a
                      href={item.certificate_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#C58B86]/40 bg-[#511B30]/70 hover:bg-[#681F3A] text-xs font-semibold text-[#FAF4F0] transition-colors"
                    >
                      <FileText className="w-4 h-4 text-[#E8C9B8]" />
                      <span>View Internship Certificate</span>
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
