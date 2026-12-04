export interface Contact {
  id: string;
  name: string;
  phoneNumber: string;
  relation?: string;
}

export interface SmsMessage {
  id: string;
  senderNumber: string;
  body: string;
  receivedAt: string;
  readAloud: boolean;
}

export type PermissionKey =
  | 'READ_PHONE_STATE'
  | 'ANSWER_PHONE_CALLS'
  | 'READ_CONTACTS'
  | 'RECEIVE_SMS'
  | 'READ_SMS'
  | 'RECORD_AUDIO'
  | 'MODIFY_AUDIO_SETTINGS';

export interface PermissionItem {
  key: PermissionKey;
  label: string;
  description: string;
  granted: boolean;
  requiredFor: string;
}

export type CallPhase = 'idle' | 'ringing' | 'active';

export interface CallSession {
  phase: CallPhase;
  callerNumber: string;
  callerName: string;
  startedAt: number | null;
  answeredAt: number | null;
  speakerphoneOn: boolean;
}

export type EventCategory = 'tts' | 'call' | 'sms' | 'voice' | 'permission';

export interface EventLogEntry {
  id: string;
  time: string;
  category: EventCategory;
  title: string;
  detail: string;
}

export type AppTab = 'dashboard' | 'contacts' | 'sms' | 'code';

export interface VoiceSettings {
  speechRate: number;
  speechLang: string;
  autoListenOnCall: boolean;
  autoReadSms: boolean;
  soundEffects: boolean;
}
