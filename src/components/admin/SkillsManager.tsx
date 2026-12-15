import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Edit3, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import {
  createSkill,
  deleteSkill,
  reorderSkills,
  updateSkill,
} from '../../lib/dataProvider';
import type { SkillItem } from '../../types/portfolio';
import { TechIcon } from '../TechIcon';

interface SkillsManagerProps {
  skills: SkillItem[];
  token: string | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const CATEGORIES = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Database Technologies',
  'Artificial Intelligence & Machine Learning',
  'Developer Tools',
  'Core Computer Science',
];

const ICON_KEYS = [
  'c',
  'cpp',
  'python',
  'java',
  'javascript',
  'typescript',
  'html5',
  'css3',
  'react',
  'responsive',
  'uiux',
  'nodejs',
  'express',
  'api',
  'fullstack',
  'sql',
  'mysql',
  'postgresql',
  'dbms',
  'ai',
  'ml',
  'analytics',
  'git',
  'github',
  'vscode',
  'linux',
  'terminal',
  'datastructures',
  'algorithms',
  'oop',
  'networks',
  'os',
  'architecture',
  'code',
];

export function SkillsManager({ skills, token, onRefresh, onNotify }: SkillsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [iconKey, setIconKey] = useState('python');
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory(CATEGORIES[0]);
    setIconKey('python');
    setIsVisible(true);
  };

  const handleEdit = (skill: SkillItem) => {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setIconKey(skill.icon_key);
    setIsVisible(skill.is_visible);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        await updateSkill(
          editingId,
          { name: name.trim(), category, icon_key: iconKey, is_visible: isVisible },
          token,
        );
        onNotify('Technology updated.');
      } else {
        await createSkill(
          { name: name.trim(), category, icon_key: iconKey, is_visible: isVisible },
          token,
        );
        onNotify('Technology added.');
      }
      resetForm();
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (skill: SkillItem) => {
    await updateSkill(skill.id, { is_visible: !skill.is_visible }, token);
    onNotify(skill.is_visible ? 'Technology hidden.' : 'Technology visible.');
    await onRefresh();
  };

  const handleDelete = async (skill: SkillItem) => {
    await deleteSkill(skill.id, token);
    onNotify(`Removed "${skill.name}".`);
    await onRefresh();
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= skills.length) return;
    const copy = [...skills];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    await reorderSkills(
      copy.map((s) => s.id),
      token,
    );
    onNotify('Tech Stack order updated.');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#FAF4F0]">
          Tech Stack Management
        </h2>
        <p className="text-xs text-[#D9AAA2] mt-1">
          Add, edit, categorize, toggle visibility, and reorder technologies shown in the marquee and category grid.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C58B86]/30 bg-[#1B1316] p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">Technology Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., React.js"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs text-[#E8C9B8]">Technology Icon</label>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg border border-[#C58B86]/30 bg-[#3B101F]/60 flex items-center justify-center shrink-0">
                <TechIcon iconKey={iconKey} className="w-5 h-5" />
              </div>
              <select
                value={iconKey}
                onChange={(e) => setIconKey(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#241A1D] text-sm text-[#FAF4F0]"
              >
                {ICON_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] text-[#241A1D] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editingId ? 'Update' : 'Add Tech'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2.5 rounded-lg border border-[#C58B86]/30 text-xs text-[#D9AAA2] cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#D9AAA2] cursor-pointer">
          <input
            type="checkbox"
            checked={isVisible}
            onChange={(e) => setIsVisible(e.target.checked)}
            className="w-4 h-4 accent-[#C58B86]"
          />
          <span>Visible on public portfolio</span>
        </label>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {skills.map((skill, index) => (
          <div
            key={skill.id}
            className="rounded-xl border border-[#C58B86]/20 bg-[#1B1316] px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#3B101F]/70 border border-[#C58B86]/25 flex items-center justify-center shrink-0">
                <TechIcon iconKey={skill.icon_key} className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#FAF4F0] truncate">{skill.name}</p>
                <p className="text-[11px] text-[#D9AAA2] truncate">
                  {skill.category} · {skill.is_visible ? 'Visible' : 'Hidden'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleMove(index, -1)}
                disabled={index === 0}
                aria-label="Move technology up"
                className="p-1.5 rounded border border-[#C58B86]/20 text-[#D9AAA2] disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(index, 1)}
                disabled={index === skills.length - 1}
                aria-label="Move technology down"
                className="p-1.5 rounded border border-[#C58B86]/20 text-[#D9AAA2] disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleToggleVisibility(skill)}
                aria-label="Toggle technology visibility"
                className="p-1.5 rounded border border-[#C58B86]/20 text-[#E8C9B8] cursor-pointer"
              >
                {skill.is_visible ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleEdit(skill)}
                aria-label="Edit technology"
                className="p-1.5 rounded border border-[#C58B86]/20 text-[#E8C9B8] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(skill)}
                aria-label="Delete technology"
                className="p-1.5 rounded border border-rose-400/20 text-rose-300 cursor-pointer"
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
