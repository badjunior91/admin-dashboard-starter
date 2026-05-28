const greekPhoneRegex = /^\+3069\d{8}$/;

export function normalizeIdentifier(identifier: string) {
  const value = identifier.trim();

  if (value.includes("@")) {
    return { type: "email" as const, value: value.toLowerCase() };
  }

  const compact = value.replace(/[\s()-]/g, "");
  const normalized = compact.startsWith("0030")
    ? `+30${compact.slice(4)}`
    : compact.startsWith("69")
      ? `+30${compact}`
      : compact;

  return { type: "phone" as const, value: normalized };
}

export function isValidGreekPhone(phone: string) {
  return greekPhoneRegex.test(phone);
}
