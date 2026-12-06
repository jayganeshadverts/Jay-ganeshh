export const INQUIRY_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 120,
  serviceMax: 80,
  messageMin: 10,
  messageMax: 1500,
  pinMin: 4,
  pinMax: 20,
  maxImageBytes: 8 * 1024 * 1024, // 8 MB
} as const;

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const UNSAFE_MARKUP_RE =
  /<\s*\/?\s*(script|iframe|object|embed|svg|style|link|meta|form)\b|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|\bon\w+\s*=/i;

// Allow Unicode letters + Devanagari/combining marks + spaces, dots, hyphens, apostrophes
const HUMAN_NAME_ALLOWED_RE = /^[\p{L}\p{M}\s.'-]+$/u;
const HAS_LETTERS_RE = /\p{L}{2,}/u;
const LETTER_COUNT_RE = /\p{L}/gu;
const REPEATED_CHAR_RE = /(.)\1{4,}/u;
const STRICT_EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const URL_FLOOD_RE = /(https?:\/\/|www\.)/gi;
const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i;
const GTAG_ID_RE = /^(G|AW|GT|DC)-[A-Z0-9]{4,16}$/;

const BLOCKED_FAKE_PHONES = new Set([
  "0123456789",
  "1234567890",
  "9876543210",
  "0987654321",
  "6789012345",
  "9999999999",
  "8888888888",
  "7777777777",
  "6666666666",
]);

export function containsUnsafeMarkup(value: string): boolean {
  return UNSAFE_MARKUP_RE.test(value) || /[<>]/.test(value);
}

/** Strips ASCII control characters & zero-width spaces and collapses whitespace. */
export function cleanPlainText(value: string, maxLen = 200): string {
  return value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/** Normalizes multiline text safely while preserving intentional line breaks. */
export function cleanMultilineText(value: string, maxLen = 1500): string {
  return value
    .replace(/\r\n?/g, "\n")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200D\uFEFF]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLen);
}

export function validateHumanName(raw: string): { valid: boolean; value: string; error?: string } {
  const value = cleanPlainText(raw, INQUIRY_LIMITS.nameMax + 10);
  if (!value || value.length < INQUIRY_LIMITS.nameMin) {
    return { valid: false, value, error: "Please enter your full name (at least 2 characters)." };
  }
  if (value.length > INQUIRY_LIMITS.nameMax) {
    return {
      valid: false,
      value: value.slice(0, INQUIRY_LIMITS.nameMax),
      error: `Name cannot exceed ${INQUIRY_LIMITS.nameMax} characters.`,
    };
  }
  if (containsUnsafeMarkup(value)) {
    return { valid: false, value, error: "Please enter a valid name without special symbols." };
  }
  if (!HUMAN_NAME_ALLOWED_RE.test(value)) {
    return {
      valid: false,
      value,
      error: "Name should contain letters only (no numbers or unusual symbols).",
    };
  }
  const letters = value.match(LETTER_COUNT_RE) ?? [];
  if (letters.length < 2 || REPEATED_CHAR_RE.test(value)) {
    return { valid: false, value, error: "Please enter a genuine name." };
  }
  return { valid: true, value };
}

/**
 * Validates strict Indian phone/WhatsApp numbers:
 * - 10-digit mobile starting 6-9 (with optional +91 / 91 / leading 0)
 * - 10- or 11-digit Indian STD landline starting with 0 (e.g. 020-25431234)
 * - Blocks all-identical digits, sequential test numbers, letters, or excessive length.
 */
export function validateIndianPhone(raw: string): { valid: boolean; formatted: string; error?: string } {
  const cleaned = cleanPlainText(raw, 25);
  if (!cleaned) {
    return {
      valid: false,
      formatted: "",
      error: "Please enter a valid 10-digit Indian mobile or STD number.",
    };
  }
  if (/[a-zA-Z<>]/.test(cleaned) || !/^[+\d\s\-().]+$/.test(cleaned)) {
    return {
      valid: false,
      formatted: cleaned,
      error: "Phone number should contain digits only (plus optional +91).",
    };
  }

  const digits = cleaned.replace(/\D/g, "");
  let national10 = "";
  let isLandline = false;

  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    national10 = digits;
  } else if (digits.length === 11 && /^0[6-9]\d{9}$/.test(digits)) {
    national10 = digits.slice(1);
  } else if (digits.length === 12 && /^91[6-9]\d{9}$/.test(digits)) {
    national10 = digits.slice(2);
  } else if ((digits.length === 10 || digits.length === 11) && /^0[1-9]\d{8,9}$/.test(digits)) {
    isLandline = true;
    national10 = digits;
  } else {
    return {
      valid: false,
      formatted: cleaned,
      error: "Enter a valid 10-digit Indian mobile number (starting with 6-9) or Pune STD landline.",
    };
  }

  // Reject identical repeated digits (e.g. 9999999999, 0000000000, 02000000000)
  const coreDigits = isLandline ? national10.slice(3) : national10;
  if (/^(\d)\1+$/.test(coreDigits) || BLOCKED_FAKE_PHONES.has(national10)) {
    return {
      valid: false,
      formatted: cleaned,
      error: "Please enter a real phone number so we can reach you.",
    };
  }

  // Reject >= 7 consecutive identical digits inside the number (e.g. 9800000000)
  if (/(\d)\1{6,}/.test(national10)) {
    return {
      valid: false,
      formatted: cleaned,
      error: "That phone number looks invalid. Please double-check the digits.",
    };
  }

  return {
    valid: true,
    formatted: isLandline ? national10 : `+91 ${national10}`,
  };
}

export function validateEmailAddress(
  raw: string,
  required = false
): { valid: boolean; value: string; error?: string } {
  const value = cleanPlainText(raw, INQUIRY_LIMITS.emailMax + 10).toLowerCase();
  if (!value) {
    if (required) {
      return { valid: false, value: "", error: "Please enter an email address." };
    }
    return { valid: true, value: "" };
  }
  if (value.length > INQUIRY_LIMITS.emailMax) {
    return {
      valid: false,
      value,
      error: `Email cannot exceed ${INQUIRY_LIMITS.emailMax} characters.`,
    };
  }
  if (
    /\s/.test(value) ||
    value.includes("..") ||
    !STRICT_EMAIL_RE.test(value) ||
    containsUnsafeMarkup(value)
  ) {
    return { valid: false, value, error: "Please enter a valid email address (e.g. name@gmail.com)." };
  }
  const tld = value.split(".").pop() ?? "";
  if (!/^[a-z]{2,12}$/.test(tld)) {
    return { valid: false, value, error: "Email domain extension looks invalid." };
  }
  return { valid: true, value };
}

export function validateInquiryMessage(raw: string): { valid: boolean; value: string; error?: string } {
  const value = cleanMultilineText(raw, INQUIRY_LIMITS.messageMax + 20);
  if (value.length < INQUIRY_LIMITS.messageMin) {
    return {
      valid: false,
      value,
      error: `Please share at least ${INQUIRY_LIMITS.messageMin} characters (size, quantity, or timeline).`,
    };
  }
  if (value.length > INQUIRY_LIMITS.messageMax) {
    return {
      valid: false,
      value: value.slice(0, INQUIRY_LIMITS.messageMax),
      error: `Message cannot exceed ${INQUIRY_LIMITS.messageMax} characters.`,
    };
  }
  if (containsUnsafeMarkup(value)) {
    return {
      valid: false,
      value,
      error: "Please remove HTML tags or script-like characters from your message.",
    };
  }
  if (!HAS_LETTERS_RE.test(value) || REPEATED_CHAR_RE.test(value.replace(/\s+/g, ""))) {
    return {
      valid: false,
      value,
      error: "Please describe your printing or signage requirement clearly.",
    };
  }
  const linkMatches = value.match(URL_FLOOD_RE) ?? [];
  if (linkMatches.length > 2) {
    return {
      valid: false,
      value,
      error: "Please remove extra links from your inquiry message.",
    };
  }
  return { valid: true, value };
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  sanitized: {
    name: string;
    phone: string;
    email: string;
    service: string;
    message: string;
  };
}

export function validateInquiryPayload(
  input: {
    name: string;
    phone: string;
    email?: string;
    service: string;
    message: string;
  },
  allowedServices?: string[]
): InquiryValidationResult {
  const errors: Record<string, string> = {};

  const nameRes = validateHumanName(input.name);
  if (!nameRes.valid && nameRes.error) errors.name = nameRes.error;

  const phoneRes = validateIndianPhone(input.phone);
  if (!phoneRes.valid && phoneRes.error) errors.phone = phoneRes.error;

  const emailRes = validateEmailAddress(input.email ?? "", false);
  if (!emailRes.valid && emailRes.error) errors.email = emailRes.error;

  const msgRes = validateInquiryMessage(input.message);
  if (!msgRes.valid && msgRes.error) errors.message = msgRes.error;

  let cleanService = cleanPlainText(input.service, INQUIRY_LIMITS.serviceMax);
  if (!cleanService || containsUnsafeMarkup(cleanService)) {
    cleanService = allowedServices?.[0] || "Other Custom Printing";
  } else if (allowedServices && allowedServices.length > 0) {
    const allowedSet = new Set([...allowedServices, "Other Custom Printing"]);
    if (!allowedSet.has(cleanService)) {
      cleanService = "Other Custom Printing";
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name: nameRes.value,
      phone: phoneRes.formatted,
      email: emailRes.value,
      service: cleanService,
      message: msgRes.value,
    },
  };
}

export function isSafeUrl(
  raw: string,
  options: { allowRelative?: boolean; allowDataImage?: boolean; allowEmpty?: boolean } = {}
): boolean {
  const { allowRelative = true, allowDataImage = false, allowEmpty = false } = options;
  const trimmed = cleanPlainText(raw, 2000);
  if (!trimmed) return allowEmpty;
  if (containsUnsafeMarkup(trimmed)) return false;

  if (allowRelative && /^\/[^/]/.test(trimmed)) {
    return !/\s/.test(trimmed);
  }
  if (allowDataImage && SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function validatePinFormat(raw: string): { valid: boolean; pin: string; error?: string } {
  const pin = raw.trim();
  if (pin.length < INQUIRY_LIMITS.pinMin || pin.length > INQUIRY_LIMITS.pinMax) {
    return {
      valid: false,
      pin,
      error: `Passcode must be between ${INQUIRY_LIMITS.pinMin} and ${INQUIRY_LIMITS.pinMax} characters.`,
    };
  }
  if (/\s/.test(pin) || containsUnsafeMarkup(pin)) {
    return { valid: false, pin, error: "Passcode cannot contain spaces or HTML characters." };
  }
  return { valid: true, pin };
}

export function validateGoogleTagId(raw: string): { valid: boolean; value: string; error?: string } {
  const value = cleanPlainText(raw, 30).toUpperCase();
  if (!value) return { valid: true, value: "" };
  if (!GTAG_ID_RE.test(value)) {
    return {
      valid: false,
      value,
      error: "Tag ID should match G-XXXXXXXXXX or AW-XXXXXXXXXX.",
    };
  }
  return { valid: true, value };
}

export function validateImageUpload(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
    return {
      valid: false,
      error: "Please upload a valid image file (PNG, JPG, WebP, GIF, or AVIF).",
    };
  }
  if (file.size > INQUIRY_LIMITS.maxImageBytes) {
    return {
      valid: false,
      error: "Image file size must be 8 MB or smaller.",
    };
  }
  return { valid: true };
}
