import { MessageSquare, Send, Volume2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Contact, SmsMessage } from '../types/assistant';
import { formatPhoneDisplay, getContactName } from '../utils/contactHelper';

interface SmsViewProps {
  messages: SmsMessage[];
  contacts: Contact[];
  hasReadContactsPermission: boolean;
  hasReceiveSmsPermission: boolean;
  autoReadSms: boolean;
  onToggleAutoRead: (enabled: boolean) => void;
  onReadSmsAloud: (msg: SmsMessage) => void;
  onSimulateIncomingSms: (senderNumber: string, body: string) => void;
}

export function SmsView({
  messages,
  contacts,
  hasReadContactsPermission,
  hasReceiveSmsPermission,
  autoReadSms,
  onToggleAutoRead,
  onReadSmsAloud,
  onSimulateIncomingSms,
}: SmsViewProps) {
  const [senderNumber, setSenderNumber] = useState(
    contacts[0]?.phoneNumber ?? '+998901234567'
  );
  const [body, setBody] = useState(
    "Salom, 10 daqiqada yetib boraman, tayyor turavering."
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    onSimulateIncomingSms(senderNumber.trim(), body.trim());
    setBody('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              SMS xabarlar (SmsReceiver)
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {messages.length} ta xabar ·{' '}
              {hasReceiveSmsPermission
                ? 'Yangi SMS avtomatik ushlanadi'
                : 'RECEIVE_SMS ruxsati o‘chirilgan'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleAutoRead(!autoReadSms)}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              autoReadSms
                ? 'bg-teal-50 border-teal-200 text-teal-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {autoReadSms
              ? 'Avtomatik o‘qish: Yoqilgan'
              : 'Avtomatik o‘qish: O‘chiq'}
          </button>
        </div>

        {messages.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              Hozircha SMS xabarlar yo‘q
            </p>
            <p className="text-sm text-slate-500 mt-1">
              O‘ng tomondagi forma orqali kiruvchi SMS simulyatsiyasini yuboring.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {messages.map((msg) => {
              const resolved = getContactName(
                contacts,
                msg.senderNumber,
                hasReadContactsPermission
              );
              return (
                <li key={msg.id} className="py-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-sm font-semibold text-slate-900">
                            {resolved.displayName}
                          </span>
                          <span className="text-xs text-slate-400" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs font-mono tabular-nums text-slate-500">
                            {formatPhoneDisplay(msg.senderNumber)}
                          </span>
                          <span className="text-xs text-slate-400" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs tabular-nums text-slate-500">
                            {msg.receivedAt}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed mt-1.5">
                          {msg.body}
                        </p>
                        <p className="text-xs text-slate-400 mt-1.5">
                          {msg.readAloud ? 'Ovozda o‘qilgan' : 'O‘qilmagan'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onReadSmsAloud(msg)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="w-4 h-4 text-teal-600" />
                      <span>O‘qish</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Kiruvchi SMS sinovi
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          SmsReceiver kelgan xabarni kontaktlar bilan solishtiradi va ovoz chiqarib o‘qiydi.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="sms-contact-select"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Saqlangan kontaktdan tanlash
            </label>
            <select
              id="sms-contact-select"
              value={
                contacts.some((c) => c.phoneNumber === senderNumber)
                  ? senderNumber
                  : ''
              }
              onChange={(e) => {
                if (e.target.value) setSenderNumber(e.target.value);
              }}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-teal-600"
            >
              <option value="">Boshqa raqam kiritish...</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.phoneNumber}>
                  {c.name} ({c.phoneNumber})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sms-sender-number"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Jo‘natuvchi raqami
            </label>
            <input
              id="sms-sender-number"
              type="text"
              value={senderNumber}
              onChange={(e) => setSenderNumber(e.target.value)}
              placeholder="+998901234567"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="sms-body"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              SMS matni
            </label>
            <textarea
              id="sms-body"
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Xabar matnini yozing..."
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 resize-y"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition-colors inline-flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>SMS kelishini simulyatsiya qilish</span>
          </button>
        </form>
      </section>
    </div>
  );
}
