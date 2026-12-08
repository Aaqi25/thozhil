import React, { useState, useEffect, useRef } from 'react';
import { Mic, Volume2, Sparkles, User, Loader2 } from 'lucide-react';

/**
 * Lead AI Interviewer Visual Presence (Ava)
 * Professional, calm remote evaluator interface.
 * Features subtle acoustic level activity and clear human turn-taking states.
 */
export const AiInterviewerAvatar = ({
  isSpeaking = false,
  isListening = false,
  isThinking = false,
  currentPhrase = '',
  phraseType = 'question',
  className = ''
}) => {
  const [frequencies, setFrequencies] = useState(() => Array(20).fill(6));
  const animationFrameRef = useRef(null);

  // Smooth acoustic frequency modulation for active voice turns
  useEffect(() => {
    let lastTime = performance.now();

    const animateAudio = (time) => {
      const delta = time - lastTime;
      if (delta > 45) {
        lastTime = time;

        if (isSpeaking) {
          const newFreqs = Array.from({ length: 20 }, (_, i) => {
            const centerDistance = Math.abs(i - 9.5) / 10;
            const envelope = 1 - centerDistance * 0.5;
            const wave = Math.sin(time * 0.008 + i * 0.5);
            const combined = Math.max(0.15, (wave * 0.4 + 0.6) * envelope);
            return Math.round(combined * 36) + 4;
          });
          setFrequencies(newFreqs);
        } else if (isListening) {
          const newFreqs = Array.from({ length: 20 }, (_, i) => {
            const wave = Math.sin(time * 0.003 + i * 0.3);
            return Math.round(Math.max(4, 6 + wave * 4));
          });
          setFrequencies(newFreqs);
        } else if (isThinking) {
          const sweepPos = ((time * 0.002) % 1) * 20;
          const newFreqs = Array.from({ length: 20 }, (_, i) => {
            const dist = Math.abs(i - sweepPos);
            const height = dist < 3 ? 18 - dist * 4 : 4;
            return Math.max(4, Math.round(height));
          });
          setFrequencies(newFreqs);
        } else {
          setFrequencies(Array(20).fill(4));
        }
      }

      animationFrameRef.current = requestAnimationFrame(animateAudio);
    };

    animationFrameRef.current = requestAnimationFrame(animateAudio);

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isSpeaking, isListening, isThinking]);

  return (
    <div className={`relative flex flex-col items-center justify-between select-none overflow-hidden rounded-xl bg-ink p-6 border border-line  ${className}`}>
      
      {/* Top Presence Bar */}
      <div className="w-full flex items-center justify-between z-10 text-xs pb-3 border-b border-line/80">
        <div className="flex items-center space-x-2.5">
          <div className="w-6 h-6 rounded-md bg-brand/20 border border-brand/30 flex items-center justify-center text-brand font-semibold text-[11px]">
            IX
          </div>
          <span className="font-semibold text-white">Ava</span>
          <span className="text-muted">•</span>
          <span className="text-muted text-[11px]">Lead AI Evaluator</span>
        </div>

        {/* Human Turn-Taking Badge */}
        <div className="flex items-center space-x-1.5">
          <span className={`w-2 h-2 rounded-full ${
            isSpeaking ? 'bg-brand' :
            isListening ? 'bg-success' :
            isThinking ? 'bg-warning' :
            'bg-muted'
          }`} />
          <span className="font-medium text-muted text-xs">
            {isSpeaking ? 'Speaking' : isListening ? 'Listening' : isThinking ? 'Preparing next question…' : 'Ready'}
          </span>
        </div>
      </div>

      {/* Central Evaluator Visual Presence */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto py-8 w-full space-y-5">
        
        {/* Clean Avatar Circle */}
        <div className="relative flex items-center justify-center">
          {/* Subtle Ring Indicator */}
          <div 
            className={`w-24 h-24 rounded-full border-2 transition-colors duration-300 flex items-center justify-center ${
              isSpeaking
                ? 'border-brand/60 shadow-float shadow-blue-500/10'
                : isListening
                ? 'border-success/50 shadow-float shadow-emerald-500/10'
                : isThinking
                ? 'border-warning/50'
                : 'border-line'
            } bg-ink`}
          >
            <div className="w-20 h-20 rounded-full bg-ink border border-line/60 flex items-center justify-center text-white">
              {isThinking ? (
                <Loader2 className="w-8 h-8 animate-spin text-warning" />
              ) : isSpeaking ? (
                <Volume2 className="w-8 h-8 text-brand" />
              ) : isListening ? (
                <Mic className="w-8 h-8 text-success" />
              ) : (
                <span className="font-semibold text-lg text-muted tracking-tight">AVA</span>
              )}
            </div>
          </div>
        </div>

        {/* Real-Time Acoustic Waveform Frequency Bars */}
        <div className="flex items-center justify-center space-x-1 h-10 px-4">
          {frequencies.map((h, idx) => (
            <div
              key={idx}
              className={`w-1 rounded-full transition-colors duration-75 ${
                isSpeaking
                  ? 'bg-brand/90'
                  : isListening
                  ? 'bg-success/80'
                  : isThinking
                  ? 'bg-warning/80'
                  : 'bg-body/60'
              }`}
              style={{ height: `${h}px` }}
            />
          ))}
        </div>

      </div>

      {/* Bottom Status Prompt Caption */}
      <div className="w-full z-10 pt-3 border-t border-line/80 text-center">
        <span className="text-[11px] text-muted">
          {isSpeaking 
            ? 'Listen carefully to the technical scenario…' 
            : isListening 
            ? 'Speak clearly into your microphone when formulating your answer' 
            : isThinking 
            ? 'Analyzing substantive technical concepts…' 
            : 'Turn-taking calibrated for natural conversation'}
        </span>
      </div>

    </div>
  );
};

export default AiInterviewerAvatar;
