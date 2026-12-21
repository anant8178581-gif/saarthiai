import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Send,
  Languages,
  Phone,
  CheckCheck,
  ArrowLeft,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  ShieldCheck,
  Bot,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { geminiService } from '../services/geminiService';

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'them' | 'bot';
  timestamp: string;
  languageBadge?: string;
}

const LANGUAGES = [
  'Auto-Detect',
  'Hinglish',
  'Hindi (हिंदी)',
  'English',
  'Marathi (मराठी)',
  'Tamil (தமிழ்)',
  'Telugu (తెలుగు)',
  'Bengali (বাংলা)'
];

interface ChatProps {
  name: string;
  onClose: () => void;
  initialCall?: boolean;
  onStartVoipCall?: (name: string, callType?: 'audio' | 'video') => void;
}

const Chat: React.FC<ChatProps> = ({
  name,
  onClose,
  initialCall = false,
  onStartVoipCall
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'bot-1',
      text: `Namaste! I am the Multi-Lingual Assistant for ${name}. Type or speak in Hindi, Hinglish, English, Marathi, Tamil, Telugu, or Bengali — how can ${name.split(' ')[0]} help you today?`,
      sender: 'bot',
      timestamp: 'Just now',
      languageBadge: 'Multi-Lingual AI'
    }
  ]);
  const [input, setInput] = useState('');
  const [selectedLang, setSelectedLang] = useState<string>('Auto-Detect');
  const [showLangBar, setShowLangBar] = useState<boolean>(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isCalling, setIsCalling] = useState(initialCall);
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isDirect, setIsDirect] = useState(false);
  const [isWorkerResponding, setIsWorkerResponding] = useState(false);
  const [isVoiceListening, setIsVoiceListening] = useState(false);

  // Mobile soft-keyboard viewport tracking (visualViewport API)
  const [mobileViewport, setMobileViewport] = useState<{ height: number; offsetTop: number } | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    requestAnimationFrame(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior, block: 'end' });
      } else if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
      }
    });
  }, []);

  useEffect(() => {
    scrollToBottom('smooth');
  }, [messages, isWorkerResponding, scrollToBottom]);

  // Keep chat container cleanly inside the visible viewport when the mobile soft keyboard opens/closes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const syncViewport = () => {
      const vv = window.visualViewport;
      const isCompactScreen = window.innerWidth < 640;
      if (!vv || !isCompactScreen) {
        setMobileViewport(null);
        return;
      }
      setMobileViewport({
        height: Math.round(vv.height),
        offsetTop: Math.round(vv.offsetTop)
      });
      scrollToBottom('auto');
    };

    syncViewport();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);

    return () => {
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
    };
  }, [scrollToBottom]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isCalling) {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isCalling]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {}
    };
  }, []);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const detectLanguageLabel = (text: string): string => {
    if (selectedLang !== 'Auto-Detect') return selectedLang;
    if (/[\u0900-\u097F]/.test(text)) return 'Hindi / Marathi';
    if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
    if (/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
    if (/[\u0980-\u09FF]/.test(text)) return 'Bengali';
    const lower = text.toLowerCase();
    if (
      lower.includes('bhai') ||
      lower.includes('kya') ||
      lower.includes('kitna') ||
      lower.includes('kab') ||
      lower.includes('paani') ||
      lower.includes('kaam')
    ) {
      return 'Hinglish';
    }
    return 'English / Hinglish';
  };

  const handleVoiceDictation = () => {
    const SpeechRecognition =
      typeof window !== 'undefined'
        ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        : null;

    if (isVoiceListening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsVoiceListening(false);
      return;
    }

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = selectedLang.includes('English') ? 'en-IN' : 'hi-IN';

        recognition.onstart = () => setIsVoiceListening(true);
        recognition.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((r: any) => r[0].transcript)
            .join('');
          if (transcript) {
            setInput(transcript);
          }
        };
        recognition.onerror = () => setIsVoiceListening(false);
        recognition.onend = () => {
          setIsVoiceListening(false);
          inputRef.current?.focus();
        };

        recognitionRef.current = recognition;
        recognition.start();
        return;
      } catch {
        setIsVoiceListening(false);
      }
    }

    setIsVoiceListening(true);
    setTimeout(() => {
      setIsVoiceListening(false);
      setInput('Bhai kitchen pipe leak ho raha hai, kab tak aaoge? Location map pe bheja hai.');
      inputRef.current?.focus();
    }, 1200);
  };

  const handleSend = async () => {
    if (!input.trim() || isWorkerResponding) return;
    const userMsg = input.trim();
    const detectedLang = detectLanguageLabel(userMsg);

    const newMessage: Message = {
      id: Date.now().toString(),
      text: userMsg,
      sender: 'me',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      languageBadge: detectedLang
    };
    setMessages((prev) => [...prev, newMessage]);
    setInput('');
    setIsWorkerResponding(true);

    if (!isDirect) {
      try {
        const botResponse = await geminiService.getWorkerIntermediaryResponse(
          name,
          ['Plumbing', 'Electrical'],
          userMsg
        );
        const reply: Message = {
          id: (Date.now() + 1).toString(),
          text: botResponse,
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          languageBadge: `Translated (${detectedLang})`
        };
        setMessages((prev) => [...prev, reply]);
      } finally {
        setIsWorkerResponding(false);
      }
    } else {
      setTimeout(() => {
        setIsWorkerResponding(false);
        const reply: Message = {
          id: (Date.now() + 1).toString(),
          text: `Haan ji, main aapki live Google Map location dekh raha hoon. 10 minute mein pahunch raha hoon, kaam 0% commission pe direct UPI QR se ho jayega!`,
          sender: 'them',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          languageBadge: 'Direct Reply'
        };
        setMessages((prev) => [...prev, reply]);
      }, 1500);
    }
  };

  const connectDirectly = () => {
    setIsDirect(true);
    setMessages((prev) => [
      ...prev,
      {
        id: `system-connect-${Date.now()}`,
        text: `Connected directly with ${name}. Live GPS location shared.`,
        sender: 'them',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        languageBadge: 'Direct Channel'
      }
    ]);
  };

  const translateLastMessage = async () => {
    if (messages.length === 0 || isTranslating) return;
    setIsTranslating(true);
    try {
      const lastMsg = messages[messages.length - 1];
      const target = selectedLang === 'Auto-Detect' ? 'Hindi' : selectedLang;
      const translatedText = await geminiService.translateMessage(lastMsg.text, target);
      setMessages((prev) => {
        const copy = [...prev];
        const idx = copy.length - 1;
        if (copy[idx]) {
          copy[idx] = {
            ...copy[idx],
            text: `${copy[idx].text}\n\n${target}: ${translatedText}`
          };
        }
        return copy;
      });
    } finally {
      setIsTranslating(false);
    }
  };

  if (isCalling) {
    return (
      <div className="fixed inset-0 z-[150] bg-[#0B2447] flex flex-col items-center justify-between p-10 text-center text-white animate-in zoom-in duration-300">
        <div className="space-y-3 pt-8">
          <div className="w-28 h-28 bg-[#0F766E] rounded-full mx-auto flex items-center justify-center shadow-2xl border-4 border-white/20 relative overflow-hidden">
            <span className="text-4xl font-black">{name[0]}</span>
            <div className="absolute inset-0 bg-white/10 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black tracking-tight mt-4">{name}</h2>
          <p className="text-teal-300 font-bold uppercase tracking-widest text-xs tabular-nums">
            Direct Artisan Voice Call · {formatDuration(callDuration)}
          </p>
          <a
            href="tel:+919876543210"
            className="inline-block text-xs font-semibold text-amber-300 underline mt-1"
          >
            Dial via Carrier (+91 98765 43210)
          </a>
        </div>

        <div className="w-full max-w-xs bg-white/10 backdrop-blur-xl rounded-[2.25rem] p-6 border border-white/15 flex flex-col items-center gap-6">
          <div className="flex justify-around w-full">
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                isMuted ? 'bg-red-500 text-white' : 'bg-white/10 text-white'
              }`}
              aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            >
              {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
            <button
              type="button"
              className="w-14 h-14 rounded-2xl bg-white/10 text-white flex items-center justify-center cursor-pointer"
              aria-label="Speaker toggle"
            >
              <Volume2 size={24} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setIsCalling(false)}
            className="w-16 h-16 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center shadow-2xl cursor-pointer"
            aria-label="End call"
          >
            <PhoneOff size={26} />
          </button>
        </div>
      </div>
    );
  }

  const firstName = name.split(' ')[0] || name;
  const participantInitial = name.trim()[0]?.toUpperCase() || 'S';

  return (
    <div
      style={
        mobileViewport
          ? {
              position: 'fixed',
              top: `${mobileViewport.offsetTop}px`,
              left: 0,
              right: 0,
              height: `${mobileViewport.height}px`
            }
          : undefined
      }
      className="flex flex-col h-full w-full bg-[#F1F5F9] overflow-hidden font-sans"
    >
      {/* Mobile-Native Frosted Top App Bar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 shrink-0 z-10 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)]">
        <div className="px-2.5 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="w-11 h-11 rounded-full hover:bg-slate-100 active:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Close chat"
            >
              <ArrowLeft size={20} />
            </button>

            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-full bg-[#0F766E] flex items-center justify-center text-white font-bold text-base shadow-2xs">
                {participantInitial}
              </div>
              <span
                className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h3 className="font-bold text-[15px] sm:text-base text-slate-900 tracking-tight truncate leading-tight">
                {name}
              </h3>
              <div className="flex items-center gap-1.5 text-xs leading-tight mt-0.5">
                {isWorkerResponding ? (
                  <span className="text-[#0F766E] font-semibold flex items-center gap-1">
                    <span>{isDirect ? `${firstName} is typing` : 'Assistant is typing'}</span>
                    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                      <span className="w-1 h-1 rounded-full bg-[#0F766E] animate-bounce [animation-delay:0ms]" />
                      <span className="w-1 h-1 rounded-full bg-[#0F766E] animate-bounce [animation-delay:150ms]" />
                      <span className="w-1 h-1 rounded-full bg-[#0F766E] animate-bounce [animation-delay:300ms]" />
                    </span>
                  </span>
                ) : (
                  <span className="text-slate-500 font-medium flex items-center gap-1 truncate">
                    <ShieldCheck size={12} className="text-[#0F766E] shrink-0" />
                    <span className="truncate">
                      {isDirect ? 'Direct Chat · GPS Shared' : 'Voice Assistant · Multi-Lingual'}
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowLangBar((prev) => !prev)}
              className={`h-9 px-2.5 rounded-full text-xs font-semibold flex items-center gap-1 border transition-colors cursor-pointer whitespace-nowrap ${
                showLangBar
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
              title="Choose chat language"
            >
              <Languages size={14} className={showLangBar ? 'text-white' : 'text-[#0F766E]'} />
              <span className="hidden sm:inline">{selectedLang === 'Auto-Detect' ? 'Lang' : selectedLang.split(' ')[0]}</span>
              {showLangBar ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>

            {!isDirect && (
              <button
                type="button"
                onClick={connectDirectly}
                className="h-9 px-3 rounded-full bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 text-xs font-bold transition-all cursor-pointer whitespace-nowrap"
              >
                Direct
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (onStartVoipCall) {
                  onStartVoipCall(name, 'audio');
                } else {
                  setIsCalling(true);
                }
              }}
              className="w-10 h-10 rounded-full bg-[#0F766E] hover:bg-[#0D5F59] active:scale-95 text-white flex items-center justify-center shadow-xs transition-all cursor-pointer"
              title="Voice Call"
              aria-label={`Call ${name}`}
            >
              <Phone size={17} />
            </button>
          </div>
        </div>

        {/* Collapsible Language Selector Ribbon */}
        {showLangBar && (
          <div className="px-3 sm:px-4 py-2 border-t border-slate-100 bg-slate-50/90 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setSelectedLang(lang);
                  setShowLangBar(false);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                  selectedLang === lang
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Scrollable Bubble Message Feed */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-4 overscroll-contain"
      >
        <div className="text-center mb-4">
          <span className="text-[11px] font-medium text-slate-500">
            Today · Protected 0% Commission Chat
          </span>
        </div>

        {messages.map((m, idx) => {
          const prev = idx > 0 ? messages[idx - 1] : null;
          const next = idx < messages.length - 1 ? messages[idx + 1] : null;
          const isMe = m.sender === 'me';
          const isBot = m.sender === 'bot';
          const isFirstInGroup = !prev || prev.sender !== m.sender;
          const isLastInGroup = !next || next.sender !== m.sender;
          const senderLabel = isMe ? 'You' : isBot ? 'Voice Assistant' : firstName;

          return (
            <div
              key={m.id}
              className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'} ${
                isFirstInGroup ? 'mt-3.5' : 'mt-1.5'
              }`}
            >
              {/* Left Avatar Slot for Incoming Messages */}
              {!isMe && (
                <div className="w-7 shrink-0 flex items-end justify-center">
                  {isLastInGroup ? (
                    isBot ? (
                      <div className="w-7 h-7 rounded-full bg-[#0F172A] text-white flex items-center justify-center shadow-2xs">
                        <Bot size={14} />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold">
                        {participantInitial}
                      </div>
                    )
                  ) : null}
                </div>
              )}

              <div
                className={`max-w-[82%] sm:max-w-[72%] px-3.5 py-2.5 shadow-2xs transition-colors ${
                  isMe
                    ? `bg-[#0F766E] text-white rounded-2xl ${
                        isLastInGroup ? 'rounded-br-xs' : ''
                      }`
                    : isBot
                    ? `bg-sky-50/95 text-slate-900 border border-sky-200/80 rounded-2xl ${
                        isLastInGroup ? 'rounded-bl-xs' : ''
                      }`
                    : `bg-white text-slate-900 border border-slate-200/80 rounded-2xl ${
                        isLastInGroup ? 'rounded-bl-xs' : ''
                      }`
                }`}
              >
                {isFirstInGroup && (
                  <div
                    className={`flex items-center gap-1.5 text-[11px] font-semibold mb-1 ${
                      isMe ? 'text-teal-100/90' : 'text-slate-500'
                    }`}
                  >
                    <span>{senderLabel}</span>
                    {m.languageBadge && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{m.languageBadge}</span>
                      </>
                    )}
                  </div>
                )}

                <p
                  className={`text-[15px] leading-[1.48] whitespace-pre-wrap break-words ${
                    isMe ? 'text-white font-normal' : 'text-slate-900 font-normal'
                  }`}
                >
                  {m.text}
                </p>

                <div
                  className={`flex items-center justify-end gap-1 mt-1 text-[11px] tabular-nums ${
                    isMe ? 'text-teal-100/85' : 'text-slate-400'
                  }`}
                >
                  <span>{m.timestamp}</span>
                  {isMe && <CheckCheck size={13} className="text-teal-200 shrink-0" />}
                </div>
              </div>
            </div>
          );
        })}

        {/* Animated Typing Indicator Bubble */}
        {isWorkerResponding && (
          <div
            className="flex items-end gap-2 justify-start mt-3.5 animate-in fade-in duration-200"
            role="status"
            aria-live="polite"
          >
            <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
              {isDirect ? participantInitial : <Bot size={14} />}
            </div>

            <div className="bg-white border border-slate-200/90 rounded-2xl rounded-bl-xs px-4 py-3 shadow-2xs flex items-center gap-2.5">
              <div className="flex items-center gap-1.5 h-4" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0ms] [animation-duration:900ms] motion-reduce:animate-pulse" />
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:160ms] [animation-duration:900ms] motion-reduce:animate-pulse" />
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:320ms] [animation-duration:900ms] motion-reduce:animate-pulse" />
              </div>
              <span className="text-xs font-medium text-slate-500">
                {isDirect ? `${firstName} is typing` : 'Typing reply'}
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} className="h-1" />
      </div>

      {/* Soft-Keyboard-Safe Bottom Composer */}
      <div className="bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2.5 sm:px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={translateLastMessage}
            disabled={isTranslating || messages.length === 0}
            className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 flex items-center justify-center transition-all cursor-pointer shrink-0 disabled:opacity-50"
            title="Translate Last Message"
            aria-label="Translate last message"
          >
            <Languages size={19} className={isTranslating ? 'animate-spin text-[#0F766E]' : ''} />
          </button>

          <button
            type="button"
            onClick={handleVoiceDictation}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95 ${
              isVoiceListening
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-teal-50 hover:bg-teal-100 text-[#0F766E]'
            }`}
            title="Voice Input"
            aria-label={isVoiceListening ? 'Stop voice dictation' : 'Start voice dictation'}
          >
            {isVoiceListening ? <MicOff size={19} /> : <Mic size={19} />}
          </button>

          <div className="flex-1 min-w-0 bg-slate-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0F766E]/30 focus-within:border-[#0F766E] border border-transparent rounded-full px-4 min-h-[44px] flex items-center transition-all">
            <input
              ref={inputRef}
              type="text"
              enterKeyHint="send"
              placeholder={isVoiceListening ? 'Listening...' : `Message ${firstName}...`}
              className="w-full bg-transparent outline-none text-base sm:text-[15px] font-normal text-slate-900 placeholder:text-slate-500"
              value={input}
              onFocus={() => {
                setTimeout(() => scrollToBottom('smooth'), 120);
              }}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
          </div>

          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim() || isWorkerResponding}
            className="w-11 h-11 bg-[#0F766E] hover:bg-[#0D5F59] text-white rounded-full shadow-sm flex items-center justify-center active:scale-95 transition-all disabled:opacity-45 cursor-pointer shrink-0"
            aria-label="Send message"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
