import { motion } from 'motion/react';
import { GraduationCap } from 'lucide-react';
import type { EducationItem } from '../types/portfolio';

interface EducationSectionProps {
  education: EducationItem[];
}

export function EducationSection({ education }: EducationSectionProps) {
  if (education.length === 0) return null;

  return (
    <section
      id="education"
      className="py-20 sm:py-24 border-b border-[#C58B86]/15 bg-[#241A1D]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 mb-12">
          <p className="text-xs font-mono tracking-[0.18em] text-[#C58B86]">
            ACADEMIC BACKGROUND
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FAF4F0]">
            Education Timeline
          </h2>
        </div>

        <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-[11px] sm:before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-[#C58B86] before:via-[#C58B86]/40 before:to-transparent">
          {education.map((edu, index) => (
            <motion.div
              key={edu.id}
              initial={{ opacity: 0, x: -14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="relative"
            >
              <div className="absolute -left-6 sm:-left-8 top-6 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#3B101F] border-2 border-[#C58B86] flex items-center justify-center shadow-md shadow-[#3B101F]">
                <GraduationCap className="w-3.5 h-3.5 text-[#E8C9B8]" />
              </div>

              <div className="ml-4 sm:ml-6 rounded-2xl border border-[#C58B86]/25 bg-[#3B101F]/40 hover:bg-[#3B101F]/60 transition-colors p-6 sm:p-7 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#D9AAA2]">
                  <span>{edu.timeframe}</span>
                  <span className="text-[#E8C9B8]">
                    {[edu.status, edu.score].filter(Boolean).join(' · ')}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl font-bold text-[#FAF4F0]">
                    {edu.degree}
                  </h3>
                  <p className="text-sm sm:text-base font-medium text-[#D9AAA2] mt-1">
                    {edu.institution}
                  </p>
                </div>

                {edu.details && (
                  <p className="text-sm text-[#FAF4F0]/80 leading-relaxed pt-1">
                    {edu.details}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
