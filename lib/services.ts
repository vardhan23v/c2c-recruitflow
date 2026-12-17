import type { Candidate, JobPost, Outreach } from "./types";

export const BENCH_PHRASES = ["marketing my consultant", "my bench", "on my bench", "candidate available", "available consultant", "bench candidate", "hotlist", "available immediately for marketing"];
export const NON_US = ["india", "pune", "noida", "hyderabad", "bangalore", "bengaluru", "chennai", "mumbai", "delhi", "canada", "toronto", "vancouver", "uk", "london", "philippines", "pakistan", "sri lanka"];
export const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];
export const JD_KEYWORDS = ["Java","Spring Boot","Spring Cloud","Microservices","PostgreSQL","MySQL","Kafka","AWS","Azure","Docker","Kubernetes","Hibernate","REST API","Redis","Terraform","DynamoDB","Jenkins","Git"];

export function jdKeywords(text: string): string[] {
  const t = text.toLowerCase();
  return JD_KEYWORDS.filter((k) => t.includes(k.toLowerCase())).slice(0, 8);
}
export function classify(post: JobPost, candidate?: Candidate): { relevant: boolean; reasons: string[]; score: number; category: string } {
  const reasons: string[] = []; const text = `${post.jobTitle} ${post.description}`.toLowerCase();
  const bench = BENCH_PHRASES.some((p) => text.includes(p));
  if (bench) reasons.push("Bench marketing — not a genuine hiring post");
  const nonUs = post.country !== "United States" || NON_US.some((n) => post.location.toLowerCase().includes(n));
  if (nonUs) reasons.push(`Non-US location (${post.location})`);
  const isUs = !nonUs && (US_STATES.includes(post.state) || /remote|usa|united states/i.test(post.location));
  if (!isUs && !nonUs) reasons.push("US location not evidenced");
  const hours = (Date.now() - +new Date(post.publishedAt)) / 3600_000;
  if (hours > 24) reasons.push(`Older than 24h (${Math.round(hours)}h)`);
  const title = post.jobTitle.toLowerCase();
  const mismatchRole = !/java|backend|spring|full.?stack/.test(title);
  if (candidate && mismatchRole) reasons.push(`Role mismatch for ${candidate.name} (${post.jobTitle})`);
  else if (mismatchRole && !bench && !nonUs) reasons.push("Title does not match Java Developer target");
  let score = 40;
  if (candidate) {
    const skills = [candidate.primaryTech, ...candidate.secondaryTech].map((s) => s.toLowerCase());
    const overlap = post.technologies.filter((t) => skills.includes(t.toLowerCase())).length;
    score += Math.round((overlap / Math.max(1, post.technologies.length)) * 50);
    if (candidate.targetRoles.some((r) => title.includes(r.toLowerCase().split(" ")[0]))) score += 10;
  } else if (/java/.test(title)) score += 30;
  if (bench || nonUs) score = Math.min(score, 15);
  score = Math.max(0, Math.min(99, score));
  const category = bench ? "Bench marketing" : nonUs ? "Irrelevant (non-US)" : mismatchRole ? "Mismatched role" : post.contractType === "C2C" ? "C2C opportunity" : post.contractType === "W2" ? "W2 opportunity" : post.contractType === "Full-Time" ? "Full-time opportunity" : "Recruiter hiring post";
  return { relevant: reasons.length === 0 || (reasons.length === 1 && hours > 24 && false), reasons, score, category };
}
// relevant = no hard reasons (bench/non-US/mismatch); stale is soft-flagged in UI via reasons check above kept strict for demo clarity except age
export function isRelevant(c: ReturnType<typeof classify>) { return !c.reasons.some((r) => !r.startsWith("Older than")); }

export function genEmail(candidate: Candidate, post: JobPost) {
  const hooks = jdKeywords(post.description).slice(0, 3);
  const hookList = hooks.length ? hooks.join(", ") : candidate.secondaryTech.slice(0, 3).join(", ");
  const subject = `${candidate.name} — ${post.jobTitle.replace(/\s*\(.*\)/, "")} (${hooks.slice(0, 2).join(", ") || candidate.primaryTech})`;
  const body = `Hi ${post.recruiterName.split(" ")[0]},\n\nI'm reaching out on behalf of ${candidate.name}, a ${candidate.experience} ${candidate.targetRoles[0] || "Java Developer"} based in ${candidate.location} (${candidate.workAuth === "US Citizen" ? "US Citizen" : candidate.workAuth}, ${candidate.availability.toLowerCase()}).\n\nMy hands-on experience with ${hookList} maps directly to what you're looking for in the ${post.jobTitle} role (${post.location}). Highlights from ${candidate.name.split(" ")[0]}'s background:\n• ${candidate.secondaryTech.slice(0, 4).join(", ")} in production systems\n• Immediate availability; open to relocation: ${candidate.relocation}\n\nI've attached a tailored resume aligned to your requirements. Happy to share availability for a quick intro call.\n\nBest regards,\nC2C RecruitFlow Outreach\nOn behalf of ${candidate.name} · ${candidate.email} · ${candidate.phone}\n\n— Reply STOP / unsubscribe to opt out.`;
  return { subject, body, hooks };
}
export function customizeResume(candidate: Candidate, post: JobPost) {
  const kws = jdKeywords(post.description);
  const matched = kws.filter((k) => candidate.resumeText.toLowerCase().includes(k.toLowerCase()) || candidate.secondaryTech.some((s) => s.toLowerCase() === k.toLowerCase()));
  const lines = candidate.resumeText.split("\n");
  const summaryIdx = lines.findIndex((l) => /summary/i.test(l));
  const summary = summaryIdx >= 0 ? lines.slice(summaryIdx + 1, summaryIdx + 3).join(" ") : "";
  const rewrittenSummary = `${candidate.name} — ${candidate.experience} ${candidate.targetRoles[0] || "Java Developer"} emphasizing ${matched.slice(0, 4).join(", ") || candidate.secondaryTech.slice(0, 3).join(", ")} for ${post.company}’s ${post.jobTitle} requirement. ${summary}`.trim();
  const customized = candidate.resumeText.replace(summary, rewrittenSummary)
    + `\n\nTAILORED FOR: ${post.jobTitle} @ ${post.company} (${post.location})\nEmphasized (from original resume only): ${matched.join(", ") || "existing Java/Spring experience"}\nNote: No experience, skills or history were invented — only reordering/emphasis of the original resume.`;
  return { customized, rewrittenSummary, keywords: kws, matched, provider: "Demo (mock) — configure GEMINI_API_KEY for live AI" };
}
export function followupEligible(o: Outreach, days: number) {
  const age = (Date.now() - +new Date(o.timestamp)) / 86400_000;
  return o.email_sent_status === "sent" && o.mode === "live" && !o.replied && o.followup_count === 0 && age >= days;
}
export function followupBody(o: Outreach) {
  return `Hi ${o.recruiter_name.split(" ")[0]},\n\nJust following up on my note about ${o.candidate} for the ${o.role} opportunity — wanted to make sure it didn't land in spam. The tailored resume is attached again; ${o.candidate.split(" ")[0]} remains available and keen to speak this week.\n\nThanks for your consideration,\nC2C RecruitFlow Outreach`;
}
export const uid = () => Math.random().toString(36).slice(2, 9);
export function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "";
  const h = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  return [h.join(","), ...rows.map((r) => h.map((k) => esc(r[k])).join(","))].join("\n");
}
export function parseCsv(text: string): Record<string, string>[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const split = (line: string) => { const out: string[] = []; let cur = "", q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === "," && !q) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out.map((s) => s.trim()); };
  const head = split(lines[0]);
  return lines.slice(1).map((l) => { const v = split(l); return Object.fromEntries(head.map((k, idx) => [k, v[idx] ?? ""])); });
}
export function download(name: string, content: string, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name; a.click();
  URL.revokeObjectURL(a.href);
}
