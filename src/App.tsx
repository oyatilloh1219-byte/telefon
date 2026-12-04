import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AndroidCodeView } from './components/AndroidCodeView';
import { ContactsView } from './components/ContactsView';
import { DashboardView } from './components/DashboardView';
import { SmsView } from './components/SmsView';
import { TopNavBar } from './components/TopNavBar';
import {
  DEFAULT_VOICE_SETTINGS,
  INITIAL_CONTACTS,
  INITIAL_PERMISSIONS,
  INITIAL_SMS,
} from './data/initialState';
import {
  AppTab,
  CallSession,
  Contact,
  EventCategory,
  EventLogEntry,
  PermissionItem,
  PermissionKey,
  SmsMessage,
  VoiceSettings,
} from './types/assistant';
import { getContactName } from './utils/contactHelper';
import {
  BrowserSpeechRecognition,
  getSpeechRecognitionConstructor,
  isTtsSupported,
  parseVoiceCommand,
  playTonePattern,
  speakUtterance,
  stopSpeaking,
} from './utils/voiceEngine';

function nowTimeString(): string {
  const d = new Date();
  return d.toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [contacts, setContacts] = useState<Contact[]>(() =>
    loadFromStorage('ovozli_contacts_v1', INITIAL_CONTACTS)
  );
  const [messages, setMessages] = useState<SmsMessage[]>(() =>
    loadFromStorage('ovozli_sms_v1', INITIAL_SMS)
  );
  const [permissions, setPermissions] = useState<PermissionItem[]>(() =>
    loadFromStorage('ovozli_permissions_v1', INITIAL_PERMISSIONS)
  );
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() =>
    loadFromStorage('ovozli_settings_v1', DEFAULT_VOICE_SETTINGS)
  );

  const [statusText, setStatusText] = useState(
    'Ilova faol va kutish rejimida.'
  );
  const [lastHeard, setLastHeard] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micPermissionStatus, setMicPermissionStatus] = useState<
    'unknown' | 'granted' | 'denied'
  >('unknown');

  const [callSession, setCallSession] = useState<CallSession>({
    phase: 'idle',
    callerNumber: '',
    callerName: '',
    startedAt: null,
    answeredAt: null,
    speakerphoneOn: false,
  });

  const [eventLog, setEventLog] = useState<EventLogEntry[]>([
    {
      id: 'init-1',
      time: nowTimeString(),
      category: 'permission',
      title: 'Ilova tayyor',
      detail: 'Ilova faol va kutish rejimida.',
    },
  ]);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const callSessionRef = useRef<CallSession>(callSession);
  callSessionRef.current = callSession;

  const speechRecognitionAvailable = useMemo(
    () => getSpeechRecognitionConstructor() !== null,
    []
  );
  const ttsAvailable = useMemo(() => isTtsSupported(), []);

  useEffect(() => {
    try {
      window.localStorage.setItem('ovozli_contacts_v1', JSON.stringify(contacts));
    } catch {
      // Ignore storage quota errors
    }
  }, [contacts]);

  useEffect(() => {
    try {
      window.localStorage.setItem('ovozli_sms_v1', JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'ovozli_permissions_v1',
        JSON.stringify(permissions)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [permissions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'ovozli_settings_v1',
        JSON.stringify(voiceSettings)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [voiceSettings]);

  const hasPermission = useCallback(
    (key: PermissionKey) =>
      permissions.find((p) => p.key === key)?.granted ?? false,
    [permissions]
  );

  const appendLog = useCallback(
    (category: EventCategory, title: string, detail: string) => {
      setEventLog((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          time: nowTimeString(),
          category,
          title,
          detail,
        },
        ...prev.slice(0, 49),
      ]);
    },
    []
  );

  const speak = useCallback(
    (text: string, logTitle = 'Ovozli o‘qish (TTS)') => {
      setStatusText(text);
      appendLog('tts', logTitle, text);
      speakUtterance(text, {
        rate: voiceSettings.speechRate,
        lang: voiceSettings.speechLang,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [appendLog, voiceSettings.speechLang, voiceSettings.speechRate]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const answerIncomingCall = useCallback(() => {
    if (!hasPermission('ANSWER_PHONE_CALLS')) {
      const msg =
        "Qo'ng'iroqqa javob berish uchun ANSWER_PHONE_CALLS ruxsatini yoqing.";
      setStatusText(msg);
      appendLog('permission', 'Ruxsat yetishmayapti', msg);
      return;
    }

    if (callSessionRef.current.phase !== 'ringing') {
      return;
    }

    if (voiceSettings.soundEffects) {
      playTonePattern('answer');
    }

    setCallSession((prev) => ({
      ...prev,
      phase: 'active',
      answeredAt: Date.now(),
    }));

    speak("Qo'ng'iroq olindi", "Qo'ng'iroq qabul qilindi");
  }, [appendLog, hasPermission, speak, voiceSettings.soundEffects]);

  const declineOrEndCall = useCallback(() => {
    stopListening();
    stopSpeaking();
    const wasRinging = callSessionRef.current.phase === 'ringing';
    setCallSession({
      phase: 'idle',
      callerNumber: '',
      callerName: '',
      startedAt: null,
      answeredAt: null,
      speakerphoneOn: false,
    });
    const status = wasRinging ? "Qo'ng'iroq rad etildi" : "Qo'ng'iroq yakunlandi";
    setStatusText(status);
    appendLog('call', status, 'Ilova kutish rejimiga qaytdi');
  }, [appendLog, stopListening]);

  const enableSpeakerphone = useCallback(
    (enable: boolean) => {
      if (!hasPermission('MODIFY_AUDIO_SETTINGS')) {
        const msg =
          'Dinamikni boshqarish uchun MODIFY_AUDIO_SETTINGS ruxsatini yoqing.';
        setStatusText(msg);
        appendLog('permission', 'Ruxsat yetishmayapti', msg);
        return;
      }

      setCallSession((prev) => ({
        ...prev,
        speakerphoneOn: enable,
      }));

      if (enable) {
        if (voiceSettings.soundEffects) {
          playTonePattern('speaker');
        }
        speak('Dinamik yoqildi', 'AudioManager');
      } else {
        setStatusText("Dinamik o'chirildi");
        appendLog('voice', 'AudioManager', "Dinamik o'chirildi");
      }
    },
    [appendLog, hasPermission, speak, voiceSettings.soundEffects]
  );

  const handleRecognizedPhrase = useCallback(
    (rawPhrase: string) => {
      const parsed = parseVoiceCommand(rawPhrase);
      setLastHeard(parsed.transcript);
      setStatusText(`Eshitildi: ${parsed.transcript}`);
      appendLog('voice', 'Buyruq eshitildi', parsed.transcript);

      if (parsed.answerCall) {
        answerIncomingCall();
      }
      if (parsed.enableSpeaker) {
        enableSpeakerphone(true);
      }
      if (parsed.declineCall && callSessionRef.current.phase !== 'idle') {
        declineOrEndCall();
      }
    },
    [answerIncomingCall, appendLog, declineOrEndCall, enableSpeakerphone]
  );

  const startListeningForCallCommands = useCallback(() => {
    if (!hasPermission('RECORD_AUDIO')) {
      const msg =
        'Ovozli buyruqlarni eshitish uchun RECORD_AUDIO ruxsati berilmagan.';
      setStatusText(msg);
      appendLog('permission', 'Mikrofon ruxsati yo‘q', msg);
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      const msg = 'Ovoz tanish mavjud emas';
      setStatusText(msg);
      appendLog('voice', 'Ovoz tanish', msg);
      return;
    }

    stopListening();

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = voiceSettings.speechLang;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const parts: string[] = [];
        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          for (let j = 0; j < result.length; j += 1) {
            parts.push(result[j].transcript);
          }
        }
        const combined = parts.join(' ').trim();
        if (combined) {
          handleRecognizedPhrase(combined);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setMicPermissionStatus('denied');
        }
        const msg = `Buyruq eshitilmadi (${event.error})`;
        setStatusText(msg);
        appendLog('voice', 'Ovoz tanish', msg);
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setStatusText("Ovoz tanishni ishga tushirib bo'lmadi");
    }
  }, [
    appendLog,
    handleRecognizedPhrase,
    hasPermission,
    stopListening,
    voiceSettings.speechLang,
  ]);

  const handleToggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
      setStatusText('Ovoz tinglash to‘xtatildi');
    } else {
      startListeningForCallCommands();
    }
  }, [isListening, startListeningForCallCommands, stopListening]);

  // Play soft ringtone loop while call is ringing
  useEffect(() => {
    if (callSession.phase !== 'ringing' || !voiceSettings.soundEffects) {
      return;
    }
    const timer = window.setInterval(() => {
      playTonePattern('ring');
    }, 3200);
    return () => window.clearInterval(timer);
  }, [callSession.phase, voiceSettings.soundEffects]);

  // Cleanup speech recognition & TTS on unmount
  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening]);

  const simulateIncomingCall = useCallback(
    (phoneNumber: string) => {
      if (!hasPermission('READ_PHONE_STATE')) {
        const msg =
          "Kiruvchi qo'ng'iroqni aniqlash uchun READ_PHONE_STATE ruxsatini yoqing.";
        setStatusText(msg);
        appendLog('permission', 'Ruxsat yetishmayapti', msg);
        return;
      }

      const { displayName } = getContactName(
        contacts,
        phoneNumber,
        hasPermission('READ_CONTACTS')
      );

      if (voiceSettings.soundEffects) {
        playTonePattern('ring');
      }

      setCallSession({
        phase: 'ringing',
        callerNumber: phoneNumber.trim(),
        callerName: displayName,
        startedAt: Date.now(),
        answeredAt: null,
        speakerphoneOn: false,
      });

      setActiveTab('dashboard');
      speak(
        `${displayName} qo'ng'iroq qilyapti. Javob berish uchun alo deng.`,
        'CallStateReceiver'
      );

      if (
        voiceSettings.autoListenOnCall &&
        hasPermission('RECORD_AUDIO') &&
        speechRecognitionAvailable &&
        micPermissionStatus === 'granted'
      ) {
        window.setTimeout(() => {
          if (callSessionRef.current.phase === 'ringing') {
            startListeningForCallCommands();
          }
        }, 1200);
      }
    },
    [
      appendLog,
      contacts,
      hasPermission,
      micPermissionStatus,
      speak,
      speechRecognitionAvailable,
      startListeningForCallCommands,
      voiceSettings.autoListenOnCall,
      voiceSettings.soundEffects,
    ]
  );

  const simulateIncomingSms = useCallback(
    (senderNumber: string, body: string) => {
      if (!hasPermission('RECEIVE_SMS') || !hasPermission('READ_SMS')) {
        const msg =
          'SMS xabarlarni olish va o‘qish uchun RECEIVE_SMS va READ_SMS ruxsatlarini yoqing.';
        setStatusText(msg);
        appendLog('permission', 'SMS ruxsati o‘chirilgan', msg);
        return;
      }

      const { displayName } = getContactName(
        contacts,
        senderNumber,
        hasPermission('READ_CONTACTS')
      );

      const newSms: SmsMessage = {
        id: `sms-${Date.now()}`,
        senderNumber: senderNumber.trim(),
        body: body.trim(),
        receivedAt: nowTimeString().slice(0, 5),
        readAloud: voiceSettings.autoReadSms,
      };

      setMessages((prev) => [newSms, ...prev]);

      if (voiceSettings.soundEffects) {
        playTonePattern('sms');
      }

      if (voiceSettings.autoReadSms) {
        speak(`${displayName} dan SMS keldi: ${body.trim()}`, 'SmsReceiver');
      } else {
        appendLog(
          'sms',
          'Yangi SMS qabul qilindi',
          `${displayName}: ${body.trim()}`
        );
      }
    },
    [
      appendLog,
      contacts,
      hasPermission,
      speak,
      voiceSettings.autoReadSms,
      voiceSettings.soundEffects,
    ]
  );

  const handleReadSmsAloud = useCallback(
    (msg: SmsMessage) => {
      const { displayName } = getContactName(
        contacts,
        msg.senderNumber,
        hasPermission('READ_CONTACTS')
      );
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, readAloud: true } : m))
      );
      speak(`${displayName} dan SMS keldi: ${msg.body}`, 'SMS o‘qildi');
    },
    [contacts, hasPermission, speak]
  );

  const handleRequestBrowserMic = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatusText('Brauzer mikrofon API sini qo‘llab-quvvatlamaydi');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicPermissionStatus('granted');
      setPermissions((prev) =>
        prev.map((p) =>
          p.key === 'RECORD_AUDIO' ? { ...p, granted: true } : p
        )
      );
      setStatusText('Mikrofon ruxsati berildi. Ovozli buyruq tayyor!');
      appendLog('permission', 'Mikrofon ruxsati', 'Foydalanuvchi ruxsat berdi');
    } catch {
      setMicPermissionStatus('denied');
      setStatusText('Mikrofon ruxsati rad etildi.');
      appendLog('permission', 'Mikrofon ruxsati', 'Ruxsat rad etildi');
    }
  }, [appendLog]);

  const handleTogglePermission = useCallback((key: PermissionKey) => {
    setPermissions((prev) => {
      const next = prev.map((p) =>
        p.key === key ? { ...p, granted: !p.granted } : p
      );
      const allOk = next.every((p) => p.granted);
      setStatusText(
        allOk
          ? 'Barcha ruxsatlar berildi. Ilova tayyor!'
          : "Ba'zi ruxsatlar berilmadi. Sozlamalardan yoqing."
      );
      return next;
    });
  }, []);

  const handleGrantAllPermissions = useCallback(() => {
    setPermissions((prev) => prev.map((p) => ({ ...p, granted: true })));
    setStatusText('Barcha ruxsatlar berildi. Ilova tayyor!');
    appendLog(
      'permission',
      'Barcha ruxsatlar yoqildi',
      'Barcha ruxsatlar berildi. Ilova tayyor!'
    );
  }, [appendLog]);

  const handleAddContact = useCallback(
    (newContact: Omit<Contact, 'id'>) => {
      setContacts((prev) => [
        { ...newContact, id: `c-${Date.now()}` },
        ...prev,
      ]);
      appendLog(
        'permission',
        'Kontakt qo‘shildi',
        `${newContact.name} (${newContact.phoneNumber})`
      );
    },
    [appendLog]
  );

  const handleDeleteContact = useCallback((id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const handleTestSpeak = useCallback(() => {
    speak("Sinov: Alisher qo'ng'iroq qilyapti", 'Sinov ovozi');
  }, [speak]);

  const handleTriggerDemoCall = useCallback(() => {
    const sample = contacts[0]?.phoneNumber ?? '+998901234567';
    simulateIncomingCall(sample);
  }, [contacts, simulateIncomingCall]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900 pb-20 md:pb-10">
      <TopNavBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onTriggerDemoCall={handleTriggerDemoCall}
        isRingingOrActive={callSession.phase !== 'idle'}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            statusText={statusText}
            lastHeard={lastHeard}
            isSpeaking={isSpeaking}
            isListening={isListening}
            micPermissionStatus={micPermissionStatus}
            speechRecognitionAvailable={speechRecognitionAvailable}
            ttsAvailable={ttsAvailable}
            callSession={callSession}
            contacts={contacts}
            permissions={permissions}
            eventLog={eventLog}
            voiceSettings={voiceSettings}
            onTestSpeak={handleTestSpeak}
            onEnableSpeakerphone={enableSpeakerphone}
            onToggleListening={handleToggleListening}
            onAnswerCall={answerIncomingCall}
            onDeclineCall={declineOrEndCall}
            onSimulateCall={simulateIncomingCall}
            onSimulateSms={simulateIncomingSms}
            onTestVoicePhrase={handleRecognizedPhrase}
            onTogglePermission={handleTogglePermission}
            onGrantAllPermissions={handleGrantAllPermissions}
            onRequestBrowserMic={handleRequestBrowserMic}
            onUpdateVoiceSettings={(patch) =>
              setVoiceSettings((prev) => ({ ...prev, ...patch }))
            }
            onClearLog={() => setEventLog([])}
          />
        )}

        {activeTab === 'contacts' && (
          <ContactsView
            contacts={contacts}
            hasReadContactsPermission={hasPermission('READ_CONTACTS')}
            onAddContact={handleAddContact}
            onDeleteContact={handleDeleteContact}
            onSimulateCall={simulateIncomingCall}
            onSimulateSms={(phone, body) => {
              simulateIncomingSms(phone, body);
              setActiveTab('sms');
            }}
          />
        )}

        {activeTab === 'sms' && (
          <SmsView
            messages={messages}
            contacts={contacts}
            hasReadContactsPermission={hasPermission('READ_CONTACTS')}
            hasReceiveSmsPermission={
              hasPermission('RECEIVE_SMS') && hasPermission('READ_SMS')
            }
            autoReadSms={voiceSettings.autoReadSms}
            onToggleAutoRead={(enabled) =>
              setVoiceSettings((prev) => ({ ...prev, autoReadSms: enabled }))
            }
            onReadSmsAloud={handleReadSmsAloud}
            onSimulateIncomingSms={simulateIncomingSms}
          />
        )}

        {activeTab === 'code' && <AndroidCodeView />}
      </main>
    </div>
  );
}
