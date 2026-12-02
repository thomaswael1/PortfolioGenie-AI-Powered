import { getWhatsAppUrl } from "../services/phone.js";

export default function WhatsAppLink({ phone, language = "ar", className = "", children, showIcon = false }) {
  const href = getWhatsAppUrl(phone);
  if (!href) return <span className={className}>{children || phone}</span>;
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${language === "en" ? "Message on WhatsApp" : "راسلني على واتساب"}: ${phone}`}>{showIcon && <svg className="contact-icon whatsapp-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.96 9.96 0 0 0-8.55 15.1L2 22l5.04-1.32A9.96 9.96 0 1 0 12.04 2Zm0 18.18c-1.52 0-3.02-.4-4.33-1.16l-.31-.18-2.99.78.8-2.91-.2-.32A8.2 8.2 0 1 1 12.04 20.18Zm4.5-6.15c-.25-.13-1.5-.74-1.73-.82-.23-.08-.4-.13-.57.13-.17.25-.65.82-.8.99-.15.17-.3.19-.55.06-.25-.13-1.06-.39-2.02-1.24-.75-.66-1.25-1.48-1.4-1.73-.14-.25-.01-.39.11-.51.11-.11.25-.29.38-.44.12-.15.16-.25.25-.42.08-.17.04-.32-.02-.45-.06-.12-.57-1.37-.78-1.87-.21-.49-.42-.42-.57-.43h-.49c-.17 0-.44.06-.67.32s-.88.86-.88 2.1.9 2.44 1.03 2.61c.12.16 1.77 2.71 4.29 3.8.6.26 1.06.41 1.43.52.6.19 1.15.16 1.58.1.48-.07 1.5-.61 1.71-1.2.21-.59.21-1.1.15-1.2-.06-.1-.23-.16-.48-.29Z" /></svg>}{children || phone}</a>;
}
