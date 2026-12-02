import { forwardRef } from "react";
import { getExampleNumber } from "libphonenumber-js/min";
import phoneExamples from "libphonenumber-js/examples.mobile.json";

function getNationalFormat(country) {
  try {
    const example = getExampleNumber(country, phoneExamples)?.formatNational() || "";
    return country === "EG" ? example.replace(/^0(?=\d)/u, "") : example;
  } catch {
    return "";
  }
}

function formatLikeExample(value, country) {
  let digits = String(value || "").replace(/\D/gu, "");
  if (country === "EG" && digits.startsWith("0") && digits.length > 1) digits = digits.slice(1);
  if (!digits) return "";

  const format = getNationalFormat(country);
  const parts = format.match(/\d+|\D+/gu) || [];
  let result = "";
  let position = 0;
  for (const part of parts) {
    if (/^\d+$/u.test(part)) {
      const chunk = digits.slice(position, position + part.length);
      result += chunk;
      position += chunk.length;
      if (position >= digits.length) break;
    } else if (position < digits.length) {
      result += part;
    }
  }
  return result + digits.slice(position);
}

const CountryPhoneInput = forwardRef(function CountryPhoneInput({ value, displayCountry, ...props }, ref) {
  return <input {...props} ref={ref} value={formatLikeExample(value, displayCountry)} />;
});

export { getNationalFormat };
export default CountryPhoneInput;
