import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, EyeOff, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useThozhilAuth } from '../../context/ThozhilAuthContext';
import { useApp } from '../../context/AppContext';
import { useApp as useInternApp } from '../../intern/context/InternContext';
import { Interactive3DSurface, Button3D } from '../motion/Interactive3D';
import { AnimatedEmoji } from '../motion/AnimatedEmoji';

export const AuthFormCard = ({
  isModal = false,
  onClose,
  layoutIdPrefix = 'auth',
}) => {
  const { login, loading: authLoading } = useAuth();
  const { login: thozhilLogin } = useThozhilAuth();
  const { showToast } = useApp();
  const { setRole: setInternRole } = useInternApp();
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup'
  const requestedRole =
    location.state?.defaultTab ||
    location.state?.role ||
    (location.state?.from?.pathname?.includes('candidate') ||
    location.state?.from?.pathname?.includes('intern')
      ? 'candidate'
      : 'admin');
  const [activeRole, setActiveRole] = useState(requestedRole); // 'admin' | 'candidate'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: requestedRole === 'admin' ? 'Recruiter Admin' : 'Candidate',
    },
  });

  const passwordValue = watch('password', '');
  const confirmPasswordValue = watch('confirmPassword', '');

  const passwordCriteria = useMemo(() => {
    const hasMinLength = (passwordValue || '').length >= 8;
    const hasUppercase = /[A-Z]/.test(passwordValue || '');
    const hasNumber = /[0-9]/.test(passwordValue || '');
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(passwordValue || '');
    const hasMatch = (passwordValue || '').length > 0 && passwordValue === confirmPasswordValue;

    return {
      hasMinLength,
      hasUppercase,
      hasNumber,
      hasSpecialChar,
      hasMatch,
      allPassed: hasMinLength && hasUppercase && hasNumber && hasSpecialChar && hasMatch,
    };
  }, [passwordValue, confirmPasswordValue]);

  const handleRoleSwitch = useCallback(
    (role) => {
      setActiveRole(role);
      setValue('role', role === 'admin' ? 'Recruiter Admin' : 'Candidate');
    },
    [setValue],
  );

  useEffect(() => {
    if (location.state?.defaultTab) {
      handleRoleSwitch(location.state.defaultTab);
    }
  }, [location.state?.defaultTab, handleRoleSwitch]);

  const onSubmit = async (data) => {
    if (authMode === 'signup' && !passwordCriteria.allPassed) {
      showToast('Please satisfy all password security requirements before signing up.', 'warning');
      return;
    }

    try {
      const role = activeRole === 'admin' ? data.role || 'Recruiter Admin' : 'Candidate';
      const defaultDest = activeRole === 'admin' ? '/recruiter' : '/candidate/dashboard';
      const dest =
        location.state?.from?.pathname &&
        location.state.from.pathname !== '/login' &&
        location.state.from.pathname !== '/'
          ? location.state.from.pathname
          : defaultDest;

      await login({
        email: data.email,
        password: data.password,
        role,
      });
      await thozhilLogin({
        email: data.email,
        password: data.password,
        role: activeRole === 'admin' ? 'employer' : 'candidate',
        name: data.fullName || (activeRole === 'admin' ? 'Talent Acquisition Lead' : 'Candidate'),
      });

      const internRole = activeRole === 'admin' ? 'authority' : 'intern';
      try {
        localStorage.setItem('role', internRole);
        if (setInternRole) setInternRole(internRole);
      } catch (_) {}

      showToast(
        authMode === 'signup' ? 'Account created. Signed in to THOZHIL.' : 'Signed in to THOZHIL.',
        'primary',
      );
      if (isModal && onClose) {
        onClose();
      } else {
        navigate(dest, { replace: true });
      }
    } catch (err) {
      showToast(err.message || 'Authentication failed. Please verify your credentials.', 'danger');
    }
  };

  return (
    <Interactive3DSurface tiltStrength={3} liftZ={4} className="w-full max-w-lg rounded-panel">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="w-full space-y-5 glass-overlay p-6 sm:p-8 rounded-panel relative"
      >
        {isModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="glass-pill absolute right-4 top-4 rounded-control p-2 text-body hover:text-ink hover:bg-white/85 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {/* Header Title */}
        <div className="text-left space-y-1.5 border-b border-white/65 pb-4 pr-8">
          <h1 className="font-display font-normal text-3xl sm:text-[2.25rem] leading-tight tracking-[-0.01em] text-ink">
            {authMode === 'signup' ? 'Create Your Account' : 'Sign In to THOZHIL'}
          </h1>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            {authMode === 'signup'
              ? 'One profile for applications and assessments.'
              : 'Choose a workspace to continue.'}
          </p>
        </div>

        {/* Auth Mode Toggle */}
        <div className="grid grid-cols-2 gap-1 glass-pill p-1 rounded-control">
          {[
            { id: 'signin', label: 'Sign In' },
            { id: 'signup', label: 'Sign Up' },
          ].map((tab) => {
            const active = authMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAuthMode(tab.id)}
                className={`relative py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  active ? 'text-brand-deep' : 'text-body hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`${layoutIdPrefix}-mode-pill`}
                    transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.45 }}
                    className="glass-pill absolute inset-0 z-0 rounded-md pointer-events-none"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Role Persona Switcher */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleRoleSwitch('admin')}
            className={`p-3 border rounded-card text-left transition-all cursor-pointer ${
              activeRole === 'admin'
                ? 'border-white bg-white/80 text-brand-deep shadow-card'
                : 'border-white/60 bg-white/40 text-body hover:bg-white/65'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <AnimatedEmoji
                name="briefcase"
                size={16}
                className={activeRole === 'admin' ? 'text-brand' : 'text-muted'}
                active={activeRole === 'admin'}
              />
              {activeRole === 'admin' && <span className="w-2 h-2 rounded-full bg-brand" />}
            </div>
            <div className="text-xs font-semibold tracking-tight text-ink">
              Employer / Recruiter
            </div>
            <div className="text-[11px] text-muted mt-0.5">Hiring &amp; Deliberation</div>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSwitch('candidate')}
            className={`p-3 border rounded-card text-left transition-all cursor-pointer ${
              activeRole === 'candidate'
                ? 'border-white bg-white/80 text-brand-deep shadow-card'
                : 'border-white/60 bg-white/40 text-body hover:bg-white/65'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <AnimatedEmoji
                name="candidate"
                size={16}
                className={activeRole === 'candidate' ? 'text-brand' : 'text-muted'}
                active={activeRole === 'candidate'}
              />
              {activeRole === 'candidate' && <span className="w-2 h-2 rounded-full bg-brand" />}
            </div>
            <div className="text-xs font-semibold tracking-tight text-ink">
              Candidate / Seeker
            </div>
            <div className="text-[11px] text-muted mt-0.5">Jobs &amp; Evaluations</div>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5 text-left">
          {authMode === 'signup' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-body">Full name</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-muted">
                  <AnimatedEmoji name="user" size={16} />
                </span>
                <input
                  type="text"
                  {...register('fullName', {
                    required: authMode === 'signup' ? 'Full name is required' : false,
                  })}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full py-2.5 pl-10 pr-4 text-sm font-sans border border-white/80 rounded-control bg-white/70 text-ink placeholder:text-muted focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition-colors"
                />
              </div>
              {errors.fullName && (
                <p className="text-xs text-danger mt-1 font-medium">{errors.fullName.message}</p>
              )}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-body">
              {activeRole === 'admin' ? 'Work email' : 'Email'}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-muted">
                <AnimatedEmoji name="mail" size={16} />
              </span>
              <input
                type="email"
                {...register('email', { required: 'Email address is required' })}
                placeholder="name@company.com"
                autoComplete="email"
                className="w-full py-2.5 pl-10 pr-4 text-sm font-sans border border-white/80 rounded-control bg-white/70 text-ink placeholder:text-muted focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition-colors"
              />
            </div>
            {errors.email && (
              <p className="text-xs text-danger mt-1 font-medium">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-body">Password</label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-muted">
                <AnimatedEmoji name="lock" size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password', { required: 'Password is required' })}
                placeholder="••••••••••••"
                autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                className="w-full py-2.5 pl-10 pr-10 text-sm font-sans border border-white/80 rounded-control bg-white/70 text-ink placeholder:text-muted focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3.5 top-3 text-muted hover:text-body cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-danger mt-1 font-medium">{errors.password.message}</p>
            )}
          </div>

          {authMode === 'signup' && (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-body">
                  Confirm password
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-muted">
                    <AnimatedEmoji name="lock" size={16} />
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...register('confirmPassword', {
                      required: authMode === 'signup' ? 'Please retype your password' : false,
                    })}
                    placeholder="••••••••••••"
                    autoComplete="new-password"
                    className="w-full py-2.5 pl-10 pr-10 text-sm font-sans border border-white/80 rounded-control bg-white/70 text-ink placeholder:text-muted focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-3 text-muted hover:text-body cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-danger mt-1 font-medium">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <div className="bg-white/55 border border-white/75 rounded-control p-3 space-y-2 text-xs">
                <div className="text-[11px] font-semibold text-body">Password requirements</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-body font-medium">
                  {[
                    [passwordCriteria.hasMinLength, 'At least 8 characters'],
                    [passwordCriteria.hasUppercase, 'One letter (A-Z)'],
                    [passwordCriteria.hasNumber, 'One number (0-9)'],
                    [passwordCriteria.hasSpecialChar, 'One special symbol (!@#$)'],
                    [passwordCriteria.hasMatch, 'Passwords match', true],
                  ].map(([met, label, full]) => (
                    <div
                      key={label}
                      className={`flex items-center gap-1.5 ${
                        met ? 'text-success font-semibold' : ''
                      } ${full ? 'sm:col-span-2' : ''}`}
                    >
                      <CheckCircle2 className={`w-3.5 h-3.5 ${met ? 'text-success' : 'text-muted'}`} />
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <Button3D
            type="submit"
            disabled={authLoading || (authMode === 'signup' && !passwordCriteria.allPassed)}
            className={`w-full py-3 px-4 rounded-control font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              authMode === 'signup' && !passwordCriteria.allPassed
                ? 'bg-line text-muted cursor-not-allowed'
                : 'bg-brand hover:bg-brand-deep text-white shadow-card'
            }`}
          >
            <span>
              {authLoading
                ? 'Authenticating...'
                : authMode === 'signup'
                  ? `Create ${activeRole === 'admin' ? 'Employer' : 'Candidate'} Account`
                  : `Sign In to ${activeRole === 'admin' ? 'Employer Portal' : 'Candidate Workspace'}`}
            </span>
            <AnimatedEmoji name="arrow" size={16} className="text-white" />
          </Button3D>
        </form>

        <div className="pt-1 text-center text-xs text-muted flex items-center justify-center gap-3">
          {isModal && onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="font-semibold text-body hover:text-ink cursor-pointer"
            >
              Continue browsing without signing in
            </button>
          ) : (
            <span>
              Looking for open roles?{' '}
              <Link to="/job-portal" className="font-semibold text-brand-deep hover:underline">
                Browse roles
              </Link>
            </span>
          )}
        </div>
      </motion.div>
    </Interactive3DSurface>
  );
};

export default AuthFormCard;
