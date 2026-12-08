import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  CheckCircle2, 
  Code2, 
  Mic, 
  UserCheck,
  Building2
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col font-sans text-ink relative z-10">
      
      <section className="relative overflow-hidden pt-16 pb-20 px-6 sm:px-12 lg:px-20 text-center select-none border-b border-line">
        
        <div className="relative max-w-4xl mx-auto space-y-6">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-ink tracking-tight leading-[1.12]">
            One Platform. <br />
            <span className="text-brand">
              Four Powerful Hiring Modules.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-body max-w-2xl mx-auto leading-relaxed">
            Consolidated AI Resume Screening, Conversational Voice & Video Interviews, Sandboxed Coding Assessments, and Automated Intern Code Audits in one unified platform.
          </p>
        </div>

        <div className="relative max-w-5xl mx-auto mt-14 grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          
          {/* PORTAL 1: CANDIDATE PORTAL */}
          <div className="bg-white/75 rounded-xl border border-line p-8 hover:border-line transition-colors flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-tint-strong border border-brand/20 flex items-center justify-center text-brand">
                  <UserCheck className="w-6 h-6 stroke-[2]" />
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-ink tracking-tight group-hover:text-brand transition-colors">
                  Candidate Portal
                </h2>
                <p className="text-sm text-muted mt-2 leading-relaxed">
                  Enter your proctored assessment room, verify audio and camera hardware, and complete your technical evaluation with live coding benchmarks.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-line">
                <div className="flex items-center text-xs text-body font-medium">
                  <CheckCircle2 className="w-4 h-4 text-brand mr-2.5 shrink-0" />
                  <span>Verified Hardware & Diagnostics</span>
                </div>
                <div className="flex items-center text-xs text-body font-medium">
                  <CheckCircle2 className="w-4 h-4 text-brand mr-2.5 shrink-0" />
                  <span>Real-Time Voice & Sandbox Environment</span>
                </div>
                <div className="flex items-center text-xs text-body font-medium">
                  <CheckCircle2 className="w-4 h-4 text-brand mr-2.5 shrink-0" />
                  <span>Direct Entry Without Account Creation</span>
                </div>
              </div>
            </div>

            <div className="pt-8 flex">
              <Button
                onClick={() => navigate('/candidate')}
                variant="primary"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                className="w-full justify-center"
              >
                Enter Candidate Portal
              </Button>
            </div>
          </div>

          {/* PORTAL 2: EMPLOYER & RECRUITER PORTAL */}
          <div className="bg-white/75 rounded-xl border border-line p-8 hover:border-line transition-colors flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-tint border border-line flex items-center justify-center text-body">
                  <Building2 className="w-6 h-6 stroke-[2]" />
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-ink tracking-tight">
                  Employer Portal
                </h2>
                <p className="text-sm text-muted mt-2 leading-relaxed">
                  Design role assessment tracks, review comprehensive candidate reports, verify proctoring event timelines, and track recruitment velocity.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-line">
                <div className="flex items-center text-xs text-body font-medium">
                  <CheckCircle2 className="w-4 h-4 text-brand mr-2.5 shrink-0" />
                  <span>Custom Question Bank & Assessment Tracks</span>
                </div>
                <div className="flex items-center text-xs text-body font-medium">
                  <CheckCircle2 className="w-4 h-4 text-brand mr-2.5 shrink-0" />
                  <span>Dual Video & Screen Share Session Review</span>
                </div>
                <div className="flex items-center text-xs text-body font-medium">
                  <CheckCircle2 className="w-4 h-4 text-brand mr-2.5 shrink-0" />
                  <span>Objective Multi-Skill Competency Dossiers</span>
                </div>
              </div>
            </div>

            <div className="pt-8 flex">
              <Button
                onClick={() => navigate('/recruiter')}
                variant="primary"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                className="w-full justify-center"
              >
                Enter Employer Portal
              </Button>
            </div>
          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* 3. PLATFORM CAPABILITIES ARCHITECTURE */}
      {/* ---------------------------------------------------- */}
      <section className="py-20 px-6 sm:px-12 lg:px-20 max-w-7xl mx-auto select-none">
        <div className="text-center space-y-3 mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">Built for Engineering Excellence</h2>
          <p className="text-sm sm:text-base text-muted max-w-xl mx-auto">
            Eliminate subjective interviewing. Our standardized platform provides structured, reproducible assessments for every candidate.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Capability 1 */}
          <div className="bg-white/75 rounded-xl border border-line p-7 space-y-4 hover:border-line transition-colors">
            <div className="w-12 h-12 rounded-xl bg-tint-strong border border-brand/20 text-brand-deep flex items-center justify-center">
              <Mic className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-ink">Interactive Voice Assessments</h3>
            <p className="text-xs text-body leading-relaxed">
              Conduct high-fidelity conversational audio assessments with automated speech processing and precise response analysis calibrated to industry standards.
            </p>
            <div className="pt-2 text-xs font-semibold text-brand-deep flex items-center gap-1">
              <span>Low-latency audio processing</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Capability 2 */}
          <div className="bg-white/75 rounded-xl border border-line p-7 space-y-4 hover:border-line transition-colors">
            <div className="w-12 h-12 rounded-xl bg-tint-strong border border-brand/20 text-brand-deep flex items-center justify-center">
              <Code2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-ink">Live Code Execution Sandbox</h3>
            <p className="text-xs text-body leading-relaxed">
              Evaluate real problem-solving capabilities with automated test runner suites, multi-language syntax support, and algorithmic complexity verification.
            </p>
            <div className="pt-2 text-xs font-semibold text-brand-deep flex items-center gap-1">
              <span>Full execution isolation & test cases</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Capability 3 */}
          <div className="bg-white/75 rounded-xl border border-line p-7 space-y-4 hover:border-line transition-colors">
            <div className="w-12 h-12 rounded-xl bg-success/10 border border-success/25 text-success flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-ink">Session Integrity Safeguards</h3>
            <p className="text-xs text-body leading-relaxed">
              Strict proctoring safeguards including tab switch limits, full screen lock enforcement, dual-feed webcam and screen capture, and shortcut restrictions.
            </p>
            <div className="pt-2 text-xs font-semibold text-success flex items-center gap-1">
              <span>Auditable session event logs</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* 4. OBJECTIVE EVALUATION METRICS BENCHMARK */}
      {/* ---------------------------------------------------- */}
      <section className="border-y border-line bg-tint/50 text-ink py-20 px-6 sm:px-12 lg:px-20 select-none relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          
          <div className="space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              Actionable Candidate Reports Built on Measurable Competencies
            </h2>

            <p className="text-muted text-sm leading-relaxed">
              Every completed interview produces an objective report broken down across four core evaluation axes: Technical Accuracy, Communication, Problem Solving, and Session Fluency.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="glass-card rounded-card space-y-1 p-4">
                <span className="text-xs font-semibold text-brand">Axis 1</span>
                <h4 className="text-sm font-semibold text-ink">Technical Accuracy</h4>
                <p className="text-[11px] text-muted">Syntax, algorithmic correctness, and architecture patterns.</p>
              </div>
              <div className="glass-card rounded-card space-y-1 p-4">
                <span className="text-xs font-semibold text-brand">Axis 2</span>
                <h4 className="text-sm font-semibold text-ink">Problem Solving</h4>
                <p className="text-[11px] text-muted">Decomposition, boundary handling, and edge case resilience.</p>
              </div>
              <div className="glass-card rounded-card space-y-1 p-4">
                <span className="text-xs font-semibold text-brand">Axis 3</span>
                <h4 className="text-sm font-semibold text-ink">Communication Depth</h4>
                <p className="text-[11px] text-muted">Clarity of thought, trade-off explanation, and articulation.</p>
              </div>
              <div className="glass-card rounded-card space-y-1 p-4">
                <span className="text-xs font-semibold text-success">Axis 4</span>
                <h4 className="text-sm font-semibold text-ink">Session Fluency</h4>
                <p className="text-[11px] text-muted">Hesitation metrics, speech fluency, and pace consistency.</p>
              </div>
            </div>
          </div>

          {/* Live Preview Scorecard Mockup */}
          <div className="glass-card rounded-panel space-y-5 p-6">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-brand flex items-center justify-center font-semibold text-sm text-ink">
                  JD
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-ink">Candidate Assessment Report</h4>
                  <p className="text-xs text-muted">Senior Distributed Systems Engineer Track</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-success/10 border border-success/50 text-success">
                RECOMMEND HIRE
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted font-medium">Technical Accuracy</span>
                  <span className="text-brand font-semibold">88%</span>
                </div>
                <div className="w-full h-2 bg-line rounded-full overflow-hidden">
                  <div className="h-full bg-brand rounded-full w-[88%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted font-medium">System Architecture</span>
                  <span className="text-brand font-semibold">84%</span>
                </div>
                <div className="w-full h-2 bg-line rounded-full overflow-hidden">
                  <div className="h-full bg-brand rounded-full w-[84%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted font-medium">Communication & Trade-offs</span>
                  <span className="text-brand font-semibold">92%</span>
                </div>
                <div className="w-full h-2 bg-line rounded-full overflow-hidden">
                  <div className="h-full bg-brand rounded-full w-[92%]" />
                </div>
              </div>
            </div>

            <div className="rounded-control border border-line bg-rail/60 p-3.5 text-xs text-muted space-y-1">
              <span className="font-semibold text-ink text-[11px]">Session Audit Summary:</span>
              <p className="text-muted">
                0 tab-switches recorded. Continuous camera and screen sync verified. 100% session compliance.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* 5. CALL TO ACTION STRIP */}
      {/* ---------------------------------------------------- */}
      <section className="py-20 px-6 sm:px-12 lg:px-20 text-center select-none relative">
        <div className="max-w-4xl mx-auto bg-rail/60 rounded-xl p-10 sm:p-14 border border-line space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">Ready to Begin?</h2>
          <p className="text-sm text-body max-w-lg mx-auto leading-relaxed">
            Choose your portal below to access active assessments or configure your hiring workspace. Instant access without authentication gates.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Button
              onClick={() => navigate('/candidate')}
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto px-8"
            >
              Candidate Assessment Hub
            </Button>
            <Button
              onClick={() => navigate('/recruiter')}
              variant="primary"
              size="lg"
              className="w-full sm:w-auto px-8"
            >
              Employer Workspace Hub
            </Button>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Landing;
