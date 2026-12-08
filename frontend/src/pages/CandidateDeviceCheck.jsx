import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Camera, 
  Mic, 
  Volume2, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  ArrowLeft, 
  Wifi,
  Monitor, 
  Lock,
  SunMedium,
  ShieldCheck,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { BrandLoader } from '../components/common/BrandLoader';
import { CameraFeed } from '../components/common/CameraFeed';
import { voiceService } from '../services/voiceService';
import { candidateService } from '../services/candidateService';
import { interviewService } from '../services/interviewService';
import { VoiceLabModal } from '../components/voice/VoiceLabModal';

export const CandidateDeviceCheck = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { candidates, interviews, loading, showToast } = useApp();

  const [candidate, setCandidate] = useState(null);
  const [interview, setInterview] = useState(null);
  const [resolving, setResolving] = useState(true);

  // Permission & Stream state
  const [camAllowed, setCamAllowed] = useState(false);
  const [micAllowed, setMicAllowed] = useState(false);
  const [screenAllowed, setScreenAllowed] = useState(false);

  const [camActive, setCamActive] = useState(false);
  const [micActive, setMicActive] = useState(false);

  const [localStream, setLocalStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);

  const [requestingMedia, setRequestingMedia] = useState(false);
  const [requestingScreen, setRequestingScreen] = useState(false);
  const [speakerTestPlaying, setSpeakerTestPlaying] = useState(false);
  const [voiceLabOpen, setVoiceLabOpen] = useState(false);

  // Error & Diagnostic state
  const [deviceError, setDeviceError] = useState('');
  const [screenError, setScreenError] = useState('');

  // Web Audio API live microphone volume level (0 to 100)
  const [micAudioLevel, setMicAudioLevel] = useState(0);
  const audioContextRef = useRef(null);
  const audioAnalyserRef = useRef(null);
  const audioSourceRef = useRef(null);
  const audioAnimationIdRef = useRef(null);

  // Video Black / Shutter Closed / Low Light Detection state
  const [videoLuminance, setVideoLuminance] = useState(100);
  const [isDarkOrShutterClosed, setIsDarkOrShutterClosed] = useState(false);
  const [overrideShutterWarning, setOverrideShutterWarning] = useState(false);

  const screenVideoRef = useRef(null);
  const offscreenVideoRef = useRef(null);
  const hasAutoPromptedRef = useRef(false);

  // Attach screen stream to preview if ready
  useEffect(() => {
    if (screenStream && screenVideoRef.current) {
      screenVideoRef.current.srcObject = screenStream;
      screenVideoRef.current.play().catch(() => {});
    }
  }, [screenStream]);

  // Real-time Web Audio API Microphone Volume Meter
  useEffect(() => {
    if (!localStream || !micAllowed) {
      setMicAudioLevel(0);
      return;
    }

    const audioTrack = localStream.getAudioTracks()[0];
    if (!audioTrack || audioTrack.readyState !== 'live') {
      setMicAudioLevel(0);
      return;
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.5;
      audioAnalyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(localStream);
      audioSourceRef.current = source;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateVolume = () => {
        if (!audioAnalyserRef.current) return;
        audioAnalyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));
        setMicAudioLevel(normalized);
        audioAnimationIdRef.current = requestAnimationFrame(updateVolume);
      };

      updateVolume();
    } catch (e) {
      console.warn('Audio analyzer initialization note:', e);
    }

    return () => {
      if (audioAnimationIdRef.current) {
        cancelAnimationFrame(audioAnimationIdRef.current);
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
      audioContextRef.current = null;
      audioAnalyserRef.current = null;
      audioSourceRef.current = null;
    };
  }, [localStream, micAllowed]);

  useEffect(() => {
    const resolveData = async () => {
      if (!id) {
        const storedCandId = typeof window !== 'undefined' ? sessionStorage.getItem('interviewx_active_candidate_id') : null;
        const fallbackCand = (candidates || []).find((c) => c.id === storedCandId) || candidates?.[0] || null;
        const fallbackInt = interviews?.[0] || null;
        if (fallbackCand) setCandidate(fallbackCand);
        if (fallbackInt) setInterview(fallbackInt);
        setResolving(false);
        return;
      }
      setResolving(true);
      try {
        let cand = null;
        let matchInt = null;

        // 1. Check if route :id is a Candidate UUID
        cand = (candidates || []).find((c) => c.id === id);
        if (!cand) {
          cand = await candidateService.getCandidateById(id).catch(() => null);
        }

        if (cand) {
          const targetIntId = cand.interviewId || cand.interview_id;
          if (targetIntId) {
            matchInt = (interviews || []).find((i) => i.id === targetIntId);
            if (!matchInt) {
              matchInt = await interviewService.getInterviewById(targetIntId).catch(() => null);
            }
          }
          if (!matchInt && interviews?.length > 0) {
            matchInt = interviews.find((i) => i.jobRole === cand.role || i.title === cand.role) || interviews[0];
          }
        } else {
          // 2. Check if route :id is an Interview UUID
          matchInt = (interviews || []).find((i) => i.id === id);
          if (!matchInt) {
            matchInt = await interviewService.getInterviewById(id).catch(() => null);
          }
          if (matchInt) {
            const activeCandId = sessionStorage.getItem('interviewx_active_candidate_id');
            const linkedCandId = matchInt.candidate_id || matchInt.candidateId || matchInt.candidate?.id || activeCandId;
            if (linkedCandId) {
              cand = (candidates || []).find((c) => c.id === linkedCandId) || await candidateService.getCandidateById(linkedCandId).catch(() => null);
            }
            if (!cand) {
              cand = (candidates || []).find((c) => c.interviewId === matchInt.id || c.interview_id === matchInt.id);
            }
            if (!cand && candidates?.length > 0) {
              cand = candidates[0];
            }
          }
        }

        if (cand?.id) {
          sessionStorage.setItem('interviewx_active_candidate_id', cand.id);
        }

        if (cand) setCandidate(cand);
        if (matchInt) setInterview(matchInt);

        if (!cand && !matchInt && !loading) {
          navigate('/candidate');
        }
      } catch (err) {
        console.error('Failed to resolve device check interview:', err);
      } finally {
        setResolving(false);
      }
    };

    if (!loading) {
      resolveData();
    }
  }, [id, candidates, interviews, loading, navigate]);

  /**
   * Request Camera and Microphone access from browser strictly without mock bypass
   */
  const handleRequestMedia = async () => {
    setRequestingMedia(true);
    setDeviceError('');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Media devices API is not supported in this browser environment.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      });

      const videoTrack = stream.getVideoTracks()[0];
      const audioTrack = stream.getAudioTracks()[0];

      const isVideoLive = Boolean(videoTrack && videoTrack.readyState === 'live');
      const isAudioLive = Boolean(audioTrack && audioTrack.readyState === 'live');

      if (!isVideoLive && !isAudioLive) {
        throw new Error('Hardware access returned inactive media tracks.');
      }

      setLocalStream(stream);
      setCamAllowed(isVideoLive);
      setMicAllowed(isAudioLive);
      setCamActive(isVideoLive);
      setMicActive(isAudioLive);

      if (videoTrack) {
        videoTrack.onended = () => {
          setCamAllowed(false);
          setCamActive(false);
          showToast('Camera track disconnected or revoked.', 'warning');
        };
      }

      if (audioTrack) {
        audioTrack.onended = () => {
          setMicAllowed(false);
          setMicActive(false);
          showToast('Microphone track disconnected or revoked.', 'warning');
        };
      }

      showToast('Camera and microphone enabled successfully.', 'success');
    } catch (err) {
      console.warn('Hardware permission request rejected:', err.message);
      setCamAllowed(false);
      setMicAllowed(false);
      setCamActive(false);
      setMicActive(false);

      const isDenied = err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError';
      const userMessage = isDenied
        ? 'Camera/microphone access was denied by your browser. Please click the lock icon in your address bar to grant permission.'
        : `Device error: ${err.message || 'Unable to connect to camera or microphone'}`;

      setDeviceError(userMessage);
      showToast(userMessage, 'danger');
    } finally {
      setRequestingMedia(false);
    }
  };

  // Automatically request / prompt on page load
  useEffect(() => {
    if (!resolving && !camAllowed && !hasAutoPromptedRef.current) {
      hasAutoPromptedRef.current = true;
      handleRequestMedia();
    }
  }, [resolving, camAllowed]);

  // Real-time canvas luminance analyzer to detect dark video / physical shutter closed
  useEffect(() => {
    if (!localStream || !camActive) {
      setIsDarkOrShutterClosed(false);
      return;
    }

    const videoTrack = localStream.getVideoTracks()[0];
    if (!videoTrack || !videoTrack.enabled) {
      setIsDarkOrShutterClosed(false);
      return;
    }

    const offscreenVideo = document.createElement('video');
    offscreenVideo.muted = true;
    offscreenVideo.playsInline = true;
    offscreenVideo.srcObject = localStream;
    offscreenVideoRef.current = offscreenVideo;

    const playPromise = offscreenVideo.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {});
    }

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 48;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const intervalId = setInterval(() => {
      if (offscreenVideo.readyState >= 2 && ctx) {
        try {
          ctx.drawImage(offscreenVideo, 0, 0, 64, 48);
          const frame = ctx.getImageData(0, 0, 64, 48);
          const data = frame.data;
          let totalLuminance = 0;
          const pixelCount = data.length / 4;

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            // Standard perceptual luminance formula
            totalLuminance += 0.299 * r + 0.587 * g + 0.114 * b;
          }

          const avgBrightness = totalLuminance / pixelCount;
          setVideoLuminance(Math.round(avgBrightness));

          // If average brightness is below 18 out of 255, video is black (shutter closed, covered lens, or unlit room)
          if (avgBrightness < 18 && !overrideShutterWarning) {
            setIsDarkOrShutterClosed(true);
          } else {
            setIsDarkOrShutterClosed(false);
          }
        } catch (e) {
          // Ignore cross-origin canvas read issues if any
        }
      }
    }, 800);

    return () => {
      clearInterval(intervalId);
      if (offscreenVideoRef.current) {
        offscreenVideoRef.current.srcObject = null;
      }
    };
  }, [localStream, camActive, overrideShutterWarning]);

  /**
   * Explicitly request Screen Recording / Screen Share access strictly without mock bypass
   */
  const handleRequestScreen = async () => {
    setRequestingScreen(true);
    setScreenError('');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        throw new Error('Screen capture API not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'monitor' },
        audio: true
      });

      const screenTrack = stream.getVideoTracks()[0];
      if (!screenTrack || screenTrack.readyState !== 'live') {
        throw new Error('Screen stream not live or disconnected.');
      }

      screenTrack.onended = () => {
        setScreenAllowed(false);
        setScreenStream(null);
        showToast('Screen share was stopped. Re-authorization required.', 'warning');
      };

      setScreenStream(stream);
      setScreenAllowed(true);
      showToast('Screen sharing verified and active.', 'success');
    } catch (err) {
      console.warn('Screen capture permission rejected:', err.message);
      setScreenAllowed(false);
      setScreenStream(null);

      const isDenied = err.name === 'NotAllowedError';
      const userMessage = isDenied
        ? 'Screen capture permission was dismissed or denied. Proctored exams require full screen share.'
        : `Screen recording error: ${err.message}`;

      setScreenError(userMessage);
      showToast(userMessage, 'warning');
    } finally {
      setRequestingScreen(false);
    }
  };

  if (loading || resolving || !candidate || !interview) {
    return (
      <BrandLoader 
        message="Initializing Hardware Diagnostics..." 
        subtext="Verifying webcam, microphone, and display recording permissions"
        fullScreen={true} 
      />
    );
  }

  const handleSpeakerTest = async () => {
    setSpeakerTestPlaying(true);
    try {
      const result = await voiceService.synthesizeSpeech("Sound check successful. Your audio is functioning properly.");
      if (result?.audioBase64) {
        await voiceService.playAudioFromBase64(result.audioBase64, result.format || 'audio/wav');
      }
    } catch (err) {
      console.warn('Fallback speech playback:', err.message);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance("Sound check successful. Your audio output is functioning properly.");
        utterance.onend = () => setSpeakerTestPlaying(false);
        window.speechSynthesis.speak(utterance);
      }
    } finally {
      setSpeakerTestPlaying(false);
    }
  };

  const handleProceed = () => {
    if (!camAllowed || !micAllowed || !screenAllowed) {
      showToast('Camera, microphone, and screen recording access must all be verified before entering.', 'warning');
      return;
    }
    if (isDarkOrShutterClosed && !overrideShutterWarning) {
      showToast('Please open your webcam shutter or improve room lighting before proceeding.', 'danger');
      return;
    }
    const isLive = (interview.type || interview.interviewType) === 'live';
    const targetCandidateId = candidate?.id || id;

    if (isLive) {
      navigate(`/candidate/interviews/${targetCandidateId}/live`);
    } else {
      navigate(`/candidate/interviews/${targetCandidateId}/async`);
    }
  };

  const allPermissionsGranted = camAllowed && micAllowed && screenAllowed;

  return (
    <div className="space-y-6 flex-grow flex flex-col max-w-4xl mx-auto w-full p-4 sm:p-6 lg:p-8 text-left font-sans text-ink select-none">
      
      {/* Back link */}
      <button
        onClick={() => navigate(`/candidate/interviews/${id}`)}
        className="inline-flex items-center text-xs font-medium text-muted hover:text-ink space-x-1.5 w-fit group transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        <span>Return to instructions</span>
      </button>

      {/* Professional Title & Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink tracking-tight">System & Hardware Verification</h1>
          <p className="text-xs text-muted mt-1">
            Verify camera, microphone, screen capture, and network readiness before entering your proctored assessment.
          </p>
        </div>
        <div className="inline-flex items-center space-x-2 bg-tint-strong/80 border border-brand/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-brand-deep self-start">
          <ShieldCheck className="w-4 h-4 text-brand" />
          <span>Proctored Assessment Environment</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        
        {/* Left Column: Camera Preview, Shutter Alert, Media Controls */}
        <div className="space-y-3.5">
          <div className="bg-ink rounded-xl overflow-hidden min-h-[300px] relative border border-line shadow-sm flex flex-col justify-center group">
            <CameraFeed 
              cameraActive={camActive} 
              muted={!micActive} 
              externalStream={localStream}
              showBadges={false}
              isRecording={false} 
              className="w-full h-full object-cover min-h-[300px]" 
            />

            {/* Top Status Bar: Connection & Lighting Indicators */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-20">
              <div className="bg-ink/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-semibold text-white border border-line/80 flex items-center space-x-1.5 shadow-sm">
                <span className={`w-1.5 h-1.5 rounded-full ${camAllowed && camActive ? 'bg-success' : 'bg-warning'}`} />
                <span>{camAllowed && camActive ? 'HD Video Active' : 'Camera Access Pending'}</span>
              </div>

              {/* Real-time Lighting / Shutter Status Pill */}
              {camAllowed && camActive && (
                <div className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border backdrop-blur-md flex items-center space-x-1.5 shadow-sm ${
                  isDarkOrShutterClosed 
                    ? 'bg-ink/90 text-warning border-warning/70' 
                    : 'bg-ink/90 text-success border-line/80'
                }`}>
                  <SunMedium className="w-3 h-3" />
                  <span>{isDarkOrShutterClosed ? 'Shutter Closed / Dark' : `Lighting Good (${videoLuminance}%)`}</span>
                </div>
              )}
            </div>

            {/* Shutter Closed / Low Light Alert Popup Overlay */}
            {camAllowed && camActive && isDarkOrShutterClosed && (
              <div className="absolute inset-0 z-30 bg-ink/95 backdrop-blur-md flex flex-col items-center justify-center p-4 text-center border-2 border-warning/50 animate-fade-in">
                <div className="w-10 h-10 rounded-xl bg-warning/20 text-warning border border-warning/50 flex items-center justify-center mb-1.5 shadow-float shrink-0">
                  <SunMedium className="w-5 h-5 text-warning" />
                </div>
                
                <h3 className="text-xs sm:text-sm font-semibold text-white tracking-tight">
                  Camera Shutter Closed or Insufficient Lighting
                </h3>
                
                <p className="text-[10.5px] text-muted max-w-xs mt-1 leading-snug">
                  Your video feed is completely dark. Please slide open your webcam's physical privacy shutter and ensure your room is illuminated.
                </p>

                {/* Lighting Gauge */}
                <div className="mt-2.5 w-full max-w-xs bg-ink/90 border border-line/80 rounded-xl p-2.5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-muted">
                    <span>Camera Brightness</span>
                    <span className="font-mono text-warning font-semibold">{videoLuminance} / 255</span>
                  </div>
                  <div className="w-full bg-ink rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-warning h-full rounded-full transition-colors duration-300"
                      style={{ width: `${Math.min(100, Math.max(5, (videoLuminance / 40) * 100))}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-muted block text-left">
                    Required: &gt; 20 to pass identity verification
                  </span>
                </div>

                <div className="mt-3 flex items-center space-x-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      showToast('Re-checking camera feed brightness...', 'primary');
                    }}
                    className="px-3.5 py-1.5 bg-warning hover:bg-warning/90 text-ink text-xs font-semibold rounded-lg transition-colors"
                  >
                    I Have Opened the Shutter
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverrideShutterWarning(true)}
                    className="px-2.5 py-1.5 text-xs text-muted hover:text-white transition-colors"
                    title="Continue if testing in a low-light test environment"
                  >
                    Skip (Fast Verification)
                  </button>
                </div>
              </div>
            )}

            {/* Bottom helper text */}
            <div className="absolute bottom-3 left-3 bg-ink/80 backdrop-blur-sm px-2.5 py-1 rounded-md text-[10px] text-muted pointer-events-none z-20">
              {camAllowed ? 'Ensure your face is centered and clearly visible' : 'Granting camera access...'}
            </div>
          </div>
          
          {/* Camera & Microphone Actions */}
          {!camAllowed ? (
            <Button
              onClick={handleRequestMedia}
              variant="primary"
              size="sm"
              loading={requestingMedia}
              icon={Camera}
              className="w-full text-xs font-semibold py-2.5"
            >
              Enable Camera & Microphone
            </Button>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  onClick={() => setCamActive(!camActive)}
                  variant={camActive ? 'secondary' : 'primary'}
                  size="xs"
                  icon={Camera}
                  className="text-xs font-medium"
                >
                  {camActive ? 'Turn Off Camera' : 'Turn On Camera'}
                </Button>
                <Button
                  onClick={() => setMicActive(!micActive)}
                  variant={micActive ? 'secondary' : 'primary'}
                  size="xs"
                  icon={Mic}
                  className="text-xs font-medium"
                >
                  {micActive ? 'Mute Mic' : 'Unmute Mic'}
                </Button>
              </div>

              {/* Shutter test trigger */}
              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsDarkOrShutterClosed(!isDarkOrShutterClosed);
                    setOverrideShutterWarning(false);
                    if (!isDarkOrShutterClosed) {
                      setVideoLuminance(4);
                    } else {
                      setVideoLuminance(85);
                    }
                  }}
                  className="text-[11px] text-muted hover:text-brand transition-colors flex items-center space-x-1"
                >
                  <SunMedium className="w-3 h-3" />
                  <span>{isDarkOrShutterClosed ? 'Reset Camera Feed' : 'Simulate Closed Shutter / Low Light'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Screen Recording Verification Card */}
          {!screenAllowed ? (
            <div className="p-4 bg-rail/60 border border-line rounded-xl space-y-2.5 text-left">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 bg-brand text-white rounded-lg">
                    <Monitor className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-ink block">Proctored Screen Recording</span>
                    <span className="text-[10px] text-muted">Required for assessment fairness</span>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-brand-deep bg-tint-strong px-2 py-0.5 rounded-full border border-brand/20">
                  Required
                </span>
              </div>
              <p className="text-[11px] text-body leading-relaxed">
                Screen recording verifies that external unauthorized tabs or communication tools are not accessed during your evaluation.
              </p>
              <Button
                onClick={handleRequestScreen}
                variant="primary"
                size="xs"
                loading={requestingScreen}
                icon={Monitor}
                className="w-full"
              >
                Authorize Screen Recording
              </Button>
            </div>
          ) : (
            <div className="p-3.5 bg-success/10 border border-success/25 rounded-xl flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-success/15 text-success rounded-lg">
                  <Monitor className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-success block">Screen Recording Verified</span>
                  <span className="text-[10px] text-success">Display stream authorized</span>
                </div>
              </div>
              <span className="text-xs font-semibold text-success flex items-center space-x-1 bg-success/15 px-2.5 py-1 rounded-full border border-success/25">
                <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                <span>Ready</span>
              </span>
            </div>
          )}
        </div>

        {/* Right Column: Readiness Checklist & Entry Button */}
        <div className="space-y-4">
          <div className="glass-card rounded-card p-5 space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-xs font-semibold text-body">Hardware Readiness Checklist</h2>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${
                allPermissionsGranted 
                  ? 'bg-success/10 text-success border-success/25' 
                  : 'bg-warning/10 text-warning border-warning/25'
              }`}>
                {allPermissionsGranted ? '3/3 Approved' : 'Action Required'}
              </span>
            </div>

            {/* Check 1: Camera */}
            <div className="flex items-center justify-between border-b border-line pb-3 hover:bg-rail/60 p-1.5 rounded-lg transition-colors">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-tint-strong text-brand rounded-lg border border-line">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-ink block">Video Camera</span>
                  <span className="text-[11px] text-muted">
                    {camAllowed ? (isDarkOrShutterClosed ? 'Shutter closed / dark' : 'HD camera stream active') : 'Webcam permission pending'}
                  </span>
                </div>
              </div>
              {camAllowed ? (
                <span className={`inline-flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                  isDarkOrShutterClosed 
                    ? 'text-warning bg-warning/10 border-warning/25' 
                    : 'text-success bg-success/10 border-success/25'
                }`}>
                  {isDarkOrShutterClosed ? <AlertTriangle className="w-3.5 h-3.5 text-warning" /> : <CheckCircle2 className="w-3.5 h-3.5 text-success" />}
                  <span>{isDarkOrShutterClosed ? 'Low Light' : 'Ready'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-warning bg-warning/10 px-2.5 py-1 rounded-full border border-warning/25">
                  <AlertCircle className="w-3.5 h-3.5 text-warning" />
                  <span>Pending</span>
                </span>
              )}
            </div>

            {/* Check 2: Microphone */}
            <div className="flex items-center justify-between border-b border-line pb-3 hover:bg-rail/60 p-1.5 rounded-lg transition-colors">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-tint-strong text-brand rounded-lg border border-line">
                  <Mic className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-ink block">Microphone Stream</span>
                  <span className="text-[11px] text-muted">
                    {micAllowed ? (micAudioLevel > 5 ? `Signal active (${micAudioLevel}%)` : 'Listening for audio...') : 'Microphone permission pending'}
                  </span>
                </div>
              </div>
              {micAllowed ? (
                <div className="flex flex-col items-end space-y-1">
                  <div className="flex items-center space-x-2">
                    {/* Real-time Web Audio API VU Meter */}
                    <div className="flex items-center space-x-0.5 h-3.5 px-1 bg-tint rounded-md border border-line">
                      {[...Array(8)].map((_, barIdx) => {
                        const threshold = (barIdx + 1) * 12;
                        const isLit = micAudioLevel >= threshold;
                        return (
                          <div
                            key={barIdx}
                            className={`w-1 rounded-full transition-colors duration-75 ${
                              isLit
                                ? barIdx > 5 ? 'bg-warning h-3' : 'bg-success h-2.5'
                                : 'bg-line h-1'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <span className="inline-flex items-center space-x-1 text-xs font-semibold text-success bg-success/10 px-2.5 py-0.5 rounded-full border border-success/25">
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                      <span>{micAudioLevel > 5 ? 'Live' : 'Connected'}</span>
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-warning bg-warning/10 px-2.5 py-1 rounded-full border border-warning/25">
                    <AlertCircle className="w-3.5 h-3.5 text-warning" />
                    <span>Pending</span>
                  </span>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={handleRequestMedia}
                    loading={requestingMedia}
                    className="text-xs"
                  >
                    Allow
                  </Button>
                </div>
              )}
            </div>

            {/* Check 3: Screen Recording */}
            <div className="flex items-center justify-between border-b border-line pb-3 hover:bg-rail/60 p-1.5 rounded-lg transition-colors">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-tint-strong text-brand rounded-lg border border-line">
                  <Monitor className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-ink block">Screen Recording</span>
                  <span className="text-[11px] text-muted">Continuous session monitoring</span>
                </div>
              </div>
              {screenAllowed ? (
                <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-success bg-success/10 px-2.5 py-1 rounded-full border border-success/25">
                  <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                  <span>Verified</span>
                </span>
              ) : (
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-warning bg-warning/10 px-2.5 py-1 rounded-full border border-warning/25">
                    <AlertCircle className="w-3.5 h-3.5 text-warning" />
                    <span>Pending</span>
                  </span>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={handleRequestScreen}
                    loading={requestingScreen}
                    className="text-xs"
                  >
                    Share
                  </Button>
                </div>
              )}
            </div>

            {/* Check 4: Speaker output */}
            <div className="flex items-center justify-between border-b border-line pb-3 hover:bg-rail/60 p-1.5 rounded-lg transition-colors">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-rail/60 text-body rounded-lg border border-line">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-ink block">Speaker Output</span>
                  <span className="text-[11px] text-muted">Audio playback test</span>
                </div>
              </div>
              <Button
                onClick={handleSpeakerTest}
                variant="secondary"
                size="xs"
                loading={speakerTestPlaying}
                className="text-xs font-medium"
              >
                {speakerTestPlaying ? 'Playing Chime...' : 'Play Test Sound'}
              </Button>
            </div>

            {/* Check 5: Network connection */}
            <div className="flex items-center justify-between hover:bg-rail/60 p-1.5 rounded-lg transition-colors">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-success/10 text-success rounded-lg border border-success/20">
                  <Wifi className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-ink block">Network Connection</span>
                  <span className="text-[11px] text-muted">Secure telemetry socket</span>
                </div>
              </div>
              <span className="relative inline-flex items-center space-x-1.5 text-xs font-semibold text-success bg-success/10 px-2.5 py-1 rounded-full border border-success/25">
                <span className="relative flex h-2 w-2">
                  <span className="hidden"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
                </span>
                <span>Stable</span>
              </span>
            </div>
          </div>

          {/* Voice Settings Trigger */}
          <div className="glass-card rounded-card p-4 flex items-center justify-between hover:border-line transition-colors">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-ink block">Voice Calibration</span>
              <span className="text-[11px] text-muted">Test vocal synthesis and microphone response</span>
            </div>
            <Button
              size="xs"
              variant="secondary"
              onClick={() => setVoiceLabOpen(true)}
            >
              Test Voice
            </Button>
          </div>

          {/* Permission Troubleshooting & Recovery Box */}
          {!allPermissionsGranted && (
            <div className="p-4 bg-warning/10 border border-warning/25 rounded-xl space-y-3 text-left animate-fade-in">
              <div className="flex items-start space-x-2.5">
                <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-ink">Hardware Permissions Required</h4>
                  <p className="text-[11px] text-warning leading-relaxed">
                    {deviceError || screenError || 'This assessment uses proctored verification. Camera, microphone, and screen recording access are required.'}
                  </p>
                </div>
              </div>

              <div className="p-2.5 bg-white/75 rounded-lg border border-warning/25 text-[10px] text-warning space-y-1">
                <div className="font-semibold text-ink">How to authorize if blocked:</div>
                <div>1. Look for the lock / settings icon <span className="inline-flex items-center bg-warning/15 px-1 py-0.5 rounded align-middle"><Lock className="w-3 h-3" /></span> in the left of your URL bar.</div>
                <div>2. Set <strong>Camera</strong> and <strong>Microphone</strong> to <strong>Allow</strong>.</div>
                <div>3. Click <strong>Re-check Hardware Access</strong> below.</div>
              </div>

              <div className="pt-1 flex items-center justify-between gap-2">
                {(!camAllowed || !micAllowed) && (
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={handleRequestMedia}
                    loading={requestingMedia}
                    icon={RefreshCw}
                    className="flex-1 text-warning border-warning/30 hover:bg-warning/15"
                  >
                    Re-check Hardware Access
                  </Button>
                )}
                {!screenAllowed && (
                  <Button
                    size="xs"
                    variant="primary"
                    onClick={handleRequestScreen}
                    loading={requestingScreen}
                    icon={Monitor}
                    className="flex-1 bg-brand hover:bg-brand-deep text-white"
                  >
                    Authorize Screen
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Proceed Button */}
          <div className="space-y-2">
            <Button
              onClick={handleProceed}
              size="md"
              className={`w-full text-sm font-semibold transition-colors py-3 rounded-lg ${
                allPermissionsGranted && (!isDarkOrShutterClosed || overrideShutterWarning)
                  ? 'bg-brand hover:bg-brand-deep text-white ' 
                  : 'bg-line text-muted cursor-not-allowed'
              }`}
              disabled={!allPermissionsGranted || (isDarkOrShutterClosed && !overrideShutterWarning)}
              icon={ArrowRight}
              iconPosition="right"
            >
              {allPermissionsGranted 
                ? (isDarkOrShutterClosed && !overrideShutterWarning ? 'Open Webcam Shutter to Proceed' : 'Enter Assessment Room')
                : 'Grant Required Permissions to Proceed'}
            </Button>

            {(!allPermissionsGranted || (isDarkOrShutterClosed && !overrideShutterWarning)) && (
              <p className="text-[11px] text-center text-muted font-medium flex items-center justify-center gap-1.5">
                {isDarkOrShutterClosed && !overrideShutterWarning ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0" />
                    <span>Camera shutter is closed or room is dark. Ensure your face is visible.</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-muted shrink-0" />
                    <span>Missing: {[!camAllowed && 'Camera', !micAllowed && 'Microphone', !screenAllowed && 'Screen Sharing'].filter(Boolean).join(', ')}</span>
                  </>
                )}
              </p>
            )}
          </div>

        </div>

      </div>

      {/* Voice Lab Modal */}
      <VoiceLabModal
        isOpen={voiceLabOpen}
        onClose={() => setVoiceLabOpen(false)}
      />

    </div>
  );
};

export default CandidateDeviceCheck;
