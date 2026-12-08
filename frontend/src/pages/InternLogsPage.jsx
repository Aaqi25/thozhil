import React, { useState } from 'react';
import {
  Code2,
  GitBranch,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Volume2
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useApp } from '../context/AppContext';

export const InternLogsPage = () => {
  const { showToast } = useApp();
  const [workDescription, setWorkDescription] = useState(
    '### Sprint Objective\nImplement idempotent payment webhook handler and client-side retry logic in Express.'
  );
  const [codeSnippet, setCodeSnippet] = useState(
`// Sample Submission: paymentWebhook.js
const express = require('express');
const router = express.Router();

router.post('/webhook', async (req, res) => {
  const event = req.body;
  if (!event || !event.id) {
    return res.status(400).send('Invalid event structure');
  }

  // Idempotency verification
  const isProcessed = await checkEventProcessed(event.id);
  if (isProcessed) {
    return res.status(200).json({ received: true, note: 'Duplicate skipped' });
  }

  await recordEvent(event);
  return res.status(200).json({ received: true });
});

module.exports = router;`
  );
  const [fileName, setFileName] = useState('paymentWebhook.js');
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewResult, setReviewResult] = useState(null);

  const handleRunReview = async () => {
    if (!workDescription.trim()) {
      showToast('Please specify the work description or task deliverables', 'warning');
      return;
    }
    if (!codeSnippet.trim()) {
      showToast('Please supply code files or snippets to review', 'warning');
      return;
    }

    try {
      setIsReviewing(true);
      const payload = {
        work_description: workDescription,
        program_files: [
          {
            name: fileName || 'submission.js',
            content: codeSnippet
          }
        ]
      };

      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Review generation failed');
      }

      const data = await res.json();
      setReviewResult(data);
      showToast('AI Code Review generated successfully!', 'success');
    } catch (err) {
      console.error('Review failed:', err);
      showToast(err.message || 'Error communicating with AI Project Analyser review engine', 'danger');
    } finally {
      setIsReviewing(false);
    }
  };

  const handleSpeak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
      showToast('Playing voice summary...', 'primary');
    } else {
      showToast('Browser Speech API not supported on this browser', 'warning');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-rail/60 text-ink p-6 md:p-8">
      {/* Header */}
      <div className="pb-6 border-b border-line">
        <div className="flex items-center space-x-2 text-xs font-semibold text-brand mb-1">
          <span>Module 03 · Enterprise Evaluation</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">
          AI Project Analyser
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Automated sprint deliverable and code diff evaluation with multi-model architectural risk audits.
        </p>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-6 flex-1">
        {/* Left: Input Specification and Code Editor */}
        <div className="space-y-5 flex flex-col">
          <div className="bg-white/75 p-5 rounded-2xl border border-line/80">
            <label className="block text-xs font-semibold text-muted mb-2">
              Deliverable Specification / Work Description
            </label>
            <textarea
              rows={4}
              value={workDescription}
              onChange={(e) => setWorkDescription(e.target.value)}
              className="w-full p-3 rounded-xl border border-line text-xs font-mono focus:outline-none focus:border-brand bg-rail/60"
              placeholder="Outline tasks, criteria, and requirements..."
            />
          </div>

          <div className="bg-white/75 p-5 rounded-2xl border border-line/80 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-muted">
                Code Submission File
              </label>
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="px-2 py-1 text-xs border border-line rounded font-mono w-44"
                placeholder="filename.js"
              />
            </div>
            <textarea
              value={codeSnippet}
              onChange={(e) => setCodeSnippet(e.target.value)}
              className="w-full flex-1 min-h-[280px] resize-none rounded-control border border-line bg-white/70 p-3 font-mono text-xs leading-relaxed text-ink focus:border-brand focus:outline-none"
              placeholder="Paste code or implementation here..."
            />

            <div className="pt-4 flex items-center justify-between">
              <span className="text-xs text-muted">
                Processed via FastAPI Multi-Provider LLM Engine
              </span>
              <Button
                variant="primary"
                size="sm"
                onClick={handleRunReview}
                disabled={isReviewing}
              >
                <Cpu className="w-4 h-4 mr-1.5" />
                {isReviewing ? 'Analyzing Code...' : 'Trigger AI Review'}
              </Button>
            </div>
          </div>
        </div>

        {/* Right: AI Review Output and Scorecard */}
        <div className="bg-white/75 p-6 rounded-2xl border border-line/80 flex flex-col">
          {!reviewResult ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-muted">
              <Code2 className="w-12 h-12 text-muted mb-3" />
              <h3 className="font-semibold text-body text-sm">No Review Generated Yet</h3>
              <p className="text-xs max-w-sm mt-1 text-muted">
                Configure your deliverable description and code on the left, then click "Trigger AI Review" to generate an automated review.
              </p>
            </div>
          ) : (
            <div className="space-y-5 flex-1 overflow-y-auto">
              {/* Score Header */}
              <div className="p-4 rounded-xl bg-rail/60 border border-line flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-muted font-semibold">Technical Score</div>
                  <div className="text-3xl font-semibold text-brand mt-0.5">
                    {reviewResult.intern_review?.score || reviewResult.manager_summary?.overall_score || 85}/100
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[11px] text-muted font-semibold">Risk Assessment</div>
                  <Badge
                    variant={reviewResult.manager_summary?.risk_level === 'low' ? 'success' : 'warning'}
                    className="mt-1"
                  >
                    {reviewResult.manager_summary?.risk_level || 'Normal Risk'}
                  </Badge>
                </div>
              </div>

              {/* Feedback Summary & Audio Button */}
              <div className="p-4 rounded-xl bg-tint-strong/50 border border-line relative">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-xs text-brand-deep flex items-center gap-1.5">
                    <GitBranch className="w-4 h-4 text-brand" />
                    AI Feedback & Synthesis
                  </h4>
                  <button
                    onClick={() => handleSpeak(reviewResult.intern_review?.speech_text || reviewResult.intern_review?.feedback)}
                    className="p-1.5 rounded-lg bg-brand text-white hover:bg-brand transition-colors"
                    title="Play Audio Explanation"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-body leading-relaxed whitespace-pre-wrap">
                  {reviewResult.intern_review?.feedback || reviewResult.manager_summary?.summary}
                </p>
              </div>

              {/* Strengths & Bugs Lists */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-success/10 border border-success/20">
                  <h5 className="font-semibold text-success text-xs flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Key Strengths
                  </h5>
                  <ul className="text-[11px] text-body space-y-1 list-disc list-inside">
                    {(reviewResult.intern_review?.strengths || ['Clean function modularity', 'Consistent error handling']).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-warning/10 border border-warning/20">
                  <h5 className="font-semibold text-warning text-xs flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Detected Gaps & Suggestions
                  </h5>
                  <ul className="text-[11px] text-body space-y-1 list-disc list-inside">
                    {(reviewResult.intern_review?.suggestions || reviewResult.intern_review?.bugs || ['Add integration test suite coverage']).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Manager Summary */}
              {reviewResult.manager_summary?.recommendation && (
                <div className="p-3.5 rounded-xl bg-rail/60 border border-line text-xs">
                  <h5 className="font-semibold text-ink mb-1">Supervisor Recommendation:</h5>
                  <p className="text-body">{reviewResult.manager_summary.recommendation}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
