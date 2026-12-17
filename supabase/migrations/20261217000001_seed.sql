-- Demo seed for C2C RecruitFlow (mirrors lib/seed.ts essentials)
INSERT INTO "Candidate" ("id","fullName","email","phone","linkedin","location","relocation","workAuth","availability","yearsExperience","primaryTech","secondaryTechs","targetRoles","status","updatedAt") VALUES
('c1','Arjun Mehta','arjun.mehta@email.com','555-014-2281','https://www.linkedin.com/in/arjunmehta','Dallas, TX','Yes','H1B (EAD)','Immediate','8+ Years','Java',ARRAY['Spring Boot','Microservices','PostgreSQL','Kafka','AWS'],ARRAY['Java Developer','Senior Java Developer'],'Active',now()),
('c2','Sofia Bennett','sofia.bennett@email.com','555-019-8842','https://www.linkedin.com/in/sofiabennett','Austin, TX','Yes','US Citizen','2 weeks notice','6+ Years','Java',ARRAY['Spring Boot','Hibernate','MySQL','Docker','Kubernetes'],ARRAY['Java Developer','Backend Engineer'],'Active',now()),
('c3','James Okafor','james.okafor@email.com','555-011-6730','https://www.linkedin.com/in/jamesokafor','Denver, CO','No','Green Card','Immediate','10+ Years','Java',ARRAY['Spring Cloud','AWS','Terraform','Microservices'],ARRAY['Senior Java Engineer','Java Developer'],'Active',now())
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "JobPost" ("id","recruiterName","recruiterEmail","company","jobTitle","description","technologies","contractType","location","city","state","country","postUrl","publishedAt","source") VALUES
('p1','Priya Nair','recruiter1@talentbridge.io','TalentBridge Staffing','Senior Java Developer (C2C)','Urgent C2C requirement: Senior Java Developer with Spring Boot, Microservices, PostgreSQL, Kafka and AWS. Dallas, TX.',ARRAY['Java','Spring Boot','Microservices','PostgreSQL','Kafka','AWS'],'C2C','Dallas, TX','Dallas','TX','United States','https://www.linkedin.com/posts/activity-p1',now(),'LinkedIn (simulated)'),
('p2','Marcus Webb','marcus@webbtech.com','WebbTech','Java Developer - C2C','Hiring Java Developer C2C. Spring Boot, REST APIs, Hibernate, MySQL, Docker. Hybrid Austin TX.',ARRAY['Java','Spring Boot','Hibernate','MySQL','Docker'],'C2C','Austin, TX','Austin','TX','United States','https://www.linkedin.com/posts/activity-p2',now(),'LinkedIn (simulated)')
ON CONFLICT ("postUrl") DO NOTHING;

INSERT INTO "recruiters" ("id","recruiter_name","recruiter_email","role","post_url","job_description","email_sent_status","linkedinProfile","company","location","emailValid","matchedCandidateId","relevanceScore","reviewStatus","postId") VALUES
('r1','Priya Nair','recruiter1@talentbridge.io','Senior Java Developer (C2C)','https://www.linkedin.com/posts/activity-p1','Urgent C2C requirement: Senior Java Developer with Spring Boot, Microservices, PostgreSQL, Kafka and AWS. Dallas, TX.','Pending','https://www.linkedin.com/in/priya-nair','TalentBridge Staffing','Dallas, TX',true,'c1',92,'PendingReview','p1')
ON CONFLICT ("id") DO NOTHING;
