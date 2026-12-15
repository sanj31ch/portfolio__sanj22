import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { SEED_BUNDLE } from './src/data/seedData.ts';
import type {
  CertificationItem,
  ContactMessage,
  EducationItem,
  ExperienceItem,
  PortfolioBundle,
  ProfileData,
  ProjectItem,
  SiteSettings,
  SkillItem,
} from './src/types/portfolio.ts';

interface StoredAuth {
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

interface DatabaseSchema extends PortfolioBundle {
  contact_messages: ContactMessage[];
}

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'portfolio.json');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function readDatabase(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    const initial: DatabaseSchema = {
      ...structuredClone(SEED_BUNDLE),
      contact_messages: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw) as DatabaseSchema;
  } catch {
    const fallback: DatabaseSchema = {
      ...structuredClone(SEED_BUNDLE),
      contact_messages: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function writeDatabase(data: DatabaseSchema): void {
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

function readStoredAuth(): StoredAuth | null {
  if (!fs.existsSync(AUTH_FILE)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) as StoredAuth;
  } catch {
    return null;
  }
}

function writeStoredAuth(auth: StoredAuth): void {
  const tmpFile = `${AUTH_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(auth, null, 2), 'utf8');
  fs.renameSync(tmpFile, AUTH_FILE);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifySecretEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 12,
    }),
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifySessionToken(token: string): { email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!verifySecretEqual(signature, expected)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email: string;
      exp: number;
    };
    if (!decoded.email || Date.now() > decoded.exp) return null;
    return { email: decoded.email };
  } catch {
    return null;
  }
}

function sanitizeUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice(7).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Session invalid or expired.' });
    return;
  }
  res.locals.adminEmail = session.email;
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded files safely
  app.use('/uploads', express.static(UPLOADS_DIR, { fallthrough: false }));
  app.use('/uploads', (_err: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(404).json({ error: 'File not found.' });
  });

  // -------------------------------------------------------------------------
  // Auth Endpoints
  // -------------------------------------------------------------------------
  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const stored = readStoredAuth();
    const needsSetup = !envPassword && !stored;
    res.json({
      mode: 'local',
      needsSetup,
    });
  });

  app.post('/api/auth/setup', (req: Request, res: Response) => {
    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const existing = readStoredAuth();
    if (envPassword || existing) {
      res.status(409).json({ error: 'Admin account is already configured.' });
      return;
    }

    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid admin email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    writeStoredAuth({
      email,
      passwordHash,
      salt,
      createdAt: new Date().toISOString(),
    });

    const token = signSessionToken(email);
    res.status(201).json({ email, token });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const envEmail = (process.env.ADMIN_EMAIL || 'sanjanachinta127@gmail.com').trim().toLowerCase();

    if (envPassword) {
      const emailOk = verifySecretEqual(email, envEmail);
      const passOk = verifySecretEqual(password, envPassword);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      const token = signSessionToken(envEmail);
      res.json({ email: envEmail, token });
      return;
    }

    const stored = readStoredAuth();
    if (!stored) {
      res.status(409).json({ error: 'Admin account has not been claimed yet.' });
      return;
    }

    const computed = hashPassword(password, stored.salt);
    const emailOk = verifySecretEqual(email, stored.email.toLowerCase());
    const passOk = verifySecretEqual(computed, stored.passwordHash);
    if (!emailOk || !passOk) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signSessionToken(stored.email);
    res.json({ email: stored.email, token });
  });

  app.get('/api/auth/verify', requireAdmin, (_req: Request, res: Response) => {
    res.json({ authenticated: true, email: res.locals.adminEmail });
  });

  // -------------------------------------------------------------------------
  // Public Portfolio Endpoints
  // -------------------------------------------------------------------------
  app.get('/api/portfolio', (_req: Request, res: Response) => {
    const db = readDatabase();
    res.json({
      profile: db.profile,
      projects: db.projects
        .filter((p) => p.is_published)
        .sort((a, b) => a.sort_order - b.sort_order),
      skills: db.skills
        .filter((s) => s.is_visible)
        .sort((a, b) => a.sort_order - b.sort_order),
      education: [...db.education].sort((a, b) => a.sort_order - b.sort_order),
      experience: [...db.experience].sort((a, b) => a.sort_order - b.sort_order),
      certifications: [...db.certifications].sort((a, b) => a.sort_order - b.sort_order),
      settings: db.settings,
    });
  });

  app.post('/api/contact', (req: Request, res: Response) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const message = String(req.body?.message || '').trim();

    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Please provide your full name (2–120 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (subject.length < 2 || subject.length > 180) {
      res.status(400).json({ error: 'Please provide a subject (2–180 characters).' });
      return;
    }
    if (message.length < 10 || message.length > 4000) {
      res.status(400).json({ error: 'Message must be between 10 and 4000 characters.' });
      return;
    }

    const db = readDatabase();
    const entry: ContactMessage = {
      id: `msg-${crypto.randomUUID()}`,
      name,
      email,
      subject,
      message,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    db.contact_messages.unshift(entry);
    writeDatabase(db);
    res.status(201).json({ success: true, id: entry.id });
  });

  // -------------------------------------------------------------------------
  // Protected Admin Endpoints
  // -------------------------------------------------------------------------
  app.get('/api/admin/overview', requireAdmin, (_req: Request, res: Response) => {
    const db = readDatabase();
    res.json({
      profile: db.profile,
      projects: [...db.projects].sort((a, b) => a.sort_order - b.sort_order),
      skills: [...db.skills].sort((a, b) => a.sort_order - b.sort_order),
      education: [...db.education].sort((a, b) => a.sort_order - b.sort_order),
      experience: [...db.experience].sort((a, b) => a.sort_order - b.sort_order),
      certifications: [...db.certifications].sort((a, b) => a.sort_order - b.sort_order),
      settings: db.settings,
      contact_messages: db.contact_messages,
    });
  });

  app.put('/api/admin/profile', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const body = req.body as Partial<ProfileData>;
    db.profile = {
      ...db.profile,
      full_name: String(body.full_name ?? db.profile.full_name).trim(),
      headline: String(body.headline ?? db.profile.headline).trim(),
      hero_subtitle: String(body.hero_subtitle ?? db.profile.hero_subtitle).trim(),
      intro: String(body.intro ?? db.profile.intro).trim(),
      about_me: String(body.about_me ?? db.profile.about_me).trim(),
      email: String(body.email ?? db.profile.email).trim(),
      location: String(body.location ?? db.profile.location).trim(),
      linkedin_url: sanitizeUrl(body.linkedin_url ?? db.profile.linkedin_url),
      github_url: sanitizeUrl(body.github_url ?? db.profile.github_url),
      avatar_url: sanitizeUrl(body.avatar_url ?? db.profile.avatar_url),
      resume_url: sanitizeUrl(body.resume_url ?? db.profile.resume_url),
      languages: Array.isArray(body.languages)
        ? body.languages.map((l) => String(l).trim()).filter(Boolean)
        : db.profile.languages,
      updated_at: new Date().toISOString(),
    };
    writeDatabase(db);
    res.json(db.profile);
  });

  // Projects CRUD
  app.post('/api/admin/projects', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const body = req.body as Partial<ProjectItem>;
    const title = String(body.title || '').trim();
    if (!title) {
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }
    const maxOrder = db.projects.reduce((m, p) => Math.max(m, p.sort_order), 0);
    const created: ProjectItem = {
      id: `proj-${crypto.randomUUID()}`,
      title,
      short_description: String(body.short_description || '').trim(),
      description: String(body.description || '').trim(),
      problem_solved: String(body.problem_solved || '').trim(),
      features: Array.isArray(body.features)
        ? body.features.map((f) => String(f).trim()).filter(Boolean)
        : [],
      technologies: Array.isArray(body.technologies)
        ? body.technologies.map((t) => String(t).trim()).filter(Boolean)
        : [],
      contribution: String(body.contribution || '').trim(),
      status_label: String(body.status_label || '').trim(),
      image_url: sanitizeUrl(body.image_url || ''),
      github_url: sanitizeUrl(body.github_url || ''),
      live_demo_url: sanitizeUrl(body.live_demo_url || ''),
      is_published: body.is_published ?? true,
      sort_order: typeof body.sort_order === 'number' ? body.sort_order : maxOrder + 1,
      created_at: new Date().toISOString(),
    };
    db.projects.push(created);
    writeDatabase(db);
    res.status(201).json(created);
  });

  app.put('/api/admin/projects/reorder', requireAdmin, (req: Request, res: Response) => {
    const ids = Array.isArray(req.body?.ids) ? (req.body.ids as string[]) : [];
    const db = readDatabase();
    const orderMap = new Map(ids.map((id, idx) => [id, idx + 1]));
    db.projects = db.projects.map((p) => ({
      ...p,
      sort_order: orderMap.get(p.id) ?? p.sort_order,
    }));
    writeDatabase(db);
    res.json([...db.projects].sort((a, b) => a.sort_order - b.sort_order));
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const idx = db.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const existing = db.projects[idx];
    const body = req.body as Partial<ProjectItem>;
    db.projects[idx] = {
      ...existing,
      title: String(body.title ?? existing.title).trim(),
      short_description: String(body.short_description ?? existing.short_description).trim(),
      description: String(body.description ?? existing.description).trim(),
      problem_solved: String(body.problem_solved ?? existing.problem_solved).trim(),
      features: Array.isArray(body.features)
        ? body.features.map((f) => String(f).trim()).filter(Boolean)
        : existing.features,
      technologies: Array.isArray(body.technologies)
        ? body.technologies.map((t) => String(t).trim()).filter(Boolean)
        : existing.technologies,
      contribution: String(body.contribution ?? existing.contribution).trim(),
      status_label: String(body.status_label ?? existing.status_label).trim(),
      image_url:
        body.image_url !== undefined ? sanitizeUrl(body.image_url) : existing.image_url,
      github_url:
        body.github_url !== undefined ? sanitizeUrl(body.github_url) : existing.github_url,
      live_demo_url:
        body.live_demo_url !== undefined
          ? sanitizeUrl(body.live_demo_url)
          : existing.live_demo_url,
      is_published:
        typeof body.is_published === 'boolean' ? body.is_published : existing.is_published,
      sort_order:
        typeof body.sort_order === 'number' ? body.sort_order : existing.sort_order,
    };
    writeDatabase(db);
    res.json(db.projects[idx]);
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    db.projects = db.projects.filter((p) => p.id !== req.params.id);
    writeDatabase(db);
    res.json({ success: true });
  });

  // Skills CRUD
  app.post('/api/admin/skills', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const body = req.body as Partial<SkillItem>;
    const name = String(body.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Technology name is required.' });
      return;
    }
    const maxOrder = db.skills.reduce((m, s) => Math.max(m, s.sort_order), 0);
    const created: SkillItem = {
      id: `sk-${crypto.randomUUID()}`,
      name,
      category: String(body.category || 'Programming Languages').trim(),
      icon_key: String(body.icon_key || 'code').trim().toLowerCase(),
      is_visible: body.is_visible ?? true,
      sort_order: typeof body.sort_order === 'number' ? body.sort_order : maxOrder + 1,
    };
    db.skills.push(created);
    writeDatabase(db);
    res.status(201).json(created);
  });

  app.put('/api/admin/skills/reorder', requireAdmin, (req: Request, res: Response) => {
    const ids = Array.isArray(req.body?.ids) ? (req.body.ids as string[]) : [];
    const db = readDatabase();
    const orderMap = new Map(ids.map((id, idx) => [id, idx + 1]));
    db.skills = db.skills.map((s) => ({
      ...s,
      sort_order: orderMap.get(s.id) ?? s.sort_order,
    }));
    writeDatabase(db);
    res.json([...db.skills].sort((a, b) => a.sort_order - b.sort_order));
  });

  app.put('/api/admin/skills/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const idx = db.skills.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Technology not found.' });
      return;
    }
    const existing = db.skills[idx];
    const body = req.body as Partial<SkillItem>;
    db.skills[idx] = {
      ...existing,
      name: String(body.name ?? existing.name).trim(),
      category: String(body.category ?? existing.category).trim(),
      icon_key: String(body.icon_key ?? existing.icon_key).trim().toLowerCase(),
      is_visible: typeof body.is_visible === 'boolean' ? body.is_visible : existing.is_visible,
      sort_order: typeof body.sort_order === 'number' ? body.sort_order : existing.sort_order,
    };
    writeDatabase(db);
    res.json(db.skills[idx]);
  });

  app.delete('/api/admin/skills/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    db.skills = db.skills.filter((s) => s.id !== req.params.id);
    writeDatabase(db);
    res.json({ success: true });
  });

  // Education CRUD
  app.post('/api/admin/education', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const body = req.body as Partial<EducationItem>;
    const degree = String(body.degree || '').trim();
    if (!degree) {
      res.status(400).json({ error: 'Degree is required.' });
      return;
    }
    const maxOrder = db.education.reduce((m, e) => Math.max(m, e.sort_order), 0);
    const created: EducationItem = {
      id: `edu-${crypto.randomUUID()}`,
      degree,
      institution: String(body.institution || '').trim(),
      timeframe: String(body.timeframe || '').trim(),
      status: String(body.status || '').trim(),
      score: String(body.score || '').trim(),
      details: String(body.details || '').trim(),
      sort_order: typeof body.sort_order === 'number' ? body.sort_order : maxOrder + 1,
    };
    db.education.push(created);
    writeDatabase(db);
    res.status(201).json(created);
  });

  app.put('/api/admin/education/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const idx = db.education.findIndex((e) => e.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Education entry not found.' });
      return;
    }
    const existing = db.education[idx];
    const body = req.body as Partial<EducationItem>;
    db.education[idx] = {
      ...existing,
      degree: String(body.degree ?? existing.degree).trim(),
      institution: String(body.institution ?? existing.institution).trim(),
      timeframe: String(body.timeframe ?? existing.timeframe).trim(),
      status: String(body.status ?? existing.status).trim(),
      score: String(body.score ?? existing.score).trim(),
      details: String(body.details ?? existing.details).trim(),
      sort_order: typeof body.sort_order === 'number' ? body.sort_order : existing.sort_order,
    };
    writeDatabase(db);
    res.json(db.education[idx]);
  });

  app.delete('/api/admin/education/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    db.education = db.education.filter((e) => e.id !== req.params.id);
    writeDatabase(db);
    res.json({ success: true });
  });

  // Experience CRUD
  app.post('/api/admin/experience', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const body = req.body as Partial<ExperienceItem>;
    const organization = String(body.organization || '').trim();
    if (!organization) {
      res.status(400).json({ error: 'Organization is required.' });
      return;
    }
    const maxOrder = db.experience.reduce((m, e) => Math.max(m, e.sort_order), 0);
    const created: ExperienceItem = {
      id: `exp-${crypto.randomUUID()}`,
      organization,
      role: String(body.role || '').trim(),
      duration: String(body.duration || '').trim(),
      work_mode: String(body.work_mode || '').trim(),
      description: String(body.description || '').trim(),
      highlights: Array.isArray(body.highlights)
        ? body.highlights.map((h) => String(h).trim()).filter(Boolean)
        : [],
      certificate_url: sanitizeUrl(body.certificate_url || ''),
      sort_order: typeof body.sort_order === 'number' ? body.sort_order : maxOrder + 1,
    };
    db.experience.push(created);
    writeDatabase(db);
    res.status(201).json(created);
  });

  app.put('/api/admin/experience/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const idx = db.experience.findIndex((e) => e.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Experience entry not found.' });
      return;
    }
    const existing = db.experience[idx];
    const body = req.body as Partial<ExperienceItem>;
    db.experience[idx] = {
      ...existing,
      organization: String(body.organization ?? existing.organization).trim(),
      role: String(body.role ?? existing.role).trim(),
      duration: String(body.duration ?? existing.duration).trim(),
      work_mode: String(body.work_mode ?? existing.work_mode).trim(),
      description: String(body.description ?? existing.description).trim(),
      highlights: Array.isArray(body.highlights)
        ? body.highlights.map((h) => String(h).trim()).filter(Boolean)
        : existing.highlights,
      certificate_url:
        body.certificate_url !== undefined
          ? sanitizeUrl(body.certificate_url)
          : existing.certificate_url,
      sort_order: typeof body.sort_order === 'number' ? body.sort_order : existing.sort_order,
    };
    writeDatabase(db);
    res.json(db.experience[idx]);
  });

  app.delete('/api/admin/experience/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    db.experience = db.experience.filter((e) => e.id !== req.params.id);
    writeDatabase(db);
    res.json({ success: true });
  });

  // Certifications CRUD
  app.post('/api/admin/certifications', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const body = req.body as Partial<CertificationItem>;
    const title = String(body.title || '').trim();
    if (!title) {
      res.status(400).json({ error: 'Certification title is required.' });
      return;
    }
    const maxOrder = db.certifications.reduce((m, c) => Math.max(m, c.sort_order), 0);
    const created: CertificationItem = {
      id: `cert-${crypto.randomUUID()}`,
      title,
      issuer: String(body.issuer || '').trim(),
      category: String(body.category || 'Certification').trim(),
      description: String(body.description || '').trim(),
      file_url: sanitizeUrl(body.file_url || ''),
      file_type: String(body.file_type || 'none').trim(),
      sort_order: typeof body.sort_order === 'number' ? body.sort_order : maxOrder + 1,
    };
    db.certifications.push(created);
    writeDatabase(db);
    res.status(201).json(created);
  });

  app.put('/api/admin/certifications/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const idx = db.certifications.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Certification not found.' });
      return;
    }
    const existing = db.certifications[idx];
    const body = req.body as Partial<CertificationItem>;
    db.certifications[idx] = {
      ...existing,
      title: String(body.title ?? existing.title).trim(),
      issuer: String(body.issuer ?? existing.issuer).trim(),
      category: String(body.category ?? existing.category).trim(),
      description: String(body.description ?? existing.description).trim(),
      file_url: body.file_url !== undefined ? sanitizeUrl(body.file_url) : existing.file_url,
      file_type: String(body.file_type ?? existing.file_type).trim(),
      sort_order: typeof body.sort_order === 'number' ? body.sort_order : existing.sort_order,
    };
    writeDatabase(db);
    res.json(db.certifications[idx]);
  });

  app.delete('/api/admin/certifications/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    db.certifications = db.certifications.filter((c) => c.id !== req.params.id);
    writeDatabase(db);
    res.json({ success: true });
  });

  // Contact Messages management
  app.patch('/api/admin/messages/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const idx = db.contact_messages.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    db.contact_messages[idx].is_read = Boolean(req.body?.is_read);
    writeDatabase(db);
    res.json(db.contact_messages[idx]);
  });

  app.delete('/api/admin/messages/:id', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    db.contact_messages = db.contact_messages.filter((m) => m.id !== req.params.id);
    writeDatabase(db);
    res.json({ success: true });
  });

  // Site & PDF Settings
  app.put('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
    const db = readDatabase();
    const body = req.body as Partial<SiteSettings>;
    db.settings = {
      ...db.settings,
      site_title: String(body.site_title ?? db.settings.site_title).trim(),
      portfolio_tagline: String(body.portfolio_tagline ?? db.settings.portfolio_tagline).trim(),
      pdf_enabled:
        typeof body.pdf_enabled === 'boolean' ? body.pdf_enabled : db.settings.pdf_enabled,
      pdf_title: String(body.pdf_title ?? db.settings.pdf_title).trim(),
      pdf_sections: body.pdf_sections
        ? {
            about: Boolean(body.pdf_sections.about),
            education: Boolean(body.pdf_sections.education),
            skills: Boolean(body.pdf_sections.skills),
            projects: Boolean(body.pdf_sections.projects),
            experience: Boolean(body.pdf_sections.experience),
            certifications: Boolean(body.pdf_sections.certifications),
            contact: Boolean(body.pdf_sections.contact),
          }
        : db.settings.pdf_sections,
      updated_at: new Date().toISOString(),
    };
    writeDatabase(db);
    res.json(db.settings);
  });

  // Secure File Upload (Images & PDFs)
  app.post('/api/admin/upload', requireAdmin, (req: Request, res: Response) => {
    const filename = String(req.body?.filename || '');
    const dataUrl = String(req.body?.dataUrl || '');
    const folder = String(req.body?.folder || 'general').replace(/[^a-z0-9_-]/gi, '');

    const match = /^data:(image\/png|image\/jpeg|image\/webp|application\/pdf);base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl,
    );
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPEG, WEBP images or PDF files are allowed.' });
      return;
    }

    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'File size exceeds 5MB limit.' });
      return;
    }

    const extMap: Record<string, string> = {
      'image/png': '.png',
      'image/jpeg': '.jpg',
      'image/webp': '.webp',
      'application/pdf': '.pdf',
    };
    const ext = extMap[mime];
    const safePrefix = path.basename(filename, path.extname(filename)).replace(/[^a-z0-9_-]/gi, '_').slice(0, 32) || 'asset';
    const targetName = `${folder || 'file'}-${safePrefix}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, targetName);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid file destination.' });
      return;
    }

    fs.writeFileSync(resolvedTarget, buffer);
    res.status(201).json({
      url: `/uploads/${targetName}`,
      file_type: mime === 'application/pdf' ? 'pdf' : 'image',
    });
  });

  // -------------------------------------------------------------------------
  // Vite / Static Frontend Serving
  // -------------------------------------------------------------------------
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
