import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit3, FileText, Plus, Trash2, Upload } from 'lucide-react';
import {
  createCertification,
  createEducation,
  createExperience,
  deleteCertification,
  deleteEducation,
  deleteExperience,
  saveProfile,
  updateCertification,
  updateEducation,
  updateExperience,
  uploadMediaFile,
} from '../../lib/dataProvider';
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProfileData,
} from '../../types/portfolio';

const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5MB (matches server limit)

// ---------------------------------------------------------------------------
// 1. PROFILE MANAGER
// ---------------------------------------------------------------------------
interface ProfileManagerProps {
  profile: ProfileData;
  token: string | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function ProfileManager({
  profile,
  token,
  onRefresh,
  onNotify,
}: ProfileManagerProps) {
  const [form, setForm] = useState(profile);
  const [languagesText, setLanguagesText] = useState(profile.languages.join(', '));
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [removingResume, setRemovingResume] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(profile);
    setLanguagesText(profile.languages.join(', '));
  }, [profile]);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    input.value = ''; // allow selecting the same file again
    if (!file) return;
    setUploadingPhoto(true);
    setError(null);
    try {
      const { url } = await uploadMediaFile(file, 'profile', token);
      const updated = await saveProfile({ ...form, avatar_url: url }, token);
      setForm(updated);
      onNotify('Profile photograph uploaded and saved.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    setSaving(true);
    try {
      const updated = await saveProfile({ ...form, avatar_url: '' }, token);
      setForm(updated);
      onNotify('Profile photograph removed.');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    input.value = ''; // lets the admin re-select the same file later
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Resume must be a PDF file.');
      return;
    }
    if (file.size > MAX_RESUME_BYTES) {
      setError('Resume must be smaller than 5MB. Compress the PDF and try again.');
      return;
    }

    setUploadingResume(true);
    setError(null);
    try {
      const { url } = await uploadMediaFile(file, 'resume', token);
      // Save on top of the last saved profile so unsaved form edits
      // are not published by accident.
      const updated = await saveProfile({ ...profile, resume_url: url }, token);
      setForm((f) => ({ ...f, resume_url: updated.resume_url }));
      onNotify('Resume uploaded. It is now live on the public site.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resume upload failed.');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleRemoveResume = async () => {
    setRemovingResume(true);
    setError(null);
    try {
      const updated = await saveProfile({ ...profile, resume_url: '' }, token);
      setForm((f) => ({ ...f, resume_url: updated.resume_url }));
      onNotify('Resume removed from the public site.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove resume.');
    } finally {
      setRemovingResume(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await saveProfile(
        {
          ...form,
          languages: languagesText
            .split(',')
            .map((l) => l.trim())
            .filter(Boolean),
        },
        token,
      );
      onNotify('Profile changes saved and published.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#FAF4F0]">
          Profile Management
        </h2>
        <p className="text-xs text-[#D9AAA2] mt-1">
          Update personal details, About Me narrative, profile photograph, resume PDF, and social links.
        </p>
      </div>

      {/* Profile Photo Card */}
      <div className="rounded-2xl border border-[#C58B86]/25 bg-[#1B1316] p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-28 h-28 rounded-xl overflow-hidden border border-[#C58B86]/45 bg-[#3B101F] flex items-center justify-center shrink-0">
          {form.avatar_url ? (
            <img
              src={form.avatar_url}
              alt={form.full_name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-display text-2xl font-bold text-[#E8C9B8]">SC</span>
          )}
        </div>
        <div className="space-y-3 text-center sm:text-left">
          <div>
            <h3 className="font-display text-base font-semibold text-[#FAF4F0]">
              Profile Photograph
            </h3>
            <p className="text-xs text-[#D9AAA2] mt-0.5">
              Displayed in a subtle rose-gold frame in the Hero section and generated Portfolio PDF.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] text-[#241A1D] text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>
                {uploadingPhoto
                  ? 'Uploading...'
                  : form.avatar_url
                    ? 'Replace Photograph'
                    : 'Upload Photograph'}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                className="sr-only"
              />
            </label>
            {form.avatar_url && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="px-4 py-2 rounded-lg border border-rose-400/35 text-xs font-medium text-rose-300 hover:bg-rose-950/50 cursor-pointer"
              >
                Remove Photograph
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Resume Card */}
      <div className="rounded-2xl border border-[#C58B86]/25 bg-[#1B1316] p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-28 h-28 rounded-xl border border-[#C58B86]/45 bg-[#3B101F] flex items-center justify-center shrink-0">
          <FileText className="w-10 h-10 text-[#E8C9B8]" />
        </div>
        <div className="space-y-3 text-center sm:text-left">
          <div>
            <h3 className="font-display text-base font-semibold text-[#FAF4F0]">
              Resume (PDF)
            </h3>
            <p className="text-xs text-[#D9AAA2] mt-0.5">
              {form.resume_url
                ? 'A resume is live. Visitors see a "Download My Resume" button on the public site.'
                : 'No resume uploaded yet. Upload a PDF (max 5MB) to show the download button on the public site.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <label
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] text-[#241A1D] text-xs font-semibold ${
                uploadingResume ? 'opacity-60 cursor-wait' : 'cursor-pointer'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {uploadingResume
                  ? 'Uploading...'
                  : form.resume_url
                    ? 'Replace Resume PDF'
                    : 'Upload Resume PDF'}
              </span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeUpload}
                disabled={uploadingResume}
                className="sr-only"
              />
            </label>
            {form.resume_url && (
              <>
                <a
                  href={form.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#E8C9B8] underline"
                >
                  View Current Resume
                </a>
                <button
                  type="button"
                  onClick={handleRemoveResume}
                  disabled={removingResume}
                  className="px-4 py-2 rounded-lg border border-rose-400/35 text-xs font-medium text-rose-300 hover:bg-rose-950/50 disabled:opacity-60 cursor-pointer"
                >
                  {removingResume ? 'Removing...' : 'Remove Resume'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-4 py-2.5 text-xs text-rose-200"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C58B86]/25 bg-[#1B1316] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">Full Name</label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">Professional Title</label>
            <input
              type="text"
              required
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs text-[#E8C9B8]">Hero Subtitle</label>
          <input
            type="text"
            value={form.hero_subtitle}
            onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs text-[#E8C9B8]">Short Introduction</label>
          <textarea
            rows={2}
            value={form.intro}
            onChange={(e) => setForm({ ...form, intro: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs text-[#E8C9B8]">
            About Me (separate paragraphs with blank line)
          </label>
          <textarea
            rows={6}
            value={form.about_me}
            onChange={(e) => setForm({ ...form, about_me: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">Public Contact Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">GitHub URL</label>
            <input
              type="url"
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs text-[#E8C9B8]">
            Languages (comma-separated)
          </label>
          <input
            type="text"
            value={languagesText}
            onChange={(e) => setLanguagesText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] text-[#241A1D] text-xs font-semibold cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. EDUCATION MANAGER
// ---------------------------------------------------------------------------
interface EducationManagerProps {
  education: EducationItem[];
  token: string | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function EducationManager({
  education,
  token,
  onRefresh,
  onNotify,
}: EducationManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [degree, setDegree] = useState('');
  const [institution, setInstitution] = useState('');
  const [timeframe, setTimeframe] = useState('');
  const [status, setStatus] = useState('');
  const [score, setScore] = useState('');
  const [details, setDetails] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setDegree('');
    setInstitution('');
    setTimeframe('');
    setStatus('');
    setScore('');
    setDetails('');
  };

  const startEdit = (edu: EducationItem) => {
    setEditingId(edu.id);
    setDegree(edu.degree);
    setInstitution(edu.institution);
    setTimeframe(edu.timeframe);
    setStatus(edu.status);
    setScore(edu.score);
    setDetails(edu.details);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!degree.trim()) return;
    setSaving(true);
    try {
      const payload = {
        degree: degree.trim(),
        institution: institution.trim(),
        timeframe: timeframe.trim(),
        status: status.trim(),
        score: score.trim(),
        details: details.trim(),
      };
      if (editingId) {
        await updateEducation(editingId, payload, token);
        onNotify('Education entry updated.');
      } else {
        await createEducation(payload, token);
        onNotify('Education entry added.');
      }
      resetForm();
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteEducation(id, token);
    onNotify('Education entry deleted.');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#FAF4F0]">
          Education Management
        </h2>
        <p className="text-xs text-[#D9AAA2] mt-1">
          Manage degrees, institutions, graduation years, and academic scores.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C58B86]/25 bg-[#1B1316] p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            placeholder="Degree (e.g., B.Tech in Computer Engineering)"
            className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
          <input
            type="text"
            required
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="Institution"
            className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
          <input
            type="text"
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            placeholder="Timeframe (e.g., Expected Graduation: 2029)"
            className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              placeholder="Status"
              className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
            <input
              type="text"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="Score (e.g., 90.18%)"
              className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
          </div>
        </div>
        <textarea
          rows={2}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Summary details"
          className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C58B86] text-[#241A1D] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Save Changes' : 'Add Education'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-lg border border-[#C58B86]/30 text-xs text-[#D9AAA2] cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {education.map((edu) => (
          <div
            key={edu.id}
            className="rounded-xl border border-[#C58B86]/20 bg-[#1B1316] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-[#FAF4F0]">
                {edu.degree}
              </h3>
              <p className="text-xs text-[#D9AAA2]">
                {edu.institution} · {edu.timeframe}
                {edu.score ? ` · ${edu.score}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(edu)}
                aria-label="Edit education"
                className="p-2 rounded-lg border border-[#C58B86]/25 text-[#E8C9B8] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(edu.id)}
                aria-label="Delete education"
                className="p-2 rounded-lg border border-rose-400/25 text-rose-300 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. EXPERIENCE MANAGER (WITH INTERNSHIP CERTIFICATE UPLOAD)
// ---------------------------------------------------------------------------
interface ExperienceManagerProps {
  experience: ExperienceItem[];
  token: string | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function ExperienceManager({
  experience,
  token,
  onRefresh,
  onNotify,
}: ExperienceManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState('');
  const [duration, setDuration] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [description, setDescription] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [certificateUrl, setCertificateUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setOrganization('');
    setRole('');
    setDuration('');
    setWorkMode('');
    setDescription('');
    setHighlightsText('');
    setCertificateUrl('');
  };

  const startEdit = (exp: ExperienceItem) => {
    setEditingId(exp.id);
    setOrganization(exp.organization);
    setRole(exp.role);
    setDuration(exp.duration);
    setWorkMode(exp.work_mode);
    setDescription(exp.description);
    setHighlightsText(exp.highlights.join('\n'));
    setCertificateUrl(exp.certificate_url);
  };

  const handleCertUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadMediaFile(file, 'experience', token);
      setCertificateUrl(url);
      onNotify('Internship certificate uploaded.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!organization.trim()) return;
    setSaving(true);
    try {
      const payload = {
        organization: organization.trim(),
        role: role.trim(),
        duration: duration.trim(),
        work_mode: workMode.trim(),
        description: description.trim(),
        highlights: highlightsText
          .split('\n')
          .map((h) => h.trim())
          .filter(Boolean),
        certificate_url: certificateUrl.trim(),
      };
      if (editingId) {
        await updateExperience(editingId, payload, token);
        onNotify('Experience entry updated.');
      } else {
        await createExperience(payload, token);
        onNotify('Experience entry added.');
      }
      resetForm();
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteExperience(id, token);
    onNotify('Experience entry deleted.');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#FAF4F0]">
          Experience &amp; Internship Management
        </h2>
        <p className="text-xs text-[#D9AAA2] mt-1">
          Edit internship details, key highlights, and upload internship certificate documents.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C58B86]/25 bg-[#1B1316] p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Organization (e.g., Zilla Parishad, Solapur)"
            className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
          <input
            type="text"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role (e.g., Web Development Intern)"
            className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Duration (e.g., 3 Months)"
            className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
          <input
            type="text"
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            placeholder="Work context (e.g., Group-based Website Development)"
            className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
        </div>

        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Experience description"
          className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
        />

        <textarea
          rows={3}
          value={highlightsText}
          onChange={(e) => setHighlightsText(e.target.value)}
          placeholder="Key highlights (one per line)"
          className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
        />

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#C58B86]/40 bg-[#3B101F]/70 hover:bg-[#511B30] text-xs font-medium text-[#FAF4F0] cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#E8C9B8]" />
            <span>
              {uploading ? 'Uploading...' : 'Upload Internship Certificate (Image/PDF)'}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              onChange={handleCertUpload}
              className="sr-only"
            />
          </label>
          {certificateUrl && (
            <a
              href={certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#E8C9B8] underline"
            >
              Preview Uploaded Certificate
            </a>
          )}
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C58B86] text-[#241A1D] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Save Changes' : 'Add Experience'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-lg border border-[#C58B86]/30 text-xs text-[#D9AAA2] cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {experience.map((exp) => (
          <div
            key={exp.id}
            className="rounded-xl border border-[#C58B86]/20 bg-[#1B1316] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-[#FAF4F0]">
                {exp.organization} — {exp.role}
              </h3>
              <p className="text-xs text-[#D9AAA2]">
                {exp.duration}
                {exp.certificate_url ? ' · Certificate Attached' : ''}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(exp)}
                aria-label="Edit experience"
                className="p-2 rounded-lg border border-[#C58B86]/25 text-[#E8C9B8] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(exp.id)}
                aria-label="Delete experience"
                className="p-2 rounded-lg border border-rose-400/25 text-rose-300 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. CERTIFICATIONS MANAGER
// ---------------------------------------------------------------------------
interface CertificationsManagerProps {
  certifications: CertificationItem[];
  token: string | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function CertificationsManager({
  certifications,
  token,
  onRefresh,
  onNotify,
}: CertificationsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [category, setCategory] = useState('Certification');
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileType, setFileType] = useState<'image' | 'pdf' | 'none'>('none');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setIssuer('');
    setCategory('Certification');
    setDescription('');
    setFileUrl('');
    setFileType('none');
  };

  const startEdit = (cert: CertificationItem) => {
    setEditingId(cert.id);
    setTitle(cert.title);
    setIssuer(cert.issuer);
    setCategory(cert.category);
    setDescription(cert.description);
    setFileUrl(cert.file_url);
    setFileType((cert.file_type as 'image' | 'pdf' | 'none') || 'none');
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadMediaFile(file, 'certifications', token);
      setFileUrl(uploaded.url);
      setFileType(uploaded.file_type);
      onNotify('Certificate file uploaded.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        issuer: issuer.trim(),
        category,
        description: description.trim(),
        file_url: fileUrl.trim(),
        file_type: fileUrl ? fileType : 'none',
      };
      if (editingId) {
        await updateCertification(editingId, payload, token);
        onNotify('Certification updated.');
      } else {
        await createCertification(payload, token);
        onNotify('Certification added.');
      }
      resetForm();
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteCertification(id, token);
    onNotify('Certification removed.');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#FAF4F0]">
          Certifications &amp; Achievements
        </h2>
        <p className="text-xs text-[#D9AAA2] mt-1">
          Upload, edit, replace, or remove certificate images and PDFs.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C58B86]/25 bg-[#1B1316] p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Certificate Title"
            className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
          <input
            type="text"
            required
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            placeholder="Issuing Organization"
            className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
          >
            <option value="Certification">Certification</option>
            <option value="Internship">Internship</option>
            <option value="Achievement">Achievement</option>
          </select>
        </div>

        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description"
          className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
        />

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#C58B86]/40 bg-[#3B101F]/70 hover:bg-[#511B30] text-xs font-medium text-[#FAF4F0] cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#E8C9B8]" />
            <span>
              {uploading
                ? 'Uploading...'
                : fileUrl
                  ? 'Replace Certificate File'
                  : 'Upload Certificate (Image/PDF)'}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
          {fileUrl && (
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#E8C9B8] underline"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>View Uploaded File</span>
            </a>
          )}
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C58B86] text-[#241A1D] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Save Changes' : 'Add Certificate'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-lg border border-[#C58B86]/30 text-xs text-[#D9AAA2] cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {certifications.map((cert) => (
          <div
            key={cert.id}
            className="rounded-xl border border-[#C58B86]/20 bg-[#1B1316] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-[#FAF4F0]">
                {cert.title}
              </h3>
              <p className="text-xs text-[#D9AAA2]">
                {cert.issuer} · {cert.category}
                {cert.file_url ? ' · File Attached' : ''}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(cert)}
                aria-label="Edit certification"
                className="p-2 rounded-lg border border-[#C58B86]/25 text-[#E8C9B8] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cert.id)}
                aria-label="Delete certification"
                className="p-2 rounded-lg border border-rose-400/25 text-rose-300 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}