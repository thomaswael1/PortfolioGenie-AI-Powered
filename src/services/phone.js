import { getCountryCallingCode, isValidPhoneNumber, parsePhoneNumber } from "react-phone-number-input";
import { getExampleNumber } from "libphonenumber-js/min";
import phoneExamples from "libphonenumber-js/examples.mobile.json";

function toAsciiDigits(value) {
  return String(value || "").replace(/[٠-٩۰-۹]/gu, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

export function normalizeInternationalPhone(value) {
  const normalized = toAsciiDigits(value).trim().replace(/^00/u, "+");
  if (!/^[+0-9\s().-]+$/u.test(normalized)) return "";
  try {
    return parsePhoneNumber(normalized, "EG")?.number || "";
  } catch {
    return "";
  }
}

export function isValidInternationalPhone(value) {
  const number = normalizeInternationalPhone(value);
  return Boolean(number && isValidPhoneNumber(number));
}

export function isValidPhoneForCountry(value, country) {
  const number = normalizeInternationalPhone(value);
  if (!number || !isValidPhoneNumber(number)) return false;
  try {
    const parsed = parsePhoneNumber(number);
    const expectedLength = getExampleNumber(country, phoneExamples)?.nationalNumber.length;
    return parsed?.countryCallingCode === getCountryCallingCode(country)
      && (!expectedLength || parsed.nationalNumber.length === expectedLength);
  } catch {
    return false;
  }
}

export function inferPhoneCountry(value) {
  const number = normalizeInternationalPhone(value);
  try { return number ? parsePhoneNumber(number)?.country : undefined; } catch { return undefined; }
}

export function getWhatsAppUrl(value) {
  const phone = normalizeInternationalPhone(value);
  return phone && isValidPhoneNumber(phone) ? `https://wa.me/${phone.slice(1)}` : "";
}
