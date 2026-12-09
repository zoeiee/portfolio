import test from "node:test";
import assert from "node:assert/strict";
import { CONTACT, contactLinks } from "../data/contact.ts";

test("Contact Me uses supplied destinations and omits missing profiles and résumé", () => {
  assert.deepEqual(contactLinks(CONTACT).map(({ id, href }) => ({ id, href })), [
    { id: "email", href: "mailto:aditijha934@gmail.com" },
    { id: "github", href: "https://github.com/zoeiee" },
  ]);
});

test("Contact configuration rejects invalid email, unsafe links and non-PDF résumés", () => {
  assert.deepEqual(contactLinks({ ...CONTACT, email: "name@example.com\r\nBcc:other@example.com", githubUrl: "javascript:alert(1)", linkedinUrl: "not a URL", resumePdf: "/missing-document.html" }), []);
  assert.equal(contactLinks({ ...CONTACT, resumePdf: "/documents/resume.pdf" }).at(-1)?.href, "/documents/resume.pdf");
});
