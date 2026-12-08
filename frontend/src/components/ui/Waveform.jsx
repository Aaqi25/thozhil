import React from 'react';

/**
 * Speaking indicator used in the interview room. Only rendered while the AI
 * voice is actually active, so the animation reflects real state.
 */
export const Waveform = ({ isSpeaking = true, className = '' }) => {
  return (
    <div className={`flex h-6 items-center justify-center gap-1 ${className}`} aria-hidden="true">
      {[0.4, 0.8, 1.0, 0.7, 0.5, 0.9, 0.6].map((multiplier, idx) => (
        <span
          key={idx}
          className={`w-1 rounded-full bg-brand transition-[height,opacity] duration-300 ${
            isSpeaking ? 'animate-pulse' : 'h-1.5 opacity-40'
          }`}
          style={{
            height: isSpeaking ? `${Math.max(6, Math.min(24, 20 * multiplier))}px` : '4px',
            animationDelay: `${idx * 120}ms`,
            animationDuration: '800ms',
          }}
        />
      ))}
    </div>
  );
};

export default Waveform;
