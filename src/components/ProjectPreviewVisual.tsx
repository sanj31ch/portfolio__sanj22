import { Cpu, Database, FileSpreadsheet, Home, Library, ShieldCheck } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';

interface ProjectPreviewVisualProps {
  project: ProjectItem;
}

export function ProjectPreviewVisual({ project }: ProjectPreviewVisualProps) {
  if (project.image_url) {
    return (
      <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-[#C58B86]/25 bg-[#241A1D]">
        <img
          src={project.image_url}
          alt={`${project.title} preview`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const lowerTitle = project.title.toLowerCase();

  let IconComponent = Database;
  let architectureNodes = ['Client Interface', 'Application Logic', 'Database Layer'];

  if (lowerTitle.includes('smart home') || lowerTitle.includes('voice')) {
    IconComponent = Home;
    architectureNodes = ['Voice Input', 'Flask API + ML', 'ESP32 + MySQL'];
  } else if (lowerTitle.includes('library')) {
    IconComponent = Library;
    architectureNodes = ['Web Catalog UI', 'Flask CRUD Routes', 'MySQL Schema'];
  } else if (lowerTitle.includes('mis') || lowerTitle.includes('report')) {
    IconComponent = FileSpreadsheet;
    architectureNodes = ['Data Ingestion', 'Python Aggregator', 'MIS Report Output'];
  } else if (lowerTitle.includes('attendance')) {
    IconComponent = ShieldCheck;
    architectureNodes = ['User Login Flow', 'Session Validation', 'Attendance Logs'];
  } else if (lowerTitle.includes('scheme') || lowerTitle.includes('hostel')) {
    IconComponent = Cpu;
    architectureNodes = ['Record Registry', 'Query Indexing', 'Structured Storage'];
  }

  return (
    <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-[#C58B86]/25 bg-gradient-to-br from-[#3B101F] via-[#241A1D] to-[#511B30]/70 p-6 flex flex-col justify-between">
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(rgba(232, 201, 184, 0.35) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="w-11 h-11 rounded-lg bg-[#511B30] border border-[#C58B86]/30 flex items-center justify-center">
          <IconComponent className="w-5 h-5 text-[#E8C9B8]" />
        </div>
        <span className="text-xs font-mono text-[#D9AAA2] tracking-wide">
          {project.status_label || 'Software System'}
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-3 my-auto py-4">
        {architectureNodes.map((node, index) => (
          <div
            key={node}
            className="rounded-lg border border-[#C58B86]/20 bg-[#241A1D]/75 px-3 py-3 text-center"
          >
            <div className="text-[11px] font-mono text-[#C58B86] mb-1 tabular-nums">
              0{index + 1}
            </div>
            <div className="text-xs font-medium text-[#FAF4F0] leading-snug">{node}</div>
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between text-xs text-[#D9AAA2]/90 border-t border-[#C58B86]/15 pt-3">
        <span className="truncate max-w-[70%] font-medium text-[#FAF4F0]">
          {project.title}
        </span>
        <span className="font-mono text-[#C58B86] shrink-0">
          {project.technologies.slice(0, 3).join(' · ')}
        </span>
      </div>
    </div>
  );
}
