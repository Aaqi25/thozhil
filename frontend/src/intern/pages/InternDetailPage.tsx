import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, ShieldCheck, FileText, Video, FolderKanban, Code2, CheckCircle, Save } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';

export const InternDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [intern, setIntern] = useState<any>({
    internId: id || 'INT-901',
    name: 'Ananya Iyer',
    email: 'ananya.iyer@example.com',
    role: 'Full Stack Engineer Candidate',
    scores: {
      resumeMatch: 94,
      interviewEvaluation: 88,
      projectAnalysis: 'Verified (Low Risk)',
      codingTestCasesPassed: '8/8 Passed'
    },
    decision: 'APPROVE',
    notes: 'Strong candidate across all technical and communication benchmarks.'
  });
  const [notesInput, setNotesInput] = useState(intern.notes);
  const [decisionInput, setDecisionInput] = useState(intern.decision);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/interns/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setIntern(data.data);
          setDecisionInput(data.data.decision || 'PENDING_REVIEW');
          setNotesInput(data.data.notes || '');
        }
      })
      .catch(() => {});
  }, [id]);

  const saveDecision = async () => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/interns/${id || 'INT-901'}/decision`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision: decisionInput, notes: notesInput })
      });
      const data = await res.json();
      if (data.success) {
        setIntern((prev: any) => ({ ...prev, decision: decisionInput, notes: notesInput }));
      }
    } catch (err) {
      setIntern((prev: any) => ({ ...prev, decision: decisionInput, notes: notesInput }));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-2 md:p-4 max-w-7xl mx-auto space-y-6">
      <div>
        <button
          onClick={() => navigate('/interns')}
          className="inline-flex items-center gap-1.5 text-xs text-brand hover:text-brand-deep font-medium mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Intern Directory
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-ink flex items-center gap-3">
              <span>Intern Record: {intern.internId}</span>
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-success/10 text-success border border-success/25">
                Verified Candidate Profile
              </span>
            </h1>
            <p className="text-xs text-muted mt-1">
              Cross-module assessment profile orchestrated under Thozhil Platform.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Intern Overview Card */}
        <div className="bg-white/75 p-6 rounded-2xl border border-line shadow-sm lg:col-span-1">
          <div className="w-16 h-16 rounded-2xl bg-brand flex items-center justify-center text-white text-xl font-semibold mb-4 shadow-float shadow-card">
            {intern.name.substring(0, 2).toUpperCase()}
          </div>
          <h2 className="text-lg font-semibold text-ink">{intern.name}</h2>
          <p className="text-xs text-brand font-mono mb-4">{intern.role}</p>
          
          <div className="space-y-3 pt-4 border-t border-line text-xs text-body">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted" />
              <span>{intern.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-success" />
              <span>Status: <strong className="text-ink">Evaluated Across 4 Modules</strong></span>
            </div>
          </div>
        </div>

        {/* Modular Assessment Scores */}
        <div className="bg-white/75 p-6 rounded-2xl border border-line shadow-sm lg:col-span-2 space-y-4">
          <h3 className="text-sm font-semibold text-ink mb-2">Cross-Module Candidate Score Breakdown</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-rail/60 border border-line flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-brand" />
                <div>
                  <p className="text-xs font-semibold text-ink">AI Resume Screener</p>
                  <p className="text-[11px] text-muted">Parsing & Keyword Fit</p>
                </div>
              </div>
              <span className="text-base font-semibold font-mono text-ink">{intern.scores.resumeMatch}%</span>
            </div>

            <div className="p-4 rounded-xl bg-rail/60 border border-line flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Video className="w-5 h-5 text-brand" />
                <div>
                  <p className="text-xs font-semibold text-ink">AI Video Interviewer</p>
                  <p className="text-[11px] text-muted">Communication & Depth</p>
                </div>
              </div>
              <span className="text-base font-semibold font-mono text-ink">{intern.scores.interviewEvaluation}/100</span>
            </div>

            <div className="p-4 rounded-xl bg-rail/60 border border-line flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FolderKanban className="w-5 h-5 text-brand" />
                <div>
                  <p className="text-xs font-semibold text-ink">AI Project Analyser</p>
                  <p className="text-[11px] text-muted">Repository Review</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-ink">{intern.scores.projectAnalysis}</span>
            </div>

            <div className="p-4 rounded-xl bg-rail/60 border border-line flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Code2 className="w-5 h-5 text-success" />
                <div>
                  <p className="text-xs font-semibold text-ink">AI Coding Interviewer</p>
                  <p className="text-[11px] text-muted">Monaco Execution</p>
                </div>
              </div>
              <span className="text-base font-semibold font-mono text-ink">{intern.scores.codingTestCasesPassed}</span>
            </div>
          </div>

          {/* Hiring Authority Decision Control */}
          <div className="pt-6 border-t border-line space-y-4">
            <h4 className="text-xs font-semibold text-ink">Hiring Decision & Evaluator Notes</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-body mb-1">Decision Status</label>
                <select
                  value={decisionInput}
                  onChange={(e) => setDecisionInput(e.target.value)}
                  className="w-full text-xs bg-rail/60 border border-line rounded-xl p-2.5 font-medium text-ink focus:outline-none focus:border-brand"
                >
                  <option value="APPROVE">APPROVE — Accept Candidate</option>
                  <option value="PENDING_REVIEW">PENDING_REVIEW — Under Discussion</option>
                  <option value="REJECT">REJECT — Disqualify Candidate</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-body mb-1">Manager Evaluation Notes</label>
                <textarea
                  rows={3}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  className="w-full text-xs bg-rail/60 border border-line rounded-xl p-2.5 text-ink focus:outline-none focus:border-brand"
                  placeholder="Enter decision rationale or feedback..."
                />
              </div>
            </div>

            <button
              onClick={saveDecision}
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-deep text-white font-medium text-xs transition-colors flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving Decision...' : 'Save Decision Record'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    </DashboardLayout>
  );
};
