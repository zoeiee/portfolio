/** Approved contact destinations. Only change this configuration to replace links.
 * The temporary résumé route is available on localhost in development only.
 * To publish an approved PDF later, set resumePdf and resumePreviewOnly:false. */
export const CONTACT = {
  name: "Aditi Jha",
  resumePreview: "/local-resume-preview.png",
  email: "aditi.jha.workdesk@gmail.com",
  linkedinUrl: "https://www.linkedin.com/in/aditi-jha-335048378/",
  githubUrl: "https://github.com/zoeiee",
  resumePdf: "/local-resume.pdf",
  resumePreviewOnly: true,
} satisfies ContactDetails;

export type ContactDetails = {
  name?: string;
  resumePreview?: string | null;
  email: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  resumePdf: string | null;
  resumePreviewOnly?: boolean;
};
export function emailAddress(value: string | null) {
  return value && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value) && !/[\r\n]/.test(value) ? value : null;
}
function webLink(value: string | null) {
  if (!value) return null;
  try { const url = new URL(value); return ["https:","http:"].includes(url.protocol) ? url.href : null; } catch { return null; }
}
function resumeLink(value: string | null) {
  if (!value) return null;
  if (/^\/(?!\/)[^?#]*\.pdf$/i.test(value)) return value;
  const href = webLink(value);
  return href && /\.pdf$/i.test(new URL(href).pathname) ? href : null;
}
export function contactLinks(details: ContactDetails, previewResumeAvailable = false) {
  const email = emailAddress(details.email);
  return [
    { id:"email",label:"Email",text:email,href:email?`mailto:${encodeURIComponent(email).replace("%40","@")}`:null,external:false },
    { id:"linkedin",label:"LinkedIn",text:details.linkedinUrl?.replace(/^https?:\/\/(?:www\.)?/,""),href:webLink(details.linkedinUrl),external:true },
    { id:"github",label:"GitHub",text:details.githubUrl?.replace(/^https?:\/\/(?:www\.)?/,""),href:webLink(details.githubUrl),external:true },
    { id:"resume",label:"Résumé",text:"Open PDF",href:!details.resumePreviewOnly||previewResumeAvailable?resumeLink(details.resumePdf):null,external:true },
  ].flatMap(link=>link.href?[{...link,href:link.href}]:[]);
}
