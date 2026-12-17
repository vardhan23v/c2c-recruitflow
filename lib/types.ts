export interface Candidate {
  id: string; name: string; email: string; phone: string; linkedin: string;
  location: string; relocation: string; workAuth: string; availability: string;
  experience: string; primaryTech: string; secondaryTech: string[];
  targetRoles: string[]; status: "Active" | "Paused" | "Placed";
  resumeName: string; resumeText: string; customizedText?: string;
}
export type ContractType = "C2C" | "W2" | "Full-Time" | "Contract";
export interface JobPost {
  id: string; recruiterName: string; recruiterProfile: string; recruiterEmail: string;
  company: string; jobTitle: string; description: string; technologies: string[];
  contractType: ContractType; location: string; city: string; state: string; country: string;
  postUrl: string; publishedAt: string; discoveredAt: string; source: string;
}
export type RecruiterStatus = "Pending" | "Sent" | "Failed" | "Mismatched role" | "Replied";
export interface Recruiter {
  id: string; postId: string; recruiter_name: string; recruiter_email: string; role: string;
  post_url: string; job_description: string; email_sent_status: RecruiterStatus;
  timestamp: string; linkedinProfile: string; company: string; location: string;
  emailValid: boolean; matchedCandidate: string; relevanceScore: number; reviewStatus: "Pending review" | "Approved" | "Rejected";
}
export interface Outreach {
  id: string; recruiter_name: string; recruiter_email: string; role: string; post_url: string;
  candidateId: string; candidate: string; email_sent_status: "sent" | "failed" | "test";
  timestamp: string; subject: string; body: string; message_id: string;
  followup_count: number; last_followup_at: string; replied: boolean; mode: "test" | "live";
}
export interface Reply { id: string; fromEmail: string; recruiterName: string; subject: string; snippet: string; receivedAt: string; matched: boolean; }
export interface Activity { id: string; kind: string; text: string; at: string; }
export interface Settings {
  linkedinConnected: boolean; linkedinLastLogin: string; gmailConnected: boolean; gmailLastSync: string;
  aiProvider: "Gemini" | "Groq" | "OpenRouter" | "Demo (mock)"; dailyLimit: number; followupDays: number;
  suppression: string[]; senderEmail: string; demoMode: boolean;
}
export interface State {
  candidates: Candidate[]; posts: JobPost[]; recruiters: Recruiter[];
  outreach: Outreach[]; replies: Reply[]; activity: Activity[]; settings: Settings;
  /** Persisted manual-review overrides keyed by post id: "Approved" | "Rejected". */
  reviews: Record<string, string>;
}
export type View = "overview" | "candidates" | "linkedin" | "discovery" | "recruiters" | "filtering" | "resume" | "campaigns" | "history" | "followups" | "replies" | "analytics" | "settings";
