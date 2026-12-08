import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  CheckCircle2, 
  Briefcase, 
  GraduationCap, 
  Code2, 
  Video, 
  LineChart, 
  FileCheck2, 
  FileText, 
  Sparkles, 
  ShieldCheck,
  UserCheck,
  Building2,
  ChevronDown
} from 'lucide-react';
import { useApp } from '../context/InternContext';
import heroImage from '../../assets/image.png';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { setRole } = useApp();
  const [isProductsOpen, setIsProductsOpen] = React.useState(false);
  const productsRef = React.useRef<HTMLDivElement>(null);

  // Close products dropdown if clicked outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (productsRef.current && !productsRef.current.contains(event.target as Node)) {
        setIsProductsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGoCandidate = () => {
    navigate('/login', { state: { from: { pathname: '/intern' }, defaultTab: 'candidate' } });
  };

  const handleGoEmployer = () => {
    navigate('/login', { state: { from: { pathname: '/authority' }, defaultTab: 'admin' } });
  };

  const handleProductTouch = (destPath: string, roleTab: 'admin' | 'candidate') => {
    setIsProductsOpen(false);
    navigate('/login', { state: { from: { pathname: destPath }, defaultTab: roleTab } });
  };

  const handleCandidateLogin = () => {
    navigate('/login', { state: { from: { pathname: '/intern' }, defaultTab: 'candidate' } });
  };

  const handleEmployerLogin = () => {
    navigate('/login', { state: { from: { pathname: '/authority' }, defaultTab: 'admin' } });
  };

  return (
    <div className="min-h-screen text-ink flex flex-col font-sans overflow-x-hidden relative z-10">

      {/* ── 1. Top Navbar ── */}
      <header className="glass-topbar w-full z-30 py-3.5 sticky top-0">
        <div className="max-w-[1240px] mx-auto px-6 flex items-center justify-between">
          
          {/* Brand */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <div className="flex items-center gap-2 font-semibold text-xl text-ink">
              <span>Thozhil</span>
            </div>
          </div>

          {/* Navigation Links with Products Dropdown (Inspired by Reference UI) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-body">
            <button 
              onClick={() => navigate('/')} 
              className="text-brand hover:text-brand-deep transition-colors font-semibold cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => navigate('/job-portal')}
              className="hover:text-brand transition-colors cursor-pointer"
            >
              Job Portal
            </button>

            {/* Products Dropdown (AI Video Interviewer, AI Resume Screener, AI Coding Interviewer) */}
            <div 
              ref={productsRef}
              className="relative"
              onMouseEnter={() => setIsProductsOpen(true)}
              onMouseLeave={() => setIsProductsOpen(false)}
            >
              <button 
                type="button"
                onClick={() => setIsProductsOpen(!isProductsOpen)}
                className={`hover:text-brand transition-colors cursor-pointer flex items-center gap-1.5 py-1 ${
                  isProductsOpen ? 'text-brand' : ''
                }`}
              >
                <span>Products</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isProductsOpen ? 'rotate-180 text-brand' : 'text-muted'}`} />
              </button>

              {/* Mega Menu Dropdown */}
              {isProductsOpen && (
                <div className="absolute top-full -left-20 pt-3 w-[720px] z-50 animate-in fade-in duration-150">
                  <div className="bg-white/75 rounded-2xl shadow-float border border-line p-6 text-left">
                    <div className="grid grid-cols-12 gap-6">
                      
                      {/* Column 1: PRODUCT (The 3 Modules) */}
                      <div className="col-span-5 space-y-3 border-r border-line pr-4">
                        <div className="text-[10px] font-semibold text-muted pb-1">
                          PRODUCT
                        </div>
                        
                        {/* 1. AI Video Interviewer */}
                        <div 
                          onClick={() => handleProductTouch('/candidate', 'candidate')}
                          className="flex items-start gap-3 p-2 rounded-xl hover:bg-rail/60 transition-colors cursor-pointer group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-success/10 border border-dashed border-success/30 text-success flex items-center justify-center shrink-0 mt-0.5">
                            <Video className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-ink group-hover:text-brand transition-colors">
                              AI Video Interviewer
                            </div>
                            <div className="text-[11px] text-muted font-normal leading-tight mt-0.5">
                              Conversational automated video assessments & speech analysis
                            </div>
                          </div>
                        </div>

                        {/* 2. AI Resume Screener */}
                        <div 
                          onClick={() => handleProductTouch('/recruiter/resume-screener', 'admin')}
                          className="flex items-start gap-3 p-2 rounded-xl hover:bg-rail/60 transition-colors cursor-pointer group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-success/10 border border-dashed border-success/30 text-success flex items-center justify-center shrink-0 mt-0.5">
                            <FileCheck2 className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-ink group-hover:text-brand transition-colors">
                              AI Resume Screener
                            </div>
                            <div className="text-[11px] text-muted font-normal leading-tight mt-0.5">
                              Intelligent resume parser & JD alignment scoring
                            </div>
                          </div>
                        </div>

                        {/* 3. AI Coding Interviewer */}
                        <div 
                          onClick={() => handleProductTouch('/recruiter/coding-assessments', 'admin')}
                          className="flex items-start gap-3 p-2 rounded-xl hover:bg-rail/60 transition-colors cursor-pointer group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-success/10 border border-dashed border-success/30 text-success flex items-center justify-center shrink-0 mt-0.5">
                            <Code2 className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-ink group-hover:text-brand transition-colors">
                              AI Coding Interviewer
                            </div>
                            <div className="text-[11px] text-muted font-normal leading-tight mt-0.5">
                              Real-time multi-language sandboxed code execution
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Column 2: PLATFORM */}
                      <div className="col-span-4 space-y-3 border-r border-line pr-4">
                        <div className="text-[10px] font-semibold text-muted pb-1">
                          PLATFORM
                        </div>

                        <div 
                          onClick={() => handleProductTouch('/authority', 'admin')}
                          className="flex items-start gap-3 p-2 rounded-xl hover:bg-rail/60 transition-colors cursor-pointer group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-tint-strong border border-dashed border-brand/30 text-brand flex items-center justify-center shrink-0 mt-0.5">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-ink group-hover:text-brand transition-colors">
                              Employer Hub
                            </div>
                            <div className="text-[11px] text-muted font-normal mt-0.5">
                              Recruiter authority panel
                            </div>
                          </div>
                        </div>

                        <div 
                          onClick={() => handleProductTouch('/intern', 'candidate')}
                          className="flex items-start gap-3 p-2 rounded-xl hover:bg-rail/60 transition-colors cursor-pointer group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-tint-strong border border-dashed border-brand/30 text-brand flex items-center justify-center shrink-0 mt-0.5">
                            <GraduationCap className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-ink group-hover:text-brand transition-colors">
                              Candidate Space
                            </div>
                            <div className="text-[11px] text-muted font-normal mt-0.5">
                              Live assessments & tasks
                            </div>
                          </div>
                        </div>

                        <div 
                          onClick={() => handleProductTouch('/interns', 'admin')}
                          className="flex items-start gap-3 p-2 rounded-xl hover:bg-rail/60 transition-colors cursor-pointer group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-tint-strong border border-dashed border-brand/30 text-brand flex items-center justify-center shrink-0 mt-0.5">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-ink group-hover:text-brand transition-colors">
                              Skill Verification
                            </div>
                            <div className="text-[11px] text-muted font-normal mt-0.5">
                              Validated talent credentials
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Column 3: ASSESSMENT TOOLS */}
                      <div className="col-span-3 space-y-3 flex flex-col justify-between">
                        <div>
                          <div className="text-[10px] font-semibold text-muted mb-3">
                            ASSESSMENT TOOLS
                          </div>
                          <div className="space-y-2 text-xs font-medium text-body">
                            <button 
                              onClick={() => handleProductTouch('/candidate/device-check', 'candidate')}
                              className="block hover:text-brand transition-colors text-left"
                            >
                              Device & Cam Check
                            </button>
                            <button 
                              onClick={() => handleProductTouch('/candidate/practice', 'candidate')}
                              className="block hover:text-brand transition-colors text-left"
                            >
                              Practice Sandbox
                            </button>
                            <button 
                              onClick={() => handleProductTouch('/recruiter/questions', 'admin')}
                              className="block hover:text-brand transition-colors text-left"
                            >
                              Question Library
                            </button>
                            <button 
                              onClick={() => handleProductTouch('/recruiter/templates', 'admin')}
                              className="block hover:text-brand transition-colors text-left"
                            >
                              Templates
                            </button>
                          </div>
                        </div>

                        <div className="pt-2">
                          <button
                            onClick={() => handleProductTouch('/authority', 'admin')}
                            className="text-[11px] font-semibold text-success hover:text-success flex items-center gap-1 cursor-pointer"
                          >
                            <span>View all</span>
                            <span className="text-xs">↗</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={handleGoCandidate} 
              className="hover:text-brand transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <GraduationCap className="w-4 h-4 text-brand" />
              <span>Candidate Portal</span>
            </button>
            <button 
              onClick={handleGoEmployer} 
              className="hover:text-brand transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Briefcase className="w-4 h-4 text-body" />
              <span>Employer Portal</span>
            </button>
          </nav>

          {/* Exactly TWO Sign In Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCandidateLogin}
              className="text-xs font-semibold text-brand bg-tint-strong border border-brand/20 px-4 py-2 rounded-control hover:bg-brand-soft transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Candidate Sign In</span>
            </button>
            <button
              onClick={handleEmployerLogin}
              className="text-xs font-semibold bg-brand text-white px-4 py-2 rounded-control hover:bg-brand-deep transition-colors shadow-sm cursor-pointer flex items-center gap-1.5"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Employer Sign In</span>
            </button>
          </div>

        </div>
      </header>

      {/* Hero Section */}
      <section className="relative border-b border-line bg-tint/60 text-ink pt-16 pb-20 px-6 sm:px-10 overflow-hidden">
        <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          
          {/* Hero Left Column: Copy & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6 text-left"
          >
            <p className="inline-flex items-center gap-2 text-xs font-medium text-muted">
              <span className="section-rule !h-4" aria-hidden="true" />
              <span>Unified Hiring & Assessment Workspace</span>
            </p>

            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-ink leading-[1.15] tracking-tight"
            >
              Structured hiring from <span className="text-brand">assessment to sprint delivery</span>
            </h1>

            <p className="text-sm sm:text-base text-body max-w-xl leading-relaxed font-normal">
              One unified platform bringing together Candidate Hardware Checks, AI Video Interviews, Sandboxed Coding Assessments, AI Resume Screening, and Post-Hire Intern Sprint Governance.
            </p>

            {/* Exactly TWO Main Portal Action Cards / Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-4 max-w-lg">
              
              {/* Option 1: Candidate & Intern Portal */}
              <button
                onClick={handleGoCandidate}
                className="flex-1 bg-white/80 text-ink hover:border-brand/30 transition-colors p-4 rounded-2xl shadow-float flex items-center justify-between group text-left cursor-pointer border border-line"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center font-semibold">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-ink leading-tight">Candidate Portal</div>
                    <div className="text-[11px] text-muted font-medium">Interviews, Coding & Sandbox</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-brand group-hover:translate-x-1 transition-transform" />
              </button>

              {/* Option 2: Employer & Recruiter Portal */}
              <button
                onClick={handleGoEmployer}
                className="glass-card flex-1 p-4 rounded-panel transition-colors hover:border-brand/30 flex items-center justify-between group text-left cursor-pointer text-ink"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-tint-strong text-brand flex items-center justify-center font-semibold">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-ink leading-tight">Employer Portal</div>
                    <div className="text-[11px] text-muted font-medium">Recruiter, Screener & Review</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-brand group-hover:translate-x-1 transition-transform" />
              </button>

            </div>

          </motion.div>

          {/* Hero Right Column: Graphic / Illustration */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="glass-card rounded-panel p-2 max-w-md">
              <img 
                src={heroImage} 
                alt="Thozhil Platform" 
                className="w-full h-auto object-contain rounded-card max-h-[380px]"
              />
            </div>
          </motion.div>

        </div>
      </section>

      {/* ── 3. The Reality Section ── */}
      <section className="max-w-[1240px] mx-auto px-6 py-16 w-full text-center">
        <h2
          className="text-2xl sm:text-3xl font-semibold text-ink mb-3"
        >
          The reality of <span className="text-brand">Starting Your Career</span>
        </h2>
        <div className="w-16 h-1 bg-brand rounded-full mx-auto mb-4" />
        <p className="text-sm text-muted max-w-2xl mx-auto leading-relaxed mb-12">
          Thozhil pairs structured technical evaluations with practical project reviews so candidates demonstrate real skills from day one.
        </p>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          {[
            { 
              title: 'Efficiency Enhancing', 
              desc: 'Streamline interview scheduling, resume review, and coding assessments so candidates focus on building solutions.', 
              icon: <LineChart className="text-brand" size={28}/> 
            },
            { 
              title: 'Complete Flexibility', 
              desc: 'Tailor your recruitment and assessment paths on your terms. Comprehensive tools designed to test real skills objectively.', 
              icon: <CheckCircle2 className="text-brand" size={28}/> 
            },
            { 
              title: 'Placement Assistance', 
              desc: 'Direct transition from verified technical assessment results into active engineering roles and intern sprint teams.', 
              icon: <GraduationCap className="text-brand" size={28}/> 
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-white/75 p-7 rounded-2xl shadow-[0_4px_20px_rgba(29,120,248,0.06)] border border-line flex flex-col items-center hover:border-brand/20 transition-colors"
            >
              <div className="w-14 h-14 rounded-full bg-tint-strong flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="text-base font-semibold text-ink mb-2">{f.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 4. Four Core Platform Modules Showcase (Clear Dual-Role Access) ── */}
      <section className="bg-rail/60 border-t border-line py-16 px-6">
        <div className="max-w-[1240px] mx-auto text-center space-y-10">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-tint-strong border border-brand/20 text-brand-deep text-xs font-semibold px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Two Portals • Four Integrated Microservices</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-ink">
              One Unified Ecosystem
            </h2>
            <p className="text-xs sm:text-sm text-muted max-w-xl mx-auto mt-2">
              Every stage of the hiring lifecycle unified in one platform.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-left">
            
            {/* Module 1: AI Project Analyser */}
            <div 
              onClick={() => handleProductTouch('/authority', 'admin')} 
              className="p-5 rounded-2xl border border-line hover:border-brand bg-white/75 hover:shadow-md transition-colors cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-semibold text-brand-deep bg-tint-strong border border-brand/20 px-2.5 py-0.5 rounded-full">
                  Module 1 • AI Project Analyser
                </span>
                <h3 className="text-base font-semibold text-ink group-hover:text-brand mt-3 mb-1">
                  Code Review & Audits
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  Automated line-level code reviews against sprint deliverables with AI evaluation and voice feedback.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-semibold text-brand">
                <span>Sign in to Open</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Module 2: AI Video Interviewer */}
            <div 
              onClick={() => handleProductTouch('/candidate', 'candidate')} 
              className="p-5 rounded-2xl border border-line hover:border-brand bg-white/75 hover:shadow-md transition-colors cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-semibold text-brand-deep bg-tint-strong border border-brand/20 px-2.5 py-0.5 rounded-full">
                  Module 2 • AI Video Interviewer
                </span>
                <h3 className="text-base font-semibold text-ink group-hover:text-brand mt-3 mb-1">
                  AI Video & Voice Interviews
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  Conversational adaptive speech interviews with camera diagnostics and real-time proctoring telemetry.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-semibold text-brand">
                <span>Sign in to Open</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Module 3: AI Resume Screener */}
            <div 
              onClick={() => handleProductTouch('/recruiter/resume-screener', 'admin')} 
              className="p-5 rounded-2xl border border-line hover:border-brand bg-white/75 hover:shadow-md transition-colors cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-semibold text-success bg-success/10 border border-success/25 px-2.5 py-0.5 rounded-full">
                  Module 3 • Screener
                </span>
                <h3 className="text-base font-semibold text-ink group-hover:text-brand mt-3 mb-1">
                  AI Resume Screener
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  Semantic resume parsing, qualification match scoring, gap analysis, and candidate pipeline ranking.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-semibold text-success">
                <span>Sign in to Open</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Module 4: Coding Assessments */}
            <div 
              onClick={() => handleProductTouch('/recruiter/coding-assessments', 'admin')} 
              className="p-5 rounded-2xl border border-line hover:border-brand bg-white/75 hover:shadow-md transition-colors cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-semibold text-warning bg-warning/10 border border-warning/25 px-2.5 py-0.5 rounded-full">
                  Module 4 • Sandbox
                </span>
                <h3 className="text-base font-semibold text-ink group-hover:text-brand mt-3 mb-1">
                  Coding Assessments
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  Monaco IDE coding challenges with live execution against unit test suites and complexity scoring.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-semibold text-warning">
                <span>Sign in to Open</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── 5. Simple Footer ── */}
      <footer className="bg-white/75 border-t border-line py-6 px-6 text-center text-xs text-muted">
        <div className="max-w-[1240px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <Sparkles className="w-4 h-4 text-brand" />
            <span>THOZHIL Unified Platform</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-muted">
            <button onClick={handleGoCandidate} className="hover:text-brand cursor-pointer">Candidate Portal</button>
            <button onClick={handleGoEmployer} className="hover:text-brand cursor-pointer">Employer Portal</button>
            <button onClick={handleEmployerLogin} className="hover:text-brand cursor-pointer">Sign In</button>
          </div>
          <div>© {new Date().getFullYear()} Thozhil. All rights reserved.</div>
        </div>
      </footer>

    </div>
  );
};
