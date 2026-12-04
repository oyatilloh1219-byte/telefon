import { Contact, PermissionItem, SmsMessage, VoiceSettings } from '../types/assistant';

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'c-1',
    name: 'Alisher Karimov',
    phoneNumber: '+998901234567',
    relation: 'Hamkasb',
  },
  {
    id: 'c-2',
    name: 'Madina Rustamova',
    phoneNumber: '+998935551234',
    relation: 'Oila',
  },
  {
    id: 'c-3',
    name: 'Sardor Toshmatov',
    phoneNumber: '+998977774422',
    relation: "Do'st",
  },
  {
    id: 'c-4',
    name: 'Dilnoza Azizova',
    phoneNumber: '+998998881100',
    relation: 'Menejer',
  },
  {
    id: 'c-5',
    name: 'Bobur Yusupov',
    phoneNumber: '+998913339988',
    relation: 'Haydovchi',
  },
];

export const INITIAL_SMS: SmsMessage[] = [
  {
    id: 'sms-1',
    senderNumber: '+998901234567',
    body: "Assalomu alaykum! Bugun soat 15:00 da uchrashuv bo'ladi, unutmayapsizmi?",
    receivedAt: '10:24',
    readAloud: false,
  },
  {
    id: 'sms-2',
    senderNumber: '+998935551234',
    body: "Uyga qaytayotganda non va sut olib keling, iltimos.",
    receivedAt: '09:42',
    readAloud: true,
  },
  {
    id: 'sms-3',
    senderNumber: '+998946001122',
    body: "Hurmatli mijoz, buyurtmangiz yetkazib berishga tayyor.",
    receivedAt: '08:15',
    readAloud: false,
  },
];

export const INITIAL_PERMISSIONS: PermissionItem[] = [
  {
    key: 'READ_PHONE_STATE',
    label: "Qo'ng'iroq holati",
    description: "Kiruvchi qo'ng'iroq va raqamni aniqlash",
    granted: true,
    requiredFor: 'CallStateReceiver',
  },
  {
    key: 'ANSWER_PHONE_CALLS',
    label: "Qo'ng'iroqqa javob berish",
    description: "Ovozli buyruq bilan avtomatik ko'tarish",
    granted: true,
    requiredFor: 'VoiceController',
  },
  {
    key: 'READ_CONTACTS',
    label: 'Kontaktlarni o‘qish',
    description: 'Telefon raqamidan kontakt ismini topish',
    granted: true,
    requiredFor: 'ContactHelper',
  },
  {
    key: 'RECEIVE_SMS',
    label: 'SMS qabul qilish',
    description: 'Yangi kelgan SMS xabarlarni ushlash',
    granted: true,
    requiredFor: 'SmsReceiver',
  },
  {
    key: 'READ_SMS',
    label: "SMS matnini o'qish",
    description: "SMS matnini ovoz chiqarib o'qib berish",
    granted: true,
    requiredFor: 'SmsReceiver',
  },
  {
    key: 'RECORD_AUDIO',
    label: 'Mikrofon (Ovoz tanish)',
    description: '"Alo", "Labbay", "Dinamik" buyruqlarini eshitish',
    granted: true,
    requiredFor: 'SpeechRecognizer',
  },
  {
    key: 'MODIFY_AUDIO_SETTINGS',
    label: 'Audio va dinamik',
    description: 'Karnay (speakerphone) rejimini yoqish',
    granted: true,
    requiredFor: 'AudioManager',
  },
];

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  speechRate: 1.0,
  speechLang: 'uz-UZ',
  autoListenOnCall: true,
  autoReadSms: true,
  soundEffects: true,
};
