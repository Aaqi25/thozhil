import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, ShieldCheck, Loader2 } from 'lucide-react';

/**
 * Premium Interview Preparation & Loading Experience
 * Replaces generic spinners with an intentional, calm verification sequence.
 */
export const BrandLoader = ({ 
  message = 'Preparing your assessment workspace', 
  subMessage = 'Verifying environment integrity and hardware channels',
  subtext = '',
  fullScreen = true 
}) => {
  const [stepIndex, setStepIndex] = useState(0);

  const steps = [
    { label: 'Checking device & environment', desc: 'Hardware channels verified' },
    { label: 'Loading assessment track', desc: 'Secure evaluation profile synced' },
    { label: 'Calibrating evaluation rubrics', desc: 'Competency benchmarks loaded' },
    { label: 'Finalizing proctored workspace', desc: 'Connecting to live gateway' }
  ];

  useEffect(() => {
    if (!fullScreen) return;
    const timer1 = setTimeout(() => setStepIndex(1), 400);
    const timer2 = setTimeout(() => setStepIndex(2), 900);
    const timer3 = setTimeout(() => setStepIndex(3), 1600);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [fullScreen]);

  const displaySubtext = subMessage || subtext;

  if (!fullScreen) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center select-none">
        <div className="flex items-center space-x-2.5 text-brand mb-2">
          <Loader2 className="w-4 h-4 animate-spin text-brand" />
          <span className="text-xs font-semibold text-ink">{message}</span>
        </div>
        {displaySubtext && (
          <p className="text-[11px] text-muted max-w-xs">{displaySubtext}</p>
        )}
      </div>
    );
  }

  const progressPercentage = Math.min(100, Math.round(((stepIndex + 1) / steps.length) * 100));

  return (
    <div className="min-h-screen bg-rail/60 text-ink flex flex-col items-center justify-center p-6 font-sans select-none text-left">
      <div className="max-w-md w-full glass-card rounded-card p-7 sm:p-8 space-y-6">
        
        {/* Brand Header */}
        <div className="flex items-center justify-between pb-4 border-b border-line">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand" />
            <span className="text-xs font-semibold tracking-tight text-ink">THOZHIL</span>
          </div>
          <div className="flex items-center space-x-1.5 text-[11px] font-medium text-muted bg-rail/60 border border-line px-2.5 py-0.5 rounded-md">
            <ShieldCheck className="w-3 h-3 text-brand" />
            <span>Secure Initialization</span>
          </div>
        </div>

        {/* Title & Subtext */}
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-ink tracking-tight">
            {message}
          </h2>
          <p className="text-xs text-muted leading-relaxed">
            {displaySubtext}
          </p>
        </div>

        {/* Thin Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-1 w-full bg-tint rounded-full overflow-hidden">
            <div 
              className="h-full bg-brand rounded-full transition-colors duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-muted font-mono">
            <span>CALIBRATION</span>
            <span>{progressPercentage}%</span>
          </div>
        </div>

        {/* Checklist Steps */}
        <div className="space-y-2.5 pt-1">
          {steps.map((step, idx) => {
            const isCompleted = idx < stepIndex;
            const isCurrent = idx === stepIndex;
            const isPending = idx > stepIndex;

            return (
              <div 
                key={idx}
                className={`flex items-start justify-between p-2.5 rounded-lg border transition-colors duration-200 ${
                  isCurrent 
                    ? 'bg-tint-strong/50 border-brand/20 text-brand-deep'
                    : isCompleted
                    ? 'bg-rail/60 border-line/60 text-body'
                    : 'bg-transparent border-transparent text-muted'
                }`}
              >
                <div className="space-y-0.5">
                  <span className={`text-xs font-semibold block ${isPending ? 'text-muted' : 'text-ink'}`}>
                    {step.label}
                  </span>
                  <span className="text-[10px] text-muted block font-normal">
                    {step.desc}
                  </span>
                </div>

                <div className="mt-0.5 shrink-0">
                  {isCompleted && (
                    <CheckCircle2 className="w-4 h-4 text-success" />
                  )}
                  {isCurrent && (
                    <Loader2 className="w-4 h-4 animate-spin text-brand" />
                  )}
                  {isPending && (
                    <Circle className="w-4 h-4 text-muted stroke-[1.5]" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Reassurance Footer */}
        <p className="text-[11px] text-muted text-center pt-2 border-t border-line">
          Please remain on this screen while your assessment workspace connects.
        </p>

      </div>
    </div>
  );
};

export default BrandLoader;
