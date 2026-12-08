import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  History,
  LogOut,
  LayoutDashboard,
  Users,
  FileText,
  Code2,
  Video,
  UserCheck,
  ChevronRight,
  ChevronDown,
  FileCheck2,
  FolderKanban,
  Briefcase,
  MoreVertical,
  User,
  Menu,
  X,
  GitBranch,
  BarChart3,
  PlusCircle,
  PlayCircle,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { useApp } from '../context/InternContext';
import { useAuth } from '../../context/AuthContext';
import { useThozhilAuth } from '../../context/ThozhilAuthContext';
import BrandLogo from '../../components/BrandLogo';
import { ModelsDropdown } from '../../components/navigation/ModelsDropdown';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

interface SubMenuItem {
  name: string;
  path: string;
  icon?: React.ReactNode;
}

interface ProductModule {
  id: string;
  name: string;
  badge?: string;
  icon: React.ReactNode;
  defaultPath: string;
  matchPrefixes: string[];
  subItems: SubMenuItem[];
}

const AUTHORITY_MODULES: ProductModule[] = [
  {
    id: 'loglense',
    name: 'Project analysis',
    badge: 'Sprint review',
    icon: <GitBranch size={16} />,
    defaultPath: '/authority',
    matchPrefixes: ['/authority', '/project-analysis', '/history', '/interns'],
    subItems: [
      { name: 'Authority panel', path: '/authority', icon: <LayoutDashboard size={14} /> },
      { name: 'Sprint log history', path: '/history', icon: <History size={14} /> },
      { name: 'Contributor directory', path: '/interns', icon: <Users size={14} /> },
    ],
  },
  {
    id: 'resume',
    name: 'Resume screening',
    icon: <FileCheck2 size={16} />,
    defaultPath: '/recruiter/resume-screener',
    matchPrefixes: ['/recruiter/resume-screener', '/resume'],
    subItems: [
      { name: 'Screening hub', path: '/recruiter/resume-screener', icon: <FileCheck2 size={14} /> },
    ],
  },
  {
    id: 'interview',
    name: 'Video interviews',
    icon: <Video size={16} />,
    defaultPath: '/recruiter/interviews',
    matchPrefixes: ['/recruiter'],
    subItems: [
      { name: 'Interviews', path: '/recruiter/interviews', icon: <Video size={14} /> },
      { name: 'New assessment', path: '/recruiter/interviews/new', icon: <PlusCircle size={14} /> },
      { name: 'Candidate pool', path: '/recruiter/candidates', icon: <Users size={14} /> },
      { name: 'Question library', path: '/recruiter/questions', icon: <FolderKanban size={14} /> },
      { name: 'Templates', path: '/recruiter/templates', icon: <FileText size={14} /> },
      { name: 'Analytics', path: '/recruiter/analytics', icon: <BarChart3 size={14} /> },
      { name: 'Command center', path: '/recruiter', icon: <LayoutDashboard size={14} /> },
    ],
  },
  {
    id: 'coding',
    name: 'Coding assessments',
    icon: <Code2 size={16} />,
    defaultPath: '/recruiter/coding-assessments',
    matchPrefixes: ['/recruiter/coding-assessments', '/coding'],
    subItems: [
      { name: 'Assessments', path: '/recruiter/coding-assessments', icon: <Code2 size={14} /> },
    ],
  },
];

const CANDIDATE_MODULES: ProductModule[] = [
  {
    id: 'loglense',
    name: 'Project analysis',
    badge: 'Sprint review',
    icon: <GitBranch size={16} />,
    defaultPath: '/intern',
    matchPrefixes: ['/intern', '/project-analysis', '/history', '/interns'],
    subItems: [
      { name: 'Candidate dashboard', path: '/intern', icon: <LayoutDashboard size={14} /> },
      { name: 'Sprint log history', path: '/history', icon: <History size={14} /> },
      { name: 'My profile', path: '/interns', icon: <Users size={14} /> },
    ],
  },
  {
    id: 'resume',
    name: 'Resume screening',
    icon: <FileCheck2 size={16} />,
    defaultPath: '/candidate/resume-check',
    matchPrefixes: ['/candidate/resume-check', '/resume'],
    subItems: [
      { name: 'Resume fit', path: '/candidate/resume-check', icon: <FileCheck2 size={14} /> },
    ],
  },
  {
    id: 'interview',
    name: 'Video interviews',
    icon: <Video size={16} />,
    defaultPath: '/candidate',
    matchPrefixes: ['/candidate'],
    subItems: [
      { name: 'My assessments', path: '/candidate', icon: <Video size={14} /> },
      { name: 'Practice workspace', path: '/candidate/practice', icon: <PlayCircle size={14} /> },
      { name: 'Device check', path: '/candidate/device-check', icon: <CheckCircle2 size={14} /> },
    ],
  },
  {
    id: 'coding',
    name: 'Coding assessments',
    icon: <Code2 size={16} />,
    defaultPath: '/candidate/coding-workspace',
    matchPrefixes: ['/candidate/coding-workspace', '/coding'],
    subItems: [
      { name: 'Coding workspace', path: '/candidate/coding-workspace', icon: <Code2 size={14} /> },
    ],
  },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { role, setRole, projects, selectedProjectId, setSelectedProjectId } = useApp();
  const { user: authUser, logout: authLogout } = useAuth();
  const { logout: tzLogout } = useThozhilAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const currentPath = location.pathname;
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [glassOff, setGlassOff] = useState(
    () => (typeof window !== 'undefined' ? localStorage.getItem('thozhil-glass') === 'off' : false),
  );

  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const isResume = currentPath.includes('resume');
    const isCoding = currentPath.includes('coding');
    const isInterview =
      currentPath.includes('/recruiter') ||
      (currentPath.startsWith('/candidate') && !isResume && !isCoding);

    return {
      loglense: !isResume && !isCoding && !isInterview,
      resume: isResume,
      interview: isInterview,
      coding: isCoding,
    };
  });

  useEffect(() => {
    setIsMobileMenuOpen(false);
    if (currentPath.includes('resume')) {
      setExpandedModules((prev) => ({ ...prev, resume: true }));
    } else if (currentPath.includes('coding')) {
      setExpandedModules((prev) => ({ ...prev, coding: true }));
    } else if (
      currentPath.includes('/recruiter') ||
      (currentPath.startsWith('/candidate') && !currentPath.includes('resume') && !currentPath.includes('coding'))
    ) {
      setExpandedModules((prev) => ({ ...prev, interview: true }));
    } else {
      setExpandedModules((prev) => ({ ...prev, loglense: true }));
    }
  }, [currentPath]);

  useEffect(() => {
    document.documentElement.dataset.glass = glassOff ? 'off' : 'on';
    localStorage.setItem('thozhil-glass', glassOff ? 'off' : 'on');
  }, [glassOff]);

  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const handleLogout = async () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      if (authLogout) await authLogout();
      if (tzLogout) await tzLogout();
    } catch (_) {}
    setRole('none');
    window.location.href = '/';
  };

  const productModules = role === 'authority' ? AUTHORITY_MODULES : CANDIDATE_MODULES;

  const userInitials = authUser?.name
    ? authUser.name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : role === 'authority'
      ? 'EM'
      : 'CA';

  const userName = authUser?.name || (role === 'authority' ? 'Employer workspace' : 'Candidate workspace');
  const roleName = role === 'authority' ? 'Employer / manager' : 'Candidate / intern';

  const isLogLenseActive =
    currentPath === '/authority' ||
    currentPath === '/intern' ||
    currentPath === '/history' ||
    currentPath.startsWith('/interns') ||
    currentPath === '/project-analysis';

  return (
    <div className="flex min-h-screen flex-col font-sans text-ink md:flex-row relative z-10">
      {isMobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-20 bg-ink/30 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        data-lenis-prevent
        className={`fixed inset-y-0 left-0 z-30 flex w-72 shrink-0 flex-col overflow-y-auto border-r border-line bg-rail/85 backdrop-blur-xl transition-transform duration-200 md:static md:z-20 md:w-64 md:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-line px-4">
          <Link to="/" className="flex items-center gap-2">
            <BrandLogo imageClassName="h-8 w-auto max-w-[150px]" />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3 pt-4">
          {productModules.map((module) => {
            const isModuleOpen = !!expandedModules[module.id];
            const isAnySubActive = module.subItems.some(
              (sub) =>
                currentPath === sub.path ||
                (sub.path !== '/recruiter' && currentPath.startsWith(sub.path)),
            );
            const isModuleActive =
              isAnySubActive ||
              module.matchPrefixes.some(
                (prefix) => currentPath === prefix || currentPath.startsWith(prefix),
              );

            return (
              <div key={module.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleModule(module.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-[13px] transition-colors ${
                    isModuleActive
                      ? 'bg-tint-strong font-medium text-brand-deep'
                      : 'font-normal text-body hover:bg-tint hover:text-ink'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={isModuleActive ? 'text-brand' : 'text-muted'}>{module.icon}</span>
                    <span>{module.name}</span>
                    {module.badge && (
                      <span className="rounded border border-line bg-white/75 px-1.5 py-0.5 text-[9px] font-medium text-muted">
                        {module.badge}
                      </span>
                    )}
                  </div>
                  <div className="text-muted">
                    {isModuleOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </div>
                </button>

                {isModuleOpen && (
                  <div className="ml-4 space-y-0.5 border-l border-line py-1 pl-4 pr-1">
                    {module.subItems.map((sub) => {
                      const isSubActive =
                        currentPath === sub.path ||
                        (sub.path === '/authority' && currentPath === '/project-analysis') ||
                        (sub.path === '/intern' && currentPath === '/project-analysis');

                      return (
                        <button
                          key={sub.name}
                          type="button"
                          onClick={() => navigate(sub.path)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                            isSubActive
                              ? 'bg-tint-strong font-medium text-brand-deep'
                              : 'text-body hover:bg-tint hover:text-ink'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className={isSubActive ? 'text-brand' : 'text-muted'}>{sub.icon}</span>
                            <span className="truncate">{sub.name}</span>
                          </div>
                          {isSubActive && <span className="ml-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              navigate('/job-portal');
            }}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors ${
              currentPath.startsWith('/job-portal')
                ? 'bg-tint-strong font-medium text-brand-deep'
                : 'font-normal text-body hover:bg-tint hover:text-ink'
            }`}
          >
            <Briefcase
              size={16}
              className={currentPath.startsWith('/job-portal') ? 'text-brand' : 'text-muted'}
            />
            <span className="truncate">Job portal</span>
          </button>
        </nav>

        <div className="space-y-2 border-t border-line bg-white/75 p-3">
          <div className="relative">
            <div className="flex items-center justify-between gap-2.5 rounded-card border border-line bg-white/75 px-3 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">
                {userInitials}
              </div>
              <div className="min-w-0 flex-1 truncate">
                <div className="truncate text-xs font-semibold text-ink">{userName}</div>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="rounded border border-line bg-tint px-1.5 py-0.5 font-mono text-[9px] text-brand-deep">
                    {roleName}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="cursor-pointer rounded-lg p-1 text-muted transition-colors hover:bg-tint hover:text-ink"
                title="Account options"
              >
                <MoreVertical size={16} />
              </button>
            </div>

            {showUserMenu && (
              <div className="glass-overlay absolute bottom-full left-0 right-0 z-50 mb-2 rounded-panel p-1.5 text-xs">
                <div className="truncate border-b border-line px-2.5 py-1.5 text-[11px] font-medium text-muted">
                  {authUser?.email || 'Account email'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    navigate('/interns');
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-body transition-colors hover:bg-tint hover:text-ink"
                >
                  <User size={13} className="text-brand" />
                  <span>View profile and directory</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    navigate(role === 'authority' ? '/intern' : '/authority');
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-body transition-colors hover:bg-tint hover:text-ink"
                >
                  <Briefcase size={13} className="text-brand" />
                  <span>Switch to {role === 'authority' ? 'candidate space' : 'authority hub'}</span>
                </button>
                <div className="my-1 border-t border-line" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-medium text-danger transition-colors hover:bg-danger/10"
                >
                  <LogOut size={13} />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-white/75 px-3 py-2 text-xs font-medium text-body transition-colors hover:border-danger/30 hover:text-danger"
          >
            <LogOut size={13} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div data-lenis-prevent className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="glass-topbar sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-2 px-3 sm:px-6 md:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-body md:hidden"
            >
              {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <ModelsDropdown compact />

            {isLogLenseActive ? (
              <>
                <label className="hidden text-[11px] font-medium text-muted lg:inline">
                  Active project
                </label>
                <select
                  value={selectedProjectId}
                  onChange={(e) => {
                    setSelectedProjectId(e.target.value);
                    navigate(role === 'authority' ? '/authority' : '/intern');
                  }}
                  className="max-w-[140px] rounded-control border border-line bg-white/75 px-2.5 py-1.5 text-xs font-medium text-ink transition-colors focus:outline-none sm:max-w-[210px]"
                >
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.code} — {proj.name}
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <div className="hidden min-w-0 items-center sm:flex">
                <span className="truncate text-xs font-medium text-ink">
                  {currentPath.includes('resume')
                    ? 'Resume screening'
                    : currentPath.includes('coding')
                      ? 'Coding assessments'
                      : currentPath.includes('job-portal')
                        ? 'Job portal'
                        : 'Video interviews'}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                const nextRole = role === 'authority' ? 'intern' : 'authority';
                setRole(nextRole);
                navigate(nextRole === 'authority' ? '/authority' : '/intern');
              }}
              className="flex items-center gap-2 rounded-control border border-line bg-white/75 px-3 py-1.5 text-xs font-medium text-body transition-colors hover:border-brand/30 hover:text-ink"
              title="Switch persona"
            >
              <UserCheck className="h-3.5 w-3.5 text-brand" />
              <span className="hidden sm:inline">
                Role: <strong className="capitalize text-ink">{role}</strong>
              </span>
              <span className="capitalize sm:hidden">{role}</span>
            </button>

            <button
              type="button"
              onClick={() => setGlassOff((value) => !value)}
              className="cursor-pointer rounded-control border border-line bg-white/75 p-2 text-muted transition-colors hover:text-ink"
              title={glassOff ? 'Enable transparency' : 'Reduce transparency'}
              aria-pressed={glassOff}
            >
              <Layers className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="w-full flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
