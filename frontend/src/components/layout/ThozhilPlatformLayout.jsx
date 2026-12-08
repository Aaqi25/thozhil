import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { LayoutGrid, FileCheck2, Video, Code2, FileText, LogOut, Menu, X } from 'lucide-react';
import { useThozhilAuth } from '../../context/ThozhilAuthContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';

const EMPLOYER_MODULES = [
  {
    id: 'm1',
    name: 'Project analysis',
    path: '/employer/loglense',
    icon: FileText,
    badge: 'M1',
    desc: 'Sprint log audit and line-level review',
  },
  {
    id: 'm2',
    name: 'Video interviews',
    path: '/employer/interviewx',
    icon: Video,
    badge: 'M2',
    desc: 'Conversational voice and video interviews',
  },
  {
    id: 'm3',
    name: 'Resume screening',
    path: '/employer/resume-screener',
    icon: FileCheck2,
    badge: 'M3',
    desc: 'Multi-factor resume parsing and ranking',
  },
  {
    id: 'm4',
    name: 'Coding assessments',
    path: '/employer/coding-assessments',
    icon: Code2,
    badge: 'M4',
    desc: 'Monaco IDE and isolated Docker runner',
  },
];

const CANDIDATE_MODULES = [
  {
    id: 'm1',
    name: 'Work log',
    path: '/candidate/loglense',
    icon: FileText,
    badge: 'M1',
    desc: 'Submit daily deliverables for review',
  },
  {
    id: 'm2',
    name: 'Interview room',
    path: '/candidate/interviewx',
    icon: Video,
    badge: 'M2',
    desc: 'Complete a live voice and video interview',
  },
  {
    id: 'm3',
    name: 'Resume fit',
    path: '/candidate/resume-check',
    icon: FileCheck2,
    badge: 'M3',
    desc: 'Upload a resume and see role match',
  },
  {
    id: 'm4',
    name: 'Coding workspace',
    path: '/candidate/coding-workspace',
    icon: Code2,
    badge: 'M4',
    desc: 'Solve technical problems in Monaco',
  },
];

export const ThozhilPlatformLayout = ({ children, targetRole = 'employer' }) => {
  const { user, logout } = useThozhilAuth();
  const { logout: interviewLogout } = useAuth();
  const { toasts, dismissToast, showToast } = useApp();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isEmployer = targetRole === 'employer';
  const basePath = isEmployer ? '/employer' : '/candidate';
  const modulesList = isEmployer ? EMPLOYER_MODULES : CANDIDATE_MODULES;

  const handleLogout = async () => {
    try {
      await logout();
      if (interviewLogout) await interviewLogout();
      showToast('Logged out of Thozhil.', 'primary');
      navigate('/login', { replace: true });
    } catch (e) {
      navigate('/login');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors ${
      isActive
        ? 'bg-tint-strong font-medium text-brand-deep'
        : 'font-normal text-body hover:bg-tint hover:text-ink'
    }`;

  const SidebarBody = () => (
    <>
      <div className="flex h-16 items-center border-b border-line px-4">
        <Link to={basePath} className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-xs font-semibold text-white">
            TZ
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-semibold leading-tight text-ink">THOZHIL</span>
            <span className="text-[11px] text-muted">
              {isEmployer ? 'Employer platform' : 'Candidate platform'}
            </span>
          </div>
        </Link>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div>
          <span className="mb-1.5 block px-3 text-[11px] font-medium text-muted">Platform</span>
          <NavLink to={basePath} end className={navLinkClass}>
            <LayoutGrid className="h-4 w-4" />
            <span>Module launcher</span>
          </NavLink>
        </div>

        <div>
          <div className="mb-1.5 px-3">
            <span className="text-[11px] font-medium text-muted">Modules</span>
          </div>

          <div className="space-y-0.5">
            {modulesList.map((mod) => {
              const Icon = mod.icon;
              return (
                <NavLink key={mod.id} to={mod.path} className={navLinkClass}>
                  {({ isActive }) => (
                    <>
                      <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-brand' : 'text-muted'}`} />
                      <span className="truncate">{mod.name}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-line p-3">
        <div className="flex items-center justify-between gap-2 rounded-card border border-line bg-white/75 p-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-tint-strong text-xs font-semibold text-brand-deep">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="min-w-0 text-left">
              <div className="truncate text-xs font-semibold text-ink">{user?.name || 'Thozhil user'}</div>
              <div className="truncate text-[10px] capitalize text-muted">{user?.role || targetRole}</div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-danger/10 hover:text-danger"
            title="Sign out of Thozhil"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex h-screen select-none overflow-hidden bg-canvas font-sans text-ink">
      <div className="pointer-events-none fixed right-5 top-5 z-50 flex w-full max-w-sm flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onClick={() => dismissToast(toast.id)}
            className="pointer-events-auto flex cursor-pointer items-center justify-between gap-3 rounded-card border border-line bg-white/75 p-3.5 text-xs font-medium text-ink shadow-float backdrop-blur-xl"
          >
            <span>{toast.message}</span>
            <button className="text-muted hover:text-ink" aria-label="Dismiss">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <aside className="z-20 hidden w-64 shrink-0 flex-col border-r border-line bg-rail/70 backdrop-blur-xl md:flex">
        <SidebarBody />
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-ink/30 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 flex w-72 flex-col border-r border-line bg-rail/95 p-4 backdrop-blur-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-xs font-semibold text-white">
                  TZ
                </div>
                <span className="text-sm font-semibold text-ink">THOZHIL</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-muted hover:text-ink"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto">
              <NavLink to={basePath} end onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                <LayoutGrid className="h-4 w-4" />
                <span>Module launcher</span>
              </NavLink>

              <div className="space-y-0.5">
                <span className="block px-3 text-[11px] font-medium text-muted">Modules</span>
                {modulesList.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <NavLink
                      key={mod.id}
                      to={mod.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={navLinkClass}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{mod.name}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-line pt-3">
              <button
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-danger/20 bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-line bg-white/75 px-4 backdrop-blur-xl md:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1 text-muted hover:text-ink md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to={basePath} className="flex items-center gap-1 text-xs text-muted transition-colors hover:text-brand-deep">
              <span>THOZHIL</span>
              <span>/</span>
            </Link>

            <span className="text-xs font-medium capitalize text-ink">
              {isEmployer ? 'Employer platform' : 'Candidate platform'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={isEmployer ? '/candidate' : '/employer'}
              className="flex items-center gap-1 rounded-control border border-line bg-white/75 px-3 py-1 text-[11px] font-medium text-brand-deep transition-colors hover:border-brand/30"
            >
              <span>Switch to {isEmployer ? 'candidate' : 'employer'}</span>
            </Link>
          </div>
        </header>

        <main className="flex flex-1 flex-col overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

export default ThozhilPlatformLayout;
