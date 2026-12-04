import { Contact } from '../types/assistant';

/**
 * Strips non-digit characters for fuzzy phone lookup similar to Android's
 * ContactsContract.PhoneLookup.CONTENT_FILTER_URI behavior.
 */
export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

/**
 * Mirrors ContactHelper.getContactName(context, phoneNumber)
 */
export function getContactName(
  contacts: Contact[],
  phoneNumber: string | null | undefined,
  hasReadContactsPermission = true
): { displayName: string; matchedContact: Contact | null; isUnknown: boolean } {
  const trimmed = phoneNumber?.trim() ?? '';
  if (!trimmed) {
    return {
      displayName: "Noma'lum raqam",
      matchedContact: null,
      isUnknown: true,
    };
  }

  if (!hasReadContactsPermission) {
    return {
      displayName: trimmed,
      matchedContact: null,
      isUnknown: false,
    };
  }

  const targetDigits = normalizePhoneDigits(trimmed);
  if (!targetDigits) {
    return {
      displayName: trimmed,
      matchedContact: null,
      isUnknown: false,
    };
  }

  const matched = contacts.find((contact) => {
    const contactDigits = normalizePhoneDigits(contact.phoneNumber);
    if (!contactDigits) return false;
    if (contactDigits === targetDigits) return true;
    // Match trailing 9 local digits (e.g. +998901234567 vs 901234567)
    const minTail = Math.min(9, contactDigits.length, targetDigits.length);
    return (
      minTail >= 7 &&
      contactDigits.slice(-minTail) === targetDigits.slice(-minTail)
    );
  });

  if (matched) {
    return {
      displayName: matched.name,
      matchedContact: matched,
      isUnknown: false,
    };
  }

  return {
    displayName: trimmed,
    matchedContact: null,
    isUnknown: false,
  };
}

export function formatPhoneDisplay(phone: string): string {
  const digits = normalizePhoneDigits(phone);
  if (digits.length === 12 && digits.startsWith('998')) {
    return `+998 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`;
  }
  return phone;
}
