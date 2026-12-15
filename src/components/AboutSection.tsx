import { motion } from 'motion/react';
import { Award, Code2, Cpu, GraduationCap } from 'lucide-react';
import type { ProfileData } from '../types/portfolio';

interface AboutSectionProps {
  profile: ProfileData;
}

const FOCUS_AREAS = [
  {
    icon: Code2,
    title: 'Software & Full-Stack Development',
    description:
      'Building practical applications using Python, Java, C++, Flask, React, and clean RESTful workflows.',
  },
  {
    icon: Cpu,
    title: 'Artificial Intelligence & ML',
    description:
      'Exploring machine learning fundamentals, supervised models, and practical automation systems.',
  },
  {
    icon: GraduationCap,
    title: 'Academic Foundation',
    description:
      'Completed Diploma in Computer Engineering with 90.18%; currently pursuing B.Tech (DSY) at AGPIT, Solapur.',
  },
  {
    icon: Award,
    title: 'Data & Database Systems',
    description:
      'Designing structured SQL and MySQL schemas alongside practical data analysis and MIS reporting workflows.',
  },
];

export function AboutSection({ profile }: AboutSectionProps) {
  const paragraphs = profile.about_me
    .split('\n\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section id="about" className="py-20 sm:py-24 border-b border-[#C58B86]/15 bg-[#241A1D]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
        >
          {/* Left narrative column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-mono tracking-[0.18em] text-[#C58B86]">
                ABOUT ME
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FAF4F0] [text-wrap:balance]">
                Engineering Practical Solutions Through Code and Curiosity
              </h2>
            </div>

            <div className="space-y-4 text-[#FAF4F0]/85 text-base leading-relaxed">
              {paragraphs.map((para, index) => (
                <p key={index}>{para}</p>
              ))}
            </div>

            {profile.languages && profile.languages.length > 0 && (
              <div className="pt-4 border-t border-[#C58B86]/15 text-sm text-[#D9AAA2]">
                <span className="font-medium text-[#E8C9B8]">Languages: </span>
                <span>{profile.languages.join(' · ')}</span>
              </div>
            )}
          </div>

          {/* Right structured highlight cards */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FOCUS_AREAS.map((area) => {
              const Icon = area.icon;
              return (
                <div
                  key={area.title}
                  className="rounded-xl border border-[#C58B86]/20 bg-[#3B101F]/35 hover:bg-[#3B101F]/60 hover:border-[#C58B86]/45 p-5 transition-colors duration-200"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#511B30] border border-[#C58B86]/30 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#E8C9B8]" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#FAF4F0] mb-2">
                    {area.title}
                  </h3>
                  <p className="text-sm text-[#D9AAA2]/90 leading-relaxed">
                    {area.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
