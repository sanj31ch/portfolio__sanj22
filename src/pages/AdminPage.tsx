import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileDown,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react';
import { AdminAuthGate } from '../components/admin/AdminAuthGate';
import {
  MessagesManager,
  PdfSettingsManager,
  WebsiteSettingsManager,
} from '../components/admin/MessagesAndSettingsManagers';
import {
  CertificationsManager,
  EducationManager,
  ExperienceManager,
  ProfileManager,
} from '../components/admin/ProfileAndRecordsManagers';
import { ProjectsManager } from '../components/admin/ProjectsManager';
import { SkillsManager } from '../components/admin/SkillsManager';
import {
  checkAuthStatus,
  fetchAdminOverview,
  logoutAdmin,
  type AdminOverviewData,
} from '../lib/dataProvider';
import type { AuthState } from '../types/portfolio';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'education'
  | 'experience'
  | 'certifications'
  | 'messages'
  | 'settings'
  | 'pdf';

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile Management', icon: User },
  { id: 'projects', label: 'Project Management', icon: FolderKanban },
  { id: 'skills', label: 'Tech Stack Management', icon: Cpu },
  { id: 'education', label: 'Education Management', icon: GraduationCap },
  { id: 'experience', label: 'Experience Management', icon: Briefcase },
  { id: 'certifications', label: 'Certifications Management', icon: Award },
  { id: 'messages', label: 'Contact Messages', icon: Mail },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'pdf', label: 'PDF Settings', icon: FileDown },
];

export function AdminPage() {
  const [authState, setAuthState] = useState<AuthState | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    checkAuthStatus()
      .then((status) => setAuthState(status))
      .catch(() =>
        setAuthState({
          mode: 'local',
          authenticated: false,
          needsSetup: false,
          email: null,
          token: null,
        }),
      );
  }, []);

  const loadOverview = useCallback(async () => {
    if (!authState?.authenticated) return;
    setLoadingData(true);
    try {
      const data = await fetchAdminOverview(authState.token);
      setOverview(data);
    } catch {
      setAuthState((prev) =>
        prev ? { ...prev, authenticated: false, token: null } : prev,
      );
    } finally {
      setLoadingData(false);
    }
  }, [authState?.authenticated, authState?.token]);

  useEffect(() => {
    if (authState?.authenticated) {
      loadOverview();
    }
  }, [authState?.authenticated, loadOverview]);

  const handleLogout = async () => {
    await logoutAdmin();
    setOverview(null);
    setAuthState((prev) =>
      prev
        ? { ...prev, authenticated: false, email: null, token: null }
        : { mode: 'local', authenticated: false, needsSetup: false, email: null, token: null },
    );
  };

  if (!authState) {
    return (
      <div className="min-h-screen bg-[#241A1D] flex items-center justify-center text-sm text-[#D9AAA2]">
        Checking session...
      </div>
    );
  }

  if (!authState.authenticated) {
    return (
      <AdminAuthGate
        authState={authState}
        onAuthenticated={(nextState) => setAuthState(nextState)}
      />
    );
  }

  const unreadCount =
    overview?.contact_messages.filter((m) => !m.is_read).length ?? 0;

  const summaryCards = overview
    ? [
        { label: 'Total Projects', value: overview.projects.length },
        {
          label: 'Published Projects',
          value: overview.projects.filter((p) => p.is_published).length,
        },
        { label: 'Total Technologies', value: overview.skills.length },
        { label: 'Total Certifications', value: overview.certifications.length },
        { label: 'Total Contact Messages', value: overview.contact_messages.length },
        { label: 'Unread Messages', value: unreadCount },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#241A1D] text-[#FAF4F0] flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-68 border-r border-[#C58B86]/20 bg-[#1B1316] flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#3B101F] border border-[#C58B86]/50 flex items-center justify-center font-display text-xs font-bold text-[#E8C9B8]">
                SC
              </span>
              <div>
                <p className="font-display text-sm font-bold text-[#FAF4F0]">
                  Admin Studio
                </p>
                <p className="text-[11px] text-[#D9AAA2] truncate max-w-[150px]">
                  {authState.email || 'Administrator'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg border border-[#C58B86]/25 text-[#D9AAA2]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav aria-label="Admin sections" className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#3B101F] text-[#FAF4F0] border border-[#C58B86]/45'
                      : 'text-[#D9AAA2] hover:bg-[#3B101F]/40 hover:text-[#FAF4F0]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 text-[#C58B86] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'messages' && unreadCount > 0 && (
                    <span className="font-mono text-[11px] text-[#E8C9B8] tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#C58B86]/15 space-y-2">
          <Link
            to="/"
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-[#C58B86]/25 text-xs font-medium text-[#E8C9B8] hover:bg-[#3B101F]/50 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Public Portfolio</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-rose-400/25 text-xs font-medium text-rose-300 hover:bg-rose-950/50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 border-b border-[#C58B86]/20 bg-[#1B1316]/80 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="lg:hidden p-2 rounded-lg border border-[#C58B86]/30 text-[#FAF4F0]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-[#D9AAA2]">
              Admin / {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
            </span>
          </div>

          <Link
            to="/"
            className="text-xs font-medium text-[#E8C9B8] hover:text-[#FAF4F0] whitespace-nowrap"
          >
            Open Public Site
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {toast && (
            <div
              role="status"
              className="mb-6 rounded-xl border border-emerald-400/40 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {loadingData && !overview ? (
            <div className="py-16 text-center text-sm text-[#D9AAA2]">
              Loading portfolio records...
            </div>
          ) : !overview ? (
            <div className="py-16 text-center text-sm text-[#D9AAA2]">
              Unable to load dashboard records.
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF4F0]">
                      Dashboard Overview
                    </h1>
                    <p className="text-xs text-[#D9AAA2] mt-1">
                      Live summary of published portfolio content and incoming inquiries.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {summaryCards.map((card) => (
                      <div
                        key={card.label}
                        className="rounded-xl border border-[#C58B86]/25 bg-[#1B1316] p-5 space-y-2"
                      >
                        <p className="text-xs text-[#D9AAA2]">{card.label}</p>
                        <p className="font-display text-3xl font-bold text-[#FAF4F0] tabular-nums">
                          {card.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-[#C58B86]/25 bg-gradient-to-br from-[#3B101F]/45 to-[#1B1316] p-6 space-y-4">
                    <h2 className="font-display text-lg font-semibold text-[#FAF4F0]">
                      Quick Actions
                    </h2>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab('projects')}
                        className="px-4 py-2 rounded-lg bg-[#C58B86] text-[#241A1D] text-xs font-semibold cursor-pointer"
                      >
                        Manage Projects
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        className="px-4 py-2 rounded-lg border border-[#C58B86]/40 text-[#FAF4F0] text-xs font-semibold hover:bg-[#3B101F] cursor-pointer"
                      >
                        Upload Profile Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('pdf')}
                        className="px-4 py-2 rounded-lg border border-[#C58B86]/40 text-[#FAF4F0] text-xs font-semibold hover:bg-[#3B101F] cursor-pointer"
                      >
                        Preview &amp; Generate PDF
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'profile' && (
                <ProfileManager
                  profile={overview.profile}
                  token={authState.token}
                  onRefresh={loadOverview}
                  onNotify={notify}
                />
              )}

              {activeTab === 'projects' && (
                <ProjectsManager
                  projects={overview.projects}
                  token={authState.token}
                  onRefresh={loadOverview}
                  onNotify={notify}
                />
              )}

              {activeTab === 'skills' && (
                <SkillsManager
                  skills={overview.skills}
                  token={authState.token}
                  onRefresh={loadOverview}
                  onNotify={notify}
                />
              )}

              {activeTab === 'education' && (
                <EducationManager
                  education={overview.education}
                  token={authState.token}
                  onRefresh={loadOverview}
                  onNotify={notify}
                />
              )}

              {activeTab === 'experience' && (
                <ExperienceManager
                  experience={overview.experience}
                  token={authState.token}
                  onRefresh={loadOverview}
                  onNotify={notify}
                />
              )}

              {activeTab === 'certifications' && (
                <CertificationsManager
                  certifications={overview.certifications}
                  token={authState.token}
                  onRefresh={loadOverview}
                  onNotify={notify}
                />
              )}

              {activeTab === 'messages' && (
                <MessagesManager
                  messages={overview.contact_messages}
                  token={authState.token}
                  onRefresh={loadOverview}
                  onNotify={notify}
                />
              )}

              {activeTab === 'settings' && (
                <WebsiteSettingsManager
                  settings={overview.settings}
                  token={authState.token}
                  onRefresh={loadOverview}
                  onNotify={notify}
                />
              )}

              {activeTab === 'pdf' && (
                <PdfSettingsManager
                  portfolioBundle={overview}
                  token={authState.token}
                  onRefresh={loadOverview}
                  onNotify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
