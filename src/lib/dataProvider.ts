import { SEED_BUNDLE } from '../data/seedData';
import type {
  AuthState,
  CertificationItem,
  ContactMessage,
  EducationItem,
  ExperienceItem,
  PortfolioBundle,
  ProfileData,
  ProjectItem,
  SiteSettings,
  SkillItem,
} from '../types/portfolio';
import { isSupabaseConfigured, supabase } from './supabase';

export interface AdminOverviewData extends PortfolioBundle {
  contact_messages: ContactMessage[];
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || 'Request failed');
  }
  return data as T;
}

export async function fetchPublicPortfolio(): Promise<PortfolioBundle> {
  if (isSupabaseConfigured && supabase) {
    const [profileRes, projRes, skillRes, eduRes, expRes, certRes, setRes] =
      await Promise.all([
        supabase.from('profiles').select('*').limit(1).maybeSingle(),
        supabase.from('projects').select('*').eq('is_published', true).order('sort_order'),
        supabase.from('skills').select('*').eq('is_visible', true).order('sort_order'),
        supabase.from('education').select('*').order('sort_order'),
        supabase.from('experience').select('*').order('sort_order'),
        supabase.from('certifications').select('*').order('sort_order'),
        supabase.from('site_settings').select('*').limit(1).maybeSingle(),
      ]);

    return {
      profile: (profileRes.data as ProfileData) || SEED_BUNDLE.profile,
      projects:
        projRes.data && projRes.data.length > 0
          ? (projRes.data as ProjectItem[])
          : SEED_BUNDLE.projects,
      skills:
        skillRes.data && skillRes.data.length > 0
          ? (skillRes.data as SkillItem[])
          : SEED_BUNDLE.skills,
      education:
        eduRes.data && eduRes.data.length > 0
          ? (eduRes.data as EducationItem[])
          : SEED_BUNDLE.education,
      experience:
        expRes.data && expRes.data.length > 0
          ? (expRes.data as ExperienceItem[])
          : SEED_BUNDLE.experience,
      certifications:
        certRes.data && certRes.data.length > 0
          ? (certRes.data as CertificationItem[])
          : SEED_BUNDLE.certifications,
      settings: (setRes.data as SiteSettings) || SEED_BUNDLE.settings,
    };
  }

  return apiRequest<PortfolioBundle>('/api/portfolio');
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('contact_messages').insert([payload]);
    if (error) throw new Error(error.message);
    return;
  }
  await apiRequest('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function checkAuthStatus(): Promise<AuthState> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    return {
      mode: 'supabase',
      authenticated: Boolean(data.session),
      needsSetup: false,
      email: data.session?.user.email ?? null,
      token: data.session?.access_token ?? null,
    };
  }

  const status = await apiRequest<{ mode: 'local'; needsSetup: boolean }>('/api/auth/status');
  return {
    mode: 'local',
    authenticated: false,
    needsSetup: status.needsSetup,
    email: null,
    token: null,
  };
}

export async function setupLocalAdmin(email: string, password: string): Promise<AuthState> {
  const result = await apiRequest<{ email: string; token: string }>('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return {
    mode: 'local',
    authenticated: true,
    needsSetup: false,
    email: result.email,
    token: result.token,
  };
}

export async function loginAdmin(email: string, password: string): Promise<AuthState> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      throw new Error(error?.message || 'Invalid login credentials.');
    }
    return {
      mode: 'supabase',
      authenticated: true,
      needsSetup: false,
      email: data.session.user.email ?? email,
      token: data.session.access_token,
    };
  }

  const result = await apiRequest<{ email: string; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return {
    mode: 'local',
    authenticated: true,
    needsSetup: false,
    email: result.email,
    token: result.token,
  };
}

export async function logoutAdmin(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
  }
}

export async function fetchAdminOverview(token: string | null): Promise<AdminOverviewData> {
  if (isSupabaseConfigured && supabase) {
    const [profileRes, projRes, skillRes, eduRes, expRes, certRes, setRes, msgRes] =
      await Promise.all([
        supabase.from('profiles').select('*').limit(1).maybeSingle(),
        supabase.from('projects').select('*').order('sort_order'),
        supabase.from('skills').select('*').order('sort_order'),
        supabase.from('education').select('*').order('sort_order'),
        supabase.from('experience').select('*').order('sort_order'),
        supabase.from('certifications').select('*').order('sort_order'),
        supabase.from('site_settings').select('*').limit(1).maybeSingle(),
        supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
      ]);

    return {
      profile: (profileRes.data as ProfileData) || SEED_BUNDLE.profile,
      projects: (projRes.data as ProjectItem[]) || [],
      skills: (skillRes.data as SkillItem[]) || [],
      education: (eduRes.data as EducationItem[]) || [],
      experience: (expRes.data as ExperienceItem[]) || [],
      certifications: (certRes.data as CertificationItem[]) || [],
      settings: (setRes.data as SiteSettings) || SEED_BUNDLE.settings,
      contact_messages: (msgRes.data as ContactMessage[]) || [],
    };
  }

  return apiRequest<AdminOverviewData>('/api/admin/overview', {}, token);
}

export async function saveProfile(
  profile: Partial<ProfileData>,
  token: string | null,
): Promise<ProfileData> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: 'default-profile', ...profile, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ProfileData;
  }
  return apiRequest<ProfileData>(
    '/api/admin/profile',
    { method: 'PUT', body: JSON.stringify(profile) },
    token,
  );
}

export async function createProject(
  project: Partial<ProjectItem>,
  token: string | null,
): Promise<ProjectItem> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('projects').insert([project]).select().single();
    if (error) throw new Error(error.message);
    return data as ProjectItem;
  }
  return apiRequest<ProjectItem>(
    '/api/admin/projects',
    { method: 'POST', body: JSON.stringify(project) },
    token,
  );
}

export async function updateProject(
  id: string,
  project: Partial<ProjectItem>,
  token: string | null,
): Promise<ProjectItem> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('projects')
      .update(project)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ProjectItem;
  }
  return apiRequest<ProjectItem>(
    `/api/admin/projects/${id}`,
    { method: 'PUT', body: JSON.stringify(project) },
    token,
  );
}

export async function deleteProject(id: string, token: string | null): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await apiRequest(`/api/admin/projects/${id}`, { method: 'DELETE' }, token);
}

export async function reorderProjects(ids: string[], token: string | null): Promise<ProjectItem[]> {
  if (isSupabaseConfigured && supabase) {
    const client = supabase;
    await Promise.all(
      ids.map((id, idx) => client.from('projects').update({ sort_order: idx + 1 }).eq('id', id)),
    );
    const { data } = await client.from('projects').select('*').order('sort_order');
    return (data as ProjectItem[]) || [];
  }
  return apiRequest<ProjectItem[]>(
    '/api/admin/projects/reorder',
    { method: 'PUT', body: JSON.stringify({ ids }) },
    token,
  );
}

export async function createSkill(
  skill: Partial<SkillItem>,
  token: string | null,
): Promise<SkillItem> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('skills').insert([skill]).select().single();
    if (error) throw new Error(error.message);
    return data as SkillItem;
  }
  return apiRequest<SkillItem>(
    '/api/admin/skills',
    { method: 'POST', body: JSON.stringify(skill) },
    token,
  );
}

export async function updateSkill(
  id: string,
  skill: Partial<SkillItem>,
  token: string | null,
): Promise<SkillItem> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('skills')
      .update(skill)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SkillItem;
  }
  return apiRequest<SkillItem>(
    `/api/admin/skills/${id}`,
    { method: 'PUT', body: JSON.stringify(skill) },
    token,
  );
}

export async function deleteSkill(id: string, token: string | null): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('skills').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await apiRequest(`/api/admin/skills/${id}`, { method: 'DELETE' }, token);
}

export async function reorderSkills(ids: string[], token: string | null): Promise<SkillItem[]> {
  if (isSupabaseConfigured && supabase) {
    const client = supabase;
    await Promise.all(
      ids.map((id, idx) => client.from('skills').update({ sort_order: idx + 1 }).eq('id', id)),
    );
    const { data } = await client.from('skills').select('*').order('sort_order');
    return (data as SkillItem[]) || [];
  }
  return apiRequest<SkillItem[]>(
    '/api/admin/skills/reorder',
    { method: 'PUT', body: JSON.stringify({ ids }) },
    token,
  );
}

export async function createEducation(
  item: Partial<EducationItem>,
  token: string | null,
): Promise<EducationItem> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('education').insert([item]).select().single();
    if (error) throw new Error(error.message);
    return data as EducationItem;
  }
  return apiRequest<EducationItem>(
    '/api/admin/education',
    { method: 'POST', body: JSON.stringify(item) },
    token,
  );
}

export async function updateEducation(
  id: string,
  item: Partial<EducationItem>,
  token: string | null,
): Promise<EducationItem> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('education')
      .update(item)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as EducationItem;
  }
  return apiRequest<EducationItem>(
    `/api/admin/education/${id}`,
    { method: 'PUT', body: JSON.stringify(item) },
    token,
  );
}

export async function deleteEducation(id: string, token: string | null): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('education').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await apiRequest(`/api/admin/education/${id}`, { method: 'DELETE' }, token);
}

export async function createExperience(
  item: Partial<ExperienceItem>,
  token: string | null,
): Promise<ExperienceItem> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('experience').insert([item]).select().single();
    if (error) throw new Error(error.message);
    return data as ExperienceItem;
  }
  return apiRequest<ExperienceItem>(
    '/api/admin/experience',
    { method: 'POST', body: JSON.stringify(item) },
    token,
  );
}

export async function updateExperience(
  id: string,
  item: Partial<ExperienceItem>,
  token: string | null,
): Promise<ExperienceItem> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('experience')
      .update(item)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ExperienceItem;
  }
  return apiRequest<ExperienceItem>(
    `/api/admin/experience/${id}`,
    { method: 'PUT', body: JSON.stringify(item) },
    token,
  );
}

export async function deleteExperience(id: string, token: string | null): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('experience').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await apiRequest(`/api/admin/experience/${id}`, { method: 'DELETE' }, token);
}

export async function createCertification(
  item: Partial<CertificationItem>,
  token: string | null,
): Promise<CertificationItem> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('certifications')
      .insert([item])
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CertificationItem;
  }
  return apiRequest<CertificationItem>(
    '/api/admin/certifications',
    { method: 'POST', body: JSON.stringify(item) },
    token,
  );
}

export async function updateCertification(
  id: string,
  item: Partial<CertificationItem>,
  token: string | null,
): Promise<CertificationItem> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('certifications')
      .update(item)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CertificationItem;
  }
  return apiRequest<CertificationItem>(
    `/api/admin/certifications/${id}`,
    { method: 'PUT', body: JSON.stringify(item) },
    token,
  );
}

export async function deleteCertification(id: string, token: string | null): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('certifications').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await apiRequest(`/api/admin/certifications/${id}`, { method: 'DELETE' }, token);
}

export async function markMessageRead(
  id: string,
  is_read: boolean,
  token: string | null,
): Promise<ContactMessage> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('contact_messages')
      .update({ is_read })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ContactMessage;
  }
  return apiRequest<ContactMessage>(
    `/api/admin/messages/${id}`,
    { method: 'PATCH', body: JSON.stringify({ is_read }) },
    token,
  );
}

export async function deleteMessage(id: string, token: string | null): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await apiRequest(`/api/admin/messages/${id}`, { method: 'DELETE' }, token);
}

export async function saveSiteSettings(
  settings: Partial<SiteSettings>,
  token: string | null,
): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .upsert({ id: 'default-settings', ...settings, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }
  return apiRequest<SiteSettings>(
    '/api/admin/settings',
    { method: 'PUT', body: JSON.stringify(settings) },
    token,
  );
}

export async function uploadMediaFile(
  file: File,
  folder: string,
  token: string | null,
): Promise<{ url: string; file_type: 'image' | 'pdf' }> {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only PNG, JPEG, WEBP images or PDF files are supported.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('File must be 5MB or smaller.');
  }

  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split('.').pop() || 'bin';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('portfolio-media').upload(path, file, {
      upsert: true,
    });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from('portfolio-media').getPublicUrl(path);
    return {
      url: data.publicUrl,
      file_type: file.type === 'application/pdf' ? 'pdf' : 'image',
    };
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });

  return apiRequest<{ url: string; file_type: 'image' | 'pdf' }>(
    '/api/admin/upload',
    {
      method: 'POST',
      body: JSON.stringify({
        filename: file.name,
        dataUrl,
        folder,
      }),
    },
    token,
  );
}
