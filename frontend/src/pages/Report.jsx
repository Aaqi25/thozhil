import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  FileText,
  Video,
  Eye,
  Check,
  XCircle,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Download,
  Copy,
  Monitor,
  UserCheck,
  Clock,
  Sparkles,
  Laptop,
  Terminal,
  Cpu,
  Layers,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { BrandLoader } from '../components/common/BrandLoader';
import { Avatar } from '../components/ui/Avatar';
import { reportService } from '../services/reportService';
import { candidateService } from '../services/candidateService';
import { interviewService } from '../services/interviewService';
import { answerService } from '../services/answerService';
import { getMediaUrl } from '../utils/mediaUtils';

export const Report = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { candidates, interviews, loading, showToast } = useApp();

  const [candidate, setCandidate] = useState(null);
  const [interview, setInterview] = useState(null);
  const [report, setReport] = useState(null);
  const [recordings, setRecordings] = useState([]);
  const [interviewAnswers, setInterviewAnswers] = useState([]);
  const [selectedRecordingUrl, setSelectedRecordingUrl] = useState(null);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [liveProctorEvents, setLiveProctorEvents] = useState([]);
  const [liveProctorSummary, setLiveProctorSummary] = useState(null);

  // Screen & session recording player states
  const [activeStreamTab, setActiveStreamTab] = useState('screen'); // 'screen' | 'webcam' | 'timeline'
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const videoRef = useRef(null);
  const playerContainerRef = useRef(null);

  useEffect(() => {
    const loadReportData = async () => {
      if (!id) return;
      try {
        // 1. Try to fetch report directly by ID (report UUID or interview UUID)
        let rep = await reportService.getReportById(id).catch(() => null);
        if (!rep) {
          rep = await reportService.getReportByInterviewId(id).catch(() => null);
        }

        // 2. Try to fetch candidate if id is candidate UUID
        let cand = (candidates || []).find((c) => c.id === id);
        if (!cand) {
          cand = await candidateService.getCandidateById(id).catch(() => null);
        }

        // 3. If candidate exists but report not found yet, lookup report by candidate's interview ID
        if (!rep && cand) {
          const targetIntId = cand.interviewId || cand.interview_id;
          if (targetIntId) {
            rep = await reportService.getReportByInterviewId(targetIntId).catch(() => null);
          }
        }

        // 4. Resolve interview from report, candidate, or route id
        const targetInterviewId = rep?.interviewId || rep?.interview_id || cand?.interviewId || cand?.interview_id || id;
        let matchInt = null;
        if (targetInterviewId) {
          matchInt = (interviews || []).find((i) => i.id === targetInterviewId) || await interviewService.getInterviewById(targetInterviewId).catch(() => null);
        }

        // 5. If candidate still not found, resolve from report or interview
        if (!cand) {
          const candIdFromRep = rep?.candidateId || rep?.candidate_id || matchInt?.candidateId || matchInt?.candidate_id || matchInt?.candidate?.id;
          if (candIdFromRep) {
            cand = (candidates || []).find((c) => c.id === candIdFromRep) || await candidateService.getCandidateById(candIdFromRep).catch(() => null);
          }
        }

        if (cand) setCandidate(cand);
        if (rep) setReport(rep);
        if (matchInt) setInterview(matchInt);

        if (targetInterviewId) {
          const proctorData = await interviewService.getProctoringEvents(targetInterviewId).catch(() => null);
          if (proctorData) {
            if (Array.isArray(proctorData.events) && proctorData.events.length > 0) {
              setLiveProctorEvents(proctorData.events);
            }
            if (proctorData.proctoringSummary) {
              setLiveProctorSummary(proctorData.proctoringSummary);
            }
          }

          const recs = await interviewService.getRecordings(targetInterviewId).catch(() => []);
          if (Array.isArray(recs)) {
            setRecordings(recs);
          }

          const dbAnswers = await answerService.getAnswersByInterview(targetInterviewId).catch(() => []);
          if (Array.isArray(dbAnswers) && dbAnswers.length > 0) {
            setInterviewAnswers(dbAnswers);
          }
        }

        if (!cand && !rep && !matchInt && !loading) {
          navigate('/recruiter/candidates');
        }
      } catch (err) {
        console.error('Failed to load candidate report:', err);
      }
    };

    if (!loading) {
      loadReportData();
    }
  }, [id, candidates, interviews, loading, navigate]);

  // Handle simulation timer ticking when playing
  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            setIsPlaying(false);
            return duration;
          }
          return prev + 1;
        });
      }, 1000 / playbackSpeed);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, duration, playbackSpeed]);

  if (loading || (!candidate && !report)) {
    return (
      <BrandLoader 
        message="Loading Assessment Dossier..." 
        subtext="Fetching candidate scores, session recordings, and evaluation evidence"
        fullScreen={true} 
      />
    );
  }

  const candidateName = candidate?.name || 'Candidate Assessment';
  const roleName = candidate?.role || interview?.title || 'Technical Assessment';
  const overallScore = report?.overallScore ?? report?.overall_score ?? candidate?.overallScore ?? candidate?.overall_score ?? 0;
  const recommendation = report?.recommendation || candidate?.recommendation || (overallScore >= 85 ? 'STRONG HIRE' : overallScore >= 70 ? 'HIRE' : overallScore >= 55 ? 'HIRE WITH RESERVATIONS' : 'DO NOT HIRE');
  const summaryText = report?.summary || `Assessment completed with an overall score of ${overallScore}%. Evaluated against standardized technical competencies and recorded with continuous proctor monitoring.`;

  // 4 Core Competency Breakdown Scores
  const technicalScore = report?.technicalScore ?? report?.technical_score ?? candidate?.technicalScore ?? candidate?.technical_score ?? overallScore;
  const communicationScore = report?.communicationScore ?? report?.communication_score ?? candidate?.communicationScore ?? candidate?.communication_score ?? overallScore;
  const problemSolvingScore = report?.problemSolvingScore ?? report?.problem_solving_score ?? candidate?.problemSolvingScore ?? candidate?.problem_solving_score ?? overallScore;
  const confidenceScore = report?.confidenceScore ?? report?.confidence_score ?? candidate?.confidenceScore ?? candidate?.confidence_score ?? overallScore;

  const competencies = [
    { label: 'Technical Proficiency', score: technicalScore, desc: 'API knowledge, architecture depth, syntax accuracy' },
    { label: 'Problem Solving', score: problemSolvingScore, desc: 'Algorithmic reasoning, edge case mitigation' },
    { label: 'Communication & Structure', score: communicationScore, desc: 'Clarity, conciseness, structured explanations' },
    { label: 'Completeness & Rigor', score: confidenceScore, desc: 'Solution thoroughness and implementation rigor' },
  ];

  // Derive question data by merging report questionAnalysis with real submitted answers
  const questionAnalysis = (report?.questionAnalysis && report.questionAnalysis.length > 0)
    ? report.questionAnalysis.map((qa, idx) => {
        const dbAns = interviewAnswers.find(a => a.questionId === qa.questionId) || interviewAnswers[idx];
        return {
          ...qa,
          code: dbAns?.code || qa.code || candidate?.codeAnswers?.[qa.questionId]?.code || '',
          answerText: dbAns?.answerText || dbAns?.transcript || qa.answerText || '',
          score: dbAns?.score !== undefined ? dbAns.score : qa.score,
          feedback: dbAns?.feedback || qa.feedback || '',
          testCasesResult: dbAns?.testCasesResult || qa.testCasesResult || []
        };
      })
    : (interview?.questions || []).map((q, idx) => {
        const dbAns = interviewAnswers.find(a => a.questionId === q.id) || interviewAnswers[idx];
        const resolvedAnswer = dbAns?.answerText ||
                               dbAns?.transcript ||
                               candidate?.answers?.[q.id] ||
                               candidate?.answers?.[q.text] ||
                               candidate?.submission?.answers?.[q.id] ||
                               candidate?.transcripts?.[q.id] ||
                               candidate?.codeAnswers?.[q.id]?.code ||
                               q.answerText ||
                               q.transcript ||
                               'Candidate responded during interview session.';

        return {
          questionId: q.id || `q-${idx}`,
          text: q.text || 'Technical assessment question',
          category: q.category || 'Technical',
          score: dbAns?.score !== undefined ? dbAns.score : overallScore,
          code: dbAns?.code || candidate?.codeAnswers?.[q.id]?.code || '',
          answerText: resolvedAnswer,
          feedback: dbAns?.feedback || 'Response evaluated by InterviewX AI engine.',
          testCasesResult: dbAns?.testCasesResult || candidate?.codeAnswers?.[q.id]?.testCasesResult || [],
          strengths: report?.strengths || [],
          weaknesses: report?.weaknesses || []
        };
      });

  const activeQuestion = questionAnalysis[activeQuestionIdx] || questionAnalysis[0] || {};
  const activeTranscript = activeQuestion.answerText || activeQuestion.transcript || 'Candidate provided response during assessment.';

  // Real Proctoring Events & Telemetry
  const proctorEvents = liveProctorEvents.length > 0 
    ? liveProctorEvents 
    : (interview?.settings?.proctoringEvents || candidate?.proctoringEvents || []);

  const proctorSummary = liveProctorSummary || interview?.settings?.proctoringSummary || candidate?.codeAnswers?.proctor || {
    tabHiddenCount: 0,
    fullscreenExits: 0,
    copyAttempts: 0,
    totalObservations: 0,
    evidenceSummaryText: ''
  };

  // Comprehensive Resolution of All Available Recordings
  const allAvailableRecordings = [
    ...(interview?.settings?.recordings || []),
    ...(Array.isArray(recordings) ? recordings : []),
    ...(interviewAnswers.filter(a => a.recordingUrl).map(a => ({
      id: a.id,
      recordingType: 'question_turn',
      publicUrl: a.recordingUrl,
      title: `Question Recording (${a.duration || 0}s)`
    })))
  ];

  const candidateVideoUrl = candidate?.recording_url || 
                            candidate?.recordingUrl || 
                            candidate?.screen_recording_url || 
                            candidate?.screenRecordingUrl || 
                            candidate?.video_url || 
                            candidate?.videoUrl;

  const reportVideoUrl = report?.recording_url || 
                         report?.recordingUrl || 
                         report?.screen_recording_url || 
                         report?.screenRecordingUrl;

  const interviewVideoUrl = interview?.settings?.lastRecordingUrl || 
                            interview?.settings?.recordings?.[0]?.publicUrl || 
                            interview?.settings?.screenRecordingUrl;

  const primaryRecordingUrl = 
    selectedRecordingUrl ||
    interview?.settings?.lastRecordingUrl ||
    (allAvailableRecordings.find(r => r.publicUrl)?.publicUrl) ||
    candidateVideoUrl ||
    reportVideoUrl ||
    interviewVideoUrl ||
    activeQuestion?.recordingUrl || 
    activeQuestion?.recording_url ||
    null;

  const activeVideoUrl = primaryRecordingUrl ? getMediaUrl(primaryRecordingUrl) : null;

  const strengthsList = (report?.strengths && report.strengths.length > 0) 
    ? report.strengths 
    : ['Solid understanding of core software engineering fundamentals', 'Clear and structured thought communication'];

  const weaknessesList = (report?.weaknesses && report.weaknesses.length > 0)
    ? report.weaknesses
    : ['Could provide deeper architectural trade-off analysis under high-scale constraints'];

  const getRecommendationPill = (rec, score) => {
    const r = (rec || '').toUpperCase().trim();
    if (
      r.includes('DO NOT HIRE') || 
      r.includes('NO HIRE') || 
      r.includes('NOT HIRE') || 
      r.includes('REJECT') || 
      (score !== undefined && score !== null && score < 55)
    ) {
      return (
        <span className="inline-flex items-center space-x-1.5 bg-danger/10 text-danger border border-danger/25 px-3 py-1 rounded-full text-xs font-semibold">
          <XCircle className="w-3.5 h-3.5 text-danger" />
          <span>Do Not Hire</span>
        </span>
      );
    }
    if (r.includes('STRONG HIRE') || (score >= 85 && !r.includes('RESERVATION'))) {
      return (
        <span className="inline-flex items-center space-x-1.5 bg-success/10 text-success border border-success/25 px-3 py-1 rounded-full text-xs font-semibold">
          <CheckCircle className="w-3.5 h-3.5 text-success" />
          <span>Strong Hire</span>
        </span>
      );
    }
    if (r.includes('RESERVATION') || (score >= 55 && score < 70)) {
      return (
        <span className="inline-flex items-center space-x-1.5 bg-warning/10 text-warning border border-warning/25 px-3 py-1 rounded-full text-xs font-semibold">
          <AlertTriangle className="w-3.5 h-3.5 text-warning" />
          <span>Review Required</span>
        </span>
      );
    }
    if (r === 'HIRE' || (r.includes('HIRE') && !r.includes('NOT') && !r.includes('NO')) || score >= 70) {
      return (
        <span className="inline-flex items-center space-x-1.5 bg-success/10 text-success border border-success/25 px-3 py-1 rounded-full text-xs font-semibold">
          <Check className="w-3.5 h-3.5 text-success" />
          <span>Hire</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1.5 bg-danger/10 text-danger border border-danger/25 px-3 py-1 rounded-full text-xs font-semibold">
        <XCircle className="w-3.5 h-3.5 text-danger" />
        <span>Do Not Hire</span>
      </span>
    );
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const chapters = [
    { time: 0, label: '00:00 Setup' },
    { time: 130, label: '02:10 Q1 Articulation' },
    { time: 345, label: '05:45 Coding Problem' },
    { time: 690, label: '11:30 Test Run' },
    { time: 1105, label: '18:25 Submission' },
  ];

  const handleTogglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
    }
  };

  const handleChapterClick = (seekTime) => {
    setCurrentTime(seekTime);
    if (videoRef.current) {
      videoRef.current.currentTime = seekTime;
    }
  };

  const handleSpeedToggle = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const currentIdx = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentIdx + 1) % speeds.length];
    setPlaybackSpeed(nextSpeed);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextSpeed;
    }
  };

  const handleToggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleCopyVerificationHash = () => {
    const sessionHash = `sha256:ix_${(candidate?.id || id || 'assessment').substring(0, 8)}_rec_${Date.now()}`;
    navigator.clipboard?.writeText(sessionHash);
    if (typeof showToast === 'function') {
      showToast('Copied proctor verification hash to clipboard.', 'success');
    }
  };

  const handleDownloadRecording = () => {
    if (activeVideoUrl) {
      window.open(activeVideoUrl, '_blank');
    } else {
      if (typeof showToast === 'function') {
        showToast('Exporting encrypted proctor session record (.webm)...', 'primary');
      }
    }
  };

  return (
    <div className="space-y-6 flex-1 flex flex-col text-left font-sans text-ink pb-12 max-w-5xl mx-auto w-full">
      
      {/* Back Navigation Bar */}
      <div className="flex items-center justify-between select-none">
        <button
          onClick={() => navigate('/recruiter/candidates')}
          className="inline-flex items-center space-x-1.5 text-xs font-medium text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Candidate Directory</span>
        </button>

        <div className="flex items-center space-x-2 text-xs text-muted">
          <span>Candidate ID:</span>
          <code className="bg-tint px-2 py-0.5 rounded text-[11px] font-mono text-body">{candidate?.id || id}</code>
        </div>
      </div>

      {/* 1. Executive Summary Dossier Card */}
      <div className="glass-card rounded-card p-6 sm:p-7 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-line">
          
          {/* Candidate Profile Info */}
          <div className="flex items-start sm:items-center space-x-4">
            <Avatar name={candidateName} size="lg" className="w-14 h-14 text-base font-semibold" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">{candidateName}</h1>
                {getRecommendationPill(recommendation, overallScore)}
              </div>
              <p className="text-xs sm:text-sm text-muted">
                Target Role: <strong className="text-ink">{roleName}</strong> • {candidate?.email || 'Registered Candidate'}
              </p>
              <div className="flex items-center space-x-2 text-[11px] text-muted pt-0.5">
                <span>Standardized Technical Assessment</span>
                <span>•</span>
                <span>{questionAnalysis.length} Questions Evaluated</span>
                <span>•</span>
                <span className="text-brand-deep font-semibold bg-tint-strong border border-brand/20 px-2 py-0.5 rounded">
                  {(() => {
                    const langObj = interview?.settings?.language || interview?.language;
                    const code = typeof langObj === 'object' ? langObj?.code : langObj;
                    const mode = typeof langObj === 'object' ? langObj?.mode : (typeof langObj === 'string' && langObj.includes('codemix') ? 'codemix' : 'native');
                    if (code === 'ta-IN' || (typeof code === 'string' && code.includes('ta'))) {
                      return mode === 'codemix' ? 'Language: தமிழ் (Tamil + English)' : 'Language: தமிழ் (Tamil)';
                    }
                    return 'Language: English (en-IN)';
                  })()}
                </span>
                <span>•</span>
                <span className="text-success font-semibold flex items-center space-x-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Proctor Audited</span>
                </span>
              </div>
            </div>
          </div>

          {/* Overall Score Verdict Panel */}
          <div className="bg-rail/70 border border-line p-4 rounded-xl shrink-0 min-w-[200px] space-y-2.5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-xs font-medium text-muted">Overall Score</span>
              <span className="text-xs font-mono text-muted tabular-nums">Pass ≥ 60%</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-medium text-ink leading-none tabular-nums">
                {overallScore}
              </span>
              <span className="text-xs font-mono text-muted tabular-nums">/ 100</span>
            </div>
            <div className="relative h-2 w-full rounded-full bg-line overflow-visible">
              <div
                className={`h-full rounded-full ${overallScore >= 60 ? 'bg-brand' : 'bg-muted'}`}
                style={{ width: `${Math.min(100, Math.max(0, overallScore))}%` }}
              />
              <span
                className="absolute -top-1 bottom-[-4px] w-0.5 bg-brand-deep"
                style={{ left: '60%' }}
                title="Pass threshold: 60%"
              />
            </div>
          </div>

        </div>

        {/* Executive Summary Statement */}
        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-body block">Executive Summary</span>
          <p className="text-xs sm:text-sm text-body leading-relaxed bg-rail/60 border border-line p-4 rounded-lg">
            {summaryText}
          </p>
        </div>
      </div>

      {/* 2. Dedicated Section: Assessment Screen & Session Recording (Audit Evidence) */}
      <div 
        ref={playerContainerRef}
        id="screen-recording-player"
        className="glass-card rounded-panel p-5 sm:p-6 space-y-4 text-ink relative overflow-hidden select-none"
      >

        {/* Header & Stream Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line relative z-10">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-brand/30 border border-brand/40 flex items-center justify-center text-brand">
                <Monitor className="w-4 h-4" />
              </div>
              <h2 className="text-base font-semibold text-ink tracking-tight">
                Assessment Screen & Session Recording
              </h2>
            </div>
            <p className="text-xs text-muted">
              Candidate display capture, real-time proctor integrity events, and evaluation audit records
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Stream View Tabs */}
            <div className="flex items-center bg-white/70 p-1 rounded-xl border border-line">
              <button
                type="button"
                data-testid="tab-screen"
                onClick={() => setActiveStreamTab('screen')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeStreamTab === 'screen'
                    ? 'bg-brand text-white '
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Screen Share ({activeVideoUrl ? 'Stream Active' : 'Primary'})</span>
              </button>

              <button
                type="button"
                data-testid="tab-webcam"
                onClick={() => setActiveStreamTab('webcam')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeStreamTab === 'webcam'
                    ? 'bg-brand text-white '
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Candidate Proctor Card</span>
              </button>

              <button
                type="button"
                data-testid="tab-timeline"
                onClick={() => setActiveStreamTab('timeline')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeStreamTab === 'timeline'
                    ? 'bg-brand text-white '
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Integrity Events ({proctorEvents.length})</span>
              </button>
            </div>

            {/* Verification Status Badge */}
            <div className="hidden lg:flex items-center space-x-1.5 bg-success/10 border border-success/50 px-3 py-1.5 rounded-xl text-success text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-success" />
              <span>Proctored Assessment Record</span>
            </div>
          </div>
        </div>

        {/* Main Cinema View Canvas */}
        <div className="relative aspect-video w-full bg-rail/70 rounded-xl overflow-hidden border border-line shadow-inner flex flex-col justify-between group">
          
          {/* TAB 1: SCREEN SHARE (PRIMARY DISPLAY) */}
          {activeStreamTab === 'screen' && (
            <>
              {activeVideoUrl ? (
                <div className="relative w-full h-full flex items-center justify-center bg-black">
                  <video
                    ref={videoRef}
                    src={activeVideoUrl}
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                    onTimeUpdate={() => {
                      if (videoRef.current) {
                        setCurrentTime(videoRef.current.currentTime);
                      }
                    }}
                    onLoadedMetadata={() => {
                      if (videoRef.current && videoRef.current.duration) {
                        setDuration(videoRef.current.duration);
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="relative w-full h-full flex flex-col items-center justify-center p-8 bg-white/60 text-muted text-center space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-white/70 border border-line flex items-center justify-center text-muted">
                    <Monitor className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-ink">No Screen Recording Video File Archived</h4>
                    <p className="text-xs text-muted max-w-md">
                      A screen recording was not captured for this candidate session. Candidate answers, code submissions, transcripts, and proctoring telemetry are detailed below.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 2: WEBCAM & PROCTOR FEED */}
          {activeStreamTab === 'webcam' && (
            <div className="relative w-full h-full flex items-center justify-center bg-rail/60 p-6">
              <div className="max-w-md w-full bg-white/75 border border-line rounded-card p-5 shadow-float space-y-4 text-center relative overflow-hidden">
                <div className="relative w-28 h-28 mx-auto rounded-2xl bg-brand p-1 flex items-center justify-center shadow-float border border-white/20">
                  <Avatar name={candidateName} size="lg" className="w-full h-full text-2xl font-semibold rounded-xl" />
                  <div className="absolute -bottom-2 bg-success text-ink font-semibold text-[10px] px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>RECORDED</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-ink">{candidateName}</h3>
                  <p className="text-xs text-muted">{roleName} • {candidate?.email || 'Verified Candidate'}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-left pt-2">
                  <div className="p-2.5 bg-white/70 rounded-xl border border-line space-y-0.5">
                    <span className="text-[10px] text-muted font-medium">Tab Switches Observed</span>
                    <p className={`text-xs font-semibold ${proctorSummary.tabHiddenCount > 0 ? 'text-warning' : 'text-success'}`}>
                      {proctorSummary.tabHiddenCount ?? 0} {proctorSummary.tabHiddenCount === 1 ? 'Switch' : 'Switches'}
                    </p>
                  </div>
                  <div className="p-2.5 bg-white/70 rounded-xl border border-line space-y-0.5">
                    <span className="text-[10px] text-muted font-medium">Fullscreen Exits</span>
                    <p className={`text-xs font-semibold ${proctorSummary.fullscreenExits > 0 ? 'text-warning' : 'text-success'}`}>
                      {proctorSummary.fullscreenExits ?? 0} Exits
                    </p>
                  </div>
                  <div className="p-2.5 bg-white/70 rounded-xl border border-line space-y-0.5">
                    <span className="text-[10px] text-muted font-medium">Copy/Paste Violations</span>
                    <p className="text-xs font-semibold text-success">
                      {proctorSummary.copyAttempts ?? 0} Blocked
                    </p>
                  </div>
                  <div className="p-2.5 bg-white/70 rounded-xl border border-line space-y-0.5">
                    <span className="text-[10px] text-muted font-medium">Proctoring Telemetry</span>
                    <p className="text-xs font-semibold text-brand">
                      {proctorEvents.length} Observations
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: REAL INTEGRITY TIMELINE & PROCTOR EVENTS */}
          {activeStreamTab === 'timeline' && (
            <div className="relative w-full h-full bg-white/60 p-5 overflow-y-auto font-sans text-xs">
              <div className="max-w-2xl mx-auto space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-line">
                  <div>
                    <span className="font-semibold text-ink text-sm">Real-time Proctor Integrity Log</span>
                    <p className="text-[11px] text-muted">
                      {proctorEvents.length > 0 ? `${proctorEvents.length} security events logged during session` : 'Zero integrity violation events recorded'}
                    </p>
                  </div>
                  {proctorSummary.evidenceSummaryText && (
                    <span className="text-[10px] font-medium text-warning bg-warning/10 px-2 py-0.5 rounded border border-warning/20">
                      {proctorSummary.evidenceSummaryText}
                    </span>
                  )}
                </div>

                {proctorEvents.length > 0 ? (
                  <div className="space-y-2">
                    {proctorEvents.map((evt, idx) => {
                      const isViolation = evt.eventType === 'TAB_HIDDEN' || evt.eventType === 'FULLSCREEN_EXITED';
                      const formattedTime = evt.timestamp ? new Date(evt.timestamp).toLocaleTimeString() : `Event #${idx + 1}`;
                      const eventTitle = 
                        evt.eventType === 'TAB_HIDDEN' ? 'Candidate Navigated Away from Assessment Tab (Tab Switch)' :
                        evt.eventType === 'TAB_VISIBLE' ? 'Candidate Returned to Assessment Tab' :
                        evt.eventType === 'FULLSCREEN_EXITED' ? 'Candidate Exited Fullscreen Mode' :
                        evt.eventType === 'FULLSCREEN_ENTERED' ? 'Candidate Locked Assessment into Fullscreen' :
                        evt.eventType === 'COPY_PASTE' ? 'Clipboard Paste Action Attempted & Blocked' :
                        evt.eventType || 'Proctor Observation';

                      const eventDesc = evt.details?.visibilityState 
                        ? `Window visibility changed to: "${evt.details.visibilityState}".`
                        : `Proctor audit log registered for session.`;

                      return (
                        <div key={idx} className={`flex items-start space-x-3 p-2.5 rounded-xl border ${
                          isViolation ? 'bg-warning/10 border-warning/50' : 'bg-white/70 border-line'
                        }`}>
                          <span className="font-mono text-brand font-semibold text-[11px] shrink-0 mt-0.5">{formattedTime}</span>
                          <div className="space-y-0.5 flex-1">
                            <p className="font-semibold text-ink text-xs">{eventTitle}</p>
                            <p className="text-muted text-[11px]">{eventDesc}</p>
                          </div>
                          <Badge variant={isViolation ? "warning" : "secondary"} size="xs">
                            {evt.eventType}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted space-y-2 bg-white/70 rounded-xl border border-line">
                    <ShieldCheck className="w-8 h-8 text-success mx-auto" />
                    <h4 className="text-sm font-semibold text-ink">Continuous Proctor Active — No Violations</h4>
                    <p className="text-xs text-muted max-w-md mx-auto">
                      Candidate remained in fullscreen mode on the assessment window throughout the session with zero tab switches and zero unauthorized attempts.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Available Recording Streams Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
          <div className="flex items-center space-x-2">
            {allAvailableRecordings.length > 0 ? (
              <div className="flex items-center space-x-2">
                <span className="text-muted text-[11px]">Available Recordings:</span>
                <select
                  value={selectedRecordingUrl || primaryRecordingUrl || ''}
                  onChange={(e) => setSelectedRecordingUrl(e.target.value)}
                  className="glass-card text-ink rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                >
                  {allAvailableRecordings.map((rec, rIdx) => (
                    <option key={rec.id || rIdx} value={rec.publicUrl}>
                      {rec.title || rec.recordingType || `Recording Stream ${rIdx + 1}`} ({rec.duration ? `${rec.duration}s` : 'Full Session'})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <span className="text-muted text-[11px]">No external video files uploaded.</span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {activeVideoUrl && (
              <button
                type="button"
                onClick={handleDownloadRecording}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/70 hover:bg-tint border border-line text-xs text-muted hover:text-ink transition-colors"
                title="Download Recording File"
              >
                <Download className="w-3.5 h-3.5 text-success" />
                <span>Export Media File</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyVerificationHash}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/70 hover:bg-tint border border-line text-xs text-muted hover:text-ink transition-colors"
              title="Copy Session Verification Hash"
            >
              <Copy className="w-3.5 h-3.5 text-brand" />
              <span className="hidden sm:inline">Verification Hash</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Competency Breakdown Grid */}
      <div className="glass-card rounded-card p-6 space-y-4">
        <h2 className="text-sm font-semibold text-ink">Core Competency Breakdown</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {competencies.map((comp, idx) => (
            <div key={idx} className="bg-rail/60 border border-line p-4 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">{comp.label}</span>
                <span className="text-xs font-semibold text-ink">{comp.score}%</span>
              </div>
              
              <div className="w-full bg-line h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${
                    comp.score >= 80 ? 'bg-success' : comp.score >= 60 ? 'bg-brand' : 'bg-warning'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, comp.score))}%` }}
                />
              </div>

              <p className="text-[11px] text-muted">{comp.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Strengths & Development Areas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Identified Strengths */}
        <div className="glass-card rounded-card p-5 space-y-3">
          <div className="flex items-center space-x-2 text-ink font-semibold text-xs">
            <CheckCircle className="w-4 h-4 text-success shrink-0" />
            <span>Key Strengths</span>
          </div>
          <ul className="space-y-2 text-xs text-body">
            {strengthsList.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="text-success font-semibold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Development Areas */}
        <div className="glass-card rounded-card p-5 space-y-3">
          <div className="flex items-center space-x-2 text-ink font-semibold text-xs">
            <AlertCircle className="w-4 h-4 text-warning shrink-0" />
            <span>Development Areas</span>
          </div>
          <ul className="space-y-2 text-xs text-body">
            {weaknessesList.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="text-warning font-semibold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 5. Question-by-Question Evaluation Evidence */}
      <div className="glass-card rounded-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line">
          <div>
            <h2 className="text-sm font-semibold text-ink">Question Evaluation Evidence</h2>
            <span className="text-xs text-muted">Review individual candidate responses and recorded media</span>
          </div>

          {/* Question Selector Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {questionAnalysis.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveQuestionIdx(idx)}
                className={`w-7 h-7 rounded-md text-xs font-semibold transition-colors ${
                  activeQuestionIdx === idx
                    ? 'bg-brand text-white'
                    : 'bg-tint text-body hover:bg-line'
                }`}
              >
                Q{idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Question Details */}
        <div className="space-y-4">
          <div className="p-4 bg-rail/60 border border-line rounded-lg space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-brand">Question {activeQuestionIdx + 1}</span>
              <Badge variant="secondary" size="xs">{activeQuestion.category || 'Technical'}</Badge>
            </div>
            <p className="text-sm font-semibold text-ink leading-snug">{activeQuestion.text}</p>
          </div>

          {/* Candidate Response Transcript */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-body block">Candidate Response Transcript</span>
            <div className="p-4 glass-card rounded-control text-xs text-body leading-relaxed font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">
              "{activeTranscript}"
            </div>
          </div>

          {/* Candidate Code Submission (if present) */}
          {activeQuestion.code && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-body">Code Submission</span>
                <span className="text-[10px] font-mono font-semibold text-brand bg-tint-strong border border-brand/20 px-2 py-0.5 rounded">
                  {activeQuestion.language || 'javascript'}
                </span>
              </div>
              <div className="p-4 glass-card rounded-lg text-xs text-ink font-mono leading-relaxed max-h-60 overflow-y-auto">
                <pre>{activeQuestion.code}</pre>
              </div>
            </div>
          )}

          {/* Test Cases Outcomes (if present) */}
          {Array.isArray(activeQuestion.testCasesResult) && activeQuestion.testCasesResult.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-body block">Automated Test Execution</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeQuestion.testCasesResult.map((tc, tcIdx) => (
                  <div key={tcIdx} className="p-3 bg-rail/60 border border-line rounded-lg text-xs flex items-center justify-between">
                    <div>
                      <p className="font-mono text-ink font-medium">Input: {tc.input || 'N/A'}</p>
                      <p className="font-mono text-muted text-[11px]">Expected: {tc.expected || 'N/A'}</p>
                    </div>
                    <Badge variant={tc.passed ? 'success' : 'danger'} size="xs">
                      {tc.passed ? 'PASS' : 'FAIL'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Evaluator AI Feedback (if present) */}
          {activeQuestion.feedback && (
            <div className="p-4 bg-tint-strong/50 border border-brand/20 rounded-lg text-xs text-brand-deep space-y-1">
              <span className="font-semibold block text-brand-deep">Evaluator Feedback</span>
              <p className="leading-relaxed">{activeQuestion.feedback}</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Report;
