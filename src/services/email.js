const WEBMAIL_DOMAINS = {
  gmail: new Set(["gmail.com", "googlemail.com"]),
  yahoo: new Set(["yahoo.com", "yahoo.co.uk", "yahoo.ca", "yahoo.com.au", "yahoo.co.in", "ymail.com", "rocketmail.com"]),
  outlook: new Set(["outlook.com", "hotmail.com", "live.com", "msn.com"]),
};

export function getEmailLinkProps(value) {
  const email = String(value || "").trim();
  const domain = email.split("@").at(-1)?.toLocaleLowerCase("en");
  const recipient = encodeURIComponent(email);

  if (WEBMAIL_DOMAINS.gmail.has(domain)) {
    return { href: `https://mail.google.com/mail/?view=cm&fs=1&to=${recipient}`, target: "_blank", rel: "noopener noreferrer" };
  }
  if (WEBMAIL_DOMAINS.yahoo.has(domain) || domain?.startsWith("yahoo.")) {
    return { href: `https://compose.mail.yahoo.com/?to=${recipient}`, target: "_blank", rel: "noopener noreferrer" };
  }
  if (WEBMAIL_DOMAINS.outlook.has(domain)) {
    return { href: `https://outlook.live.com/mail/0/deeplink/compose?to=${recipient}`, target: "_blank", rel: "noopener noreferrer" };
  }

  return { href: `mailto:${email}` };
}
