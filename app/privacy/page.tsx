import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy Policy — C2C RecruitFlow", description: "How C2C RecruitFlow collects, uses and deletes data." };

const S = ({ h, children }: { h: string; children: React.ReactNode }) => (
  <section className="mt-8"><h2 className="text-base font-semibold mb-2">{h}</h2><div className="text-sm leading-relaxed text-muted space-y-2">{children}</div></section>
);

export default function PrivacyPage() {
  return <main className="min-h-screen bg-bg text-fg">
    <div className="max-w-3xl mx-auto px-5 py-10">
      <Link href="/" className="text-sm text-accent hover:underline">← Back to C2C RecruitFlow</Link>
      <h1 className="text-2xl font-semibold tracking-tight mt-4">Privacy Policy</h1>
      <p className="text-sm text-muted mt-1">Last updated: [OWNER TO SET DATE]. Operator: [OWNER LEGAL NAME / COMPANY — TO BE SUPPLIED]. Contact: [OWNER CONTACT EMAIL — TO BE SUPPLIED].</p>
      <p className="text-sm text-muted mt-3">This page describes the intended production behaviour of C2C RecruitFlow. Where a feature is in demo mode, data stays in your browser (localStorage) and no account is created.</p>

      <S h="1. Data we collect">
        <p><strong className="text-fg">Candidate data</strong> (provided by you): name, email, phone, LinkedIn URL, location, work authorization, availability, experience, skills and resume files.</p>
        <p><strong className="text-fg">Recruiter/job data</strong> (from authorized LinkedIn sessions or imports): recruiter name, email, profile URL, company, job post text, location and timestamps.</p>
        <p><strong className="text-fg">Outreach data</strong>: email subjects/bodies, sending status, Message-IDs, follow-up counts and reply indicators.</p>
        <p><strong className="text-fg">Integration credentials</strong>: LinkedIn/Gmail session tokens and AI API keys are stored server-side only (environment variables / encrypted session storage), never in the browser and never in the application database in plaintext.</p>
      </S>

      <S h="2. Purpose of processing">
        <p>To operate the recruitment workflow: discover relevant US C2C opportunities, match them to candidates, tailor resumes with AI assistance (with your approval), send approved outreach emails, detect replies, schedule follow-ups and produce analytics. We do not sell personal data.</p>
      </S>

      <S h="3. LinkedIn authorization and data usage">
        <p>LinkedIn access uses only user-authorized sessions or approved LinkedIn API products. We do not bypass CAPTCHA, two-factor authentication or platform access controls. Browser sessions are kept server-side; passwords are never stored by this application. [OWNER: link the specific LinkedIn developer app / permission review here.]</p>
      </S>

      <S h="4. Email integration (Gmail)">
        <p>Outreach is sent only after explicit in-app approval, via your configured Gmail account (SMTP) or an authorized Gmail integration. Reply detection reads your inbox via Gmail API/IMAP to match senders against pending outreach. Recipients can opt out; suppressed addresses are never contacted again.</p>
      </S>

      <S h="5. AI processing">
        <p>When you run resume customization, the resume text and job description are sent to the configured AI provider (Gemini, Groq or OpenRouter) solely to generate a tailored draft. Nothing is sent without your action, and drafts require your approval before use. [OWNER: confirm provider data-processing terms and retention settings for your accounts.]</p>
      </S>

      <S h="6. Data retention">
        <p>[OWNER TO SET RETENTION PERIODS — e.g. candidate/outreach records retained while the account is active and deleted within X days of a deletion request.]</p>
      </S>

      <S h="7. Data deletion">
        <p>To request deletion of candidate or recruiter data, contact [OWNER CONTACT EMAIL]. In demo mode you can erase everything instantly via Settings → Reset demo data (clears localStorage).</p>
      </S>

      <S h="8. Security">
        <p>Secrets live in server environment variables, transport is HTTPS (HSTS), security headers (CSP, frame/referrer policies) are enforced, uploads are size/type-restricted, and the database restricts anonymous access (row-level security; service-role access server-side only). No system is perfectly secure; report issues to [OWNER CONTACT EMAIL].</p>
      </S>

      <S h="9. Changes to this policy">
        <p>We will update this page and the “last updated” date when processing changes materially. [OWNER LEGAL NAME] is responsible for keeping it current and legally reviewed before production launch.</p>
      </S>
      <p className="text-xs text-muted mt-10 border-t border-line pt-4">Placeholder text in [brackets] must be supplied by the project owner before production use. This page is an operational template, not legal advice.</p>
    </div>
  </main>;
}
