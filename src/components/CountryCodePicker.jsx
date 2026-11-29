import { useEffect, useMemo, useRef, useState } from "react";
import { getCountryCallingCode } from "react-phone-number-input";

function countryFlag(country) {
  if (!country || country.length !== 2) return "🌐";
  return String.fromCodePoint(...Array.from(country.toUpperCase(), (letter) => letter.charCodeAt(0) + 127397));
}

function CountryFlag({ country }) {
  const [failed, setFailed] = useState(false);
  if (!country || country.length !== 2 || failed) return <span className="country-flag-emoji" aria-hidden="true">{countryFlag(country)}</span>;
  return <img className="country-flag-image" src={`/country-flags/${country.toUpperCase()}.svg`} alt="" loading="lazy" onError={() => setFailed(true)} />;
}

export default function CountryCodePicker({ value, onChange, onCountryChange, options = [], labels = {}, disabled, readOnly, language = "ar", name }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const currentLabel = labels[value] || value || (language === "en" ? "Choose country" : "اختر الدولة");
  const countries = useMemo(() => options.filter((option) => option.value && option.value.length === 2), [options]);
  const filteredCountries = useMemo(() => {
    const search = query.trim().toLocaleLowerCase(language === "ar" ? "ar" : "en");
    if (!search) return countries;
    return countries.filter((option) => {
      const dialCode = `+${getCountryCallingCode(option.value)}`;
      return `${option.label} ${option.value} ${dialCode}`.toLocaleLowerCase(language === "ar" ? "ar" : "en").includes(search);
    });
  }, [countries, language, query]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => { if (event.key === "Escape") setIsOpen(false); };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return <div className="country-code-picker" ref={rootRef}>
    <button type="button" className="country-code-trigger" name={name} aria-label={labels.country || (language === "en" ? "Country" : "الدولة")} aria-expanded={isOpen} aria-haspopup="listbox" disabled={disabled || readOnly} onClick={() => { setIsOpen((open) => !open); setQuery(""); }}>
      <span className="country-flag" aria-hidden="true"><CountryFlag country={value} /></span>
      <span className="country-dial-code">{value ? `+${getCountryCallingCode(value)}` : ""}</span>
      <span className="country-chevron" aria-hidden="true">⌄</span>
      <span className="sr-only">{currentLabel}</span>
    </button>
    {isOpen && <div className="country-code-menu">
      <input className="country-search" type="search" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={language === "en" ? "Search country or code" : "ابحث عن دولة أو مفتاح"} aria-label={language === "en" ? "Search countries" : "ابحث عن دولة"} />
      <div className="country-code-options" role="listbox" aria-label={labels.country || currentLabel}>
        {filteredCountries.length ? filteredCountries.map((option) => <button type="button" role="option" aria-selected={option.value === value} className="country-code-option" key={option.value} onClick={() => { onChange(option.value); onCountryChange?.(option.value); setIsOpen(false); setQuery(""); }}>
          <span className="country-flag" aria-hidden="true"><CountryFlag country={option.value} /></span><span className="country-option-name">{option.label}</span><span className="country-option-dial">+{getCountryCallingCode(option.value)}</span>
        </button>) : <p className="country-no-results">{language === "en" ? "No matching country" : "لا توجد دولة مطابقة"}</p>}
      </div>
    </div>}
  </div>;
}
