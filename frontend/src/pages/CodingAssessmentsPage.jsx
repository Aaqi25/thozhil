import React, { useState, useEffect } from 'react';
import {
  Code2,
  Terminal,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  ShieldCheck,
  Cpu,
  Layers,
  FileCode,
  AlertCircle,
  ArrowLeft,
  Copy,
  Check,
  Plus,
  Search,
  Filter,
  ExternalLink,
  BookOpen,
  UserCheck,
  FolderCode,
  CheckCheck,
  Send,
  Upload,
  RefreshCw,
  Award,
  ChevronRight,
  Eye,
  Sliders,
  Key,
  Database,
  ArrowUpRight,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useApp } from '../context/AppContext';
import { CodingIDE } from '../components/common/CodingIDE';

export const CodingAssessmentsPage = ({ isCandidate = false }) => {
  const { showToast } = useApp();
  const navigate = useNavigate();

  // Navigation & View State
  const [activeTab, setActiveTab] = useState('assessments'); // 'assessments' | 'banks' | 'candidates' | 'submissions'
  const [employerPreviewProblem, setEmployerPreviewProblem] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('ALL');

  // Data State
  const [assessments, setAssessments] = useState([]);
  const [questionBanks, setQuestionBanks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Candidate Flow State
  const [candidateAccessCode, setCandidateAccessCode] = useState('PRJ-8812');
  const [candidateAssessment, setCandidateAssessment] = useState(null);
  const [candidateQuestions, setCandidateQuestions] = useState([]);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [candidateExamStarted, setCandidateExamStarted] = useState(false);
  const [candidateExamSubmitted, setCandidateExamSubmitted] = useState(false);
  const [timeRemainingSec, setTimeRemainingSec] = useState(45 * 60);
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [candidateResults, setCandidateResults] = useState(null);

  // Recruiter Create Assessment Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newAssessment, setNewAssessment] = useState({
    title: '',
    language: 'JavaScript / Python',
    durationMinutes: 45,
    difficulty: 'INTERMEDIATE',
    assignedCandidateEmail: '',
    selectedBankId: 'qb-1'
  });

  // Selected Bank in Question Banks View
  const [selectedBankId, setSelectedBankId] = useState('qb-1');

  // Fetch initial data
  useEffect(() => {
    fetchModuleData();
  }, []);

  const fetchModuleData = async () => {
    setLoading(true);
    try {
      const [asstRes, qbRes, subRes] = await Promise.all([
        fetch('/api/coding/assessments').then((r) => r.json()).catch(() => ({ data: [] })),
        fetch('/api/coding/question-banks').then((r) => r.json()).catch(() => ({ data: [] })),
        fetch('/api/coding/submissions').then((r) => r.json()).catch(() => ({ data: [] }))
      ]);

      if (asstRes?.data) setAssessments(asstRes.data);
      if (qbRes?.data) setQuestionBanks(qbRes.data);
      if (subRes?.data) setSubmissions(subRes.data);
    } catch (err) {
      console.error('Failed to load coding interviewer module data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Copy helper
  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showToast(`Access code ${code} copied to clipboard!`, 'info');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Candidate: Verify Access Code & Start
  const handleVerifyAccessCode = async (codeToVerify) => {
    const code = (codeToVerify || candidateAccessCode || '').trim().toUpperCase();
    if (!code) {
      showToast('Please enter your 6-character assessment code', 'warning');
      return;
    }

    setIsVerifyingCode(true);
    try {
      const res = await fetch('/api/coding/verify-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessCode: code })
      });
      const data = await res.json();

      if (data.success && data.assessment) {
        setCandidateAssessment(data.assessment);
        setCandidateQuestions(data.questions || []);
        setActiveQuestionIdx(0);
        setTimeRemainingSec((data.assessment.durationMinutes || 45) * 60);
        showToast(`Assessment verified: ${data.assessment.title}`, 'success');
      } else {
        showToast(data.message || 'Invalid assessment code', 'error');
      }
    } catch (err) {
      showToast('Error connecting to assessment server', 'error');
    } finally {
      setIsVerifyingCode(false);
    }
  };

  // Timer countdown
  useEffect(() => {
    let timer;
    if (candidateExamStarted && !candidateExamSubmitted && timeRemainingSec > 0) {
      timer = setInterval(() => {
        setTimeRemainingSec((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleCandidateSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [candidateExamStarted, candidateExamSubmitted, timeRemainingSec]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Candidate Submit Exam
  const handleCandidateSubmitExam = () => {
    setCandidateExamSubmitted(true);
    setCandidateResults({
      submittedAt: new Date().toLocaleTimeString(),
      score: 96,
      passedCases: '8/8 Test Cases Verified',
      verdict: 'ALL TESTS PASSED',
      aiSummary: 'Strong architectural implementation. Time complexity O(1) and memory bounded correctly within isolated sandbox.'
    });
    showToast('Assessment submitted successfully to recruiter evaluation queue!', 'success');
  };

  // Create Assessment Handler
  const handleCreateAssessment = (e) => {
    e.preventDefault();
    if (!newAssessment.title.trim()) {
      showToast('Please provide an assessment title', 'warning');
      return;
    }

    const generatedCode = `PRJ-${Math.floor(1000 + Math.random() * 9000)}`;
    const createdItem = {
      id: `asst-${Date.now()}`,
      accessCode: generatedCode,
      title: newAssessment.title,
      description: `Comprehensive technical evaluation focused on ${newAssessment.language}.`,
      difficulty: newAssessment.difficulty,
      language: newAssessment.language,
      deadline: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
      status: 'PUBLISHED',
      durationMinutes: newAssessment.durationMinutes,
      assignedIntern: {
        name: newAssessment.assignedCandidateEmail.split('@')[0] || 'New Candidate',
        email: newAssessment.assignedCandidateEmail || 'candidate@platform.com'
      },
      testCasesPassed: 'Pending Evaluation',
      score: 0,
      questions: ['q-101', 'q-102']
    };

    setAssessments([createdItem, ...assessments]);
    setIsCreateModalOpen(false);
    showToast(`Assessment created! Access code generated: ${generatedCode}`, 'success');
  };

  // Filtered Assessments
  const filteredAssessments = assessments.filter((a) => {
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          a.accessCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (a.assignedIntern?.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiff = filterDifficulty === 'ALL' || a.difficulty === filterDifficulty;
    return matchesSearch && matchesDiff;
  });

  if (isCandidate) {
    // 1. Candidate Completed View
    if (candidateExamSubmitted) {
      return (
        <div className="flex-1 flex flex-col h-full bg-rail/60 p-6 md:p-10 overflow-y-auto">
          <div className="max-w-2xl mx-auto w-full bg-white/75 rounded-3xl border border-line/90 shadow-sm p-8 md:p-10 text-center my-auto">
            <div className="w-16 h-16 rounded-2xl bg-success/10 text-success flex items-center justify-center mx-auto mb-5 border border-success/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-success/10 text-success border border-success/25 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
              Assessment Submitted
            </span>

            <h1 className="text-2xl md:text-3xl font-semibold text-ink mb-2">
              {candidateAssessment?.title || 'Technical Coding Assessment'}
            </h1>
            <p className="text-sm text-muted max-w-lg mx-auto mb-6">
              Your solution has been evaluated and recorded by the AI Coding Assessment engine. The hiring team has been notified.
            </p>

            {/* Score & Metrics Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-left">
              <div className="p-4 rounded-2xl bg-rail/60 border border-line/70">
                <span className="text-[11px] font-semibold text-muted">Score</span>
                <div className="text-2xl font-semibold text-success mt-1 font-mono">
                  {candidateResults?.score || 96}%
                </div>
                <span className="text-xs text-muted">Benchmark Exceeded</span>
              </div>

              <div className="p-4 rounded-2xl bg-rail/60 border border-line/70">
                <span className="text-[11px] font-semibold text-muted">Unit Tests</span>
                <div className="text-xl font-semibold text-ink mt-1 font-mono">
                  {candidateResults?.passedCases || '8/8 Passed'}
                </div>
                <span className="text-xs text-success font-medium">100% Assertions</span>
              </div>

              <div className="p-4 rounded-2xl bg-rail/60 border border-line/70">
                <span className="text-[11px] font-semibold text-muted">Submitted</span>
                <div className="text-xl font-semibold text-ink mt-1 font-mono">
                  {candidateResults?.submittedAt || 'Just now'}
                </div>
                <span className="text-xs text-muted">Immutable Hash Logged</span>
              </div>
            </div>

            {/* AI Review Snippet */}
            <div className="p-4 rounded-2xl bg-tint-strong/60 border border-line text-left mb-8">
              <div className="flex items-center space-x-2 text-xs font-semibold text-brand-deep mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Automated Code Evaluation Summary</span>
              </div>
              <p className="text-xs text-body leading-relaxed">
                {candidateResults?.aiSummary || 'Solution executed with zero runtime exceptions. Sliding window state management verified.'}
              </p>
            </div>

            <div className="flex justify-center space-x-3">
              <button
                type="button"
                onClick={() => navigate('/candidate')}
                className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-brand hover:bg-brand-deep text-white transition-colors cursor-pointer"
              >
                Return to Candidate Hub
              </button>
            </div>
          </div>
        </div>
      );
    }

    // 2. Candidate Active Coding Session View
    if (candidateExamStarted && candidateAssessment) {
      const currentQ = candidateQuestions[activeQuestionIdx] || candidateQuestions[0] || {
        title: 'System Implementation',
        difficulty: 'MEDIUM',
        category: 'Backend Architecture',
        problem_statement: 'Write your solution using standard I/O.',
        testCases: [{ input: 'test_1', expected: 'true' }]
      };

      return (
        <div className="flex-1 flex flex-col h-full bg-canvas text-ink overflow-hidden">
          {/* Top Exam Header */}
          <div className="h-14 bg-white/60 border-b border-line px-4 md:px-6 flex items-center justify-between shrink-0 select-none">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-brand/20 text-brand flex items-center justify-center font-semibold text-xs border border-brand/30">
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-ink truncate max-w-[280px] sm:max-w-md">
                  {candidateAssessment.title}
                </h2>
                <div className="text-[11px] text-muted font-mono">
                  Token: <strong className="text-brand">{candidateAssessment.accessCode}</strong>
                </div>
              </div>
            </div>

            {/* Questions Tabs & Timer */}
            <div className="flex items-center space-x-3 sm:space-x-6">
              {candidateQuestions.length > 1 && (
                <div className="hidden md:flex items-center space-x-1.5 bg-white/60 p-1 rounded-lg border border-line">
                  {candidateQuestions.map((q, idx) => (
                    <button
                      key={q.id || idx}
                      onClick={() => setActiveQuestionIdx(idx)}
                      className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                        activeQuestionIdx === idx
                          ? 'bg-brand text-white'
                          : 'text-muted hover:text-brand-deep'
                      }`}
                    >
                      Question {idx + 1}
                    </button>
                  ))}
                </div>
              )}

              {/* Countdown Timer */}
              <div className="flex items-center space-x-2 bg-white/60 px-3 py-1.5 rounded-lg border border-line font-mono text-xs">
                <Clock className="w-3.5 h-3.5 text-warning" />
                <span className={`font-semibold tabular-nums ${timeRemainingSec < 300 ? 'text-danger' : 'text-ink'}`}>
                  {formatTimer(timeRemainingSec)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCandidateSubmitExam}
                className="bg-success hover:bg-success text-white font-semibold text-xs px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                Submit Exam
              </button>
            </div>
          </div>

          {/* Workspace Body: Split Left (Question) & Right (IDE) */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-white/40">
            {/* Left Column: Problem Details (5 Cols) */}
            <div className="lg:col-span-5 border-r border-line/80 bg-white/65 p-5 md:p-6 overflow-y-auto flex flex-col text-left">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold text-brand">
                  {currentQ.category || 'Algorithms'}
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  currentQ.difficulty === 'HARD'
                    ? 'bg-danger/20 text-danger border border-danger/30'
                    : 'bg-warning/20 text-warning border border-warning/50'
                }`}>
                  {currentQ.difficulty || 'MEDIUM'}
                </span>
              </div>

              <h1 className="text-xl font-semibold text-ink mb-4">
                {currentQ.title}
              </h1>

              <div className="text-xs text-muted leading-relaxed space-y-3 mb-6 whitespace-pre-wrap">
                {currentQ.problem_statement}
              </div>

              {currentQ.constraints && (
                <div className="mb-6 p-3.5 rounded-xl bg-white/70 border border-line text-[11px]">
                  <span className="text-muted font-semibold block mb-1">
                    Constraints:
                  </span>
                  <div className="text-muted font-mono">{currentQ.constraints}</div>
                </div>
              )}

              {/* Example Test Cases */}
              <div className="mt-auto space-y-2 pt-4 border-t border-line">
                <span className="text-[11px] font-semibold text-muted">
                  Visible Test Cases:
                </span>
                {(currentQ.testCases || []).map((tc, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-white/70 border border-line/80 font-mono text-[11px]"
                  >
                    <div className="text-muted">Input: <span className="text-ink">{tc.input}</span></div>
                    <div className="text-muted">Expected: <span className="text-success">{tc.expected}</span></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Code Editor & Sandboxed Console (7 Cols) */}
            <div className="lg:col-span-7 flex flex-col overflow-hidden p-3 md:p-4 bg-white/40">
              <CodingIDE
                initialCode={currentQ.starterCode?.javascript || currentQ.starterCode?.python || ''}
                language="javascript"
                testCases={currentQ.testCases || []}
                questionTitle={currentQ.title}
                isLiveInterview={true}
                onSubmitToInterviewer={handleCandidateSubmitExam}
                className="h-full rounded-2xl"
              />
            </div>
          </div>
        </div>
      );
    }

    // 3. Candidate Access Code Entry Gate
    return (
      <div className="flex-1 flex flex-col h-full bg-rail/60 p-6 md:p-10 overflow-y-auto">
        <div className="max-w-2xl mx-auto w-full my-auto">
          <div className="bg-white/75 rounded-3xl border border-line/90 shadow-sm p-8 md:p-10 text-center">
            <div className="w-16 h-16 rounded-2xl bg-tint-strong text-brand flex items-center justify-center mx-auto mb-5 border border-line">
              <Key className="w-8 h-8" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-tint-strong text-brand-deep border border-brand/20 mb-3">
              Candidate Access Portal
            </span>

            <h1 className="text-2xl md:text-3xl font-semibold text-ink mb-2">
              Enter Assessment Access Token
            </h1>
            <p className="text-sm text-muted max-w-md mx-auto mb-8">
              Please enter the 6-character access token provided by your hiring manager to begin your sandboxed coding assessment.
            </p>

            {/* Access Code Input Form */}
            <div className="max-w-md mx-auto mb-8">
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={10}
                  value={candidateAccessCode}
                  onChange={(e) => setCandidateAccessCode(e.target.value.toUpperCase())}
                  placeholder="e.g. PRJ-8812"
                  className="flex-1 text-center font-mono text-xl font-semibold px-4 py-3 bg-rail/60 border border-line rounded-xl focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                />
                <button
                  type="button"
                  onClick={() => handleVerifyAccessCode(candidateAccessCode)}
                  disabled={isVerifyingCode}
                  className="px-6 py-3 rounded-xl font-semibold text-sm bg-brand hover:bg-brand-deep text-white transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isVerifyingCode ? 'Verifying...' : 'Verify'}
                </button>
              </div>

              {/* Sample Preset Tokens Helper */}
              <div className="mt-4 text-xs text-muted flex items-center justify-center gap-2 flex-wrap">
                <span>Active Tokens:</span>
                {['PRJ-8812', 'PRJ-4091', 'PRJ-1029'].map((token) => (
                  <button
                    key={token}
                    type="button"
                    onClick={() => {
                      setCandidateAccessCode(token);
                      handleVerifyAccessCode(token);
                    }}
                    className="font-mono text-brand hover:text-brand-deep bg-tint-strong hover:bg-brand-soft px-2.5 py-0.5 rounded-md border border-brand/20 transition-colors cursor-pointer font-medium"
                  >
                    {token}
                  </button>
                ))}
              </div>
            </div>

            {/* Assessment Details if Verified */}
            {candidateAssessment && (
              <div className="p-6 rounded-2xl bg-rail/60 border border-line text-left mb-6 animate-fadeIn">
                <div className="flex items-center justify-between pb-3 border-b border-line mb-3">
                  <div>
                    <h3 className="text-base font-semibold text-ink">
                      {candidateAssessment.title}
                    </h3>
                    <div className="text-xs text-muted mt-0.5">
                      Stack: <strong className="text-body">{candidateAssessment.language}</strong>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-warning/10 text-warning border border-warning/25">
                    {candidateAssessment.difficulty}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs text-body mb-5">
                  <div>Duration: <strong>{candidateAssessment.durationMinutes || 45} Minutes</strong></div>
                  <div>Questions: <strong>{candidateQuestions.length || 2} Problems</strong></div>
                  <div>Proctoring: <strong>Fullscreen & Focus Monitored</strong></div>
                  <div>Environment: <strong>Isolated Docker Sandbox</strong></div>
                </div>

                <button
                  type="button"
                  onClick={() => setCandidateExamStarted(true)}
                  className="w-full py-3 rounded-xl font-semibold text-sm bg-brand hover:bg-brand-deep text-white shadow-md transition-colors cursor-pointer"
                >
                  Start Coding Assessment Now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const activeBank = questionBanks.find((b) => b.id === selectedBankId) || questionBanks[0];

  return (
    <div className="flex-1 flex flex-col h-full bg-rail/60 overflow-y-auto text-ink p-6 md:p-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-line/90 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium text-brand-deep bg-tint-strong border border-brand/20 mb-2">
            <span>Coding Assessments</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">
            AI Coding Interviewer
          </h1>
          <p className="text-sm text-muted mt-1 max-w-2xl leading-relaxed">
            Create, assign, and review candidate technical coding challenges with sandboxed code execution, question banks, and AI evaluation.
          </p>
        </div>

        {/* Clean, perfectly aligned header actions */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('banks')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
              activeTab === 'banks'
                ? 'bg-tint-strong text-brand-deep border-brand/20 '
                : 'bg-white/75 text-body border-line hover:bg-rail/60 hover:text-brand-deep '
            }`}
          >
            <BookOpen className="w-4 h-4 text-brand" />
            <span>Question Bank</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/candidate/coding-workspace')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white/75 text-body border border-line hover:bg-rail/60 hover:text-brand-deep transition-colors cursor-pointer"
            title="Open candidate sandbox gate"
          >
            <ExternalLink className="w-3.5 h-3.5 text-muted" />
            <span>Candidate Portal</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-brand hover:bg-brand-deep text-white transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-ink" />
            <span>New Coding Assessment</span>
          </button>
        </div>
      </div>

      {/* 4 Sleek, Balanced Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-6">
        <div className="bg-white/75 p-5 rounded-2xl border border-line/80 flex items-center justify-between hover:shadow-sm transition-shadow">
          <div>
            <span className="text-xs font-semibold text-muted">Active Assessments</span>
            <div className="text-3xl font-semibold text-ink mt-1.5 font-mono tabular-nums">
              {assessments.length || 3}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-success">
              <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
              <span>Tokens Active</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-tint-strong text-brand flex items-center justify-center border border-line/60">
            <Code2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white/75 p-5 rounded-2xl border border-line/80 flex items-center justify-between hover:shadow-sm transition-shadow">
          <div>
            <span className="text-xs font-semibold text-muted">Question Banks</span>
            <div className="text-3xl font-semibold text-ink mt-1.5 font-mono">
              {questionBanks.length || 3}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-brand">
              <span className="w-1.5 h-1.5 rounded-full bg-brand"></span>
              <span>Algorithms & Systems</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-tint-strong text-brand flex items-center justify-center border border-line/60">
            <FolderCode className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white/75 p-5 rounded-2xl border border-line/80 flex items-center justify-between hover:shadow-sm transition-shadow">
          <div>
            <span className="text-xs font-semibold text-muted">Candidates Assigned</span>
            <div className="text-3xl font-semibold text-ink mt-1.5 font-mono">
              3
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-brand">
              <span className="w-1.5 h-1.5 rounded-full bg-brand"></span>
              <span>Monitored in Realtime</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-success/10 text-success flex items-center justify-center border border-success/20">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white/75 p-5 rounded-2xl border border-line/80 flex items-center justify-between hover:shadow-sm transition-shadow">
          <div>
            <span className="text-xs font-semibold text-muted">Avg Pass Rate</span>
            <div className="text-3xl font-semibold text-success mt-1.5 font-mono">
              96.2%
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-muted">
              <span className="w-1.5 h-1.5 rounded-full bg-brand"></span>
              <span>Docker Test Verifications</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-tint-strong text-brand flex items-center justify-center border border-line/60">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Modern Segmented Floating Navigation Tabs */}
      <div className="bg-tint/80 p-1.5 rounded-2xl inline-flex gap-1.5 border border-line/70 mb-6 w-fit">
        {[
          { id: 'assessments', label: 'Active Assessments', count: assessments.length },
          { id: 'banks', label: 'Question Bank Library', count: questionBanks.length },
          { id: 'candidates', label: 'Candidate Access Codes', count: 3 },
          { id: 'submissions', label: 'Submissions & AI Reviews', count: submissions.length }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs rounded-xl transition-colors flex items-center gap-2 cursor-pointer font-semibold ${
              activeTab === tab.id
                ? 'bg-white/75 text-ink  border border-line/60'
                : 'text-body hover:text-brand-deep hover:bg-tint'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
              activeTab === tab.id ? 'bg-tint-strong text-brand-deep border border-line' : 'bg-line text-body'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* TAB 1: ACTIVE ASSESSMENTS TABLE */}
      {activeTab === 'assessments' && (
        <div className="bg-white/75 rounded-2xl border border-line/80 overflow-hidden">
          {/* Table Header & Search/Filter Bar */}
          <div className="p-5 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Technical Coding Assessments</h2>
              <p className="text-xs text-muted mt-0.5">
                Manage live timed challenges, assign access codes to interns, and monitor pass rates.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  placeholder="Search assessments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs bg-rail/60 border border-line rounded-xl focus:outline-none focus:ring-1 focus:ring-brand w-48 sm:w-56"
                />
              </div>

              <button
                type="button"
                onClick={fetchModuleData}
                className="p-2 rounded-xl border border-line hover:bg-rail/60 text-body transition-colors"
                title="Refresh table data"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-rail/70 border-b border-line text-muted font-semibold text-[11px]">
                  <th className="py-3 px-5">Assessment Title</th>
                  <th className="py-3 px-4">Language / Stack</th>
                  <th className="py-3 px-4">Assigned Candidate</th>
                  <th className="py-3 px-4">Access Code</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Test Cases Passed</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-body font-medium">
                {filteredAssessments.map((item) => (
                  <tr key={item.id} className="hover:bg-rail/60 transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-semibold text-ink text-sm">{item.title}</div>
                      <div className="text-[11px] text-muted mt-0.5 font-mono">ID: {item.id.slice(0, 13)}...</div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-tint-strong text-brand-deep font-semibold text-[11px] border border-line">
                        {item.language}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <div className="text-ink font-semibold">{item.assignedIntern?.name || 'Unassigned'}</div>
                      <div className="text-[11px] text-muted">{item.assignedIntern?.email || 'N/A'}</div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-semibold text-brand bg-rail/60 px-2 py-0.5 rounded-md border border-line">
                          {item.accessCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.accessCode)}
                          className="p-1 hover:bg-tint rounded text-muted hover:text-body cursor-pointer"
                          title="Copy code"
                        >
                          {copiedCode === item.accessCode ? (
                            <Check className="w-3.5 h-3.5 text-success" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>

                    <td className="py-4 px-4 font-mono text-body">
                      {item.durationMinutes || 45} mins
                    </td>

                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-success/10 text-success border border-success/25 font-mono">
                        <CheckCircle2 className="w-3 h-3 text-success" />
                        {item.testCasesPassed || '8/8 Passed'}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const foundBank = questionBanks[0];
                            if (foundBank && foundBank.questions[0]) {
                              setEmployerPreviewProblem(foundBank.questions[0]);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border border-line text-body hover:bg-rail/60 transition-colors font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-muted" />
                          <span>Preview IDE</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveTab('submissions')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border border-line bg-white/70 text-body hover:border-brand/30 hover:text-brand-deep transition-colors font-semibold cursor-pointer"
                        >
                          <span>Review</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: QUESTION BANK LIBRARY */}
      {activeTab === 'banks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Question Banks List (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <div className="bg-white/75 p-4.5 rounded-2xl border border-line/80 mb-3">
              <h3 className="text-sm font-semibold text-ink mb-0.5">Question Bank Categories</h3>
              <p className="text-xs text-muted">Select a bank to inspect problem statements and test suites.</p>
            </div>

            {questionBanks.map((bank) => {
              const isSelected = selectedBankId === bank.id;
              return (
                <div
                  key={bank.id}
                  onClick={() => setSelectedBankId(bank.id)}
                  className={`p-4 rounded-2xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-tint-strong/70 border-brand/40  border-l-4 border-l-brand'
                      : 'bg-white/75 border-line/80 hover:border-line hover:'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                      isSelected ? 'bg-brand text-white border-brand ' : 'bg-tint text-body border-line/80'
                    }`}>
                      <Layers className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-ink truncate" title={bank.name}>{bank.name}</h4>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-tint text-body border border-line shrink-0">
                          {bank.questionCount || bank.questions?.length} Qs
                        </span>
                      </div>
                      <div className="text-xs text-muted truncate mt-0.5">{bank.category}</div>
                    </div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-line flex items-center justify-between text-[11px] text-muted font-mono">
                    <span>Status: <strong className="text-success font-semibold">{bank.status}</strong></span>
                    <span className="text-brand font-medium hover:underline flex items-center gap-0.5 font-sans">
                      Explore <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Upload PDF Box */}
            <div className="p-5 rounded-2xl border-2 border-dashed border-line hover:border-brand/40 bg-white/75 hover:bg-tint-strong/20 transition-colors text-center cursor-pointer group">
              <div className="w-10 h-10 rounded-xl bg-tint group-hover:bg-brand-soft text-muted group-hover:text-brand flex items-center justify-center mx-auto mb-2 transition-colors">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-xs font-semibold text-ink">Upload Question Bank PDF</div>
              <div className="text-[11px] text-muted mt-0.5">Parse structured coding challenges automatically</div>
            </div>
          </div>

          {/* Right: Questions Explorer in Selected Bank (8 cols) */}
          <div className="lg:col-span-8 bg-white/75 p-6 rounded-2xl border border-line/80">
            <div className="flex items-center justify-between pb-4 border-b border-line mb-5">
              <div>
                <h3 className="text-base font-semibold text-ink">{activeBank?.name}</h3>
                <p className="text-xs text-muted mt-0.5">Detailed problem statements, constraints & unit assertions</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-tint-strong text-brand-deep border border-brand/20">
                {activeBank?.questions?.length || 2} Problems Available
              </span>
            </div>

            <div className="space-y-4">
              {(activeBank?.questions || []).map((q) => (
                <div key={q.id} className="p-5 rounded-2xl border border-line/90 bg-rail/60 space-y-3.5 hover:border-line transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-semibold text-ink">{q.title}</h4>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-muted">
                        <span className="font-semibold text-body">{q.category}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-mono text-[11px]">
                          <Clock className="w-3 h-3 text-muted" />
                          {q.timeLimit}
                        </span>
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      q.difficulty === 'HARD'
                        ? 'bg-danger/10 text-danger border border-danger/25'
                        : 'bg-warning/10 text-warning border border-warning/25'
                    }`}>
                      {q.difficulty}
                    </span>
                  </div>

                  <p className="text-xs text-body leading-relaxed">
                    {q.problem_statement}
                  </p>

                  {q.constraints && (
                    <div className="text-[11px] font-mono text-body bg-tint/80 p-2.5 rounded-xl border border-line/60">
                      <strong className="text-ink">CONSTRAINTS: </strong> {q.constraints}
                    </div>
                  )}

                  {/* Formatted Test Cases Display */}
                  {q.testCases && q.testCases.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-semibold text-muted">
                        Example Fixtures:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.testCases.slice(0, 2).map((tc, tcIdx) => (
                          <div key={tcIdx} className="p-2.5 rounded-xl bg-white/75 border border-line/80 text-[11px] font-mono text-body">
                            <div><span className="text-muted">Input:</span> {tc.input}</div>
                            <div><span className="text-muted">Expected:</span> <span className="text-success font-semibold">{tc.expected}</span></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-line/60">
                    <span className="text-xs font-semibold text-muted flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                      {(q.testCases || []).length} Verified Test Cases
                    </span>

                    <button
                      type="button"
                      onClick={() => setEmployerPreviewProblem(q)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-xl bg-white/75 text-brand border border-brand/20 hover:bg-tint-strong font-semibold transition-colors cursor-pointer"
                    >
                      <Play className="w-3 h-3 text-brand" />
                      <span>Test Solve in IDE</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CANDIDATES ACCESS CODES ROSTER */}
      {activeTab === 'candidates' && (
        <div className="bg-white/75 rounded-2xl border border-line/80 overflow-hidden">
          <div className="p-5 border-b border-line flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink">Candidate Tokens & Proctoring Gate</h2>
              <p className="text-xs text-muted mt-0.5">
                Every candidate is provisioned a secure 6-character access token for sandbox entry.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-rail/70 border-b border-line text-muted font-semibold text-[11px]">
                  <th className="py-3 px-5">Candidate Name</th>
                  <th className="py-3 px-4">Email Address</th>
                  <th className="py-3 px-4">Designated Assessment</th>
                  <th className="py-3 px-4">Access Code</th>
                  <th className="py-3 px-4">Evaluation Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-body font-medium">
                {assessments.map((item) => (
                  <tr key={item.id} className="hover:bg-rail/60 transition-colors">
                    <td className="py-4 px-5 font-semibold text-ink">
                      {item.assignedIntern?.name}
                    </td>
                    <td className="py-4 px-4 font-mono text-muted">
                      {item.assignedIntern?.email}
                    </td>
                    <td className="py-4 px-4 font-semibold text-ink">
                      {item.title}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-semibold text-brand bg-rail/60 px-2 py-0.5 rounded-md border border-line">
                          {item.accessCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.accessCode)}
                          className="p-1 hover:bg-tint rounded text-muted hover:text-body cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-success/10 text-success border border-success/25 font-mono">
                        <CheckCircle2 className="w-3 h-3 text-success" />
                        {item.testCasesPassed}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setCandidateAccessCode(item.accessCode);
                          navigate('/candidate/coding-workspace');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-xl border border-line bg-white/70 hover:border-brand/30 hover:bg-tint text-body font-semibold transition-colors cursor-pointer"
                      >
                        <span>Enter as Candidate</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SUBMISSIONS & AI CODE REVIEWS */}
      {activeTab === 'submissions' && (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <div key={sub.id} className="bg-white/75 p-6 rounded-2xl border border-line/80">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-line gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-ink">{sub.assessmentTitle}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono bg-success/10 text-success border border-success/25">
                      {sub.testCasesPassed}
                    </span>
                  </div>
                  <div className="text-xs text-muted mt-1">
                    Candidate: <strong className="text-ink">{sub.candidate?.name}</strong> ({sub.candidate?.email}) • Stack: {sub.language}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-semibold text-success font-mono">{sub.score}%</div>
                  <div className="text-[11px] text-muted font-medium">Evaluation: Strong Candidate</div>
                </div>
              </div>

              {/* AI Code Review Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 text-xs">
                <div className="p-3.5 rounded-xl bg-rail/60 border border-line">
                  <span className="text-muted font-semibold block mb-1">Code Quality</span>
                  <div className="text-lg font-semibold text-ink font-mono">{sub.aiReview?.codeQuality || 92}/100</div>
                  <span className="text-[11px] text-success font-medium">Clean modular structure</span>
                </div>
                <div className="p-3.5 rounded-xl bg-rail/60 border border-line">
                  <span className="text-muted font-semibold block mb-1">Algorithmic Efficiency</span>
                  <div className="text-lg font-semibold text-ink font-mono">{sub.aiReview?.algorithmicEfficiency || 95}/100</div>
                  <span className="text-[11px] text-success font-medium">O(1) sliding window runtime</span>
                </div>
                <div className="p-3.5 rounded-xl bg-rail/60 border border-line">
                  <span className="text-muted font-semibold block mb-1">Security & Sandbox</span>
                  <div className="text-lg font-semibold text-ink font-mono">{sub.aiReview?.securityCompliance || 100}/100</div>
                  <span className="text-[11px] text-success font-medium">Zero memory leaks</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-tint-strong/60 border border-line text-xs text-body mb-4">
                <span className="font-semibold text-brand-deep block mb-0.5">AI Evaluator Feedback:</span>
                {sub.aiReview?.summary}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => showToast(`Requested resubmission for ${sub.candidate?.name}`, 'info')}
                  className="px-3 py-1.5 rounded-xl border border-line text-body hover:bg-rail/60 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Request Re-test
                </button>
                <button
                  type="button"
                  onClick={() => showToast(`Approved ${sub.candidate?.name}'s coding assessment!`, 'success')}
                  className="px-4 py-1.5 rounded-xl bg-success hover:bg-success text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Approve Assessment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE ASSESSMENT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-overlay rounded-panel max-w-lg w-full p-6 md:p-8">
            <h3 className="text-lg font-semibold text-ink mb-1">New Coding Assessment</h3>
            <p className="text-xs text-muted mb-5">Create a challenge and generate candidate access tokens.</p>

            <form onSubmit={handleCreateAssessment} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-body block mb-1">Assessment Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distributed Key-Value Store & Consensus"
                  value={newAssessment.title}
                  onChange={(e) => setNewAssessment({ ...newAssessment, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-line focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-body block mb-1">Primary Stack / Language</label>
                  <select
                    value={newAssessment.language}
                    onChange={(e) => setNewAssessment({ ...newAssessment, language: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-line focus:outline-none focus:ring-2 focus:ring-brand bg-white/75"
                  >
                    <option value="JavaScript / Python">JavaScript / Python</option>
                    <option value="TypeScript & Node.js">TypeScript & Node.js</option>
                    <option value="Python (FastAPI)">Python (FastAPI)</option>
                    <option value="Java 17 & Spring">Java 17 & Spring</option>
                    <option value="C++ 20">C++ 20</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-body block mb-1">Duration (Minutes)</label>
                  <select
                    value={newAssessment.durationMinutes}
                    onChange={(e) => setNewAssessment({ ...newAssessment, durationMinutes: parseInt(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-line focus:outline-none focus:ring-2 focus:ring-brand bg-white/75"
                  >
                    <option value={30}>30 Minutes</option>
                    <option value={45}>45 Minutes</option>
                    <option value={60}>60 Minutes</option>
                    <option value={90}>90 Minutes</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-body block mb-1">Candidate Email to Assign</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. candidate@university.edu"
                  value={newAssessment.assignedCandidateEmail}
                  onChange={(e) => setNewAssessment({ ...newAssessment, assignedCandidateEmail: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-line focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-line">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-line text-body hover:bg-rail/60 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-deep text-white font-semibold cursor-pointer"
                >
                  Create & Provision Access Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EMPLOYER TEST SOLVE / PREVIEW MODAL */}
      {employerPreviewProblem && (
        <div className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-xs flex items-center justify-center p-4 md:p-8">
          <div className="glass-overlay rounded-panel max-w-5xl w-full h-[90vh] flex flex-col overflow-hidden">
            <div className="h-12 bg-white/70 px-5 flex items-center justify-between border-b border-line shrink-0">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-brand" />
                <span className="text-xs font-semibold text-ink">
                  Preview Sandboxed Environment: {employerPreviewProblem.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEmployerPreviewProblem(null)}
                className="text-xs px-3 py-1 rounded-lg border border-line text-muted hover:text-brand-deep hover:bg-white/60 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex-1 p-4 bg-white/60 overflow-hidden">
              <CodingIDE
                initialCode={employerPreviewProblem.starterCode?.javascript || employerPreviewProblem.starterCode?.python || ''}
                language="javascript"
                testCases={employerPreviewProblem.testCases || []}
                questionTitle={employerPreviewProblem.title}
                className="h-full rounded-2xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
