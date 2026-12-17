import type { State, JobPost, Candidate } from "./types";

const h = (n: number) => new Date(Date.now() - n * 3600_000).toISOString();
const d = (n: number) => new Date(Date.now() - n * 86400_000).toISOString();
let i = 0;
const post = (p: Partial<JobPost> & Pick<JobPost, "jobTitle" | "description">): JobPost => {
  i++;
  return {
    id: `p${i}`, recruiterName: "Priya Nair", recruiterProfile: "https://www.linkedin.com/in/priya-nair",
    recruiterEmail: `recruiter${i}@talentbridge.io`, company: "TalentBridge Staffing",
    technologies: ["Java", "Spring Boot"], contractType: "C2C", location: "Dallas, TX",
    city: "Dallas", state: "TX", country: "United States",
    postUrl: `https://www.linkedin.com/posts/activity-p${i}`, publishedAt: h(3),
    discoveredAt: h(2), source: "LinkedIn (simulated)", ...p,
  } as JobPost;
};

const posts: JobPost[] = [
  post({ jobTitle: "Senior Java Developer (C2C)", description: "Urgent C2C requirement: Senior Java Developer with Spring Boot, Microservices, PostgreSQL, Kafka and AWS. 8+ years. Remote, US based client in Dallas, TX. Immediate start. Contact priya@talentbridge.io", technologies: ["Java", "Spring Boot", "Microservices", "PostgreSQL", "Kafka", "AWS"], publishedAt: h(2) }),
  post({ jobTitle: "Java Developer - C2C", recruiterName: "Marcus Webb", recruiterEmail: "marcus@webbtech.com", company: "WebbTech", location: "Austin, TX", city: "Austin", description: "Hiring Java Developer C2C. Spring Boot, REST APIs, Hibernate, MySQL, Docker. Hybrid Austin TX. Send resume to marcus@webbtech.com", technologies: ["Java", "Spring Boot", "Hibernate", "MySQL", "Docker"], publishedAt: h(5) }),
  post({ jobTitle: "Backend Java Engineer", recruiterName: "Elena Ruiz", recruiterEmail: "elena@cloudhire.com", company: "CloudHire", location: "Denver, CO", city: "Denver", state: "CO", contractType: "W2", description: "W2 opportunity: Backend Java Engineer, Java 17, Spring Boot, Kubernetes, Redis. Denver CO, remote friendly. elena@cloudhire.com", technologies: ["Java", "Spring Boot", "Kubernetes", "Redis"], publishedAt: h(8) }),
  post({ jobTitle: "Java Developer (Bench - marketing)", recruiterName: "Ravi Bench", recruiterEmail: "ravi@benchmail.com", company: "BenchMark LLC", location: "Edison, NJ", city: "Edison", state: "NJ", description: "Bench candidate available marketing my consultant. Java Developer on my bench, candidate available immediately. Contact ravi@benchmail.com", publishedAt: h(4) }),
  post({ jobTitle: "Java Developer C2C - Pune", recruiterName: "Karan Shah", recruiterEmail: "karan@globalhire.in", company: "GlobalHire", location: "Pune, India", city: "Pune", state: "", country: "India", description: "Java Developer C2C opening in Pune, India. Spring Boot. karan@globalhire.in", publishedAt: h(6) }),
  post({ jobTitle: "QA Automation Engineer", recruiterName: "Sara Kim", recruiterEmail: "sara@qualitystaff.com", company: "QualityStaff", location: "Chicago, IL", city: "Chicago", state: "IL", description: "Hiring QA Automation Engineer with Selenium and Playwright for Chicago IL client. sara@qualitystaff.com", technologies: ["Selenium", "Playwright"], publishedAt: h(3) }),
  post({ jobTitle: "Full-Time Java Developer", recruiterName: "Tom Becker", recruiterEmail: "tom@beckerinc.com", company: "Becker Inc", location: "Seattle, WA", city: "Seattle", state: "WA", contractType: "Full-Time", description: "Full-time Java Developer role, Spring Boot, AWS, DynamoDB. Seattle WA. tom@beckerinc.com", technologies: ["Java", "Spring Boot", "AWS", "DynamoDB"], publishedAt: h(30) }),
  post({ jobTitle: "Java Microservices Developer C2C", recruiterName: "Aisha Khan", recruiterEmail: "aisha@primeit.com", company: "PrimeIT", location: "Plano, TX", city: "Plano", description: "C2C: Java Microservices Developer, Spring Boot, Kafka, PostgreSQL, Azure. Plano TX remote. aisha@primeit.com", technologies: ["Java", "Spring Boot", "Kafka", "PostgreSQL", "Azure"], publishedAt: h(12) }),
  post({ jobTitle: "Senior Java / Cloud Engineer", recruiterName: "David Cole", recruiterEmail: "david@colepartners.com", company: "Cole Partners", location: "Remote, USA", city: "Remote", state: "US", description: "Senior Java engineer C2C, Java, Spring Cloud, AWS EKS, Terraform. US remote. david@colepartners.com", technologies: ["Java", "Spring Cloud", "AWS", "Terraform"], publishedAt: h(20) }),
  post({ jobTitle: "Hotlist - Java Developers Available", recruiterName: "Hotlist Desk", recruiterEmail: "hotlist@lists.com", company: "Hotlist Desk", location: "Hyderabad, India", city: "Hyderabad", state: "", country: "India", description: "Hotlist: marketing my consultant, available consultants Java developers on bench. hotlist@lists.com", publishedAt: h(7) }),
  post({ jobTitle: "DevOps Engineer C2C", recruiterName: "Liam Porter", recruiterEmail: "liam@porter.io", company: "Porter Ops", location: "Atlanta, GA", city: "Atlanta", state: "GA", description: "C2C DevOps Engineer, Kubernetes, Jenkins, AWS. Atlanta GA. liam@porter.io", technologies: ["Kubernetes", "Jenkins", "AWS"], publishedAt: h(9) }),
  post({ jobTitle: "Java Developer C2C - Toronto", recruiterName: "Nora Lee", recruiterEmail: "nora@northhire.ca", company: "NorthHire", location: "Toronto, Canada", city: "Toronto", state: "", country: "Canada", description: "Java Developer C2C, Toronto Canada. Spring Boot. nora@northhire.ca", publishedAt: h(11) }),
];

const mkCandidate = (c: Candidate): Candidate => c;
export function seedState(): State {
  const candidates: Candidate[] = [
    mkCandidate({ id: "c1", name: "Arjun Mehta", email: "arjun.mehta@email.com", phone: "555-014-2281", linkedin: "https://www.linkedin.com/in/arjunmehta", location: "Dallas, TX", relocation: "Yes", workAuth: "H1B (EAD)", availability: "Immediate", experience: "8+ Years", primaryTech: "Java", secondaryTech: ["Spring Boot", "Microservices", "PostgreSQL", "Kafka", "AWS"], targetRoles: ["Java Developer", "Senior Java Developer", "Backend Engineer"], status: "Active", resumeName: "Arjun_Mehta_Resume.docx", resumeText: "PROFESSIONAL SUMMARY\nSenior Java Developer with 8+ years building enterprise backend systems with Java, Spring Boot and microservices. Delivered payment and banking platforms serving millions of transactions.\n\nTECHNICAL SKILLS\nJava, Spring Boot, Microservices, PostgreSQL, Kafka, AWS, Docker, REST APIs\n\nPROJECT EXPERIENCE\n• Payment Gateway Platform — Built Spring Boot microservices handling 2M+ daily transactions; introduced Kafka event streaming, cut processing latency 40%.\n•Core Banking API — Java/PostgreSQL services, Hibernate, Redis caching.\n\nEDUCATION\nB.S. Computer Science" }),
    mkCandidate({ id: "c2", name: "Sofia Bennett", email: "sofia.bennett@email.com", phone: "555-019-8842", linkedin: "https://www.linkedin.com/in/sofiabennett", location: "Austin, TX", relocation: "Yes", workAuth: "US Citizen", availability: "2 weeks notice", experience: "6+ Years", primaryTech: "Java", secondaryTech: ["Spring Boot", "Hibernate", "MySQL", "Docker", "Kubernetes"], targetRoles: ["Java Developer", "Backend Engineer"], status: "Active", resumeName: "Sofia_Bennett_Resume.pdf", resumeText: "PROFESSIONAL SUMMARY\nJava Developer with 6+ years in Spring Boot backends, REST APIs and cloud deployments.\n\nTECHNICAL SKILLS\nJava, Spring Boot, Hibernate, MySQL, Docker, Kubernetes\n\nPROJECT EXPERIENCE\n• Order Management API — Spring Boot services, MySQL, Docker/Kubernetes deploys on AWS.\n\nEDUCATION\nB.S. Software Engineering" }),
    mkCandidate({ id: "c3", name: "James Okafor", email: "james.okafor@email.com", phone: "555-011-6730", linkedin: "https://www.linkedin.com/in/jamesokafor", location: "Denver, CO", relocation: "No", workAuth: "Green Card", availability: "Immediate", experience: "10+ Years", primaryTech: "Java", secondaryTech: ["Spring Cloud", "AWS", "Terraform", "Microservices"], targetRoles: ["Senior Java Engineer", "Java Developer"], status: "Active", resumeName: "James_Okafor_Resume.docx", resumeText: "PROFESSIONAL SUMMARY\nSenior Java/Cloud engineer, 10+ years. AWS platforms, Spring Cloud, Terraform IaC.\n\nTECHNICAL SKILLS\nJava, Spring Cloud, AWS EKS, Terraform, Redis\n\nPROJECT EXPERIENCE\n• Cloud Migration Platform — Migrated monolith to Spring Cloud microservices on AWS EKS.\n\nEDUCATION\nM.S. Computer Science" }),
  ];
  const recruiters = posts.map((p, idx) => ({
    id: `r${idx + 1}`, postId: p.id, recruiter_name: p.recruiterName, recruiter_email: p.recruiterEmail,
    role: p.jobTitle, post_url: p.postUrl, job_description: p.description,
    email_sent_status: (idx === 4 || idx === 10 ? "Mismatched role" : idx === 8 ? "Sent" : "Pending") as State["recruiters"][number]["email_sent_status"],
    timestamp: p.discoveredAt, linkedinProfile: p.recruiterProfile, company: p.company, location: p.location,
    emailValid: !p.recruiterEmail.includes("lists"), matchedCandidate: idx === 0 ? "Arjun Mehta" : "",
    relevanceScore: 0, reviewStatus: "Pending review" as const,
  }));
  const outreach: State["outreach"] = [
    { id: "o1", recruiter_name: "David Cole", recruiter_email: "david@colepartners.com", role: "Senior Java / Cloud Engineer", post_url: posts[8].postUrl, candidateId: "c3", candidate: "James Okafor", email_sent_status: "sent", timestamp: d(9), subject: "Java / Cloud Engineer — C2C fit for James Okafor", body: "Hello David, James Okafor…", message_id: "<c2c-o1@recruitflow.local>", followup_count: 0, last_followup_at: "", replied: false, mode: "live" },
    { id: "o2", recruiter_name: "Elena Ruiz", recruiter_email: "elena@cloudhire.com", role: "Backend Java Engineer", post_url: posts[2].postUrl, candidateId: "c1", candidate: "Arjun Mehta", email_sent_status: "sent", timestamp: d(2), subject: "Arjun Mehta — Java Developer (Spring Boot, Kafka)", body: "Hello Elena, …", message_id: "<c2c-o2@recruitflow.local>", followup_count: 0, last_followup_at: "", replied: true, mode: "live" },
  ];
  return {
    candidates, posts, recruiters, outreach,
    replies: [{ id: "rep1", fromEmail: "elena@cloudhire.com", recruiterName: "Elena Ruiz", subject: "Re: Arjun Mehta — Java Developer (Spring Boot, Kafka)", snippet: "Thanks for reaching out — your profile looks strong. Could we schedule a quick call this week?", receivedAt: d(1), matched: true }],
    activity: [
      { id: "a1", kind: "reply", text: "Recruiter replied — Elena Ruiz (CloudHire)", at: d(1) },
      { id: "a2", kind: "mail", text: "Email sent to David Cole for James Okafor", at: d(9) },
      { id: "a3", kind: "match", text: "Arjun Mehta matched to TalentBridge Java C2C post (92%)", at: h(2) },
      { id: "a4", kind: "discover", text: "12 posts discovered in last-24h simulated run", at: h(2) },
      { id: "a5", kind: "extract", text: "11 recruiter emails extracted", at: h(2) },
    ],
    reviews: {},
    settings: { linkedinConnected: true, linkedinLastLogin: h(26), gmailConnected: true, gmailLastSync: h(3), aiProvider: "Demo (mock)", dailyLimit: 25, followupDays: 7, suppression: ["unsubscribe@badlist.example"], senderEmail: "outreach@recruitflow.example", demoMode: true },
  };
}
