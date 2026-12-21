import React, { useEffect, useRef, useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  Send,
  HelpCircle,
  Play,
  RefreshCw,
  Award,
  Wrench,
  Camera,
  Video,
  VideoOff,
  Upload,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCw,
  PhoneCall,
  PhoneOff,
  AudioLines,
  ShieldAlert,
  Maximize2,
  Minimize2,
  X,
  Globe,
  ChevronDown,
  MessageSquare
} from 'lucide-react';
import {
  geminiService,
  SkillCoachAssessment,
  SkillQuizQuestion,
  SkillVideoGuideResult
} from '../services/geminiService';
import { ALL_SUPPORTED_LANGUAGES } from '../services/localizationService';
import { hapticService } from '../services/hapticService';

export interface PersonalSkillCoachProps {
  initialTrade?: string;
  workerName?: string;
  onNavigateToBooking?: (category: string) => void;
  initialFullscreen?: boolean;
  onCloseFullscreen?: () => void;
}

interface UnifiedCoachMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  channel: 'voice' | 'video' | 'chat';
  image?: string;
  time: string;
}

const WAVEFORM_WEIGHTS = [
  0.18, 0.25, 0.34, 0.26, 0.48, 0.62, 0.50, 0.72, 0.88, 0.64,
  0.78, 0.96, 0.82, 0.58, 0.90, 0.74, 0.52, 0.86, 0.94, 0.66,
  0.80, 0.58, 0.90, 0.72, 0.48, 0.74, 0.60, 0.44, 0.56, 0.36,
  0.42, 0.28, 0.22, 0.16
];

const TRADE_OPTIONS = [
  { id: 'plumbing', label: 'Plumbing & Pipeline' },
  { id: 'electrical', label: 'Electrical & Wiring' },
  { id: 'carpentry', label: 'Carpentry & Woodwork' },
  { id: 'ac_repair', label: 'AC & Refrigeration' },
  { id: 'appliance', label: 'Appliance & RO Repair' },
  { id: 'masonry', label: 'Masonry & Tile Flooring' },
  { id: 'tailoring', label: 'Tailoring & Apparel' },
  { id: 'painting', label: 'Waterproof Painting' },
  { id: 'cleaning', label: 'Deep Sanitization' }
];

const SAMPLE_JUDGES_PROFILES = [
  {
    label: 'Ramesh (Plumber - 2 yrs)',
    trade: 'plumbing',
    experience: '1-3 years',
    goals: 'CPVC pipe welding, bathroom pressure fittings, and water hammer suppression',
    portfolio: 'Basic PVC drain fitting and tap washer replacements'
  },
  {
    label: 'Mohd. Arif (Electrician - 4 yrs)',
    trade: 'electrical',
    experience: '3-5 years',
    goals: 'Solar inverter wiring, digital clamp meter diagnostics, and 3-phase MCB balancing',
    portfolio: 'Home single-phase switchboard rewiring'
  },
  {
    label: 'Sunita (Tailor & Apparel - 1 yr)',
    trade: 'tailoring',
    experience: 'Beginner (<1 yr)',
    goals: 'Industrial overlock machine operations, designer blouse cutting, and boutique measurements',
    portfolio: 'Basic hand stitching and school uniform alterations'
  },
  {
    label: 'Jagdish (Carpenter - 5 yrs)',
    trade: 'carpentry',
    experience: '5+ years',
    goals: 'Modular kitchen hydraulic soft-close hinges, termite barrier treatments, and CAD layout reading',
    portfolio: 'Plywood bed and door frames'
  }
];

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const PersonalSkillCoachModule: React.FC<PersonalSkillCoachProps> = ({
  initialTrade = 'plumbing',
  workerName = 'Artisan',
  initialFullscreen = false,
  onCloseFullscreen
}) => {
  // Primary Workspace Tab & Fullscreen AI Call Native toggle
  const [coachTab, setCoachTab] = useState<'call_chat' | 'roadmap' | 'quiz'>('call_chat');
  const [isFullscreenCall, setIsFullscreenCall] = useState<boolean>(initialFullscreen);

  // Trade & Language State
  const [trade, setTrade] = useState<string>(initialTrade);
  const [experience, setExperience] = useState<string>('1-3 years');
  const [learningGoals, setLearningGoals] = useState<string>(
    'Learn modern CPVC fittings and pressure leak diagnostics'
  );
  const [preferredLanguage, setPreferredLanguage] = useState<string>('Hinglish');
  const [availableTime, setAvailableTime] = useState<string>('4 hours/week');
  const [portfolioDescription, setPortfolioDescription] = useState<string>(
    'Residential repair work in local neighborhoods'
  );
  const [portfolioImage, setPortfolioImage] = useState<string | null>(null);
  const [portfolioMimeType, setPortfolioMimeType] = useState<string>('image/jpeg');

  // Assessment Execution State
  const [isAssessing, setIsAssessing] = useState<boolean>(false);
  const [assessmentResult, setAssessmentResult] = useState<SkillCoachAssessment | null>(null);
  const [assessmentStatus, setAssessmentStatus] = useState<string>('');
  const [processingTimeMs, setProcessingTimeMs] = useState<number>(0);

  // Unified Call + Chat Conversation State (Voice transcripts + Typed chat + Photos in ONE stream)
  const [messages, setMessages] = useState<UnifiedCoachMessage[]>([
    {
      id: 'welcome-ustad',
      role: 'model',
      channel: 'chat',
      time: formatTimeNow(),
      text: `Namaste ${workerName}! Main aapka Saarthi Ustad Ji hoon. Upari Voice/Video Call dabakar seedha phone call jaise baat karein, ya neeche type karke / photo bhejkar apna ${initialTrade} ka sawal poochhein!`
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatAttachment, setChatAttachment] = useState<{ dataUrl: string; mimeType: string } | null>(null);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Shared Camera Click Viewfinder Modal (Portfolio or Ustad Call/Chat)
  const [viewfinderTarget, setViewfinderTarget] = useState<'portfolio' | 'ustad' | null>(null);
  const [viewfinderFacing, setViewfinderFacing] = useState<'environment' | 'user'>('environment');
  const [viewfinderError, setViewfinderError] = useState<string | null>(null);
  const viewfinderVideoRef = useRef<HTMLVideoElement | null>(null);
  const viewfinderStreamRef = useRef<MediaStream | null>(null);
  const portfolioCameraFallbackRef = useRef<HTMLInputElement | null>(null);
  const ustadCameraFallbackRef = useRef<HTMLInputElement | null>(null);
  const ustadUploadInputRef = useRef<HTMLInputElement | null>(null);

  // Live Camera & Structured Visual Inspection State
  const callStudioRef = useRef<HTMLDivElement | null>(null);
  const videoCallFeedRef = useRef<HTMLVideoElement | null>(null);
  const videoCallStreamRef = useRef<MediaStream | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [isVideoCallActive, setIsVideoCallActive] = useState<boolean>(false);
  const [videoCallSeconds, setVideoCallSeconds] = useState<number>(0);
  const [videoCallFacing, setVideoCallFacing] = useState<'environment' | 'user'>('environment');
  const [videoCallError, setVideoCallError] = useState<string | null>(null);
  const [videoCallMode, setVideoCallMode] = useState<
    'live_step_guide' | 'safety_check' | 'quality_inspection'
  >('live_step_guide');
  const [videoCallSnapshot, setVideoCallSnapshot] = useState<string | null>(null);
  const [isAnalyzingVideo, setIsAnalyzingVideo] = useState<boolean>(false);
  const [videoGuideResult, setVideoGuideResult] = useState<SkillVideoGuideResult | null>(null);
  const [videoGuideMs, setVideoGuideMs] = useState<number>(0);
  const [autoCoachEnabled, setAutoCoachEnabled] = useState<boolean>(false);
  const [voiceReadoutEnabled, setVoiceReadoutEnabled] = useState<boolean>(true);

  // Native Full-Duplex Gemini Live Call + Hands-Free Voice Fallback State
  const [isNativeCallConnecting, setIsNativeCallConnecting] = useState<boolean>(false);
  const [isNativeCallActive, setIsNativeCallActive] = useState<boolean>(false);
  const [isHandsFreeActive, setIsHandsFreeActive] = useState<boolean>(false);
  const [isNativeMicMuted, setIsNativeMicMuted] = useState<boolean>(false);
  const [isNativeSpeakerMuted, setIsNativeSpeakerMuted] = useState<boolean>(false);
  const [isUstadSpeakingLive, setIsUstadSpeakingLive] = useState<boolean>(false);
  const [nativeVoiceLevel, setNativeVoiceLevel] = useState<number>(0);
  const [waveTick, setWaveTick] = useState<number>(0);
  const [nativeCallNotice, setNativeCallNotice] = useState<string | null>(null);

  const liveSessionRef = useRef<any>(null);
  const liveConnectTokenRef = useRef<number>(0);
  const liveInputCtxRef = useRef<AudioContext | null>(null);
  const liveOutputCtxRef = useRef<AudioContext | null>(null);
  const liveOutputGainRef = useRef<GainNode | null>(null);
  const liveMicStreamRef = useRef<MediaStream | null>(null);
  const liveProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const liveAnalyserRef = useRef<AnalyserNode | null>(null);
  const liveRafRef = useRef<number | null>(null);
  const liveAudioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const liveNextStartTimeRef = useRef<number>(0);
  const liveVideoIvRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const liveConnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechRecRef = useRef<any>(null);
  const handsFreeRetryRef = useRef<number>(0);

  const isNativeCallActiveRef = useRef<boolean>(false);
  const isHandsFreeActiveRef = useRef<boolean>(false);
  const isNativeMicMutedRef = useRef<boolean>(false);
  const isNativeSpeakerMutedRef = useRef<boolean>(false);
  const isVideoCallActiveRef = useRef<boolean>(false);
  const tradeRef = useRef<string>(trade);
  const preferredLanguageRef = useRef<string>(preferredLanguage);
  const messagesRef = useRef<UnifiedCoachMessage[]>(messages);

  // Interactive Quiz State
  const [quizDifficulty, setQuizDifficulty] = useState<string>('intermediate');
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState<boolean>(false);
  const [quizQuestions, setQuizQuestions] = useState<SkillQuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  const currentLangMeta =
    ALL_SUPPORTED_LANGUAGES.find((l) => l.id === preferredLanguage) ||
    ALL_SUPPORTED_LANGUAGES.find((l) => l.id === 'Hinglish') ||
    ALL_SUPPORTED_LANGUAGES[0];
  const speechBcp47 = currentLangMeta?.bcp47 || 'hi-IN';

  useEffect(() => {
    isNativeCallActiveRef.current = isNativeCallActive;
  }, [isNativeCallActive]);

  useEffect(() => {
    isHandsFreeActiveRef.current = isHandsFreeActive;
  }, [isHandsFreeActive]);

  useEffect(() => {
    isNativeMicMutedRef.current = isNativeMicMuted;
    if (liveMicStreamRef.current) {
      liveMicStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = !isNativeMicMuted;
      });
    }
  }, [isNativeMicMuted]);

  useEffect(() => {
    isNativeSpeakerMutedRef.current = isNativeSpeakerMuted;
    if (liveOutputGainRef.current) {
      liveOutputGainRef.current.gain.value = isNativeSpeakerMuted ? 0 : 1;
    }
    if (isNativeSpeakerMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  }, [isNativeSpeakerMuted]);

  useEffect(() => {
    isVideoCallActiveRef.current = isVideoCallActive;
  }, [isVideoCallActive]);

  useEffect(() => {
    tradeRef.current = trade;
    preferredLanguageRef.current = preferredLanguage;
    if (liveSessionRef.current?.isConnected?.() && liveSessionRef.current?.sendContext) {
      liveSessionRef.current.sendContext({
        trade,
        language: preferredLanguage,
        workerName
      });
    }
  }, [trade, preferredLanguage, workerName]);

  useEffect(() => {
    messagesRef.current = messages;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isChatLoading, isUstadSpeakingLive]);

  // Waveform animation clock when call or speaking is active
  useEffect(() => {
    if (
      !isNativeCallActive &&
      !isNativeCallConnecting &&
      !isHandsFreeActive &&
      !isUstadSpeakingLive &&
      !isChatLoading
    ) {
      return;
    }
    const iv = setInterval(() => setWaveTick((t) => (t + 1) % 1000), 110);
    return () => clearInterval(iv);
  }, [isNativeCallActive, isNativeCallConnecting, isHandsFreeActive, isUstadSpeakingLive, isChatLoading]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupAllCallAudio();
      if (viewfinderStreamRef.current) {
        viewfinderStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (videoCallStreamRef.current) {
        videoCallStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch {}
    };
  }, []);

  // Live Call Timer
  useEffect(() => {
    if (!isVideoCallActive && !isNativeCallActive && !isHandsFreeActive) return;
    const iv = setInterval(() => {
      setVideoCallSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(iv);
  }, [isVideoCallActive, isNativeCallActive, isHandsFreeActive]);

  // Attach live Video Call stream once <video> mounts
  useEffect(() => {
    if (isVideoCallActive && videoCallFeedRef.current && videoCallStreamRef.current) {
      videoCallFeedRef.current.srcObject = videoCallStreamRef.current;
      videoCallFeedRef.current.play().catch(() => {});
    }
  }, [isVideoCallActive]);

  // Auto-Coach periodic structured inspection every 9s when enabled
  useEffect(() => {
    if (!isVideoCallActive || !autoCoachEnabled) return;
    const iv = setInterval(() => {
      if (!isAnalyzingVideo) {
        handleAnalyzeLiveVideoFrame();
      }
    }, 9000);
    return () => clearInterval(iv);
  }, [isVideoCallActive, autoCoachEnabled, isAnalyzingVideo, trade, preferredLanguage, videoCallMode]);

  const formatCallTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const speakGuidanceText = (text: string) => {
    if (
      isNativeSpeakerMutedRef.current ||
      !voiceReadoutEnabled ||
      !text ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = speechBcp47;
      utter.rate = 0.98;
      utter.onstart = () => setIsUstadSpeakingLive(true);
      utter.onend = () => setIsUstadSpeakingLive(false);
      utter.onerror = () => setIsUstadSpeakingLive(false);
      window.speechSynthesis.speak(utter);
    } catch {}
  };

  const appendUnifiedMessage = (
    role: 'user' | 'model',
    text: string,
    channel: 'voice' | 'video' | 'chat' = 'chat',
    options?: { mergeLastVoice?: boolean; image?: string }
  ) => {
    if (!text || !text.trim()) return;
    const clean = text.trim();
    const nowTime = formatTimeNow();

    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (
        options?.mergeLastVoice &&
        last &&
        last.role === role &&
        last.channel === channel &&
        last.text.length < 420 &&
        !last.image
      ) {
        const merged = `${last.text}${text}`
          .replace(/\s{2,}/g, ' ')
          .replace(/\s+([?.!,;:])/g, '$1')
          .trim();
        return [...prev.slice(0, -1), { ...last, text: merged, time: nowTime }];
      }
      return [
        ...prev.slice(-39),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role,
          text: clean,
          channel,
          image: options?.image,
          time: nowTime
        }
      ];
    });
  };

  // Shared Viewfinder Modal to Click Photo
  const openCameraViewfinder = async (
    target: 'portfolio' | 'ustad',
    facing: 'environment' | 'user' = viewfinderFacing
  ) => {
    setViewfinderError(null);
    setViewfinderTarget(target);
    if (viewfinderStreamRef.current) {
      viewfinderStreamRef.current.getTracks().forEach((t) => t.stop());
      viewfinderStreamRef.current = null;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setViewfinderError(
        'Live camera preview is not supported here. Use Device Camera Capture or Upload Photo below.'
      );
      return;
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      viewfinderStreamRef.current = mediaStream;
      setTimeout(() => {
        if (viewfinderVideoRef.current) {
          viewfinderVideoRef.current.srcObject = mediaStream;
          viewfinderVideoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch (err: any) {
      setViewfinderError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission denied. Allow camera access or use Device Camera / Upload below.'
          : 'Camera unavailable or busy. Use Device Camera Capture or Upload Photo below.'
      );
    }
  };

  const closeCameraViewfinder = () => {
    if (viewfinderStreamRef.current) {
      viewfinderStreamRef.current.getTracks().forEach((t) => t.stop());
      viewfinderStreamRef.current = null;
    }
    setViewfinderTarget(null);
    setViewfinderError(null);
  };

  const captureFromViewfinder = () => {
    if (!viewfinderVideoRef.current || !viewfinderTarget) return;
    const video = viewfinderVideoRef.current;
    const rawW = video.videoWidth || 640;
    const rawH = video.videoHeight || 480;
    const targetW = Math.min(800, rawW);
    const targetH = Math.round((rawH / rawW) * targetW);
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);

    if (viewfinderTarget === 'portfolio') {
      setPortfolioImage(dataUrl);
      setPortfolioMimeType('image/jpeg');
    } else {
      setChatAttachment({ dataUrl, mimeType: 'image/jpeg' });
      setVideoCallSnapshot(dataUrl);
      setChatError(null);
    }
    hapticService.tap();
    closeCameraViewfinder();
  };

  const downsamplePcmTo16kBase64 = (input: Float32Array, sampleRate: number): string => {
    const targetRate = 16000;
    let samples = input;
    if (sampleRate && Math.abs(sampleRate - targetRate) >= 100) {
      const ratio = sampleRate / targetRate;
      const newLen = Math.max(1, Math.round(input.length / ratio));
      const resampled = new Float32Array(newLen);
      for (let i = 0; i < newLen; i++) {
        const idx = i * ratio;
        const lo = Math.floor(idx);
        const hi = Math.min(input.length - 1, lo + 1);
        const frac = idx - lo;
        resampled[i] = input[lo] * (1 - frac) + input[hi] * frac;
      }
      samples = resampled;
    }
    const int16 = new Int16Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
      const clamped = Math.max(-1, Math.min(1, samples[i]));
      int16[i] = clamped < 0 ? clamped * 32768 : clamped * 32767;
    }
    const bytes = new Uint8Array(int16.buffer);
    let binary = '';
    const chunk = 8192;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + chunk, bytes.length)));
    }
    return btoa(binary);
  };

  const cleanupAllCallAudio = () => {
    liveConnectTokenRef.current += 1;
    if (liveConnectTimerRef.current) {
      clearTimeout(liveConnectTimerRef.current);
      liveConnectTimerRef.current = null;
    }
    if (liveVideoIvRef.current) {
      clearInterval(liveVideoIvRef.current);
      liveVideoIvRef.current = null;
    }
    if (liveRafRef.current) {
      cancelAnimationFrame(liveRafRef.current);
      liveRafRef.current = null;
    }
    try {
      speechRecRef.current?.stop?.();
    } catch {}
    speechRecRef.current = null;

    try {
      liveProcessorRef.current?.disconnect();
    } catch {}
    liveProcessorRef.current = null;
    try {
      liveSessionRef.current?.close?.();
    } catch {}
    liveSessionRef.current = null;

    liveAudioSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {}
    });
    liveAudioSourcesRef.current.clear();
    liveNextStartTimeRef.current = 0;

    if (liveMicStreamRef.current) {
      liveMicStreamRef.current.getTracks().forEach((t) => t.stop());
      liveMicStreamRef.current = null;
    }
    try {
      if (liveInputCtxRef.current && liveInputCtxRef.current.state !== 'closed') {
        liveInputCtxRef.current.close();
      }
    } catch {}
    liveInputCtxRef.current = null;
    try {
      if (liveOutputCtxRef.current && liveOutputCtxRef.current.state !== 'closed') {
        liveOutputCtxRef.current.close();
      }
    } catch {}
    liveOutputCtxRef.current = null;
    liveOutputGainRef.current = null;
    liveAnalyserRef.current = null;

    isNativeCallActiveRef.current = false;
    isHandsFreeActiveRef.current = false;
    setIsNativeCallConnecting(false);
    setIsNativeCallActive(false);
    setIsHandsFreeActive(false);
    setIsUstadSpeakingLive(false);
    setNativeVoiceLevel(0);
  };

  // Core AI Chat / Turn execution (works standalone OR as seamless fallback during Hands-Free Talk)
  const submitUstadChatTurn = async (
    rawText: string,
    attachment: { dataUrl: string; mimeType: string } | null = null,
    channel: 'voice' | 'chat' = 'chat'
  ) => {
    const promptMsg =
      rawText.trim() ||
      (attachment
        ? 'Ustad Ji, please inspect this work photo and guide me step-by-step on how to do it properly.'
        : '');
    if (!promptMsg) return;

    setChatError(null);
    appendUnifiedMessage('user', promptMsg, channel, { image: attachment?.dataUrl });

    // If Native Live Call WebSocket is actively connected, route chat + optional photo straight into the live call!
    if (isNativeCallActiveRef.current && liveSessionRef.current?.isConnected?.()) {
      setIsChatLoading(true);
      try {
        if (attachment?.dataUrl) {
          const rawB64 = attachment.dataUrl.includes(',')
            ? attachment.dataUrl.split(',')[1]
            : attachment.dataUrl;
          if (rawB64) {
            liveSessionRef.current.sendRealtimeInput({
              video: { data: rawB64, mimeType: attachment.mimeType || 'image/jpeg' }
            });
          }
        }
        const sent = liveSessionRef.current.sendClientText(
          attachment?.dataUrl
            ? `[Worker shared a work photo and typed]: ${promptMsg}`
            : promptMsg
        );
        if (sent) {
          hapticService.tap();
          // Live API will stream audio + outputTranscription back into onmessage
          setTimeout(() => setIsChatLoading(false), 600);
          return;
        }
      } catch {
        // Fall through to HTTP chat if WS send fails
      }
    }

    setIsChatLoading(true);
    try {
      const historyForApi = messagesRef.current.slice(-8).map((m) => ({
        role: m.role,
        text: m.text
      }));
      const res = await geminiService.chatWithSkillMentor({
        trade: tradeRef.current,
        message: promptMsg,
        conversationHistory: historyForApi,
        language: preferredLanguageRef.current,
        imageBase64: attachment?.dataUrl,
        mimeType: attachment?.mimeType
      });

      if (res && res.success && res.reply) {
        appendUnifiedMessage('model', res.reply, channel);
        if (channel === 'voice' || isHandsFreeActiveRef.current || voiceReadoutEnabled) {
          speakGuidanceText(res.reply);
        }
      } else {
        setChatError(res?.error || 'Ustad Ji could not respond right now. Please try again.');
      }
    } catch (err: any) {
      setChatError(err?.message || 'Unable to contact Ustad Ji AI.');
    } finally {
      setIsChatLoading(false);
    }
  };

  // Hands-Free Talk & Chat Mode (Browser SpeechRecognition + Gemini Skill Mentor + Spoken Reply)
  const startHandsFreeUstadCall = (reasonNotice?: string) => {
    cleanupAllCallAudio();
    if (typeof window === 'undefined') return;

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setNativeCallNotice(
        reasonNotice ||
          'Browser live mic speech recognition is unavailable here. You can still type or attach photos below to chat with Ustad Ji.'
      );
      return;
    }

    setIsHandsFreeActive(true);
    isHandsFreeActiveRef.current = true;
    setIsNativeMicMuted(false);
    isNativeMicMutedRef.current = false;
    setVideoCallSeconds(0);
    setNativeCallNotice(
      reasonNotice || 'Hands-Free Call active — speak anytime or type in the chat bar below.'
    );
    handsFreeRetryRef.current = 0;

    const launchRecognizer = () => {
      if (!isHandsFreeActiveRef.current || isNativeMicMutedRef.current) return;
      try {
        const rec = new SpeechRec();
        rec.lang = speechBcp47;
        rec.continuous = false;
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        speechRecRef.current = rec;

        rec.onresult = async (ev: any) => {
          const transcript = ev?.results?.[0]?.[0]?.transcript || '';
          if (transcript.trim()) {
            handsFreeRetryRef.current = 0;
            const liveSnap = isVideoCallActiveRef.current
              ? (() => {
                  const dataUrl = captureVideoCallFrameDataUrl();
                  return dataUrl ? { dataUrl, mimeType: 'image/jpeg' } : null;
                })()
              : null;
            await submitUstadChatTurn(transcript.trim(), liveSnap, 'voice');
          }
        };
        rec.onerror = (err: any) => {
          if (err?.error === 'not-allowed' || err?.error === 'service-not-allowed') {
            setIsHandsFreeActive(false);
            isHandsFreeActiveRef.current = false;
            setNativeCallNotice('Microphone permission denied. Allow mic access or type below.');
          }
        };
        rec.onend = () => {
          if (isHandsFreeActiveRef.current && !isNativeMicMutedRef.current) {
            handsFreeRetryRef.current += 1;
            const delay = handsFreeRetryRef.current > 4 ? 1200 : 350;
            setTimeout(() => {
              if (isHandsFreeActiveRef.current && !isNativeMicMutedRef.current) {
                launchRecognizer();
              }
            }, delay);
          }
        };
        rec.start();
      } catch {
        setIsHandsFreeActive(false);
        isHandsFreeActiveRef.current = false;
      }
    };

    launchRecognizer();
  };

  // Native Full-Duplex Gemini Live Call (Audio + Optional Live Video + Unified Chat)
  const startNativeUstadCall = async (withCamera = false) => {
    cleanupAllCallAudio();
    const myToken = liveConnectTokenRef.current;

    setVideoCallError(null);
    setNativeCallNotice(null);
    setIsNativeCallConnecting(true);
    setIsNativeMicMuted(false);
    isNativeMicMutedRef.current = false;
    if (!isVideoCallActiveRef.current) {
      setVideoCallSeconds(0);
    }

    if (withCamera && !isVideoCallActiveRef.current) {
      await startVideoCall(videoCallFacing, false);
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setIsNativeCallConnecting(false);
      startHandsFreeUstadCall('Live Audio stream unavailable — Hands-Free Talk & Chat enabled.');
      return;
    }

    try {
      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      if (liveConnectTokenRef.current !== myToken) {
        micStream.getTracks().forEach((t) => t.stop());
        return;
      }
      liveMicStreamRef.current = micStream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const inCtx = new AudioCtx({ sampleRate: 16000 });
      const outCtx = new AudioCtx({ sampleRate: 24000 });
      liveInputCtxRef.current = inCtx;
      liveOutputCtxRef.current = outCtx;
      await inCtx.resume().catch(() => {});
      await outCtx.resume().catch(() => {});

      const gain = outCtx.createGain();
      gain.gain.value = isNativeSpeakerMutedRef.current ? 0 : 1;
      gain.connect(outCtx.destination);
      liveOutputGainRef.current = gain;

      const analyser = inCtx.createAnalyser();
      analyser.fftSize = 256;
      liveAnalyserRef.current = analyser;
      const freqBuf = new Uint8Array(analyser.frequencyBinCount);
      const updateMeter = () => {
        if (!liveAnalyserRef.current) return;
        liveAnalyserRef.current.getByteTimeDomainData(freqBuf);
        let sumSq = 0;
        for (let i = 0; i < freqBuf.length; i++) {
          const n = (freqBuf[i] - 128) / 128;
          sumSq += n * n;
        }
        const rms = Math.sqrt(sumSq / freqBuf.length);
        setNativeVoiceLevel(
          isNativeMicMutedRef.current ? 0 : Math.min(100, Math.round(rms * 340))
        );
        liveRafRef.current = requestAnimationFrame(updateMeter);
      };
      liveRafRef.current = requestAnimationFrame(updateMeter);

      liveConnectTimerRef.current = setTimeout(() => {
        liveConnectTimerRef.current = null;
        if (!isNativeCallActiveRef.current && liveConnectTokenRef.current === myToken) {
          startHandsFreeUstadCall(
            'Switched to Hands-Free Voice & Chat call — speak or type below anytime.'
          );
        }
      }, 9000);

      const session = await geminiService.connectLiveVoice(
        {
          onopen: () => {
            if (liveConnectTokenRef.current !== myToken) return;
            if (liveConnectTimerRef.current) {
              clearTimeout(liveConnectTimerRef.current);
              liveConnectTimerRef.current = null;
            }
            setIsNativeCallConnecting(false);
            setIsNativeCallActive(true);
            isNativeCallActiveRef.current = true;
            setNativeCallNotice(null);
            hapticService.bookingSuccess();

            if (!liveInputCtxRef.current || !liveMicStreamRef.current) return;
            const source = liveInputCtxRef.current.createMediaStreamSource(
              liveMicStreamRef.current
            );
            source.connect(analyser);

            const processor = liveInputCtxRef.current.createScriptProcessor(4096, 1, 1);
            liveProcessorRef.current = processor;
            const actualRate = liveInputCtxRef.current.sampleRate || 16000;
            processor.onaudioprocess = (ev) => {
              if (
                isNativeMicMutedRef.current ||
                !liveSessionRef.current?.isConnected?.()
              ) {
                return;
              }
              const pcm = ev.inputBuffer.getChannelData(0);
              const b64 = downsamplePcmTo16kBase64(pcm, actualRate);
              liveSessionRef.current.sendRealtimeInput({
                audio: { data: b64, mimeType: 'audio/pcm;rate=16000' }
              });
            };
            source.connect(processor);
            processor.connect(liveInputCtxRef.current.destination);

            if (liveVideoIvRef.current) clearInterval(liveVideoIvRef.current);
            liveVideoIvRef.current = setInterval(() => {
              if (!isNativeCallActiveRef.current || !isVideoCallActiveRef.current) return;
              const frameData = captureVideoCallFrameDataUrl();
              if (frameData && liveSessionRef.current?.isConnected?.()) {
                const rawB64 = frameData.includes(',') ? frameData.split(',')[1] : frameData;
                if (rawB64) {
                  liveSessionRef.current.sendRealtimeInput({
                    video: { data: rawB64, mimeType: 'image/jpeg' }
                  });
                }
              }
            }, 1200);
          },
          onmessage: async (msg) => {
            if (liveConnectTokenRef.current !== myToken) return;
            const b64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (b64Audio && liveOutputCtxRef.current) {
              setIsUstadSpeakingLive(true);
              setIsChatLoading(false);
              if (liveOutputCtxRef.current.state === 'suspended') {
                await liveOutputCtxRef.current.resume().catch(() => {});
              }
              const rawBin = atob(b64Audio);
              const rawBytes = new Uint8Array(rawBin.length);
              for (let i = 0; i < rawBin.length; i++) rawBytes[i] = rawBin.charCodeAt(i);
              const int16 = new Int16Array(rawBytes.buffer);
              const buf = liveOutputCtxRef.current.createBuffer(1, int16.length, 24000);
              const ch = buf.getChannelData(0);
              for (let i = 0; i < int16.length; i++) ch[i] = int16[i] / 32768.0;

              const src = liveOutputCtxRef.current.createBufferSource();
              src.buffer = buf;
              src.connect(liveOutputGainRef.current || liveOutputCtxRef.current.destination);
              const startAt = Math.max(
                liveNextStartTimeRef.current,
                liveOutputCtxRef.current.currentTime
              );
              src.start(startAt);
              liveNextStartTimeRef.current = startAt + buf.duration;
              liveAudioSourcesRef.current.add(src);
              src.onended = () => {
                liveAudioSourcesRef.current.delete(src);
                if (liveAudioSourcesRef.current.size === 0) {
                  setIsUstadSpeakingLive(false);
                }
              };
            }

            if (msg.serverContent?.interrupted) {
              liveAudioSourcesRef.current.forEach((s) => {
                try {
                  s.stop();
                } catch {}
              });
              liveAudioSourcesRef.current.clear();
              liveNextStartTimeRef.current = 0;
              setIsUstadSpeakingLive(false);
            }

            if (msg.serverContent?.inputTranscription?.text) {
              appendUnifiedMessage(
                'user',
                msg.serverContent.inputTranscription.text,
                isVideoCallActiveRef.current ? 'video' : 'voice',
                { mergeLastVoice: true }
              );
            }
            if (msg.serverContent?.outputTranscription?.text) {
              setIsChatLoading(false);
              appendUnifiedMessage(
                'model',
                msg.serverContent.outputTranscription.text,
                isVideoCallActiveRef.current ? 'video' : 'voice',
                { mergeLastVoice: true }
              );
            }
            if (msg.serverContent?.turnComplete) {
              setIsChatLoading(false);
              if (liveAudioSourcesRef.current.size === 0) {
                setIsUstadSpeakingLive(false);
              }
            }
          },
          onerror: (err) => {
            if (liveConnectTokenRef.current !== myToken) return;
            startHandsFreeUstadCall(
              err?.message ||
                'Switched to Hands-Free Voice & Chat call — speak or type below anytime.'
            );
          },
          onclose: () => {
            if (liveConnectTokenRef.current !== myToken) return;
            if (isNativeCallActiveRef.current) {
              cleanupAllCallAudio();
            }
          }
        },
        {
          persona: 'ustad',
          trade: tradeRef.current,
          language: preferredLanguageRef.current,
          workerName
        }
      );

      if (liveConnectTokenRef.current !== myToken) {
        session.close();
        return;
      }
      liveSessionRef.current = session;
    } catch (err: any) {
      if (err?.name === 'NotAllowedError') {
        cleanupAllCallAudio();
        setNativeCallNotice(
          'Microphone permission denied. Allow mic access to talk on call, or chat below.'
        );
      } else {
        startHandsFreeUstadCall(
          'Hands-Free Voice & Chat mode active — speak or type your question below.'
        );
      }
    }
  };

  // Start / Stop Live Video Camera
  const startVideoCall = async (
    facing: 'environment' | 'user' = videoCallFacing,
    startVoiceToo = false
  ) => {
    setVideoCallError(null);
    if (videoCallStreamRef.current) {
      videoCallStreamRef.current.getTracks().forEach((t) => t.stop());
      videoCallStreamRef.current = null;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setVideoCallError(
        'Live webcam unavailable here. Use Click Photo or Upload Photo to show your work.'
      );
      setIsVideoCallActive(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      videoCallStreamRef.current = stream;
      if (!isNativeCallActiveRef.current && !isHandsFreeActiveRef.current) {
        setVideoCallSeconds(0);
      }
      setVideoCallSnapshot(null);
      setIsVideoCallActive(true);
      isVideoCallActiveRef.current = true;
      hapticService.bookingSuccess();
      setTimeout(() => {
        if (videoCallFeedRef.current) {
          videoCallFeedRef.current.srcObject = stream;
          videoCallFeedRef.current.play().catch(() => {});
        }
      }, 60);
      if (startVoiceToo && !isNativeCallActiveRef.current && !isHandsFreeActiveRef.current) {
        startNativeUstadCall(false);
      }
    } catch (err: any) {
      setVideoCallError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission denied. Use Click Photo or Upload Photo to show work.'
          : 'Could not start camera. Use Click Photo or Upload Photo to share your work.'
      );
      setIsVideoCallActive(false);
      isVideoCallActiveRef.current = false;
    }
  };

  const stopCameraOnly = () => {
    setAutoCoachEnabled(false);
    setIsVideoCallActive(false);
    isVideoCallActiveRef.current = false;
    if (videoCallStreamRef.current) {
      videoCallStreamRef.current.getTracks().forEach((t) => t.stop());
      videoCallStreamRef.current = null;
    }
  };

  const endEntireCall = () => {
    stopCameraOnly();
    cleanupAllCallAudio();
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {}
  };

  const flipVideoCallCamera = () => {
    const next = videoCallFacing === 'environment' ? 'user' : 'environment';
    setVideoCallFacing(next);
    if (isVideoCallActive) {
      startVideoCall(next, false);
    }
  };

  const captureVideoCallFrameDataUrl = (): string | null => {
    if (isVideoCallActive && videoCallFeedRef.current && videoCallFeedRef.current.videoWidth > 0) {
      const v = videoCallFeedRef.current;
      const rawW = v.videoWidth || 640;
      const rawH = v.videoHeight || 480;
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(640, rawW);
      canvas.height = Math.round((rawH / rawW) * canvas.width);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', 0.74);
      }
    }
    return videoCallSnapshot;
  };

  const handleAnalyzeLiveVideoFrame = async (customQuestion?: string, overrideFrame?: string) => {
    const frameData = overrideFrame || captureVideoCallFrameDataUrl();
    if (!frameData) {
      setVideoCallError('Start Video Camera or click/upload a work photo first.');
      return;
    }
    setVideoCallSnapshot(frameData);
    setVideoCallError(null);
    setIsAnalyzingVideo(true);

    const askedText = (customQuestion || '').trim();
    try {
      const res = await geminiService.getSkillVideoGuide({
        trade,
        imageBase64: frameData,
        mimeType: 'image/jpeg',
        question: askedText || undefined,
        language: preferredLanguage,
        mode: videoCallMode,
        conversationHistory: messagesRef.current.slice(-4).map((m) => ({
          role: m.role,
          text: m.text
        }))
      });

      if (res.success && res.guide) {
        setVideoGuideResult(res.guide);
        setVideoGuideMs(res.processingTimeMs || 0);
        if (res.guide.spokenGuidance) {
          appendUnifiedMessage('model', res.guide.spokenGuidance, 'video');
          if (!isNativeCallActiveRef.current) {
            speakGuidanceText(res.guide.spokenGuidance);
          }
        }
        hapticService.tap();
      } else {
        setVideoCallError(res.error || 'Could not inspect live work frame.');
      }
    } catch (err: any) {
      setVideoCallError(err?.message || 'Unable to reach AI Video Coach.');
    } finally {
      setIsAnalyzingVideo(false);
    }
  };

  const handleUstadPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const mime = file.type || 'image/jpeg';
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setChatAttachment({ dataUrl, mimeType: mime });
      setVideoCallSnapshot(dataUrl);
      setChatError(null);
    };
    reader.readAsDataURL(file);
  };

  const handlePortfolioPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPortfolioMimeType(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      setPortfolioImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSendChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!chatInput.trim() && !chatAttachment) || isChatLoading) return;
    const textToSend = chatInput.trim();
    const attached = chatAttachment;
    setChatInput('');
    setChatAttachment(null);
    await submitUstadChatTurn(textToSend, attached, isNativeCallActive ? 'voice' : 'chat');
  };

  const handleToggleOrb = () => {
    if (isNativeCallActive || isHandsFreeActive) {
      setIsNativeMicMuted((m) => !m);
    } else if (!isNativeCallConnecting) {
      startNativeUstadCall(false);
    }
  };

  const handleRunAssessment = async () => {
    setIsAssessing(true);
    try {
      const response = await geminiService.assessWorkerSkill({
        trade,
        experience,
        learningGoals,
        preferredLanguage,
        availableTimePerWeek: availableTime,
        portfolioDescription,
        imageBase64: portfolioImage || undefined,
        mimeType: portfolioImage ? portfolioMimeType : undefined
      });
      if (response && response.assessment) {
        setAssessmentResult(response.assessment);
        setAssessmentStatus(response.status);
        setProcessingTimeMs(response.processingTimeMs);
        hapticService.bookingSuccess();
      }
    } catch (e) {
      console.warn('Skill Assessment error:', e);
    } finally {
      setIsAssessing(false);
    }
  };

  const handleSelectSampleProfile = (sample: (typeof SAMPLE_JUDGES_PROFILES)[0]) => {
    setTrade(sample.trade);
    setExperience(sample.experience);
    setLearningGoals(sample.goals);
    setPortfolioDescription(sample.portfolio);
  };

  const handleGenerateQuiz = async () => {
    setIsGeneratingQuiz(true);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    try {
      const res = await geminiService.getSkillQuiz({
        trade,
        difficulty: quizDifficulty,
        topic: 'practical_safety'
      });
      if (res && res.quiz && res.quiz.questions) {
        setQuizQuestions(res.quiz.questions);
      }
    } catch (err) {
      console.warn('Generate Quiz Error:', err);
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    quizQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score++;
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);
    hapticService.bookingSuccess();
  };

  const isAnyCallActive = isNativeCallActive || isHandsFreeActive || isVideoCallActive;
  const statusChipLabel = isNativeCallConnecting
    ? 'Connecting Ustad Ji...'
    : isUstadSpeakingLive
    ? 'Ustad Ji is speaking...'
    : isNativeCallActive && !isNativeMicMuted
    ? 'Live Voice Call · Speak naturally'
    : isHandsFreeActive && !isNativeMicMuted
    ? 'Hands-Free Call · Listening'
    : isAnyCallActive && isNativeMicMuted
    ? 'Mic Muted · Type or unmute'
    : isVideoCallActive
    ? 'Camera Active · Show work or call'
    : 'Ready · Tap Call, Mic, or chat below';

  const quickTradePrompts = [
    `Step-by-step ${trade} repair checklist`,
    `Safety precautions before starting ${trade} work`,
    `Fair 0%-commission customer rate in INR`
  ];

  return (
    <div
      ref={callStudioRef}
      className={
        isFullscreenCall
          ? 'fixed inset-0 z-[150] bg-[#F4F7FC] text-slate-900 overflow-y-auto animate-in fade-in duration-200'
          : 'space-y-4 animate-in fade-in duration-300 rounded-[1.75rem] p-3 sm:p-5 bg-[#F4F7FC] bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.16),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(251,146,60,0.12),transparent_42%)] border border-slate-200/80'
      }
    >
      {isFullscreenCall && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-sky-200/45 blur-3xl" />
          <div className="absolute -bottom-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-orange-200/40 blur-3xl" />
        </div>
      )}

      <div className={isFullscreenCall ? 'relative z-10 max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4' : 'space-y-4'}>
        {/* TOP HEADER (AI Call Native Bar) */}
        <header className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200/80 flex items-center justify-center shrink-0 shadow-2xs">
              <AudioLines size={20} className="text-blue-600" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 truncate">
                AI Ustad &amp; Skill Coach
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Native AI call + chat + live camera coaching in one place
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Trade Dropdown */}
            <div className="relative flex items-center bg-white border border-slate-200/90 rounded-full px-3 min-h-[40px] shadow-2xs">
              <Wrench size={13} className="text-[#EA580C] mr-1.5 shrink-0" />
              <select
                value={trade}
                onChange={(e) => setTrade(e.target.value)}
                aria-label="Select Trade"
                className="appearance-none bg-transparent pr-5 text-xs font-bold text-slate-800 outline-none cursor-pointer"
              >
                {TRADE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={13} className="text-slate-500 pointer-events-none absolute right-2.5" />
            </div>

            {/* Language Selector */}
            <div className="relative flex items-center bg-white border border-slate-200/90 rounded-full px-3 min-h-[40px] shadow-2xs">
              <Globe size={13} className="text-slate-600 mr-1.5 shrink-0" />
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                aria-label="Select Language"
                className="appearance-none bg-transparent pr-5 text-xs font-semibold text-slate-800 outline-none cursor-pointer max-w-[140px]"
              >
                {ALL_SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.native}
                  </option>
                ))}
              </select>
              <ChevronDown size={13} className="text-slate-500 pointer-events-none absolute right-2.5" />
            </div>

            {/* Live Call Status */}
            <div
              className={`inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-full text-xs font-bold border shadow-2xs tabular-nums whitespace-nowrap ${
                isAnyCallActive
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-white border-slate-200/90 text-slate-600'
              }`}
            >
              {isAnyCallActive && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              )}
              <span>
                {isAnyCallActive ? `Live · ${formatCallTime(videoCallSeconds)}` : 'Ready'}
              </span>
            </div>

            {/* Fullscreen Toggle */}
            <button
              type="button"
              onClick={() => {
                if (isFullscreenCall && onCloseFullscreen) {
                  onCloseFullscreen();
                } else {
                  setIsFullscreenCall((v) => !v);
                }
              }}
              className="min-h-[40px] px-3 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer whitespace-nowrap"
              title={isFullscreenCall ? 'Exit Fullscreen Call' : 'Expand AI Call Native View'}
            >
              {isFullscreenCall ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              <span className="hidden sm:inline">{isFullscreenCall ? 'Minimize' : 'Full Call'}</span>
            </button>
          </div>
        </header>

        {/* WORKSPACE SEGMENTED TABS */}
        {!isFullscreenCall && (
          <div className="bg-white/85 p-1 rounded-xl border border-slate-200/80 inline-flex items-center gap-1 overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setCoachTab('call_chat')}
              className={`px-3.5 min-h-[40px] rounded-lg text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                coachTab === 'call_chat'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PhoneCall size={13} />
              <span>AI Ustad Call &amp; Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setCoachTab('roadmap')}
              className={`px-3.5 min-h-[40px] rounded-lg text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                coachTab === 'roadmap'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap size={14} />
              <span>Skill Roadmap</span>
            </button>
            <button
              type="button"
              onClick={() => setCoachTab('quiz')}
              className={`px-3.5 min-h-[40px] rounded-lg text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                coachTab === 'quiz'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Award size={14} />
              <span>Trade Quiz</span>
            </button>
          </div>
        )}

        {/* ================================================================
            TAB 1: AI CALL NATIVE STUDIO (CALL + CAMERA + UNIFIED CHAT)
           ================================================================ */}
        {(coachTab === 'call_chat' || isFullscreenCall) && (
          <div className="space-y-4">
            {/* HERO VOICE & VIDEO RADAR CARD (AI Call Native Look & Feel) */}
            <section className="bg-white/95 backdrop-blur-md rounded-[1.5rem] border border-slate-200/80 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-[1.45fr_1fr]">
              {/* Left: Voice Orb, Dual-Tone Waveform & Call Controls */}
              <div className="p-4 sm:p-6 flex flex-col justify-between gap-4">
                <div className="flex items-center gap-4 sm:gap-5">
                  {/* Glowing Circular Mic / Call Orb */}
                  <button
                    type="button"
                    onClick={handleToggleOrb}
                    className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-b from-blue-50 to-sky-100/80 flex items-center justify-center shrink-0 shadow-[0_0_28px_rgba(59,130,246,0.18)] ring-4 ring-blue-50/80 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    title={
                      isNativeCallActive || isHandsFreeActive
                        ? isNativeMicMuted
                          ? 'Unmute Mic'
                          : 'Mute Mic'
                        : 'Tap to start live voice call with Ustad Ji'
                    }
                  >
                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all ${
                        isNativeCallConnecting
                          ? 'bg-amber-500 text-white animate-pulse'
                          : isNativeMicMuted
                          ? 'bg-rose-100 text-rose-600'
                          : isNativeCallActive || isHandsFreeActive
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                          : 'bg-blue-100 text-blue-600'
                      }`}
                    >
                      {isNativeMicMuted ? <MicOff size={26} /> : <Mic size={26} />}
                    </div>
                  </button>

                  {/* Title + Dual-Tone Waveform + Status */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight truncate">
                      Ustad Ji Live Voice &amp; Skill Coach
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {TRADE_OPTIONS.find((t) => t.id === trade)?.label || trade} · {preferredLanguage}
                    </p>

                    {/* Dual-Tone Blue-to-Orange Equalizer */}
                    <div className="mt-3 h-11 flex items-center justify-between gap-[3px]">
                      {WAVEFORM_WEIGHTS.map((weight, idx) => {
                        const isBlueHalf = idx < 17;
                        const energyBoost = isUstadSpeakingLive
                          ? 0.55 + 0.42 * Math.sin((waveTick + idx) * 0.75)
                          : isNativeCallActive || isHandsFreeActive
                          ? Math.max(0.22, nativeVoiceLevel / 90) *
                            (0.6 + 0.4 * Math.sin((waveTick + idx) * 0.65))
                          : 0.35;
                        const heightPct = Math.round(
                          Math.max(14, Math.min(100, weight * 100 * energyBoost))
                        );
                        return (
                          <span
                            key={idx}
                            className={`w-[3px] rounded-full transition-all duration-150 ${
                              isBlueHalf
                                ? 'bg-gradient-to-b from-sky-400 to-blue-600'
                                : 'bg-gradient-to-b from-amber-400 to-orange-500'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        );
                      })}
                    </div>

                    <div className="mt-2.5 flex items-center justify-start">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                        {(isNativeCallActive || isHandsFreeActive || isUstadSpeakingLive) && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
                        )}
                        <span>{statusChipLabel}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary Thumb-Zone Call Controls */}
                <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap pt-1">
                  {!isNativeCallActive && !isHandsFreeActive ? (
                    <>
                      <button
                        type="button"
                        onClick={() => startNativeUstadCall(false)}
                        disabled={isNativeCallConnecting}
                        className="min-h-[44px] px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FBBF24] via-[#F97316] to-[#EA580C] hover:brightness-105 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-500/20 inline-flex items-center gap-2 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap"
                      >
                        <PhoneCall size={16} />
                        <span>{isNativeCallConnecting ? 'Dialing Ustad...' : 'Start Voice Call'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startVideoCall(videoCallFacing, true)}
                        className="min-h-[44px] px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                      >
                        <Video size={16} />
                        <span>Video Call</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startHandsFreeUstadCall()}
                        className="min-h-[44px] px-4 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                      >
                        <AudioLines size={15} className="text-blue-600" />
                        <span>Hands-Free Talk</span>
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setIsNativeSpeakerMuted((s) => !s)}
                        className={`min-h-[48px] px-3.5 rounded-2xl border inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-all whitespace-nowrap ${
                          isNativeSpeakerMuted
                            ? 'bg-amber-50 border-amber-300 text-amber-800'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isNativeSpeakerMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                        <span>{isNativeSpeakerMuted ? 'Audio Off' : 'Audio On'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsNativeMicMuted((m) => !m)}
                        className={`min-h-[48px] px-3.5 rounded-2xl border inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-all whitespace-nowrap ${
                          isNativeMicMuted
                            ? 'bg-rose-50 border-rose-300 text-rose-700'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isNativeMicMuted ? <MicOff size={17} /> : <Mic size={17} />}
                        <span>{isNativeMicMuted ? 'Muted' : 'Mic Live'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          isVideoCallActive ? stopCameraOnly() : startVideoCall(videoCallFacing, false)
                        }
                        className={`min-h-[48px] px-3.5 rounded-2xl border inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-all whitespace-nowrap ${
                          isVideoCallActive
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isVideoCallActive ? <VideoOff size={17} /> : <Video size={17} />}
                        <span>{isVideoCallActive ? 'Camera Off' : 'Show Camera'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={endEntireCall}
                        className="w-12 h-12 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-lg shadow-rose-500/25 active:scale-95 transition-all cursor-pointer"
                        title="End Call"
                        aria-label="End Call"
                      >
                        <PhoneOff size={20} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Live Camera Video Share OR Quick Coaching Prompts */}
              <div className="p-4 sm:p-5 border-t lg:border-t-0 lg:border-l border-slate-100 bg-slate-50/60 flex flex-col justify-between gap-3">
                {isVideoCallActive || videoCallSnapshot ? (
                  <div className="space-y-2.5">
                    <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center">
                      {isVideoCallActive ? (
                        <>
                          <video
                            ref={videoCallFeedRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
                            <span className="px-2.5 py-1 rounded-md bg-black/65 text-[11px] font-bold text-emerald-300">
                              Sharing {trade} live
                            </span>
                            <button
                              type="button"
                              onClick={flipVideoCallCamera}
                              className="p-2 rounded-full bg-black/65 hover:bg-black/80 text-white cursor-pointer"
                              title="Flip Camera"
                            >
                              <RotateCw size={14} />
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <img
                            src={videoCallSnapshot!}
                            alt="Work snapshot shared with Ustad Ji"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setVideoCallSnapshot(null)}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-black cursor-pointer"
                            title="Remove snapshot"
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(
                        [
                          { id: 'live_step_guide', label: 'Step Guide' },
                          { id: 'safety_check', label: 'Safety Check' },
                          { id: 'quality_inspection', label: 'Quote & Quality' }
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setVideoCallMode(m.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors border ${
                            videoCallMode === m.id
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAnalyzeLiveVideoFrame()}
                        disabled={isAnalyzingVideo}
                        className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isAnalyzingVideo ? (
                          <>
                            <RefreshCw size={13} className="animate-spin" />
                            <span>Inspecting...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles size={13} className="text-amber-400" />
                            <span>Inspect Frame &amp; Score</span>
                          </>
                        )}
                      </button>
                      {isVideoCallActive && (
                        <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5 cursor-pointer px-2">
                          <input
                            type="checkbox"
                            checked={autoCoachEnabled}
                            onChange={(e) => setAutoCoachEnabled(e.target.checked)}
                            className="accent-emerald-600"
                          />
                          <span>Auto 9s</span>
                        </label>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between h-full gap-3">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-900">
                        Show Work or Tap a Question
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Open live camera on call, click a work photo, or tap a topic to ask Ustad Ji immediately.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      {quickTradePrompts.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => submitUstadChatTurn(q, null, isNativeCallActive ? 'voice' : 'chat')}
                          className="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-sky-50/70 border border-slate-200/80 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          {q}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openCameraViewfinder('ustad')}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Camera size={14} className="text-blue-600" />
                        <span>Click Photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => ustadUploadInputRef.current?.click()}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Upload size={14} className="text-[#EA580C]" />
                        <span>Upload</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Notices / Errors */}
            {nativeCallNotice && (
              <div className="px-4 py-2.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-900 flex items-center justify-between gap-2">
                <span>{nativeCallNotice}</span>
                <button
                  type="button"
                  onClick={() => setNativeCallNotice(null)}
                  className="text-sky-700 hover:text-sky-950 p-1 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {videoCallError && (
              <div className="px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
                <AlertTriangle size={15} className="text-rose-600 shrink-0" />
                <span>{videoCallError}</span>
              </div>
            )}

            {/* UNIFIED CHAT & PHOTO PROMPT BAR (Always works — during active call OR text chat!) */}
            <div className="space-y-2">
              {chatAttachment && (
                <div className="p-2.5 rounded-2xl bg-white border border-sky-200 flex items-center justify-between gap-2 shadow-2xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={chatAttachment.dataUrl}
                      alt="Work photo attachment"
                      className="w-11 h-11 rounded-xl object-cover border border-sky-200 shrink-0"
                    />
                    <span className="text-xs font-semibold text-slate-800 truncate">
                      Work photo ready — type your question or tap Send
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChatAttachment(null)}
                    className="p-2 text-slate-500 hover:text-rose-600 cursor-pointer shrink-0"
                    title="Remove photo"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              <form
                onSubmit={handleSendChat}
                className="bg-white/95 rounded-2xl border border-slate-200/90 shadow-sm p-1.5 flex items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => openCameraViewfinder('ustad')}
                  className="w-11 h-11 rounded-xl hover:bg-slate-100 text-blue-600 flex items-center justify-center shrink-0 cursor-pointer"
                  title="Click work photo"
                  aria-label="Click work photo"
                >
                  <Camera size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => ustadUploadInputRef.current?.click()}
                  className="w-11 h-11 rounded-xl hover:bg-slate-100 text-[#EA580C] flex items-center justify-center shrink-0 cursor-pointer"
                  title="Upload work photo"
                  aria-label="Upload work photo"
                >
                  <Upload size={18} />
                </button>
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={
                    isNativeCallActive
                      ? `Type or attach photo while on live call with Ustad Ji...`
                      : `Chat or ask Ustad Ji (${trade})...`
                  }
                  className="flex-1 bg-transparent py-2.5 px-1 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none min-w-0"
                />
                <button
                  type="submit"
                  disabled={isChatLoading || (!chatInput.trim() && !chatAttachment)}
                  className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-gradient-to-r from-[#FF7E29] to-[#EA580C] hover:brightness-105 disabled:opacity-45 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-all shrink-0"
                >
                  {isChatLoading ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : (
                    <Send size={15} />
                  )}
                  <span className="hidden sm:inline">{isNativeCallActive ? 'Send in Call' : 'Send'}</span>
                </button>
              </form>

              <input
                ref={ustadCameraFallbackRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleUstadPhotoChange}
                className="hidden"
              />
              <input
                ref={ustadUploadInputRef}
                type="file"
                accept="image/*"
                onChange={handleUstadPhotoChange}
                className="hidden"
              />
            </div>

            {/* UNIFIED CONVERSATION STREAM (Voice Call + Video + Chat Together) */}
            <section className="bg-white/95 rounded-[1.5rem] border border-slate-200/80 shadow-sm p-3.5 sm:p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <MessageSquare size={14} className="text-blue-600" />
                  <span>Conversation with Ustad Ji</span>
                </div>
                <button
                  type="button"
                  onClick={() => setVoiceReadoutEnabled((v) => !v)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {voiceReadoutEnabled ? (
                    <Volume2 size={14} className="text-blue-600" />
                  ) : (
                    <VolumeX size={14} className="text-slate-400" />
                  )}
                  <span>{voiceReadoutEnabled ? 'Auto-Speak On' : 'Auto-Speak Off'}</span>
                </button>
              </div>

              <div className="max-h-[340px] overflow-y-auto space-y-3 pr-1">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const channelLabel =
                    msg.channel === 'video'
                      ? 'Video Call'
                      : msg.channel === 'voice'
                      ? 'Voice Call'
                      : 'Chat';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] px-4 py-2.5 text-[15px] leading-relaxed ${
                          isUser
                            ? 'bg-[#0F766E] text-white rounded-2xl rounded-br-xs shadow-xs'
                            : 'bg-slate-50 text-slate-900 border border-slate-200/80 rounded-2xl rounded-bl-xs'
                        }`}
                      >
                        {msg.image && (
                          <img
                            src={msg.image}
                            alt="Shared work photo"
                            className="w-full max-w-[220px] h-32 object-cover rounded-xl mb-2 border border-white/25"
                          />
                        )}
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                      </div>

                      <div className="flex items-center gap-1.5 mt-1 px-1 text-[11px] text-slate-500 tabular-nums">
                        <span>{isUser ? 'You' : 'Ustad Ji'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{channelLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{msg.time}</span>
                        {!isUser && (
                          <button
                            type="button"
                            onClick={() => speakGuidanceText(msg.text)}
                            className="ml-1 text-blue-600 hover:text-blue-800 p-0.5 cursor-pointer"
                            title="Listen to Ustad Ji reply"
                            aria-label="Replay spoken reply"
                          >
                            <Volume2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {(isChatLoading || isUstadSpeakingLive) && (
                  <div className="flex flex-col items-start">
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl rounded-bl-xs px-4 py-3 inline-flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"
                        style={{ animationDelay: '0ms' }}
                      />
                      <span
                        className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"
                        style={{ animationDelay: '150ms' }}
                      />
                      <span
                        className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"
                        style={{ animationDelay: '300ms' }}
                      />
                      <span className="text-xs text-slate-500 ml-1.5 font-medium">
                        {isUstadSpeakingLive ? 'Ustad Ji speaking...' : 'Ustad Ji typing...'}
                      </span>
                    </div>
                  </div>
                )}

                {chatError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-1.5">
                    <AlertTriangle size={14} className="text-rose-600 shrink-0" />
                    <span>{chatError}</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </section>

            {/* STRUCTURED LIVE INSPECTION CARD (appears when frame inspection is run) */}
            {videoGuideResult && (
              <section className="bg-slate-950 text-white rounded-[1.5rem] border border-slate-800 p-4 sm:p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <ShieldAlert
                      size={16}
                      className={
                        videoGuideResult.safetyLevel === 'danger'
                          ? 'text-rose-400'
                          : videoGuideResult.safetyLevel === 'caution'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }
                    />
                    <span className="font-bold text-sm text-white">
                      Visual Work Inspection · Safety: {videoGuideResult.safetyLevel || 'caution'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400 tabular-nums">
                    {videoGuideMs > 0 && <span>{videoGuideMs} ms</span>}
                    <button
                      type="button"
                      onClick={() => speakGuidanceText(videoGuideResult.spokenGuidance)}
                      className="text-sky-300 hover:text-sky-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 size={13} />
                      <span>Replay Voice</span>
                    </button>
                  </div>
                </div>

                <p className="text-slate-200 leading-relaxed">
                  <strong className="text-sky-400">What Ustad Ji Sees:</strong>{' '}
                  {videoGuideResult.whatAiSees}
                </p>

                {videoGuideResult.safetyAlert && (
                  <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 flex items-start gap-2">
                    <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Safety First:</strong> {videoGuideResult.safetyAlert}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {(videoGuideResult.stepByStepGuide || []).map((st, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1"
                    >
                      <div className="font-bold text-white flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black flex items-center justify-center shrink-0 tabular-nums">
                          {st.stepNumber || idx + 1}
                        </span>
                        <span>{st.title}</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{st.instruction}</p>
                      {st.proTip && (
                        <p className="text-amber-300 font-medium">Tip: {st.proTip}</p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-slate-300 tabular-nums">
                  <div>
                    <strong className="text-slate-400">Tools:</strong>{' '}
                    {(videoGuideResult.toolsNeeded || []).join(', ') || 'Standard trade kit'}
                  </div>
                  <div className="flex items-center gap-3">
                    <span>
                      Quality:{' '}
                      <strong className="text-emerald-400">
                        {videoGuideResult.workQualityScore ?? 80}/100
                      </strong>
                    </span>
                    {videoGuideResult.estimatedFairQuoteInr && (
                      <span>
                        Fair Quote:{' '}
                        <strong className="text-amber-300">
                          {videoGuideResult.estimatedFairQuoteInr}
                        </strong>
                      </span>
                    )}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ================================================================
            TAB 2: SKILL COACH ROADMAP & PRESETS
           ================================================================ */}
        {!isFullscreenCall && coachTab === 'roadmap' && (
          <div className="space-y-5">
            {/* One-Click Worker Assessment Presets */}
            <div className="bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-[1.5rem] shadow-sm border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Quick Worker Assessment Presets
                </h3>
                <span className="text-xs text-slate-500">One-tap artisan profiles</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {SAMPLE_JUDGES_PROFILES.map((sample, idx) => {
                  const isActive = trade === sample.trade && experience === sample.experience;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectSampleProfile(sample)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        isActive
                          ? 'bg-sky-50 border-sky-400 text-slate-900'
                          : 'bg-slate-50/80 hover:bg-white border-slate-200/80 text-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">{sample.label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                        {sample.goals}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Form: Assessment Inputs */}
              <div className="lg:col-span-5 bg-white/95 backdrop-blur-md p-5 rounded-[1.5rem] border border-slate-200/80 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">
                  Worker Profile &amp; Learning Ambition
                </h3>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Trade Category</label>
                    <select
                      value={trade}
                      onChange={(e) => setTrade(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-sky-400 focus:outline-none"
                    >
                      {TRADE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Experience</label>
                      <select
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-sky-400 focus:outline-none"
                      >
                        <option value="Beginner (<1 yr)">Beginner (&lt;1 yr)</option>
                        <option value="1-3 years">1-3 years</option>
                        <option value="3-5 years">3-5 years</option>
                        <option value="5+ years">5+ years Master</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Study Time</label>
                      <select
                        value={availableTime}
                        onChange={(e) => setAvailableTime(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-sky-400 focus:outline-none"
                      >
                        <option value="2 hours/week">2 hrs / week</option>
                        <option value="4 hours/week">4 hrs / week</option>
                        <option value="8 hours/week">8 hrs / week</option>
                        <option value="12+ hours/week">12+ hrs / week</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Learning Goals</label>
                    <textarea
                      value={learningGoals}
                      onChange={(e) => setLearningGoals(e.target.value)}
                      rows={2}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-sky-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Current Work</label>
                    <input
                      type="text"
                      value={portfolioDescription}
                      onChange={(e) => setPortfolioDescription(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:ring-2 focus:ring-sky-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Optional Work Sample Photo
                    </label>
                    {portfolioImage ? (
                      <div className="flex items-center justify-between p-2 bg-sky-50 border border-sky-200 rounded-xl">
                        <div className="flex items-center gap-2">
                          <img
                            src={portfolioImage}
                            alt="Work sample"
                            className="w-10 h-10 rounded-lg object-cover border border-sky-300"
                          />
                          <span className="font-bold text-sky-900">Work sample attached</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPortfolioImage(null)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => openCameraViewfinder('portfolio')}
                          className="min-h-[44px] flex items-center justify-center gap-1.5 p-2.5 bg-sky-50 hover:bg-sky-100 border border-sky-300 rounded-xl cursor-pointer font-bold text-sky-900"
                        >
                          <Camera size={14} className="text-sky-600" />
                          <span>Click Photo</span>
                        </button>
                        <label className="min-h-[44px] flex items-center justify-center gap-1.5 p-2.5 bg-slate-50 hover:bg-orange-50/60 border border-dashed border-slate-300 rounded-xl cursor-pointer font-bold text-slate-700">
                          <Upload size={14} className="text-[#EA580C]" />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePortfolioPhotoChange}
                            className="hidden"
                          />
                        </label>
                        <input
                          ref={portfolioCameraFallbackRef}
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={handlePortfolioPhotoChange}
                          className="hidden"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleRunAssessment}
                    disabled={isAssessing}
                    className="w-full min-h-[44px] py-3 bg-gradient-to-r from-[#FF8A3D] to-[#EA580C] hover:brightness-105 text-white font-bold text-xs rounded-full shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                  >
                    {isAssessing ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Analyzing Skill Gaps...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        <span>Generate AI Learning Roadmap</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Output: Roadmap */}
              <div className="lg:col-span-7 bg-white/95 backdrop-blur-md p-5 sm:p-6 rounded-[1.5rem] border border-slate-200/80 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Personalized Vocational Roadmap
                  </h3>
                  {processingTimeMs > 0 && (
                    <span className="text-xs text-slate-500 tabular-nums">
                      {processingTimeMs} ms ·{' '}
                      {assessmentStatus === 'verified_gemini_inference' ? 'Live Gemini' : 'Benchmark'}
                    </span>
                  )}
                </div>

                {assessmentResult ? (
                  <div className="space-y-4 text-xs">
                    <div className="p-4 bg-sky-50/70 border border-sky-200/80 rounded-2xl space-y-1.5">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="font-bold text-sky-900">
                          Level: {assessmentResult.workerLevelEstimate}
                        </span>
                        <span className="font-bold text-emerald-700 tabular-nums">
                          +{assessmentResult.estimatedEarningUpsidePercent}% Earning Upside
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">
                        {assessmentResult.diagnosticSummary}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-1.5">
                        <span className="font-bold text-emerald-900 flex items-center gap-1">
                          <CheckCircle2 size={13} className="text-emerald-600" />
                          <span>Core Strengths</span>
                        </span>
                        <ul className="list-disc pl-4 space-y-0.5 text-emerald-950">
                          {(assessmentResult.observedStrengths || []).map((str, idx) => (
                            <li key={idx}>{str}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-1.5">
                        <span className="font-bold text-amber-900 flex items-center gap-1">
                          <AlertTriangle size={13} className="text-amber-600" />
                          <span>Gaps to Bridge</span>
                        </span>
                        <ul className="list-disc pl-4 space-y-0.5 text-amber-950">
                          {(assessmentResult.criticalLearningGaps || []).map((gap, idx) => (
                            <li key={idx}>{gap}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        {
                          title:
                            assessmentResult.personalizedRoadmap?.beginnerMilestone?.title ||
                            'Foundation & Safety',
                          weeks: 'Weeks 1–2',
                          modules:
                            assessmentResult.personalizedRoadmap?.beginnerMilestone?.modules || []
                        },
                        {
                          title:
                            assessmentResult.personalizedRoadmap?.intermediateMilestone?.title ||
                            'Modern Tools & Diagnostics',
                          weeks: 'Weeks 3–6',
                          modules:
                            assessmentResult.personalizedRoadmap?.intermediateMilestone?.modules || []
                        },
                        {
                          title:
                            assessmentResult.personalizedRoadmap?.advancedMilestone?.title ||
                            'Commercial Mastery',
                          weeks: 'Weeks 7–10',
                          modules:
                            assessmentResult.personalizedRoadmap?.advancedMilestone?.modules || []
                        }
                      ].map((tier, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5"
                        >
                          <div className="flex items-center justify-between font-bold text-slate-900">
                            <span>
                              {idx + 1}. {tier.title}
                            </span>
                            <span className="text-slate-500 font-semibold">{tier.weeks}</span>
                          </div>
                          <p className="text-slate-600 leading-relaxed">
                            {tier.modules.join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200 flex items-start gap-2 text-emerald-950">
                      <TrendingUp size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                      <span>{assessmentResult.earningImpactExplanation}</span>
                    </div>

                    {assessmentResult.humanVerificationNotice && (
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-start gap-2 text-slate-700">
                        <ShieldCheck size={15} className="text-slate-600 shrink-0 mt-0.5" />
                        <span>{assessmentResult.humanVerificationNotice}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-12 text-center space-y-2.5 text-slate-400">
                    <BookOpen size={28} className="text-sky-500 mx-auto" />
                    <p className="text-sm font-bold text-slate-700">No Roadmap Generated Yet</p>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Choose a preset or customize your trade profile and tap Generate AI Learning Roadmap.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 3: TRADE SCENARIO QUIZ
           ================================================================ */}
        {!isFullscreenCall && coachTab === 'quiz' && (
          <div className="bg-white/95 backdrop-blur-md p-5 rounded-[1.5rem] border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Interactive Trade Scenario Quiz ({trade})
                </h3>
                <p className="text-xs text-slate-500">
                  Practice real-world troubleshooting and job-site safety scenarios
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={quizDifficulty}
                  onChange={(e) => setQuizDifficulty(e.target.value)}
                  className="px-3 min-h-[40px] rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="master">Master</option>
                </select>
                <button
                  type="button"
                  onClick={handleGenerateQuiz}
                  disabled={isGeneratingQuiz}
                  className="min-h-[40px] px-4 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={13} className={isGeneratingQuiz ? 'animate-spin' : ''} />
                  <span>{quizQuestions.length > 0 ? 'New Questions' : 'Generate Quiz'}</span>
                </button>
              </div>
            </div>

            {quizQuestions.length > 0 ? (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {quizQuestions.map((q, qIdx) => (
                    <div
                      key={q.id}
                      className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2.5"
                    >
                      <div className="font-bold text-slate-900">
                        <span className="text-[#EA580C]">Q{qIdx + 1}:</span> {q.scenario}
                      </div>
                      <div className="font-semibold text-slate-700">{q.question}</div>

                      <div className="space-y-1.5">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = selectedAnswers[q.id] === optIdx;
                          const isCorrect = q.correctIndex === optIdx;
                          let btnStyle =
                            'bg-white hover:bg-slate-100 border-slate-200 text-slate-700';

                          if (quizSubmitted) {
                            if (isCorrect)
                              btnStyle =
                                'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold';
                            else if (isSelected && !isCorrect)
                              btnStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                          } else if (isSelected) {
                            btnStyle = 'bg-sky-50 border-sky-400 text-sky-950 font-bold';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`w-full min-h-[40px] p-2.5 rounded-xl border text-left transition-all cursor-pointer ${btnStyle}`}
                            >
                              {String.fromCharCode(65 + optIdx)}. {opt}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-2.5 bg-white rounded-xl border border-slate-200 space-y-1 text-[11px]">
                          <div className="text-slate-700">
                            <strong>Explanation:</strong> {q.explanation}
                          </div>
                          {q.safetyAlert && (
                            <div className="text-amber-800 font-bold">
                              Safety Note: {q.safetyAlert}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={Object.keys(selectedAnswers).length === 0}
                    className="w-full min-h-[44px] py-3 bg-gradient-to-r from-[#FF8A3D] to-[#EA580C] text-white rounded-full text-xs font-bold cursor-pointer disabled:opacity-45"
                  >
                    Submit &amp; Check Answers
                  </button>
                ) : (
                  <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
                    <span className="font-bold text-emerald-900 tabular-nums">
                      Score: {quizScore} / {quizQuestions.length} (
                      {Math.round((quizScore / quizQuestions.length) * 100)}%)
                    </span>
                    <button
                      type="button"
                      onClick={handleGenerateQuiz}
                      className="text-sky-700 font-bold hover:underline cursor-pointer"
                    >
                      Try Another Set
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center space-y-2.5 text-slate-400">
                <HelpCircle size={26} className="text-slate-400 mx-auto" />
                <p className="text-sm font-bold text-slate-700">
                  Test Your Practical Trade Knowledge
                </p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Generate scenario questions in {trade} and practice safely.
                </p>
                <button
                  type="button"
                  onClick={handleGenerateQuiz}
                  disabled={isGeneratingQuiz}
                  className="min-h-[44px] px-5 py-2.5 bg-gradient-to-r from-[#FF8A3D] to-[#EA580C] text-white rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play size={13} />
                  <span>Start Trade Quiz</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SHARED LIVE CAMERA CLICK MODAL (USTAD JI & SKILL COACH) */}
      {viewfinderTarget && (
        <div
          className="fixed inset-0 z-[230] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeCameraViewfinder}
        >
          <div
            className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera size={18} className="text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  {viewfinderTarget === 'ustad'
                    ? 'Click Work Photo for Ustad Ji'
                    : 'Click Work Sample Photo'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeCameraViewfinder}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
              {!viewfinderError ? (
                <>
                  <video
                    ref={viewfinderVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = viewfinderFacing === 'environment' ? 'user' : 'environment';
                      setViewfinderFacing(next);
                      openCameraViewfinder(viewfinderTarget, next);
                    }}
                    className="absolute top-3 right-3 p-2.5 rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
                    title="Flip Camera"
                  >
                    <RotateCw size={15} />
                  </button>
                </>
              ) : (
                <div className="p-5 text-center space-y-3 text-slate-200 text-xs">
                  <AlertTriangle size={24} className="text-amber-400 mx-auto" />
                  <p>{viewfinderError}</p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!viewfinderError && (
                <button
                  type="button"
                  onClick={captureFromViewfinder}
                  className="flex-1 min-h-[44px] py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Camera size={15} />
                  <span>Click &amp; Attach Photo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const tgt = viewfinderTarget;
                  closeCameraViewfinder();
                  if (tgt === 'ustad') {
                    ustadCameraFallbackRef.current?.click();
                  } else {
                    portfolioCameraFallbackRef.current?.click();
                  }
                }}
                className="min-h-[44px] py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                Device Camera / File
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalSkillCoachModule;
