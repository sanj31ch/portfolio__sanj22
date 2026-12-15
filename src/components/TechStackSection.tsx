import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { SkillItem } from '../types/portfolio';
import { TechIcon } from './TechIcon';

interface TechStackSectionProps {
  skills: SkillItem[];
}

const CATEGORY_ORDER = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Database Technologies',
  'Artificial Intelligence & Machine Learning',
  'Developer Tools',
  'Core Computer Science',
];

export function TechStackSection({ skills }: TechStackSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const present = new Set(skills.map((s) => s.category));
    const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
    for (const c of present) {
      if (!ordered.includes(c)) ordered.push(c);
    }
    return ordered;
  }, [skills]);

  const uniqueMarqueeSkills = useMemo(() => {
    const seen = new Set<string>();
    return skills.filter((skill) => {
      const key = `${skill.name.toLowerCase()}::${skill.icon_key.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [skills]);

  const filteredCategories =
    selectedCategory === 'All'
      ? categories
      : categories.filter((c) => c === selectedCategory);

  return (
    <section
      id="tech-stack"
      className="py-20 sm:py-24 border-b border-[#C58B86]/15 bg-[#1B1316]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="space-y-4 mb-10"
        >
          <p className="text-xs font-mono tracking-[0.18em] text-[#E58A54]">
            TECHNICAL TOOLKIT
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FAF4F0]">
              Tech Stack &amp; Core Foundations
            </h2>
            <p className="text-sm text-[#D9AAA2] max-w-md">
              Languages, frameworks, databases, and computer science fundamentals I work with across academic and practical software projects.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Seamless Infinite Right-to-Left Marquee */}
      {uniqueMarqueeSkills.length > 0 && (
        <div
          className="marquee-wrapper relative w-full overflow-hidden py-5 mb-14 border-y border-[#E58A54]/20 bg-[#241A1D]/90"
          aria-label="Continuous scrolling list of technologies"
        >
          {/* Edge fade gradients */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10 bg-gradient-to-r from-[#1B1316] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10 bg-gradient-to-l from-[#1B1316] to-transparent"
          />

          <div className="animate-marquee gap-4 px-4">
            {[0, 1].map((dupIndex) => (
              <div
                key={dupIndex}
                aria-hidden={dupIndex === 1}
                className="flex items-center gap-4 shrink-0"
              >
                {uniqueMarqueeSkills.map((skill) => (
                  <div
                    key={`${dupIndex}-${skill.id}`}
                    className="group/item flex items-center gap-3 px-4 py-2.5 rounded-xl border border-[#C58B86]/25 bg-[#3B101F]/45 hover:bg-[#511B30]/80 hover:border-[#E58A54]/70 hover:shadow-lg hover:shadow-[#E58A54]/10 transition-all duration-200 hover:scale-[1.03] shrink-0"
                  >
                    <TechIcon iconKey={skill.icon_key} className="w-5 h-5 shrink-0" />
                    <span className="text-sm font-medium text-[#FAF4F0] whitespace-nowrap">
                      {skill.name}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter Tabs + Clean Categorized Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div
          role="tablist"
          aria-label="Filter technologies by category"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'All'}
            onClick={() => setSelectedCategory('All')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#E58A54] text-[#1B1316] font-semibold'
                : 'bg-[#3B101F]/50 text-[#D9AAA2] border border-[#C58B86]/20 hover:text-[#FAF4F0] hover:border-[#C58B86]/45'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#E58A54] text-[#1B1316] font-semibold'
                  : 'bg-[#3B101F]/50 text-[#D9AAA2] border border-[#C58B86]/20 hover:text-[#FAF4F0] hover:border-[#C58B86]/45'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category) => {
            const categorySkills = skills.filter((s) => s.category === category);
            return (
              <div
                key={category}
                className="rounded-xl border border-[#C58B86]/20 bg-[#241A1D]/90 p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#C58B86]/15">
                  <h3 className="font-display text-base font-semibold text-[#FAF4F0]">
                    {category}
                  </h3>
                  <span className="text-xs font-mono text-[#E58A54] tabular-nums">
                    {categorySkills.length}
                  </span>
                </div>

                <ul className="grid grid-cols-1 gap-2.5">
                  {categorySkills.map((skill) => (
                    <li
                      key={skill.id}
                      className="flex items-center gap-3 py-1.5 px-2.5 rounded-lg bg-[#3B101F]/30 border border-transparent hover:border-[#E58A54]/35 transition-colors"
                    >
                      <TechIcon iconKey={skill.icon_key} className="w-5 h-5 shrink-0" />
                      <span className="text-sm text-[#FAF4F0]/90 font-medium">
                        {skill.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
