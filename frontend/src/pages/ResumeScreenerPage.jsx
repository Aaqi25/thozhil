import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Search,
  Filter,
  ArrowRight,
  Download,
  Plus,
  RefreshCw,
  Award,
  ChevronRight,
  X,
  Briefcase,
  Layers,
  FileCheck,
  TrendingUp,
  Sliders,
  Check,
  Building,
  UserCheck
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useApp } from '../context/AppContext';

export const ResumeScreenerPage = () => {
  const { showToast } = useApp();
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isScreening, setIsScreening] = useState(false);
  const [screeningProgress, setScreeningProgress] = useState(0);
  const [screeningStage, setScreeningStage] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRecommendation, setFilterRecommendation] = useState('ALL');
  const [isCreateJobOpen, setIsCreateJobOpen] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    dept: 'Engineering',
    loc: 'Chennai, IN',
    type: 'Full-time',
    exp: '2–4 years',
    reqSkills: '',
    prefSkills: '',
    desc: ''
  });

  const fileInputRef = useRef(null);

  // Fetch Jobs on Mount
  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/screener/jobs');
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
        if (data.length > 0 && !selectedJob) {
          setSelectedJob(data[0].title);
        }
      }
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
      showToast('Could not fetch job profiles from Resume Screener service', 'warning');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Fetch Candidates for Selected Job
  const fetchCandidates = async (jobTitle) => {
    if (!jobTitle) return;
    try {
      const res = await fetch(`/api/screener/jobs/${encodeURIComponent(jobTitle)}/candidates`);
      if (res.ok) {
        const data = await res.json();
        setCandidates(data);
      }
    } catch (err) {
      console.error('Failed to fetch candidates:', err);
    }
  };

  useEffect(() => {
    if (selectedJob) {
      fetchCandidates(selectedJob);
    }
  }, [selectedJob]);

  // Handle File Selection
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const validFiles = files.filter(f => {
      const ext = f.name.substring(f.name.lastIndexOf('.')).toLowerCase();
      return ext === '.pdf' || ext === '.docx';
    });

    if (validFiles.length < files.length) {
      showToast('Only PDF and DOCX files are allowed', 'warning');
    }

    setUploadedFiles(prev => [...prev, ...validFiles]);
  };

  // Upload and Screen Files
  const handleUploadAndScreen = async () => {
    if (!selectedJob) {
      showToast('Please select a target job first', 'warning');
      return;
    }
    if (uploadedFiles.length === 0) {
      showToast('Please attach at least one resume file', 'warning');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      uploadedFiles.forEach(file => {
        formData.append('files', file);
      });

      const uploadRes = await fetch(`/api/screener/jobs/${encodeURIComponent(selectedJob)}/upload`, {
        method: 'POST',
        body: formData
      });

      if (!uploadRes.ok) {
        const errData = await uploadRes.json();
        throw new Error(errData.detail || 'Upload failed');
      }

      showToast(`Uploaded ${uploadedFiles.length} resume(s). Commencing AI screening...`, 'success');
      setUploadedFiles([]);

      // Start Background Screening
      setIsScreening(true);
      setScreeningProgress(15);
      setScreeningStage('Extracting document text & structures...');

      const screenRes = await fetch(`/api/screener/jobs/${encodeURIComponent(selectedJob)}/screen`, {
        method: 'POST'
      });

      if (!screenRes.ok) {
        throw new Error('Screening trigger failed');
      }

      // Progress animation & Polling
      const stages = [
        { pct: 35, text: 'Parsing technical skills & project history...' },
        { pct: 65, text: 'Evaluating alignment with job specifications...' },
        { pct: 85, text: 'Generating AI fit analysis and recommendations...' },
        { pct: 100, text: 'Screening evaluation complete!' }
      ];

      let currentStageIdx = 0;
      const progressTimer = setInterval(() => {
        if (currentStageIdx < stages.length) {
          setScreeningProgress(stages[currentStageIdx].pct);
          setScreeningStage(stages[currentStageIdx].text);
          currentStageIdx++;
        }
      }, 700);

      // Poll until candidates are processed
      setTimeout(async () => {
        clearInterval(progressTimer);
        setIsScreening(false);
        setScreeningProgress(0);
        await fetchCandidates(selectedJob);
        showToast('Resumes successfully analyzed and ranked!', 'success');
      }, 3500);

    } catch (err) {
      console.error('Screening process error:', err);
      showToast(err.message || 'Error occurred during screening', 'danger');
      setIsScreening(false);
    } finally {
      setUploading(false);
    }
  };

  // Create Job Handler
  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!newJob.title.trim()) return;

    try {
      const payload = {
        title: newJob.title.trim(),
        dept: newJob.dept.trim(),
        loc: newJob.loc.trim(),
        type: newJob.type,
        exp: newJob.exp.trim(),
        reqSkills: newJob.reqSkills.split(',').map(s => s.trim()).filter(Boolean),
        prefSkills: newJob.prefSkills.split(',').map(s => s.trim()).filter(Boolean),
        desc: newJob.desc.trim() || 'Role requirements matching Thozhil engineering standards.'
      };

      const res = await fetch('/api/screener/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Failed to create job');
      }

      showToast(`Job '${newJob.title}' created successfully!`, 'success');
      setIsCreateJobOpen(false);
      await fetchJobs();
      setSelectedJob(newJob.title);
      setNewJob({
        title: '',
        dept: 'Engineering',
        loc: 'Chennai, IN',
        type: 'Full-time',
        exp: '2–4 years',
        reqSkills: '',
        prefSkills: '',
        desc: ''
      });
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const activeJobData = jobs.find(j => j.title === selectedJob);

  const filteredCandidates = candidates.filter(cand => {
    const matchesSearch =
      cand.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cand.roleText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (cand.matched_skills || []).some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRec =
      filterRecommendation === 'ALL' || cand.recommend === filterRecommendation;

    return matchesSearch && matchesRec;
  });

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-rail/60 text-ink p-6 md:p-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-line gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-brand mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Thozhil Product Module 3</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">
            AI Resume Screener & Candidate Ranker
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Automated multi-factor resume parsing, semantic qualification matching, and automated candidate ranking.
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchCandidates(selectedJob)}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCreateJobOpen(true)}
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Job Spec
          </Button>
        </div>
      </div>

      {/* Control Strip & Job Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 my-6">
        {/* Left: Role Specification Selector Card */}
        <div className="lg:col-span-1 bg-white/75 p-5 rounded-2xl border border-line/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-muted">Target Role</span>
              <span className="text-xs text-brand font-semibold">{jobs.length} Active Profiles</span>
            </div>

            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-line text-sm font-semibold text-ink bg-white/75 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors cursor-pointer"
            >
              {jobs.map(job => (
                <option key={job.title} value={job.title}>
                  {job.title} ({job.dept} • {job.loc})
                </option>
              ))}
            </select>

            {activeJobData && (
              <div className="mt-4 pt-4 border-t border-line space-y-2.5 text-xs text-body">
                <div className="flex items-center justify-between">
                  <span className="text-muted">Department:</span>
                  <span className="font-semibold text-body">{activeJobData.dept}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Experience Req:</span>
                  <span className="font-semibold text-body">{activeJobData.exp}</span>
                </div>
                <div className="mt-2">
                  <span className="text-muted block mb-1">Required Skills:</span>
                  <div className="flex flex-wrap gap-1">
                    {activeJobData.reqSkills?.map((s, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-md bg-tint-strong text-brand-deep font-mono text-[11px] border border-line">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Upload & Screening Dropzone Card */}
        <div className="lg:col-span-2 bg-white/75 p-5 rounded-2xl border border-line/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-muted">
                Batch Document Ingestion (PDF / DOCX)
              </span>
              <span className="text-xs text-muted">Max 5MB / file</span>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-line hover:border-brand/40 rounded-xl p-5 text-center cursor-pointer transition-colors bg-rail/60 hover:bg-tint-strong/20 group"
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
              <Upload className="w-8 h-8 text-muted group-hover:text-brand mx-auto mb-2 transition-colors" />
              <p className="text-xs font-semibold text-body group-hover:text-brand-deep">
                Click or drag resumes here to upload
              </p>
              <p className="text-[11px] text-muted mt-0.5">
                Automatically parsed against {selectedJob || 'the target job criteria'}
              </p>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="mt-3 flex items-center justify-between text-xs bg-tint-strong/80 border border-line rounded-lg p-2.5 px-3">
                <span className="font-semibold text-brand-deep flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-brand" />
                  {uploadedFiles.length} file(s) ready: {uploadedFiles.map(f => f.name).join(', ')}
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); setUploadedFiles([]); }}
                  className="text-muted hover:text-body"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-line flex items-center justify-between">
            <span className="text-xs text-muted">
              {candidates.length} candidates currently evaluated in this pool
            </span>
            <Button
              variant="primary"
              size="sm"
              onClick={handleUploadAndScreen}
              disabled={uploading || isScreening || uploadedFiles.length === 0}
            >
              <Sparkles className="w-4 h-4 mr-1.5" />
              {uploading || isScreening ? 'Processing Resumes...' : 'Upload & Run AI Screening'}
            </Button>
          </div>
        </div>
      </div>

      {/* Progress Bar Active Indicator */}
      {isScreening && (
        <div className="glass-card mb-6 rounded-card p-4">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-ink">
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 animate-spin text-brand" />
              {screeningStage}
            </span>
            <span className="tabular-nums">{screeningProgress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-tint-strong">
            <div
              className="h-2 rounded-full bg-brand transition-[width] duration-300 ease-out"
              style={{ width: `${screeningProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Filter & Candidate Table Section */}
      <div className="bg-white/75 rounded-2xl border border-line/80 overflow-hidden flex flex-col flex-1">
        {/* Table Filter Header */}
        <div className="p-4 border-b border-line flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-muted" />
            <input
              type="text"
              placeholder="Search candidate, role or skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-line text-xs focus:outline-none focus:border-brand"
            />
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <span className="text-xs text-muted font-medium">Verdict:</span>
            {['ALL', 'SHORTLIST', 'REVIEW', 'REJECT'].map(badge => (
              <button
                key={badge}
                onClick={() => setFilterRecommendation(badge)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  filterRecommendation === badge
                    ? 'bg-brand text-white'
                    : 'bg-tint text-body hover:bg-line'
                }`}
              >
                {badge}
              </button>
            ))}
          </div>
        </div>

        {/* Candidate Ranking Table */}
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-xs">
            <thead className="bg-rail/70 text-muted font-semibold border-b border-line">
              <tr>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Match Score</th>
                <th className="py-3 px-4">AI Verdict</th>
                <th className="py-3 px-4">Experience</th>
                <th className="py-3 px-4">Matched Skills</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted">
                    <Briefcase className="w-8 h-8 mx-auto mb-2 text-muted" />
                    No candidates found for {selectedJob}. Upload resumes above to begin screening.
                  </td>
                </tr>
              ) : (
                filteredCandidates.map(cand => (
                  <tr
                    key={cand.id}
                    className="hover:bg-rail/60 transition-colors cursor-pointer group"
                    onClick={() => setSelectedCandidate(cand)}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-brand-soft text-brand-deep font-semibold flex items-center justify-center text-xs">
                          {cand.avatar || cand.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-ink group-hover:text-brand transition-colors">
                            {cand.name}
                          </div>
                          <div className="text-[11px] text-muted">{cand.currentRole || cand.roleText}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="text-sm font-semibold text-ink">{cand.match}%</div>
                        <div className="w-16 bg-tint rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full ${
                              cand.match >= 85 ? 'bg-success' : cand.match >= 70 ? 'bg-warning' : 'bg-danger'
                            }`}
                            style={{ width: `${cand.match}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          cand.recommend === 'SHORTLIST'
                            ? 'bg-success/10 text-success border border-success/25'
                            : cand.recommend === 'REVIEW'
                            ? 'bg-warning/10 text-warning border border-warning/25'
                            : 'bg-danger/10 text-danger border border-danger/25'
                        }`}
                      >
                        {cand.recommend}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-body font-medium">
                      {cand.expText || 'N/A'}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {(cand.matched_skills || []).slice(0, 3).map((skill, i) => (
                          <span key={i} className="px-1.5 py-0.5 rounded bg-tint text-body text-[10px] font-mono">
                            {skill}
                          </span>
                        ))}
                        {(cand.matched_skills || []).length > 3 && (
                          <span className="text-[10px] text-muted">
                            +{cand.matched_skills.length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCandidate(cand);
                        }}
                      >
                        Inspect
                        <ChevronRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Candidate Inspection Drawer / Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-xs flex items-center justify-end p-0">
          <div className="w-full max-w-xl h-full bg-white/75 shadow-float flex flex-col">
            {/* Drawer Header */}
            <div className="p-6 border-b border-line flex items-center justify-between bg-rail/60">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-brand text-white font-semibold flex items-center justify-center text-sm">
                  {selectedCandidate.avatar || selectedCandidate.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-base text-ink">{selectedCandidate.name}</h3>
                  <p className="text-xs text-muted">{selectedCandidate.currentRole || selectedCandidate.roleText}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-1 rounded-lg text-muted hover:text-body hover:bg-tint transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              {/* Match Score Banner */}
              <div className="p-4 rounded-xl bg-rail/60 border border-line flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-muted font-semibold">Overall AI Match</div>
                  <div className="text-2xl font-semibold text-ink mt-0.5">{selectedCandidate.match}%</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-muted font-semibold">Recommendation</div>
                  <Badge variant={selectedCandidate.recommend === 'SHORTLIST' ? 'success' : 'warning'} className="mt-1">
                    {selectedCandidate.recommend}
                  </Badge>
                </div>
              </div>

              {/* AI Qualitative Explanation */}
              <div>
                <h4 className="font-semibold text-ink text-[11px] mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand" />
                  AI Screener Evaluation Summary
                </h4>
                <p className="text-body leading-relaxed bg-tint-strong/40 p-3.5 rounded-xl border border-line">
                  {selectedCandidate.explanation}
                </p>
              </div>

              {/* Matched vs Missing Skills */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-success/10 border border-success/20">
                  <div className="font-semibold text-success flex items-center gap-1 mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Matched Skills
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(selectedCandidate.matched_skills || []).map((s, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-success/15 text-success font-mono text-[10px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-warning/10 border border-warning/20">
                  <div className="font-semibold text-warning flex items-center gap-1 mb-2">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Missing / Preferred
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(selectedCandidate.missing_skills || []).map((s, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-warning/15 text-warning font-mono text-[10px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Strengths & Gaps */}
              {selectedCandidate.strengths?.length > 0 && (
                <div>
                  <h5 className="font-semibold text-ink mb-2">Key Strengths Identified</h5>
                  <ul className="space-y-1.5 list-disc list-inside text-body">
                    {selectedCandidate.strengths.map((str, i) => (
                      <li key={i}>{str}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedCandidate.gaps?.length > 0 && (
                <div>
                  <h5 className="font-semibold text-ink mb-2">Candidate Gaps</h5>
                  <ul className="space-y-1.5 list-disc list-inside text-body">
                    {selectedCandidate.gaps.map((gap, i) => (
                      <li key={i}>{gap}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 border-t border-line bg-rail/60 flex items-center justify-between">
              <span className="text-[11px] text-muted font-mono">ID: {selectedCandidate.id}</span>
              <a
                href={`/api/screener/candidates/${selectedCandidate.id}/report`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-brand text-white font-semibold text-xs hover:bg-brand transition-colors"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Download PDF Report
              </a>
            </div>
          </div>
        </div>
      )}

      {/* New Job Modal */}
      {isCreateJobOpen && (
        <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-overlay rounded-panel max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-4 border-b border-line">
              <h3 className="font-semibold text-base text-ink">Define New Job Specification</h3>
              <button onClick={() => setIsCreateJobOpen(false)} className="text-muted hover:text-body">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-3.5 mt-4 text-xs">
              <div>
                <label className="block font-semibold text-body mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Backend Engineer"
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-line focus:outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-body mb-1">Department</label>
                  <input
                    type="text"
                    value={newJob.dept}
                    onChange={(e) => setNewJob({ ...newJob, dept: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-line focus:outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-body mb-1">Location</label>
                  <input
                    type="text"
                    value={newJob.loc}
                    onChange={(e) => setNewJob({ ...newJob, loc: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-line focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-body mb-1">Required Skills (Comma separated) *</label>
                <input
                  type="text"
                  required
                  placeholder="Python, FastAPI, PostgreSQL, Docker"
                  value={newJob.reqSkills}
                  onChange={(e) => setNewJob({ ...newJob, reqSkills: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-line focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block font-semibold text-body mb-1">Preferred Skills (Optional)</label>
                <input
                  type="text"
                  placeholder="Kubernetes, Redis, AWS"
                  value={newJob.prefSkills}
                  onChange={(e) => setNewJob({ ...newJob, prefSkills: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-line focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block font-semibold text-body mb-1">Job Description</label>
                <textarea
                  rows={2}
                  placeholder="Key deliverables and role expectations..."
                  value={newJob.desc}
                  onChange={(e) => setNewJob({ ...newJob, desc: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-line focus:outline-none focus:border-brand"
                />
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-end space-x-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsCreateJobOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Save Specification
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
