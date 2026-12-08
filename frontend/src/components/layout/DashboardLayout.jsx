import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  Video,
  FileText,
  Folder,
  Settings,
  Menu,
  X,
  Plus,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Search,
  ExternalLink,
  LogOut,
  Code2,
  FileCheck2,
  Layers,
  Briefcase,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { CommandPalette } from '../common/CommandPalette';
import { ModelsDropdown } from '../navigation/ModelsDropdown';

const NAV_GROUPS = [
  {
    label: 'Products',
    items: [
      { name: 'Command center', path: '/recruiter', icon: LayoutGrid },
      { name: 'Job portal', path: '/job-portal', icon: Briefcase },
      { name: 'Resume screener', path: '/recruiter/resume-screener', icon: FileCheck2 },
      { name: 'Video interviews', path: '/recruiter/interviews', icon: Video },
      { name: 'Coding assessments', path: '/recruiter/coding-assessments', icon: Code2 },
      { name: 'Project analysis', path: '/recruiter/intern-logs', icon: FileText },
    ],
  },
  {
    label: 'Candidates',
    items: [
      { name: 'Candidate pool', path: '/recruiter/candidates', icon: Users },
      { name: 'Question library', path: '/recruiter/questions', icon: Folder },
      { name: 'Templates', path: '/recruiter/templates', icon: Layers },
    ],
  },
  {
    label: 'Insights',
    items: [
      { name: 'Analytics', path: '/recruiter/analytics', icon: TrendingUp },
      { name: 'Settings', path: '/recruiter/settings', icon: Settings },
    ],
  },
];

const TOAST_TONE = {
  success: 'border-l-success',
  danger: 'border-l-danger',
  warning: 'border-l-warning',
  primary: 'border-l-brand',
};

export const DashboardLayout = ({ children }) => {
  const { toasts, dismissToast, showToast } = useApp();
  const { user, logout, loading: authLoading } = useAuth();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const accountMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const userName = user?.name || 'Recruiter Admin';
  const userEmail = user?.email || 'recruiter@thozhil.local';
  const userRole = user?.role || 'Recruiter Admin';
  const userInitials =
    userName
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'RA';

  const handleConfirmLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      setLogoutModalOpen(false);
      setAccountMenuOpen(false);
      showToast('Returned to Thozhil home.', 'primary');
      navigate('/', { replace: true });
    } catch (err) {
      showToast(err.message || 'Unable to sign out. Please try again.', 'danger');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const isItemActive = (path) =>
    path === '/recruiter' ? location.pathname === '/recruiter' : location.pathname.startsWith(path);

  return (
    <div className="flex h-screen overflow-hidden font-sans text-ink relative z-10">
      <div className="pointer-events-none fixed right-5 top-5 z-50 flex w-full max-w-sm flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onClick={() => dismissToast(toast.id)}
            className={`pointer-events-auto flex items-start gap-3 rounded-card border border-line border-l-4 bg-white/75 p-3.5 shadow-float backdrop-blur-xl ${
              TOAST_TONE[toast.type] || TOAST_TONE.primary
            }`}
          >
            <div className="flex-1 text-xs font-medium text-ink">{toast.message}</div>
            <button className="text-muted transition-colors hover:text-ink" aria-label="Dismiss">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Desktop sidebar */}
      <aside
        className={`relative z-20 hidden shrink-0 select-none flex-col border-r border-line bg-rail/70 backdrop-blur-xl transition-[width] duration-200 md:flex ${
          sidebarCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-3">
          {!sidebarCollapsed ? (
            <Link to="/recruiter" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-xs font-semibold text-white">
                TZ
              </div>
              <div className="flex flex-col text-left">
                <span className="text-sm font-semibold leading-tight text-ink">THOZHIL</span>
                <span className="text-[11px] text-muted">Recruiter workspace</span>
              </div>
            </Link>
          ) : (
            <Link
              to="/recruiter"
              className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-xs font-semibold text-white"
            >
              TZ
            </Link>
          )}

          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-tint hover:text-ink"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-2 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-0.5">
              {!sidebarCollapsed && (
                <div className="mb-1.5 px-2.5 text-[11px] font-medium text-muted">{group.label}</div>
              )}
              {group.items.map((item) => {
                const active = isItemActive(item.path);
                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    className={`group flex items-center rounded-lg py-2 text-[13px] transition-colors ${
                      sidebarCollapsed ? 'justify-center px-2' : 'px-2.5'
                    } ${
                      active
                        ? 'bg-tint-strong font-medium text-brand-deep'
                        : 'font-normal text-body hover:bg-tint hover:text-ink'
                    }`}
                    title={sidebarCollapsed ? item.name : undefined}
                  >
                    <item.icon
                      className={`h-4 w-4 shrink-0 ${active ? 'text-brand' : 'text-muted group-hover:text-body'} ${
                        !sidebarCollapsed ? 'mr-2.5' : ''
                      }`}
                    />
                    {!sidebarCollapsed && <span className="truncate">{item.name}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="relative space-y-2 border-t border-line p-2.5" ref={accountMenuRef}>
          <div className="flex items-center gap-2 px-2 py-1 text-[11px] text-muted">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
            {!sidebarCollapsed && <span className="truncate">All systems operational</span>}
          </div>

          {accountMenuOpen && (
            <div className="glass-overlay absolute bottom-full left-2 right-2 z-30 mb-2 rounded-panel p-1 text-left">
              <div className="space-y-0.5 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-ink">{userName}</span>
                  <span className="rounded-md border border-line bg-tint px-1.5 py-0.5 text-[10px] font-medium text-brand-deep">
                    {userRole}
                  </span>
                </div>
                <p className="truncate text-[11px] text-muted">{userEmail}</p>
              </div>

              <div className="border-t border-line py-1">
                <Link
                  to="/recruiter/settings"
                  onClick={() => setAccountMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-body transition-colors hover:bg-tint hover:text-ink"
                >
                  <Settings className="h-3.5 w-3.5 text-muted" />
                  <span>Workspace settings</span>
                </Link>
              </div>

              <div className="border-t border-line pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setLogoutModalOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-danger transition-colors hover:bg-danger/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAccountMenuOpen(!accountMenuOpen)}
            className={`flex w-full items-center rounded-lg border border-line bg-white/75 text-left text-ink transition-colors hover:bg-tint ${
              sidebarCollapsed ? 'justify-center p-1.5' : 'justify-between p-2'
            }`}
            aria-expanded={accountMenuOpen}
            aria-label="User account menu"
          >
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand text-xs font-semibold text-white">
                {userInitials}
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold leading-tight text-ink">{userName}</p>
                  <p className="mt-0.5 truncate text-[10px] text-muted">{userRole}</p>
                </div>
              )}
            </div>

            {!sidebarCollapsed && (
              <ChevronUp
                className={`h-3.5 w-3.5 text-muted transition-transform ${accountMenuOpen ? 'rotate-180' : ''}`}
              />
            )}
          </button>
        </div>
      </aside>

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="glass-topbar z-20 flex h-16 shrink-0 select-none items-center justify-between gap-2 px-3 sm:px-4 md:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-body transition-colors hover:bg-tint hover:text-ink md:hidden"
              aria-label="Open mobile navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/recruiter" className="flex items-center gap-2 text-sm font-semibold text-ink md:hidden shrink-0">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-brand text-xs font-semibold text-white">
                TZ
              </span>
              <span className="hidden xs:inline">THOZHIL</span>
            </Link>
            <ModelsDropdown compact />
          </div>

          <div className="hidden max-w-xs lg:max-w-sm flex-1 items-center md:flex">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="group flex w-full items-center justify-between rounded-control border border-line bg-white/75 px-3 py-1.5 text-xs text-muted transition-colors hover:border-brand/30 hover:bg-tint hover:text-ink"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Search className="h-3.5 w-3.5 shrink-0 text-muted group-hover:text-body" />
                <span className="truncate">Search candidates, services</span>
              </div>
              <kbd className="inline-flex items-center rounded-md border border-line bg-white/75 px-1.5 py-0.5 text-[10px] font-medium text-muted shrink-0">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="rounded-control border border-line bg-white/75 p-2 text-body transition-colors hover:bg-tint hover:text-ink md:hidden"
              aria-label="Search"
              title="Search (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" />
            </button>

            <Link
              to="/candidate"
              className="hidden items-center gap-1.5 rounded-control border border-line bg-white/75 px-2.5 py-1.5 text-xs font-medium text-body transition-colors hover:border-brand/30 hover:text-ink sm:inline-flex"
              title="Candidate portal"
            >
              <ExternalLink className="h-3.5 w-3.5 text-muted" />
              <span className="hidden lg:inline">Candidate portal</span>
            </Link>

            <Button
              onClick={() => navigate('/recruiter/interviews/new')}
              size="sm"
              variant="primary"
              icon={Plus}
              className="text-xs font-medium"
            >
              <span className="hidden sm:inline">New assessment</span>
              <span className="sm:hidden">New</span>
            </Button>

            <div className="mx-0.5 hidden h-5 w-px bg-line sm:block" />

            <button
              type="button"
              onClick={() => setAccountMenuOpen(!accountMenuOpen)}
              className="flex cursor-pointer items-center gap-2 rounded-lg p-1 transition-colors hover:bg-tint"
              aria-label="User profile details"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-xs font-semibold text-white">
                {userInitials}
              </div>
              <div className="hidden flex-col text-left xl:flex">
                <span className="text-xs font-semibold leading-none text-ink">{userName}</span>
                <span className="mt-0.5 text-[10px] text-muted">{userRole}</span>
              </div>
            </button>
          </div>
        </header>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-ink/30 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-10 flex h-full w-72 max-w-xs flex-col overflow-hidden border-r border-line bg-rail/95 p-4 backdrop-blur-2xl">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-brand text-xs font-semibold text-white">
                    TZ
                  </div>
                  <span className="text-sm font-semibold text-ink">THOZHIL</span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md p-1 text-muted hover:bg-tint hover:text-ink"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 space-y-5 overflow-y-auto py-4">
                {NAV_GROUPS.map((group) => (
                  <div key={group.label} className="space-y-0.5">
                    <div className="px-2 text-[11px] font-medium text-muted">{group.label}</div>
                    {group.items.map((item) => {
                      const active = isItemActive(item.path);
                      return (
                        <Link
                          key={item.name}
                          to={item.path}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
                            active
                              ? 'bg-tint-strong font-medium text-brand-deep'
                              : 'font-normal text-body hover:bg-tint hover:text-ink'
                          }`}
                        >
                          <item.icon className={`h-4 w-4 ${active ? 'text-brand' : 'text-muted'}`} />
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </nav>

              <div className="space-y-2 border-t border-line pt-3">
                <Link
                  to="/candidate"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg bg-white/75 px-3 py-2 text-xs font-medium text-body hover:text-ink"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Candidate portal</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setLogoutModalOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg border border-danger/20 bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="relative flex-1 overflow-y-auto bg-canvas p-4 focus:outline-none md:p-6 lg:p-8">
          <div className="relative z-0 mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>

      <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />

      <Modal
        isOpen={logoutModalOpen}
        onClose={() => !isLoggingOut && setLogoutModalOpen(false)}
        title="Sign out of Thozhil?"
        size="sm"
      >
        <div className="space-y-4 text-left">
          <div className="flex items-start gap-3">
            <div className="shrink-0 rounded-lg border border-danger/20 bg-danger/10 p-2 text-danger">
              <LogOut className="h-4 w-4" />
            </div>
            <p className="text-xs leading-relaxed text-body">
              Are you sure you want to return to the Thozhil home portal? You can switch
              between the candidate and employer workspaces at any time.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-line pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLoggingOut}
              onClick={() => setLogoutModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              loading={isLoggingOut}
              onClick={handleConfirmLogout}
            >
              Sign out
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DashboardLayout;
