import {
  Brain,
  Code2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Layout,
  Network,
  Server,
  Sparkles,
  Terminal,
  Workflow,
  BarChart3,
} from 'lucide-react';

interface TechIconProps {
  iconKey: string;
  className?: string;
}

export function TechIcon({ iconKey, className = 'w-6 h-6' }: TechIconProps) {
  const key = (iconKey || '').toLowerCase().trim();

  switch (key) {
    case 'c':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2L20.66 7V17L12 22L3.34 17V7L12 2Z"
            stroke="#C58B86"
            strokeWidth="1.6"
            fill="#3B101F"
          />
          <path
            d="M15.4 9.5A4.2 4.2 0 1 0 15.4 14.5"
            stroke="#FAF4F0"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'cpp':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2L20.66 7V17L12 22L3.34 17V7L12 2Z"
            stroke="#D9AAA2"
            strokeWidth="1.6"
            fill="#3B101F"
          />
          <path
            d="M11.6 9.5A3.6 3.6 0 1 0 11.6 14.5"
            stroke="#FAF4F0"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M13.6 12H16.2M14.9 10.7V13.3M17.1 12H19.5M18.3 10.7V13.3"
            stroke="#E8C9B8"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'python':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3C8.5 3 8.8 4.6 8.8 4.6V6.8H12.2V7.6H7.2C7.2 7.6 4.5 7.3 4.5 11.2C4.5 15.1 6.8 14.9 6.8 14.9H8.3V13C8.3 13 8.2 10.5 10.8 10.5H14.5C14.5 10.5 16.7 10.5 16.7 8.4V4.8C16.7 4.8 17 3 12 3Z"
            fill="#E8C9B8"
          />
          <path
            d="M12 21C15.5 21 15.2 19.4 15.2 19.4V17.2H11.8V16.4H16.8C16.8 16.4 19.5 16.7 19.5 12.8C19.5 8.9 17.2 9.1 17.2 9.1H15.7V11C15.7 11 15.8 13.5 13.2 13.5H9.5C9.5 13.5 7.3 13.5 7.3 15.6V19.2C7.3 19.2 7 21 12 21Z"
            fill="#C58B86"
          />
          <circle cx="10.2" cy="5.2" r="0.8" fill="#241A1D" />
          <circle cx="13.8" cy="18.8" r="0.8" fill="#241A1D" />
        </svg>
      );
    case 'java':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M7 13H15.5C15.5 13 15.5 18 11.25 18C7 18 7 13 7 13Z"
            stroke="#E8C9B8"
            strokeWidth="1.6"
          />
          <path d="M15.5 13.8H17.2A1.8 1.8 0 0 1 17.2 16.8H15" stroke="#C58B86" strokeWidth="1.5" />
          <path d="M6 20.5H16.5" stroke="#C58B86" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M10 10C10 8.5 11.5 8 11.5 6.5C11.5 5.2 10.2 4.5 10.2 4.5M13 10C13 8.8 14 8.2 14 7"
            stroke="#D9AAA2"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" fill="#E8C9B8" />
          <path
            d="M10.5 11.5V16.2C10.5 17.3 9.7 17.9 8.7 17.9C7.9 17.9 7.4 17.5 7 16.9M14.2 16.9C14.7 17.6 15.4 17.9 16.3 17.9C17.4 17.9 18.2 17.3 18.2 16.3C18.2 15.4 17.6 15 16.4 14.5L15.8 14.2C14.9 13.8 14.5 13.5 14.5 12.8C14.5 12.1 15.1 11.6 16 11.6C16.8 11.6 17.4 11.9 17.8 12.5"
            stroke="#241A1D"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" fill="#C58B86" />
          <path
            d="M7 11.5H12M9.5 11.5V17.5M13.8 16.8C14.3 17.4 15 17.7 15.9 17.7C17 17.7 17.7 17.1 17.7 16.2C17.7 15.3 17.1 14.9 15.9 14.4L15.3 14.1C14.5 13.8 14.1 13.4 14.1 12.7C14.1 12 14.7 11.5 15.6 11.5C16.4 11.5 17 11.8 17.4 12.3"
            stroke="#241A1D"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'html5':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M4 3H20L18.5 18.5L12 20.5L5.5 18.5L4 3Z"
            stroke="#E8C9B8"
            strokeWidth="1.6"
            fill="#511B30"
          />
          <path
            d="M8 7.5H16M8.3 11.5H15.4L14.9 15.5L12 16.4L9.1 15.5L8.9 13.8"
            stroke="#FAF4F0"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'css3':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M4 3H20L18.5 18.5L12 20.5L5.5 18.5L4 3Z"
            stroke="#C58B86"
            strokeWidth="1.6"
            fill="#3B101F"
          />
          <path
            d="M8 7.5H16L15.5 11.5H9M15.3 11.5L14.9 15.5L12 16.4L9.1 15.5L8.9 13.8"
            stroke="#E8C9B8"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'react':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="1.8" fill="#E8C9B8" />
          <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#C58B86" strokeWidth="1.4" />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.5"
            transform="rotate(60 12 12)"
            stroke="#C58B86"
            strokeWidth="1.4"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.5"
            transform="rotate(120 12 12)"
            stroke="#C58B86"
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z"
            stroke="#C58B86"
            strokeWidth="1.6"
            fill="#3B101F"
          />
          <path
            d="M9.5 14.5V9.5L14.5 14.5V9.5"
            stroke="#E8C9B8"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'express':
      return <Server className={`${className} text-[#E8C9B8]`} />;
    case 'api':
      return <Globe className={`${className} text-[#C58B86]`} />;
    case 'fullstack':
      return <Layers className={`${className} text-[#D9AAA2]`} />;
    case 'mysql':
    case 'postgresql':
    case 'sql':
    case 'dbms':
      return <Database className={`${className} text-[#E8C9B8]`} />;
    case 'ai':
      return <Sparkles className={`${className} text-[#E8C9B8]`} />;
    case 'ml':
      return <Brain className={`${className} text-[#C58B86]`} />;
    case 'analytics':
      return <BarChart3 className={`${className} text-[#D9AAA2]`} />;
    case 'git':
      return <GitBranch className={`${className} text-[#E8C9B8]`} />;
    case 'github':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.48 2 2 6.58 2 12.22C2 16.73 4.87 20.55 8.84 21.9C9.34 22 9.52 21.68 9.52 21.41C9.52 21.17 9.51 20.36 9.51 19.5C7 19.97 6.35 18.87 6.15 18.3C6.04 18.01 5.55 17.12 5.12 16.88C4.77 16.69 4.27 16.22 5.11 16.21C5.9 16.2 6.46 16.95 6.65 17.26C7.55 18.8 8.99 18.37 9.56 18.1C9.65 17.44 9.91 16.99 10.2 16.73C7.98 16.47 5.66 15.6 5.66 11.71C5.66 10.6 6.05 9.69 6.69 8.98C6.59 8.72 6.24 7.67 6.79 6.26C6.79 6.26 7.63 5.99 9.54 7.3C10.34 7.07 11.19 6.96 12.04 6.96C12.89 6.96 13.74 7.07 14.54 7.3C16.45 5.98 17.29 6.26 17.29 6.26C17.84 7.67 17.49 8.72 17.39 8.98C18.03 9.69 18.42 10.59 18.42 11.71C18.42 15.61 16.09 16.47 13.87 16.73C14.23 17.05 14.55 17.66 14.55 18.61C14.55 19.97 14.54 21.07 14.54 21.41C14.54 21.68 14.72 22.01 15.23 21.9C19.14 20.55 22 16.72 22 12.22C22 6.58 17.52 2 12 2Z"
            fill="#FAF4F0"
          />
        </svg>
      );
    case 'vscode':
      return <FileCode2 className={`${className} text-[#C58B86]`} />;
    case 'linux':
    case 'terminal':
      return <Terminal className={`${className} text-[#E8C9B8]`} />;
    case 'responsive':
    case 'uiux':
      return <Layout className={`${className} text-[#D9AAA2]`} />;
    case 'datastructures':
    case 'algorithms':
      return <Workflow className={`${className} text-[#E8C9B8]`} />;
    case 'networks':
      return <Network className={`${className} text-[#C58B86]`} />;
    case 'os':
      return <HardDrive className={`${className} text-[#D9AAA2]`} />;
    case 'architecture':
      return <Cpu className={`${className} text-[#E8C9B8]`} />;
    default:
      return <Code2 className={`${className} text-[#C58B86]`} />;
  }
}
