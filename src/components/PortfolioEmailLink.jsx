import { getEmailLinkProps } from "../services/email.js";

export default function PortfolioEmailLink({ email, language = "ar", className = "" }) {
  if (!email) return null;
  return <a {...getEmailLinkProps(email)} className={className} aria-label={`${language === "en" ? "Email" : "البريد الإلكتروني"}: ${email}`}><svg className="contact-icon email-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>{email}<span className="contact-arrow" aria-hidden="true">↗</span></a>;
}
