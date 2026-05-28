export const messages = {
  INVALID_CREDENTIALS: "Τα στοιχεία σύνδεσης δεν είναι σωστά.",
  INVALID_PHONE: "Το τηλέφωνο πρέπει να είναι σε μορφή +30 και να ξεκινά με 69.",
  SESSION_EXPIRED: "Η συνεδρία έληξε. Συνδεθείτε ξανά.",
  VALIDATION_ERROR: "Ελέγξτε τα στοιχεία που συμπληρώσατε.",
  INVALID_RESET_TOKEN: "Ο σύνδεσμος ανάκτησης δεν είναι έγκυρος ή έχει λήξει.",
  CSRF_CHECK_FAILED: "Το αίτημα απορρίφθηκε για λόγους ασφαλείας.",
  UNKNOWN: "Κάτι πήγε στραβά. Δοκιμάστε ξανά."
} as const;

export type ApiCode = keyof typeof messages;

export function messageFor(code?: string) {
  return messages[(code as ApiCode) || "UNKNOWN"] ?? messages.UNKNOWN;
}
