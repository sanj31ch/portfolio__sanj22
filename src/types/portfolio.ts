export interface ProfileData {
  id: string;
  full_name: string;
  headline: string;
  hero_subtitle: string;
  intro: string;
  about_me: string;
  email: string;
  location: string;
  linkedin_url: string;
  github_url: string;
  avatar_url: string;
  resume_url: string;
  languages: string[];
  updated_at: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  short_description: string;
  description: string;
  problem_solved: string;
  features: string[];
  technologies: string[];
  contribution: string;
  status_label: string;
  image_url: string;
  github_url: string;
  live_demo_url: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export type SkillCategory =
  | 'Programming Languages'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Database Technologies'
  | 'Artificial Intelligence & Machine Learning'
  | 'Developer Tools'
  | 'Core Computer Science';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory | string;
  icon_key: string;
  is_visible: boolean;
  sort_order: number;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  timeframe: string;
  status: string;
  score: string;
  details: string;
  sort_order: number;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  duration: string;
  work_mode: string;
  description: string;
  highlights: string[];
  certificate_url: string;
  sort_order: number;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  category: 'Internship' | 'Certification' | 'Achievement' | string;
  description: string;
  file_url: string;
  file_type: 'image' | 'pdf' | 'none' | string;
  sort_order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface PdfSectionToggles {
  about: boolean;
  education: boolean;
  skills: boolean;
  projects: boolean;
  experience: boolean;
  certifications: boolean;
  contact: boolean;
}

export interface SiteSettings {
  id: string;
  site_title: string;
  portfolio_tagline: string;
  pdf_enabled: boolean;
  pdf_title: string;
  pdf_sections: PdfSectionToggles;
  updated_at: string;
}

export interface PortfolioBundle {
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillItem[];
  education: EducationItem[];
  experience: ExperienceItem[];
  certifications: CertificationItem[];
  settings: SiteSettings;
}

export interface AuthState {
  mode: 'supabase' | 'local';
  authenticated: boolean;
  needsSetup: boolean;
  email: string | null;
  token: string | null;
}
