import { MessageSquarePlus, PhoneIncoming, Plus, Search, Trash2, User } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { Contact } from '../types/assistant';
import { formatPhoneDisplay, getContactName } from '../utils/contactHelper';

interface ContactsViewProps {
  contacts: Contact[];
  hasReadContactsPermission: boolean;
  onAddContact: (contact: Omit<Contact, 'id'>) => void;
  onDeleteContact: (id: string) => void;
  onSimulateCall: (phoneNumber: string) => void;
  onSimulateSms: (phoneNumber: string, body: string) => void;
}

export function ContactsView({
  contacts,
  hasReadContactsPermission,
  onAddContact,
  onDeleteContact,
  onSimulateCall,
  onSimulateSms,
}: ContactsViewProps) {
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [relation, setRelation] = useState('');
  const [lookupInput, setLookupInput] = useState('+998901234567');

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.phoneNumber.toLowerCase().includes(query) ||
        (c.relation ?? '').toLowerCase().includes(query)
    );
  }, [contacts, search]);

  const lookupResult = useMemo(
    () => getContactName(contacts, lookupInput, hasReadContactsPermission),
    [contacts, lookupInput, hasReadContactsPermission]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phoneNumber.trim()) return;
    onAddContact({
      name: name.trim(),
      phoneNumber: phoneNumber.trim(),
      relation: relation.trim() || undefined,
    });
    setName('');
    setPhoneNumber('');
    setRelation('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Kontaktlar kitobi
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Jami {contacts.length} ta kontakt ·{' '}
              {hasReadContactsPermission
                ? 'READ_CONTACTS ruxsati faol'
                : 'READ_CONTACTS ruxsati o‘chirilgan (raqam ko‘rsatiladi)'}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ism yoki raqam..."
              aria-label="Kontakt qidirish"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>
        </div>

        {filteredContacts.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              Mos kontakt topilmadi
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Qidiruv so‘zini o‘zgartiring yoki o‘ng tomondan yangi kontakt qo‘shing.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredContacts.map((contact) => (
              <li
                key={contact.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {contact.name}
                    </p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5 truncate">
                      {formatPhoneDisplay(contact.phoneNumber)}
                      {contact.relation ? ` · ${contact.relation}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSimulateCall(contact.phoneNumber)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <PhoneIncoming className="w-3.5 h-3.5 text-teal-600" />
                    <span>Qo'ng'iroq</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSimulateSms(
                        contact.phoneNumber,
                        `Salom! Bu ${contact.name}dan sinov xabari.`
                      )
                    }
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5 text-slate-600" />
                    <span>SMS</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteContact(contact.id)}
                    aria-label={`${contact.name} kontaktini o'chirish`}
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-transparent text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="lg:col-span-5 space-y-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Yangi kontakt qo'shish
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Saqlangan kontaktlar kiruvchi qo'ng'iroq va SMSda ovoz bilan o'qiladi.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Ism va familiya
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masalan: Jasurbek Alimov"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="contact-phone"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Telefon raqami
              </label>
              <input
                id="contact-phone"
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="contact-relation"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Guruh yoki izoh (ixtiyoriy)
              </label>
              <input
                id="contact-relation"
                type="text"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder="Oila, Ish, Do'st..."
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition-colors inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Kontaktni saqlash</span>
            </button>
          </form>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">
            ContactHelper qidiruv sinovi
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Raqam bo'yicha ism qanday aniqlanishini tekshiring (bo'sh qoldirilsa: Noma'lum raqam).
          </p>

          <div className="mt-4 space-y-3">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Raqam kiriting..."
              aria-label="ContactHelper sinov raqami"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-teal-600"
            />
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">
                getContactName() natijasi
              </div>
              <div className="text-base font-semibold text-slate-900 mt-1">
                {lookupResult.displayName}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {lookupResult.isUnknown
                  ? "Bo'sh qiymat kiritildi"
                  : lookupResult.matchedContact
                    ? `Kontakt topildi · ${lookupResult.matchedContact.relation ?? 'Saqlangan'}`
                    : hasReadContactsPermission
                      ? 'Kontaktlarda topilmadi, raqam qaytarildi'
                      : 'READ_CONTACTS ruxsati yo‘q'}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
