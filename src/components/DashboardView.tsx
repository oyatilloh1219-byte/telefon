import {
  CheckCircle2,
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneOff,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  CallSession,
  Contact,
  EventLogEntry,
  PermissionItem,
  PermissionKey,
  VoiceSettings,
} from '../types/assistant';
import { formatPhoneDisplay } from '../utils/contactHelper';

interface DashboardViewProps {
  statusText: string;
  lastHeard: string;
  isSpeaking: boolean;
  isListening: boolean;
  micPermissionStatus: 'unknown' | 'granted' | 'denied';
  speechRecognitionAvailable: boolean;
  ttsAvailable: boolean;
  callSession: CallSession;
  contacts: Contact[];
  permissions: PermissionItem[];
  eventLog: EventLogEntry[];
  voiceSettings: VoiceSettings;
  onTestSpeak: () => void;
  onEnableSpeakerphone: (enable: boolean) => void;
  onToggleListening: () => void;
  onAnswerCall: () => void;
  onDeclineCall: () => void;
  onSimulateCall: (phoneNumber: string) => void;
  onSimulateSms: (phoneNumber: string, body: string) => void;
  onTestVoicePhrase: (phrase: string) => void;
  onTogglePermission: (key: PermissionKey) => void;
  onGrantAllPermissions: () => void;
  onRequestBrowserMic: () => void;
  onUpdateVoiceSettings: (patch: Partial<VoiceSettings>) => void;
  onClearLog: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function DashboardView({
  statusText,
  lastHeard,
  isSpeaking,
  isListening,
  micPermissionStatus,
  speechRecognitionAvailable,
  ttsAvailable,
  callSession,
  contacts,
  permissions,
  eventLog,
  voiceSettings,
  onTestSpeak,
  onEnableSpeakerphone,
  onToggleListening,
  onAnswerCall,
  onDeclineCall,
  onSimulateCall,
  onSimulateSms,
  onTestVoicePhrase,
  onTogglePermission,
  onGrantAllPermissions,
  onRequestBrowserMic,
  onUpdateVoiceSettings,
  onClearLog,
}: DashboardViewProps) {
  const [simNumber, setSimNumber] = useState(
    contacts[0]?.phoneNumber ?? '+998901234567'
  );
  const [simSmsBody, setSimSmsBody] = useState(
    "Salom! Bugun soat 17:00 da ko'rishamiz."
  );
  const [phraseInput, setPhraseInput] = useState('');
  const [callSeconds, setCallSeconds] = useState(0);

  useEffect(() => {
    if (callSession.phase !== 'active' || !callSession.answeredAt) {
      setCallSeconds(0);
      return;
    }
    const updateTimer = () => {
      setCallSeconds(
        Math.max(0, Math.floor((Date.now() - callSession.answeredAt!) / 1000))
      );
    };
    updateTimer();
    const interval = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(interval);
  }, [callSession.phase, callSession.answeredAt]);

  const allPermissionsGranted = permissions.every((p) => p.granted);
  const grantedCount = permissions.filter((p) => p.granted).length;

  const handlePhraseSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!phraseInput.trim()) return;
    onTestVoicePhrase(phraseInput.trim());
    setPhraseInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-6">
        {/* Focal Anchor: Live Call & Voice Controller */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                {callSession.phase === 'ringing'
                  ? "Kiruvchi qo'ng'iroq"
                  : callSession.phase === 'active'
                    ? "Faol suhbat"
                    : "Ovozli boshqaruv markazi"}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {ttsAvailable ? 'Ovozli o‘qish tayyor' : 'Brauzer TTS o‘chiq'} ·{' '}
                {speechRecognitionAvailable
                  ? 'Ovoz tanish mavjud'
                  : 'Ovoz tanish bu brauzerda qo‘llab-quvvatlanmaydi'}
                {callSession.speakerphoneOn ? ' · Dinamik yoqilgan' : ''}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleListening}
                className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                  isListening
                    ? 'bg-teal-600 border-teal-600 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isListening ? (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>Eshitilmoqda</span>
                  </>
                ) : (
                  <>
                    <MicOff className="w-4 h-4 text-slate-500" />
                    <span>Buyruq tinglash</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {callSession.phase === 'ringing' && (
            <div className="py-6 space-y-6">
              <div className="p-5 rounded-2xl bg-teal-50/70 border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                    <PhoneIncoming className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-teal-800">
                      Jiringlamoqda · CallStateReceiver
                    </div>
                    <div className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                      {callSession.callerName}
                    </div>
                    <div className="text-sm font-mono tabular-nums text-slate-600 mt-0.5">
                      {callSession.callerNumber
                        ? formatPhoneDisplay(callSession.callerNumber)
                        : "Noma'lum raqam"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={onAnswerCall}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Javob berish</span>
                  </button>
                  <button
                    type="button"
                    onClick={onDeclineCall}
                    className="min-h-[48px] px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>Rad etish</span>
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-600 mb-2.5">
                  Ovozli buyruq aytish yoki tezkor sinov tugmasini bosish:
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Alo', 'Labbay', 'Ol', 'Dinamik', 'Karnay'].map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => onTestVoicePhrase(cmd)}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-teal-500 text-sm font-medium text-slate-800 transition-colors whitespace-nowrap"
                    >
                      “{cmd}”
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {callSession.phase === 'active' && (
            <div className="py-6 space-y-5">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <PhoneCall className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 tabular-nums">
                      Suhbat davomiyligi: {formatDuration(callSeconds)} ·{' '}
                      {callSession.speakerphoneOn ? 'Dinamikda' : 'Oddiy rejim'}
                    </div>
                    <div className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                      {callSession.callerName}
                    </div>
                    <div className="text-sm font-mono tabular-nums text-slate-600">
                      {callSession.callerNumber
                        ? formatPhoneDisplay(callSession.callerNumber)
                        : "Noma'lum raqam"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onEnableSpeakerphone(!callSession.speakerphoneOn)
                    }
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                      callSession.speakerphoneOn
                        ? 'bg-teal-600 border-teal-600 text-white'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {callSession.speakerphoneOn ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                    <span>
                      {callSession.speakerphoneOn ? 'Dinamik yoqilgan' : 'Dinamik'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onDeclineCall}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>Yakunlash</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {callSession.phase === 'idle' && (
            <div className="py-6 space-y-5">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-medium text-slate-500">
                  Joriy holat (statusText)
                </div>
                <p className="text-base font-semibold text-slate-900 mt-1">
                  {statusText}
                </p>
                {lastHeard && (
                  <p className="text-xs text-slate-600 mt-1.5">
                    Oxirgi eshitilgan buyruq: “{lastHeard}”
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onTestSpeak}
                  className="min-h-[48px] px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>
                    {isSpeaking
                      ? 'Gapirilmoqda...'
                      : "Ovozni sinash (btnTestSpeak)"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onEnableSpeakerphone(!callSession.speakerphoneOn)
                  }
                  className={`min-h-[48px] px-4 py-3 rounded-xl border text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 ${
                    callSession.speakerphoneOn
                      ? 'bg-teal-50 border-teal-300 text-teal-900'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Volume2 className="w-4 h-4 text-teal-600" />
                  <span>
                    {callSession.speakerphoneOn
                      ? "Dinamikni o'chirish"
                      : 'Dinamikni yoqish (btnSpeaker)'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Voice Command Tester & Settings */}
          <div className="pt-5 border-t border-slate-100 space-y-4">
            <form
              onSubmit={handlePhraseSubmit}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={phraseInput}
                onChange={(e) => setPhraseInput(e.target.value)}
                placeholder="Buyruq matnini sinang: masalan, alo yoki dinamik..."
                aria-label="Ovozli buyruq matni"
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Buyruqni yuborish
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2">
                  <span>Nutq tezligi:</span>
                  <select
                    value={voiceSettings.speechRate}
                    onChange={(e) =>
                      onUpdateVoiceSettings({
                        speechRate: Number(e.target.value),
                      })
                    }
                    className="min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-900 font-medium"
                  >
                    <option value={0.85}>0.85x (Sekin)</option>
                    <option value={1}>1.0x (Normal)</option>
                    <option value={1.2}>1.2x (Tez)</option>
                  </select>
                </label>

                <label className="inline-flex items-center gap-2">
                  <span>Ovoz tili:</span>
                  <select
                    value={voiceSettings.speechLang}
                    onChange={(e) =>
                      onUpdateVoiceSettings({ speechLang: e.target.value })
                    }
                    className="min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-900 font-medium"
                  >
                    <option value="uz-UZ">O‘zbekcha (uz-UZ)</option>
                    <option value="tr-TR">Turkcha fallback (tr-TR)</option>
                    <option value="ru-RU">Ruscha (ru-RU)</option>
                    <option value="en-US">Inglizcha (en-US)</option>
                  </select>
                </label>
              </div>

              <button
                type="button"
                onClick={() =>
                  onUpdateVoiceSettings({
                    soundEffects: !voiceSettings.soundEffects,
                  })
                }
                className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium text-slate-700"
              >
                {voiceSettings.soundEffects
                  ? 'Chaqiruv signali: Yoqilgan'
                  : "Chaqiruv signali: O'chiq"}
              </button>
            </div>
          </div>
        </section>

        {/* Event Log */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Voqealar jurnali
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Ovozli o‘qish, qo‘ng‘iroq va SMS harakatlari tarixi
              </p>
            </div>
            {eventLog.length > 0 && (
              <button
                type="button"
                onClick={onClearLog}
                className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Tozalash</span>
              </button>
            )}
          </div>

          {eventLog.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Hali voqealar qayd etilmadi.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto">
              {eventLog.map((entry) => (
                <li key={entry.id} className="py-3 flex items-start gap-3">
                  <span className="text-xs font-mono tabular-nums text-slate-400 pt-0.5 shrink-0">
                    {entry.time}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900">
                      {entry.title}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {entry.detail}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Right Column: Event Simulator & Permissions */}
      <div className="lg:col-span-5 space-y-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Kiruvchi qo‘ng‘iroq va SMS simulyatori
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            ContactHelper, CallStateReceiver va SmsReceiver ishlashini jonli tekshiring.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="sim-contact-picker"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kontaktdan tanlang
              </label>
              <select
                id="sim-contact-picker"
                value={
                  contacts.some((c) => c.phoneNumber === simNumber)
                    ? simNumber
                    : ''
                }
                onChange={(e) => {
                  if (e.target.value) setSimNumber(e.target.value);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-teal-600"
              >
                <option value="">Maxsus yoki noma’lum raqam...</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.phoneNumber}>
                    {c.name} ({c.phoneNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sim-phone-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Telefon raqami
              </label>
              <input
                id="sim-phone-input"
                type="text"
                value={simNumber}
                onChange={(e) => setSimNumber(e.target.value)}
                placeholder="+998901234567 (yoki bo'sh qoldiring)"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="sim-sms-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                SMS matni
              </label>
              <input
                id="sim-sms-input"
                type="text"
                value={simSmsBody}
                onChange={(e) => setSimSmsBody(e.target.value)}
                placeholder="SMS xabar matni..."
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSimulateCall(simNumber)}
                disabled={callSession.phase !== 'idle'}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
              >
                <PhoneIncoming className="w-4 h-4" />
                <span>Qo'ng'iroq yuborish</span>
              </button>

              <button
                type="button"
                onClick={() => onSimulateSms(simNumber, simSmsBody)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-slate-600" />
                <span>SMS yuborish</span>
              </button>
            </div>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                {allPermissionsGranted ? (
                  <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
                )}
                <span>Ruxsatlar ({grantedCount}/{permissions.length})</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {allPermissionsGranted
                  ? 'Barcha ruxsatlar berildi. Ilova tayyor!'
                  : "Ba'zi ruxsatlar berilmadi. Sozlamalardan yoqing."}
              </p>
            </div>

            {!allPermissionsGranted && (
              <button
                type="button"
                onClick={onGrantAllPermissions}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 whitespace-nowrap shrink-0"
              >
                Barchasini yoqish
              </button>
            )}
          </div>

          <div className="mt-4 pb-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900">
                Brauzer mikrofoni
              </div>
              <div className="text-xs text-slate-500">
                {micPermissionStatus === 'granted'
                  ? 'Mikrofonga ruxsat berilgan'
                  : micPermissionStatus === 'denied'
                    ? 'Mikrofon ruxsati rad etilgan'
                    : 'Haqiqiy ovoz tanish uchun mikrofonni yoqing'}
              </div>
            </div>
            <button
              type="button"
              onClick={onRequestBrowserMic}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {micPermissionStatus === 'granted' ? 'Tekshirilgan' : 'Ruxsat so‘rash'}
            </button>
          </div>

          <ul className="divide-y divide-slate-100 mt-1">
            {permissions.map((perm) => (
              <li
                key={perm.key}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 flex items-center gap-1.5">
                    {perm.granted ? (
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <span className="truncate">{perm.label}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {perm.description} ·{' '}
                    <span className="font-mono text-[11px]">{perm.key}</span>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={perm.granted}
                  aria-label={`${perm.label} ruxsatini almashtirish`}
                  onClick={() => onTogglePermission(perm.key)}
                  className={`min-h-[44px] min-w-[56px] px-3 rounded-xl text-xs font-semibold border transition-colors shrink-0 ${
                    perm.granted
                      ? 'bg-teal-50 border-teal-200 text-teal-800'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  {perm.granted ? 'Faol' : "O'chiq"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
