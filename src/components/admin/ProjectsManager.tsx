import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  Eye,
  EyeOff,
  ExternalLink,
  Github,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  createProject,
  deleteProject,
  reorderProjects,
  updateProject,
  uploadMediaFile,
} from '../../lib/dataProvider';
import type { ProjectItem } from '../../types/portfolio';
import { ProjectPreviewVisual } from '../ProjectPreviewVisual';

interface ProjectsManagerProps {
  projects: ProjectItem[];
  token: string | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const EMPTY_FORM = {
  title: '',
  short_description: '',
  description: '',
  problem_solved: '',
  featuresText: '',
  technologiesText: '',
  contribution: '',
  status_label: 'Completed',
  image_url: '',
  github_url: '',
  live_demo_url: '',
  is_published: true,
};

export function ProjectsManager({
  projects,
  token,
  onRefresh,
  onNotify,
}: ProjectsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (p: ProjectItem) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      short_description: p.short_description,
      description: p.description,
      problem_solved: p.problem_solved,
      featuresText: p.features.join('\n'),
      technologiesText: p.technologies.join(', '),
      contribution: p.contribution,
      status_label: p.status_label,
      image_url: p.image_url,
      github_url: p.github_url,
      live_demo_url: p.live_demo_url,
      is_published: p.is_published,
    });
    setError(null);
    setShowForm(true);
  };

  const buildDraftProject = (): ProjectItem => ({
    id: editingId || 'preview-draft',
    title: form.title.trim() || 'Untitled Project',
    short_description: form.short_description.trim(),
    description: form.description.trim(),
    problem_solved: form.problem_solved.trim(),
    features: form.featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    technologies: form.technologiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    contribution: form.contribution.trim(),
    status_label: form.status_label.trim(),
    image_url: form.image_url.trim(),
    github_url: form.github_url.trim(),
    live_demo_url: form.live_demo_url.trim(),
    is_published: form.is_published,
    sort_order: 1,
    created_at: new Date().toISOString(),
  });

  const handleScreenshotUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { url } = await uploadMediaFile(file, 'projects', token);
      setForm((prev) => ({ ...prev, image_url: url }));
      onNotify('Project screenshot uploaded.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Screenshot upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.title.trim()) {
      setError('Project title is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        short_description: form.short_description.trim(),
        description: form.description.trim(),
        problem_solved: form.problem_solved.trim(),
        features: form.featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        technologies: form.technologiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        contribution: form.contribution.trim(),
        status_label: form.status_label.trim(),
        image_url: form.image_url.trim(),
        github_url: form.github_url.trim(),
        live_demo_url: form.live_demo_url.trim(),
        is_published: form.is_published,
      };
      if (editingId) {
        await updateProject(editingId, payload, token);
        onNotify('Project updated.');
      } else {
        await createProject(payload, token);
        onNotify('Project created.');
      }
      setShowForm(false);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (p: ProjectItem) => {
    await updateProject(p.id, { is_published: !p.is_published }, token);
    onNotify(p.is_published ? 'Project unpublished.' : 'Project published.');
    await onRefresh();
  };

  const handleDelete = async (p: ProjectItem) => {
    await deleteProject(p.id, token);
    onNotify(`Deleted "${p.title}".`);
    await onRefresh();
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    await reorderProjects(
      copy.map((p) => p.id),
      token,
    );
    onNotify('Project order updated.');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#FAF4F0]">
            Project Management
          </h2>
          <p className="text-xs text-[#D9AAA2] mt-1">
            Add, edit, publish/unpublish, reorder, upload screenshots, and preview projects.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] text-[#241A1D] text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#C58B86]/35 bg-[#1B1316] p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#C58B86]/15">
            <h3 className="font-display text-lg font-semibold text-[#FAF4F0]">
              {editingId ? 'Edit Project' : 'Create Project'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-[#D9AAA2] hover:text-[#FAF4F0] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs text-[#E8C9B8]">Project Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-[#E8C9B8]">Status Label</label>
              <input
                type="text"
                value={form.status_label}
                onChange={(e) => setForm({ ...form, status_label: e.target.value })}
                placeholder="Completed, Prototype, Academic Project..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">Short Description</label>
            <input
              type="text"
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">Full Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs text-[#E8C9B8]">Problem It Solves</label>
              <textarea
                rows={2}
                value={form.problem_solved}
                onChange={(e) => setForm({ ...form, problem_solved: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-[#E8C9B8]">My Contribution</label>
              <textarea
                rows={2}
                value={form.contribution}
                onChange={(e) => setForm({ ...form, contribution: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs text-[#E8C9B8]">
                Features (one per line)
              </label>
              <textarea
                rows={4}
                value={form.featuresText}
                onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                placeholder={'Voice-based appliance control\nFlask API layer\nMySQL database integration'}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
              />
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs text-[#E8C9B8]">
                  Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.technologiesText}
                  onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                  placeholder="Python, Flask, MySQL, HTML, CSS"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-[#E8C9B8]">GitHub Repository URL</label>
                <input
                  type="url"
                  value={form.github_url}
                  onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                  placeholder="https://github.com/..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-[#E8C9B8]">Optional Live Demo URL</label>
                <input
                  type="url"
                  value={form.live_demo_url}
                  onChange={(e) => setForm({ ...form, live_demo_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center pt-2">
            <div className="space-y-2">
              <label className="block text-xs text-[#E8C9B8]">Project Screenshot</label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#C58B86]/40 bg-[#3B101F]/70 hover:bg-[#511B30] text-xs font-medium text-[#FAF4F0] cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#E8C9B8]" />
                  <span>{uploading ? 'Uploading...' : 'Upload Screenshot'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleScreenshotUpload}
                    className="sr-only"
                  />
                </label>
                {form.image_url && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, image_url: '' })}
                    className="text-xs text-rose-300 hover:underline cursor-pointer"
                  >
                    Remove Screenshot
                  </button>
                )}
              </div>
              {form.image_url && (
                <p className="text-[11px] font-mono text-[#D9AAA2] truncate">
                  {form.image_url}
                </p>
              )}
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm text-[#FAF4F0] cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                className="w-4 h-4 accent-[#C58B86]"
              />
              <span>Published on public portfolio</span>
            </label>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-4 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] text-[#241A1D] text-xs font-semibold cursor-pointer"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Project'}
            </button>
            <button
              type="button"
              onClick={() => setPreviewProject(buildDraftProject())}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#C58B86]/40 text-xs font-semibold text-[#FAF4F0] hover:bg-[#3B101F] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#E8C9B8]" />
              <span>Preview Before Publishing</span>
            </button>
          </div>
        </form>
      )}

      {/* Existing Projects List */}
      <div className="space-y-3">
        {projects.map((p, index) => (
          <div
            key={p.id}
            className="rounded-xl border border-[#C58B86]/20 bg-[#1B1316] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-3 text-xs font-mono text-[#D9AAA2]">
                <span className="tabular-nums text-[#C58B86]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className={p.is_published ? 'text-emerald-300' : 'text-amber-300'}>
                  {p.is_published ? 'Published' : 'Draft'}
                </span>
                {p.status_label && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{p.status_label}</span>
                  </>
                )}
              </div>
              <h3 className="font-display text-base font-semibold text-[#FAF4F0] truncate">
                {p.title}
              </h3>
              <p className="text-xs text-[#D9AAA2]/85 line-clamp-1">
                {p.technologies.join(' · ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleMove(index, -1)}
                disabled={index === 0}
                title="Move up"
                aria-label="Move project up"
                className="p-2 rounded-lg border border-[#C58B86]/25 text-[#D9AAA2] hover:text-[#FAF4F0] disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(index, 1)}
                disabled={index === projects.length - 1}
                title="Move down"
                aria-label="Move project down"
                className="p-2 rounded-lg border border-[#C58B86]/25 text-[#D9AAA2] hover:text-[#FAF4F0] disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewProject(p)}
                title="Preview"
                aria-label="Preview project"
                className="p-2 rounded-lg border border-[#C58B86]/25 text-[#E8C9B8] hover:bg-[#3B101F] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleTogglePublish(p)}
                title={p.is_published ? 'Unpublish' : 'Publish'}
                aria-label={p.is_published ? 'Unpublish project' : 'Publish project'}
                className="p-2 rounded-lg border border-[#C58B86]/25 text-[#E8C9B8] hover:bg-[#3B101F] cursor-pointer"
              >
                {p.is_published ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => openEdit(p)}
                title="Edit"
                aria-label="Edit project"
                className="p-2 rounded-lg border border-[#C58B86]/25 text-[#E8C9B8] hover:bg-[#3B101F] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p)}
                title="Delete"
                aria-label="Delete project"
                className="p-2 rounded-lg border border-rose-400/25 text-rose-300 hover:bg-rose-950/60 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Live Preview Modal */}
      {previewProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl max-h-[88vh] overflow-auto rounded-2xl border border-[#C58B86]/40 bg-[#241A1D] p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#C58B86]/20 pb-3">
              <span className="text-xs font-mono text-[#C58B86]">PROJECT PREVIEW</span>
              <button
                type="button"
                onClick={() => setPreviewProject(null)}
                className="p-1.5 rounded-lg border border-[#C58B86]/30 text-[#FAF4F0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ProjectPreviewVisual project={previewProject} />
            <div className="space-y-2">
              <h3 className="font-display text-2xl font-bold text-[#FAF4F0]">
                {previewProject.title}
              </h3>
              <p className="text-xs font-mono text-[#C58B86]">
                {previewProject.technologies.join(' · ')}
              </p>
              <p className="text-sm text-[#FAF4F0]/85 leading-relaxed pt-2">
                {previewProject.description}
              </p>
            </div>
            {previewProject.features.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#D9AAA2]">
                {previewProject.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#C58B86] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              {previewProject.github_url && (
                <a
                  href={previewProject.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C58B86] text-[#241A1D] text-xs font-semibold"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub</span>
                </a>
              )}
              {previewProject.live_demo_url && (
                <a
                  href={previewProject.live_demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#C58B86]/40 text-[#FAF4F0] text-xs font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Live Demo</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
