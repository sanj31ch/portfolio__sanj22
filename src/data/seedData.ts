import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  PortfolioBundle,
  ProfileData,
  ProjectItem,
  SiteSettings,
  SkillItem,
} from '../types/portfolio';

export const SEED_PROFILE: ProfileData = {
  id: 'default-profile',
  full_name: 'Sanjana Chinta',
  headline: 'Aspiring Software Engineer | AI & ML Enthusiast | Computer Engineering Student',
  hero_subtitle:
    'Passionate about building meaningful technology solutions through software development, artificial intelligence, and modern web technologies.',
  intro:
    'I am a Computer Engineering student passionate about software development, artificial intelligence, machine learning, web development, and data analytics.',
  about_me:
    'I am a Direct Second Year B.Tech student in Computer Engineering at A.G. Patil Institute of Technology, Solapur (expected graduation 2029), building on a strong Diploma in Computer Engineering from Government Polytechnic, Solapur completed in 2026 with 90.18%.\n\nI enjoy learning new technologies and developing practical solutions through real-world projects across full-stack web development, database management, artificial intelligence, machine learning, and data analytics.\n\nMy goal is to continuously improve my technical knowledge, gain practical industry experience, and develop innovative, user-friendly software solutions.',
  email: 'sanjanachinta127@gmail.com',
  location: 'Solapur, Maharashtra, India',
  linkedin_url: 'https://www.linkedin.com/in/sanjana-chinta-b27b7b384/',
  github_url: 'https://github.com/sanj31ch',
  avatar_url: '',
  resume_url: '/assets/aistudio/Sanjana_Chinta_Resume__1__12dd4208.pdf',
  languages: ['Marathi', 'English', 'Hindi', 'Telugu'],
  updated_at: '2026-12-14T00:00:00.000Z',
};

export const SEED_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-smart-home',
    title: 'AI-Powered Smart Home Automation Using Voice Commands',
    short_description:
      'An intelligent home automation prototype that enables users to control connected appliances using voice commands.',
    description:
      'An intelligent home automation project that allows users to control home appliances through voice commands, combining a Kivy application interface, Flask-based API communication, ESP32 microcontroller integration, MySQL database storage, and machine-learning experimentation.',
    problem_solved:
      'Provides an accessible, hands-free interface for controlling everyday home appliances while maintaining structured device state logs.',
    features: [
      'Voice-based appliance control',
      'Light control',
      'Fan control and fan speed management',
      'Door lock control',
      'Flask-based API communication',
      'ESP32 integration',
      'MySQL database integration',
      'Machine Learning integration',
    ],
    technologies: ['Python', 'Kivy', 'Flask', 'ESP32', 'MySQL', 'Machine Learning'],
    contribution:
      'Designed the voice-command application workflow, Kivy interface, Flask API endpoints, and MySQL database schema for device tracking.',
    status_label: 'Final Diploma Prototype',
    image_url: '',
    github_url: '',
    live_demo_url: '',
    is_published: true,
    sort_order: 1,
    created_at: '2026-01-15T00:00:00.000Z',
  },
  {
    id: 'proj-library',
    title: 'Library Management System',
    short_description:
      'A web-based library management application designed to manage library information, student records, and book operations.',
    description:
      'A database-driven web-based library management application built with Python, Flask, and MySQL to organize library catalogs, student registries, and day-to-day book records cleanly.',
    problem_solved:
      'Replaces manual library registers with structured relational database workflows and quick CRUD operations.',
    features: [
      'Book management',
      'Student records',
      'MySQL database integration',
      'Library information management',
    ],
    technologies: ['Python', 'Flask', 'MySQL', 'HTML', 'CSS'],
    contribution:
      'Built the Flask application routes, MySQL relational tables, and responsive HTML/CSS management views.',
    status_label: 'Verified Repository',
    image_url: '',
    github_url: 'https://github.com/sanj31ch/library-management-system',
    live_demo_url: '',
    is_published: true,
    sort_order: 2,
    created_at: '2026-01-14T00:00:00.000Z',
  },
  {
    id: 'proj-scheme',
    title: 'Scheme Tracking System',
    short_description:
      'A structured management system developed to organize and track public scheme-related information.',
    description:
      'A project developed to manage and track scheme-related information in an organized manner, supporting fast data indexing and query execution across dynamic parameters.',
    problem_solved:
      'Organizes scattered scheme details into searchable, structured database records to reduce lookup time.',
    features: [
      'Structured scheme record tracking',
      'Organized data workflows',
      'Fast indexing and query execution',
      'Clean record management interface',
    ],
    technologies: ['Java', 'Python', 'SQL'],
    contribution:
      'Implemented structured data handling logic and SQL query workflows for tracking public scheme records.',
    status_label: 'Academic Project',
    image_url: '',
    github_url: '',
    live_demo_url: '',
    is_published: true,
    sort_order: 3,
    created_at: '2026-01-13T00:00:00.000Z',
  },
  {
    id: 'proj-mis',
    title: 'MIS Report Management System',
    short_description:
      'A system designed to organize, aggregate, and manage Management Information System (MIS) report information.',
    description:
      'A Management Information System (MIS) reporting module designed to cleanly aggregate, organize, process, and display administrative report-related information.',
    problem_solved:
      'Streamlines administrative reporting by organizing raw entries into structured, easy-to-review MIS report summaries.',
    features: [
      'Structured MIS report organization',
      'Data aggregation and processing',
      'Administrative report views',
      'Database-backed record management',
    ],
    technologies: ['Python', 'HTML', 'CSS', 'MySQL'],
    contribution:
      'Developed Python data processing logic and clean frontend templates for organizing administrative MIS reports.',
    status_label: 'Academic Project',
    image_url: '',
    github_url: '',
    live_demo_url: '',
    is_published: true,
    sort_order: 4,
    created_at: '2026-01-12T00:00:00.000Z',
  },
  {
    id: 'proj-hostel',
    title: 'Hostel Management System',
    short_description:
      'A management application designed to organize student housing records and hostel administration details.',
    description:
      'A standalone management application built to organize hostel-related records, student housing registries, and structured lookup operations smoothly.',
    problem_solved:
      'Simplifies hostel record administration by centralizing student housing registries and query workflows.',
    features: [
      'Hostel record organization',
      'Student housing registries',
      'Fast data indexing and retrieval',
      'Structured database workflows',
    ],
    technologies: ['Java', 'Python', 'Flask', 'SQL', 'Kivy'],
    contribution:
      'Programmed core management workflows and relational query logic to keep student housing records organized.',
    status_label: 'Academic Project',
    image_url: '',
    github_url: '',
    live_demo_url: '',
    is_published: true,
    sort_order: 5,
    created_at: '2026-01-11T00:00:00.000Z',
  },
  {
    id: 'proj-attendance',
    title: 'Attendance Management System',
    short_description:
      'An attendance tracking application featuring login authentication and database-backed automatic recording.',
    description:
      'An attendance management application with user login functionality and MySQL database integration for reliable, automatic attendance data management.',
    problem_solved:
      'Replaces manual paper attendance sheets with authenticated digital entry and automated database recording.',
    features: [
      'User login authentication',
      'Database connectivity',
      'Attendance records management',
      'Automatic attendance data management',
    ],
    technologies: ['Python', 'HTML', 'CSS', 'MySQL'],
    contribution:
      'Built the login flow, MySQL relational attendance tables, and automated attendance recording workflows.',
    status_label: 'Academic Project',
    image_url: '',
    github_url: '',
    live_demo_url: '',
    is_published: true,
    sort_order: 6,
    created_at: '2026-01-10T00:00:00.000Z',
  },
];

export const SEED_SKILLS: SkillItem[] = [
  // Programming Languages
  { id: 'sk-c', name: 'C', category: 'Programming Languages', icon_key: 'c', is_visible: true, sort_order: 1 },
  { id: 'sk-cpp', name: 'C++', category: 'Programming Languages', icon_key: 'cpp', is_visible: true, sort_order: 2 },
  { id: 'sk-py', name: 'Python', category: 'Programming Languages', icon_key: 'python', is_visible: true, sort_order: 3 },
  { id: 'sk-java', name: 'Java', category: 'Programming Languages', icon_key: 'java', is_visible: true, sort_order: 4 },
  { id: 'sk-js', name: 'JavaScript', category: 'Programming Languages', icon_key: 'javascript', is_visible: true, sort_order: 5 },
  { id: 'sk-ts', name: 'TypeScript', category: 'Programming Languages', icon_key: 'typescript', is_visible: true, sort_order: 6 },

  // Frontend Development
  { id: 'sk-html', name: 'HTML5', category: 'Frontend Development', icon_key: 'html5', is_visible: true, sort_order: 7 },
  { id: 'sk-css', name: 'CSS3', category: 'Frontend Development', icon_key: 'css3', is_visible: true, sort_order: 8 },
  { id: 'sk-fe-js', name: 'JavaScript', category: 'Frontend Development', icon_key: 'javascript', is_visible: true, sort_order: 9 },
  { id: 'sk-react', name: 'React.js', category: 'Frontend Development', icon_key: 'react', is_visible: true, sort_order: 10 },
  { id: 'sk-rwd', name: 'Responsive Web Design', category: 'Frontend Development', icon_key: 'responsive', is_visible: true, sort_order: 11 },
  { id: 'sk-uiux', name: 'UI/UX Fundamentals', category: 'Frontend Development', icon_key: 'uiux', is_visible: true, sort_order: 12 },

  // Backend Development
  { id: 'sk-node', name: 'Node.js', category: 'Backend Development', icon_key: 'nodejs', is_visible: true, sort_order: 13 },
  { id: 'sk-express', name: 'Express.js', category: 'Backend Development', icon_key: 'express', is_visible: true, sort_order: 14 },
  { id: 'sk-rest', name: 'REST APIs', category: 'Backend Development', icon_key: 'api', is_visible: true, sort_order: 15 },
  { id: 'sk-fullstack', name: 'Full Stack Development', category: 'Backend Development', icon_key: 'fullstack', is_visible: true, sort_order: 16 },

  // Database Technologies
  { id: 'sk-sql', name: 'SQL', category: 'Database Technologies', icon_key: 'sql', is_visible: true, sort_order: 17 },
  { id: 'sk-mysql', name: 'MySQL', category: 'Database Technologies', icon_key: 'mysql', is_visible: true, sort_order: 18 },
  { id: 'sk-pg', name: 'PostgreSQL', category: 'Database Technologies', icon_key: 'postgresql', is_visible: true, sort_order: 19 },
  { id: 'sk-dbms', name: 'Database Management Systems (DBMS)', category: 'Database Technologies', icon_key: 'dbms', is_visible: true, sort_order: 20 },

  // AI & ML
  { id: 'sk-ai', name: 'Artificial Intelligence (AI)', category: 'Artificial Intelligence & Machine Learning', icon_key: 'ai', is_visible: true, sort_order: 21 },
  { id: 'sk-ml', name: 'Machine Learning (ML)', category: 'Artificial Intelligence & Machine Learning', icon_key: 'ml', is_visible: true, sort_order: 22 },
  { id: 'sk-pyml', name: 'Python for AI/ML', category: 'Artificial Intelligence & Machine Learning', icon_key: 'python', is_visible: true, sort_order: 23 },
  { id: 'sk-da', name: 'Data Analysis', category: 'Artificial Intelligence & Machine Learning', icon_key: 'analytics', is_visible: true, sort_order: 24 },

  // Developer Tools
  { id: 'sk-git', name: 'Git', category: 'Developer Tools', icon_key: 'git', is_visible: true, sort_order: 25 },
  { id: 'sk-github', name: 'GitHub', category: 'Developer Tools', icon_key: 'github', is_visible: true, sort_order: 26 },
  { id: 'sk-vscode', name: 'VS Code', category: 'Developer Tools', icon_key: 'vscode', is_visible: true, sort_order: 27 },
  { id: 'sk-linux', name: 'Linux', category: 'Developer Tools', icon_key: 'linux', is_visible: true, sort_order: 28 },
  { id: 'sk-cli', name: 'Command Line', category: 'Developer Tools', icon_key: 'terminal', is_visible: true, sort_order: 29 },

  // Core Computer Science
  { id: 'sk-ds', name: 'Data Structures', category: 'Core Computer Science', icon_key: 'datastructures', is_visible: true, sort_order: 30 },
  { id: 'sk-algo', name: 'Algorithms', category: 'Core Computer Science', icon_key: 'algorithms', is_visible: true, sort_order: 31 },
  { id: 'sk-oop', name: 'Object-Oriented Programming', category: 'Core Computer Science', icon_key: 'oop', is_visible: true, sort_order: 32 },
  { id: 'sk-cn', name: 'Computer Networks', category: 'Core Computer Science', icon_key: 'networks', is_visible: true, sort_order: 33 },
  { id: 'sk-os', name: 'Operating Systems', category: 'Core Computer Science', icon_key: 'os', is_visible: true, sort_order: 34 },
  { id: 'sk-ca', name: 'Computer Architecture', category: 'Core Computer Science', icon_key: 'architecture', is_visible: true, sort_order: 35 },
];

export const SEED_EDUCATION: EducationItem[] = [
  {
    id: 'edu-btech',
    degree: 'B.Tech in Computer Engineering',
    institution: 'A.G. Patil Institute of Technology, Solapur',
    timeframe: 'Expected Graduation: 2029',
    status: 'Currently Pursuing',
    score: 'Direct Second Year (DSY)',
    details:
      'Advancing core software engineering, artificial intelligence, machine learning, algorithms, and full-stack development foundations.',
    sort_order: 1,
  },
  {
    id: 'edu-diploma',
    degree: 'Diploma in Computer Engineering',
    institution: 'Government Polytechnic',
    timeframe: 'Completed: 2026',
    status: 'Completed',
    score: '90.18%',
    details:
      'Graduated with distinction (90.18%), completing practical engineering projects in IoT voice automation, Python/Flask systems, and relational databases.',
    sort_order: 2,
  },
];

export const SEED_EXPERIENCE: ExperienceItem[] = [
  {
    id: 'exp-zp-solapur',
    organization: 'Zilla Parishad, Solapur',
    role: 'Web Development Intern',
    duration: '3 Months',
    work_mode: 'Group-based Website Development',
    description:
      'Gained practical exposure to website development and collaborative project work. Worked with team members and gained experience understanding development tasks and practical implementation.',
    highlights: [
      'Engineered and deployed 5 responsive websites for administrative departments using HTML, CSS, and JavaScript.',
      'Aligned frontend user requirements with clean styling scripts to reduce manual departmental overhead.',
      'Constructed secure client-side code structures in compliance with official technical checklists.',
      'Performed code validation and UI layout verification for seamless user experience.',
    ],
    certificate_url: '',
    sort_order: 1,
  },
];

export const SEED_CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert-zp',
    title: 'Internship Certificate – Zilla Parishad, Solapur',
    issuer: 'Zilla Parishad, Solapur',
    category: 'Internship',
    description: '3-month group-based website development internship completion certificate.',
    file_url: '',
    file_type: 'none',
    sort_order: 1,
  },
  {
    id: 'cert-ms-java',
    title: 'Microsoft Java Certification',
    issuer: 'Microsoft',
    category: 'Certification',
    description: 'Verified learning and foundational assessment in Java programming.',
    file_url: '',
    file_type: 'none',
    sort_order: 2,
  },
  {
    id: 'cert-ms-cpp',
    title: 'Microsoft C++ Certification',
    issuer: 'Microsoft',
    category: 'Certification',
    description: 'Verified learning and foundational assessment in C++ programming.',
    file_url: '',
    file_type: 'none',
    sort_order: 3,
  },
  {
    id: 'cert-ms-ds',
    title: 'Microsoft Data Structures Certification',
    issuer: 'Microsoft',
    category: 'Certification',
    description: 'Verified learning and foundational assessment in Data Structures.',
    file_url: '',
    file_type: 'none',
    sort_order: 4,
  },
  {
    id: 'cert-infosys',
    title: 'Infosys Springboard Certifications',
    issuer: 'Infosys Springboard',
    category: 'Certification',
    description: 'Technical coursework and foundational software engineering learning modules.',
    file_url: '',
    file_type: 'none',
    sort_order: 5,
  },
  {
    id: 'cert-soni-quiz',
    title: 'Technical Quiz Participation – Soni Dhobi College',
    issuer: 'Soni Dhobi College',
    category: 'Achievement',
    description: 'Participated in inter-collegiate technical quiz competition.',
    file_url: '',
    file_type: 'none',
    sort_order: 6,
  },
  {
    id: 'cert-agp-quiz',
    title: 'A.G. Patil Technical Quiz – Successfully Cleared Two Rounds',
    issuer: 'A.G. Patil Institute of Technology',
    category: 'Achievement',
    description: 'Successfully cleared two rounds and competed in the third round of the institute technical quiz.',
    file_url: '',
    file_type: 'none',
    sort_order: 7,
  },
];

export const SEED_SETTINGS: SiteSettings = {
  id: 'default-settings',
  site_title: 'Sanjana Chinta',
  portfolio_tagline: 'Building practical solutions through code, creativity, and continuous learning.',
  pdf_enabled: true,
  pdf_title: 'Sanjana Chinta — Software Engineer Portfolio',
  pdf_sections: {
    about: true,
    education: true,
    skills: true,
    projects: true,
    experience: true,
    certifications: true,
    contact: true,
  },
  updated_at: '2026-12-14T00:00:00.000Z',
};

export const SEED_BUNDLE: PortfolioBundle = {
  profile: SEED_PROFILE,
  projects: SEED_PROJECTS,
  skills: SEED_SKILLS,
  education: SEED_EDUCATION,
  experience: SEED_EXPERIENCE,
  certifications: SEED_CERTIFICATIONS,
  settings: SEED_SETTINGS,
};
