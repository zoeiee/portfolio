/** Public contact details already associated with Aditi's connected GitHub profile.
 * Add LinkedIn, Twitter/X and a real résumé PDF here when they are supplied. */
export const CONTACT = {
  name: "Aditi Jha",
  country: "India",
  email: "aditijha934@gmail.com",
  linkedinUrl: null,
  githubUrl: "https://github.com/zoeiee",
  twitterUrl: null,
  resumePdf: null,
} satisfies ContactDetails;

export type ContactDetails = {
  name: string;
  country: string;
  email: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  twitterUrl: string | null;
  resumePdf: string | null;
};

export function emailAddress(value: string | null) {
  return value && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value) && !/[\r\n]/.test(value) ? value : null;
}

function webLink(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function resumeLink(value: string | null) {
  if (!value) return null;
  if (/^\/(?!\/)[^?#]*\.pdf$/i.test(value)) return value;
  const href = webLink(value);
  return href && /\.pdf$/i.test(new URL(href).pathname) ? href : null;
}

export function contactLinks(details: ContactDetails) {
  const email = emailAddress(details.email);
  return [
    { id: "email", number: "01", label: "Email", href: email ? `mailto:${encodeURIComponent(email).replace("%40", "@")}` : null, external: false },
    { id: "linkedin", number: "02", label: "LinkedIn", href: webLink(details.linkedinUrl), external: true },
    { id: "github", number: "03", label: "GitHub", href: webLink(details.githubUrl), external: true },
    { id: "resume", number: "04", label: "Résumé", href: resumeLink(details.resumePdf), external: true },
    { id: "twitter", number: "05", label: "Twitter / X", href: webLink(details.twitterUrl), external: true },
  ].flatMap(link => link.href ? [{ ...link, href: link.href }] : []);
}
