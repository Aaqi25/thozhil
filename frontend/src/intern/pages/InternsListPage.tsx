import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Search, ChevronRight, Code2, Video, FileText, FolderKanban, UserCheck, ShieldCheck, Award, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/InternContext';
import { DashboardLayout } from '../components/DashboardLayout';

interface Intern {
  internId: string;
  name: string;
  email: string;
  role: string;
  scores: {
    resumeMatch?: number;
    interviewEvaluation?: number;
    projectAnalysis?: string;
    codingTestCasesPassed?: string;
  };
  decision: string;
}

export const InternsListPage: React.FC = () => {
  const navigate = useNavigate();
  const { role } = useApp();
  
  const [interns, setInterns] = useState<Intern[]>([
    {
      internId: 'INT-901',
      name: 'Ananya Iyer',
      email: 'ananya.iyer@example.com',
      role: 'Full Stack Engineer Intern',
      scores: {
        resumeMatch: 94,
        interviewEvaluation: 88,
        projectAnalysis: 'Verified (Low Risk)',
        codingTestCasesPassed: '8/8 Passed'
      },
      decision: 'APPROVE'
    },
    {
      internId: 'INT-902',
      name: 'Arjun Patel',
      email: 'arjun.patel@example.com',
      role: 'Backend Systems Intern',
      scores: {
        resumeMatch: 89,
        interviewEvaluation: 84,
        projectAnalysis: 'Verified (Low Risk)',
        codingTestCasesPassed: '7/8 Passed'
      },
      decision: 'PENDING_REVIEW'
    },
    {
      internId: 'INT-903',
      name: 'Rohan Das',
      email: 'rohan.das@example.com',
      role: 'AI / ML Engineer Intern',
      scores: {
        resumeMatch: 96,
        interviewEvaluation: 92,
        projectAnalysis: 'Verified (Zero Risk)',
        codingTestCasesPassed: '8/8 Passed'
      },
      decision: 'APPROVE'
    }
  ]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('/api/interns')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.data)) {
          setInterns(data.data);
        }
      })
      .catch(() => {});
  }, []);

  // Dedicated Intern Personal Profile View (Strictly single candidate, no access to directory of others)
  if (role === 'intern') {
    const activeIdentity = (localStorage.getItem('thozhil_intern_identity') || '').toLowerCase();
    // Match logged-in intern or default to INT-901
    const myProfile = interns.find(i => 
      i.internId.toLowerCase() === activeIdentity ||
      i.email.toLowerCase().includes(activeIdentity) ||
      i.name.toLowerCase().includes(activeIdentity)
    ) || interns[0];

    return (
      <DashboardLayout>
        <div className="p-2 md:p-4 max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-ink flex items-center gap-3">
              <UserCheck className="w-6 h-6 text-brand" />
              My Intern Profile
            </h1>
            <p className="text-xs text-muted mt-1">
              Personal assessment records, verified track status, and evaluation summaries.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-success/10 border border-success/25 rounded-full text-xs font-semibold text-success font-mono">
            <CheckCircle2 size={14} className="text-success" />
            <span>Active Authorized Track</span>
          </div>
        </div>

        {/* Primary Identity Card */}
        <div className="bg-white/75 p-6 rounded-2xl border border-line shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-brand text-white font-semibold text-xl flex items-center justify-center shadow-float shadow-card">
              {myProfile.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-ink">{myProfile.name}</h2>
              <p className="text-xs text-muted font-mono mt-0.5">{myProfile.email} • ID: <strong className="text-ink">{myProfile.internId}</strong></p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-tint rounded-lg text-xs font-medium text-body">
                <Award size={14} className="text-brand" />
                <span>{myProfile.role}</span>
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right border-t sm:border-t-0 pt-4 sm:pt-0 border-line w-full sm:w-auto">
            <span className="text-[11px] font-semibold text-muted block mb-1">Track Evaluation Status</span>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold font-mono ${
              myProfile.decision === 'APPROVE'
                ? 'bg-success/15 text-success border border-success/30'
                : 'bg-warning/15 text-warning border border-warning/30'
            }`}>
              {myProfile.decision}
            </span>
          </div>
        </div>

        {/* Evaluation Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/75 p-5 rounded-2xl border border-line shadow-sm">
            <div className="flex items-center justify-between text-muted mb-2">
              <span className="text-xs font-medium">Resume Match</span>
              <FileText size={18} className="text-brand" />
            </div>
            <div className="text-2xl font-semibold text-ink font-mono">{myProfile.scores.resumeMatch}%</div>
            <div className="text-[11px] text-success font-medium mt-1">Verified Technical Match</div>
          </div>

          <div className="bg-white/75 p-5 rounded-2xl border border-line shadow-sm">
            <div className="flex items-center justify-between text-muted mb-2">
              <span className="text-xs font-medium">Video Evaluation</span>
              <Video size={18} className="text-brand" />
            </div>
            <div className="text-2xl font-semibold text-ink font-mono">{myProfile.scores.interviewEvaluation}/100</div>
            <div className="text-[11px] text-brand font-medium mt-1">Communication Score</div>
          </div>

          <div className="bg-white/75 p-5 rounded-2xl border border-line shadow-sm">
            <div className="flex items-center justify-between text-muted mb-2">
              <span className="text-xs font-medium">Project Analysis</span>
              <FolderKanban size={18} className="text-brand" />
            </div>
            <div className="text-sm font-semibold text-ink mt-1">{myProfile.scores.projectAnalysis}</div>
            <div className="text-[11px] text-brand font-medium mt-1">Log & Work Verification</div>
          </div>

          <div className="bg-white/75 p-5 rounded-2xl border border-line shadow-sm">
            <div className="flex items-center justify-between text-muted mb-2">
              <span className="text-xs font-medium">Coding Assessment</span>
              <Code2 size={18} className="text-success" />
            </div>
            <div className="text-2xl font-semibold text-ink font-mono">{myProfile.scores.codingTestCasesPassed}</div>
            <div className="text-[11px] text-success font-medium mt-1">Monaco AST Test Cases</div>
          </div>
        </div>
        </div>
      </DashboardLayout>
    );
  }

  // Admin Directory View
  const filteredInterns = interns.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.internId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="p-2 md:p-4 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink flex items-center gap-3">
            <Users className="w-6 h-6 text-brand" />
            Intern Details Directory
          </h1>
          <p className="text-xs text-muted mt-1">
            Orchestrated candidate records across AI Resume, Video Interview, Project Analysis, and Coding assessments.
          </p>
        </div>
      </div>

      <div className="bg-white/75 p-4 rounded-2xl shadow-sm border border-line flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1 max-w-md bg-rail/60 px-4 py-2 rounded-xl border border-line">
          <Search className="w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search candidates by name, ID, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none text-xs text-ink placeholder:text-muted focus:outline-none w-full"
          />
        </div>

        <div className="text-xs text-muted font-medium">
          Showing <span className="font-semibold text-ink">{filteredInterns.length}</span> candidates
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInterns.map((intern) => (
          <div 
            key={intern.internId}
            onClick={() => navigate(`/interns/${intern.internId}`)}
            className="bg-white/75 p-6 rounded-2xl border border-line shadow-sm hover:shadow-md hover:border-brand/30 transition-colors cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-tint-strong text-brand font-semibold text-sm flex items-center justify-center border border-line">
                    {intern.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-ink">{intern.name}</h3>
                    <p className="text-[11px] text-muted font-mono">{intern.internId}</p>
                  </div>
                </div>

                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold font-mono ${
                  intern.decision === 'APPROVE' 
                    ? 'bg-success/10 text-success border border-success/25' 
                    : 'bg-warning/10 text-warning border border-warning/25'
                }`}>
                  {intern.decision}
                </span>
              </div>

              <div className="space-y-2 py-3 border-t border-line text-xs text-body">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-muted"><FileText className="w-3.5 h-3.5 text-brand" /> Resume Score</span>
                  <span className="font-semibold text-ink font-mono">{intern.scores.resumeMatch}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-muted"><Video className="w-3.5 h-3.5 text-brand" /> Video Evaluation</span>
                  <span className="font-semibold text-ink font-mono">{intern.scores.interviewEvaluation}/100</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-muted"><FolderKanban className="w-3.5 h-3.5 text-brand" /> Project Analysis</span>
                  <span className="font-semibold text-ink text-[11px]">{intern.scores.projectAnalysis}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-muted"><Code2 className="w-3.5 h-3.5 text-success" /> Coding Test</span>
                  <span className="font-semibold text-ink font-mono">{intern.scores.codingTestCasesPassed}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between text-xs font-semibold text-brand">
              <span>View Candidate Audit</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>
    </div>
    </DashboardLayout>
  );
};
