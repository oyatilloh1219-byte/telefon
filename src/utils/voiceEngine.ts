export interface VoiceCommandMatch {
  transcript: string;
  answerCall: boolean;
  enableSpeaker: boolean;
  declineCall: boolean;
}

export function parseVoiceCommand(rawText: string): VoiceCommandMatch {
  const heard = rawText.trim().toLowerCase();
  const answerCall =
    heard.includes('alo') ||
    heard.includes('ol') ||
    heard.includes('labbay') ||
    heard.includes('javob');
  const enableSpeaker =
    heard.includes('baland') ||
    heard.includes('dinamik') ||
    heard.includes('karnay');
  const declineCall =
    heard.includes('rad') ||
    heard.includes("o'chir") ||
    heard.includes('ochir') ||
    heard.includes('tugat');

  return {
    transcript: rawText.trim(),
    answerCall,
    enableSpeaker,
    declineCall,
  };
}

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTonePattern(type: 'ring' | 'sms' | 'answer' | 'speaker'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const scheduleBeep = (
    freq: number,
    startOffset: number,
    duration: number,
    gainLevel = 0.08
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + startOffset + duration
    );
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === 'ring') {
    scheduleBeep(523.25, 0, 0.16, 0.07);
    scheduleBeep(659.25, 0.18, 0.22, 0.07);
  } else if (type === 'sms') {
    scheduleBeep(587.33, 0, 0.12, 0.06);
    scheduleBeep(880, 0.14, 0.18, 0.06);
  } else if (type === 'answer') {
    scheduleBeep(440, 0, 0.1, 0.06);
    scheduleBeep(659.25, 0.1, 0.16, 0.06);
  } else if (type === 'speaker') {
    scheduleBeep(698.46, 0, 0.14, 0.07);
  }
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!isTtsSupported()) return [];
  return window.speechSynthesis.getVoices();
}

export function pickPreferredVoice(
  voices: SpeechSynthesisVoice[],
  preferredLang = 'uz-UZ'
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const langLower = preferredLang.toLowerCase();
  const langPrefix = langLower.split('-')[0];

  const exact = voices.find((v) => v.lang.toLowerCase() === langLower);
  if (exact) return exact;

  const prefixMatch = voices.find((v) =>
    v.lang.toLowerCase().startsWith(langPrefix)
  );
  if (prefixMatch) return prefixMatch;

  // Fallback chain similar to VoiceController.kt: try Turkic/Cyrillic/Default
  const trVoice = voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
  if (trVoice) return trVoice;

  const defaultVoice = voices.find((v) => v.default);
  return defaultVoice ?? voices[0];
}

export function speakUtterance(
  text: string,
  options?: {
    rate?: number;
    lang?: string;
    volume?: number;
    onStart?: () => void;
    onEnd?: () => void;
  }
): { spoken: boolean; voiceLabel: string } {
  if (!isTtsSupported()) {
    options?.onEnd?.();
    return { spoken: false, voiceLabel: 'Brauzer TTS mavjud emas' };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = getAvailableVoices();
    const lang = options?.lang ?? 'uz-UZ';
    const voice = pickPreferredVoice(voices, lang);

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = lang;
    }

    utterance.rate = options?.rate ?? 1;
    utterance.volume = options?.volume ?? 1;

    utterance.onstart = () => options?.onStart?.();
    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onEnd?.();

    window.speechSynthesis.speak(utterance);

    return {
      spoken: true,
      voiceLabel: voice ? `${voice.name} (${voice.lang})` : lang,
    };
  } catch {
    options?.onEnd?.();
    return { spoken: false, voiceLabel: 'TTS xatosi' };
  }
}

export function stopSpeaking(): void {
  if (isTtsSupported()) {
    window.speechSynthesis.cancel();
  }
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export interface SpeechRecognitionResultEvent {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      length: number;
      [altIndex: number]: {
        transcript: string;
        confidence: number;
      };
    };
  };
}

export function getSpeechRecognitionConstructor():
  | (new () => BrowserSpeechRecognition)
  | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}
