import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, LayoutGroup } from 'framer-motion';
import {
  ShieldCheck,
  BookOpen,
  LogOut,
  HelpCircle,
  Video,
  CheckCircle2,
  ChevronDown,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import BrandLogo from '../BrandLogo';
import { ServicesDropdown } from '../navigation/ModelsDropdown';
import { AnimatedEmoji } from '../motion/AnimatedEmoji';

const TOAST_TONE = {
  success: 'border-l-success',
  danger: 'border-l-danger',
  warning: 'border-l-warning',
  primary: 'border-l-brand',
};

export const CandidateLayout = ({ children }) => {
  const { toasts, dismissToast, showToast, candidates, interviews } = useApp();
  const { user, logout } = useAuth();

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [hoveredNav, setHoveredNav] = useState(null);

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

  const searchParams = new URLSearchParams(location.search);
  const qCandId = searchParams.get('candidateId');
  const qIntId = searchParams.get('interviewId');

  const storedCandId =
    typeof window !== 'undefined' ? sessionStorage.getItem('interviewx_active_candidate_id') : null;

  let activeCandidate = null;
  if (qCandId) {
    activeCandidate = (candidates || []).find((c) => c.id === qCandId);
  }
  if (!activeCandidate && qIntId) {
    const matchInt = (interviews || []).find((i) => i.id === qIntId);
    activeCandidate = (candidates || []).find(
      (c) =>
        c.interviewId === qIntId ||
        c.interview_id === qIntId ||
        c.id === matchInt?.candidate_id ||
        c.id === matchInt?.candidateId ||
        c.id === matchInt?.candidate?.id,
    );
  }
  if (!activeCandidate && storedCandId) {
    activeCandidate = (candidates || []).find((c) => c.id === storedCandId);
  }
  if (!activeCandidate && candidates?.length > 0) {
    activeCandidate = candidates[0];
  }

  const candidateName = activeCandidate?.name || user?.name || 'Candidate';
  const candidateEmail = activeCandidate?.email || user?.email || 'Account email unavailable';
  const candidateRole = activeCandidate?.role || 'Candidate assessment';

  const candidateInitials =
    candidateName
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'CA';

  const handleConfirmLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      setLogoutModalOpen(false);
      setAccountMenuOpen(false);
      sessionStorage.removeItem('interviewx_active_candidate_id');
      showToast('Exited candidate session.', 'primary');
      navigate('/', { replace: true });
    } catch (err) {
      showToast(err.message || 'Unable to sign out.', 'danger');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const tabClass = ({ isActive }) =>
    `relative inline-flex items-center gap-1.5 rounded-control px-3 py-1.5 text-[13px] transition-colors ${
      isActive
        ? 'bg-white/75 font-medium text-brand-deep'
        : 'font-normal text-body hover:text-ink'
    }`;

  return (
    <div className="flex min-h-screen flex-col text-left font-sans text-ink relative z-10">
      <LayoutGroup id="candidate-topbar">
        <header
          onMouseLeave={() => setHoveredNav(null)}
          className="glass-topbar sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 px-3 sm:px-6 md:px-8"
        >
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Link to="/candidate" className="flex items-center gap-2 shrink-0">
              <BrandLogo imageClassName="h-7 sm:h-8 w-auto max-w-[135px] sm:max-w-[165px]" className="gap-2" />
            </Link>

            <ServicesDropdown
              compact
              navHovered={(hoveredNav || 'services') === 'services'}
              navLayoutId="candidate-topbar-pill"
              onNavHover={() => setHoveredNav('services')}
            />

            <nav className="hidden items-center gap-1 sm:flex">
              <NavLink
                to="/candidate"
                end
                onMouseEnter={() => setHoveredNav('assessments')}
                className={tabClass}
              >
                {(hoveredNav || 'services') === 'assessments' && (
                  <motion.span
                    layoutId="candidate-topbar-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.45 }}
                    className="glass-pill absolute inset-0 z-0 rounded-control pointer-events-none"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <AnimatedEmoji name="camera" size={14} className="text-brand" active={hoveredNav === 'assessments'} />
                  <span>Assessments</span>
                </span>
              </NavLink>
              <NavLink
                to="/candidate/practice"
                onMouseEnter={() => setHoveredNav('practice')}
                className={tabClass}
              >
                {(hoveredNav || 'services') === 'practice' && (
                  <motion.span
                    layoutId="candidate-topbar-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.45 }}
                    className="glass-pill absolute inset-0 z-0 rounded-control pointer-events-none"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <AnimatedEmoji name="laptop" size={14} className="text-brand" active={hoveredNav === 'practice'} />
                  <span>Practice</span>
                </span>
              </NavLink>
            </nav>
          </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 rounded-control border border-line bg-white/75 px-2.5 py-1 text-[11px] font-medium text-body sm:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-success" />
            <span>Verified fair assessment</span>
          </div>

          <button
            onClick={() => setGuideModalOpen(true)}
            className="flex cursor-pointer items-center gap-1 rounded-control p-1.5 text-xs font-medium text-body transition-colors hover:bg-tint hover:text-ink"
            title="Assessment guidelines"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden text-[11px] lg:inline">Guidelines</span>
          </button>

          <div className="relative" ref={accountMenuRef}>
            <button
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              className="flex cursor-pointer items-center gap-2 rounded-control border border-line bg-white/75 p-1.5 transition-colors hover:border-brand/30"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full border border-brand/20 bg-tint-strong text-[10px] font-semibold text-brand-deep">
                {candidateInitials}
              </div>
              <span className="hidden max-w-[120px] truncate text-xs font-medium text-ink sm:inline">
                {candidateName}
              </span>
              <ChevronDown className="h-3 w-3 text-muted" />
            </button>

            {accountMenuOpen && (
              <div className="glass-overlay absolute right-0 z-50 mt-1.5 w-60 rounded-panel p-2 text-left text-xs">
                <div className="mb-1 border-b border-line p-2">
                  <span className="block truncate font-semibold text-ink">{candidateName}</span>
                  <span className="block truncate text-[11px] text-muted">{candidateEmail}</span>
                  <span className="mt-1.5 inline-block rounded-md bg-tint px-1.5 py-0.5 text-[10px] font-medium text-brand-deep">
                    {candidateRole}
                  </span>
                </div>

                <Link
                  to="/candidate"
                  onClick={() => setAccountMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 font-medium text-body hover:bg-tint hover:text-ink"
                >
                  <Video className="h-3.5 w-3.5 text-muted" />
                  <span>My assigned assessments</span>
                </Link>

                <Link
                  to="/candidate/practice"
                  onClick={() => setAccountMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 font-medium text-body hover:bg-tint hover:text-ink"
                >
                  <BookOpen className="h-3.5 w-3.5 text-muted" />
                  <span>Practice sandbox (unscored)</span>
                </Link>

                <div className="my-1 border-t border-line pt-1">
                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setLogoutModalOpen(true);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 font-medium text-danger hover:bg-danger/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Leave assessment session</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
      </LayoutGroup>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col p-4 sm:p-6 lg:p-8">{children}</main>

      <Modal
        isOpen={guideModalOpen}
        onClose={() => setGuideModalOpen(false)}
        title="Assessment guidelines"
        size="md"
      >
        <div className="space-y-4 text-left text-xs text-body">
          <p className="leading-relaxed">
            Thozhil runs a standardised assessment environment so every candidate is scored
            on the same evidence.
          </p>

          <div className="space-y-2.5 rounded-card border border-line bg-tint/60 p-3.5">
            {[
              [
                'Technical scoring',
                'Evaluation focuses on reasoning, trade-offs and correctness.',
              ],
              [
                'Language is not penalised',
                'English, Tamil, or a mix of both are scored on technical substance.',
              ],
              [
                'Environment',
                'Use a quiet room, a working microphone and webcam, and a stable connection.',
              ],
            ].map(([title, copy]) => (
              <div key={title} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <div>
                  <span className="block font-medium text-ink">{title}</span>
                  <span className="text-[11px] text-muted">{copy}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={() => setGuideModalOpen(false)} variant="primary" size="sm">
              Understood
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={logoutModalOpen}
        onClose={() => !isLoggingOut && setLogoutModalOpen(false)}
        title="Exit candidate session?"
        size="sm"
      >
        <div className="space-y-4 text-left text-xs text-body">
          <p className="leading-relaxed">
            You can resume an in-progress assessment from your assigned link after exiting.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button onClick={() => setLogoutModalOpen(false)} variant="secondary" size="sm" disabled={isLoggingOut}>
              Stay in session
            </Button>
            <Button onClick={handleConfirmLogout} variant="danger" size="sm" loading={isLoggingOut}>
              Exit session
            </Button>
          </div>
        </div>
      </Modal>

      <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2">
        {(toasts || []).map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-card border border-line border-l-4 bg-white/75 px-4 py-2.5 text-xs font-medium text-ink shadow-float backdrop-blur-xl ${
              TOAST_TONE[t.type] || TOAST_TONE.primary
            }`}
          >
            <span>{t.message}</span>
            <button onClick={() => dismissToast(t.id)} className="text-muted hover:text-ink" aria-label="Dismiss">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CandidateLayout;
