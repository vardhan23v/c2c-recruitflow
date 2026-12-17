-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "CandidateStatus" AS ENUM ('Active', 'Paused', 'Placed');

-- CreateEnum
CREATE TYPE "RecruiterStatus" AS ENUM ('Pending', 'Sent', 'Failed', 'MismatchedRole', 'Replied');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('PendingReview', 'Approved', 'Rejected');

-- CreateEnum
CREATE TYPE "OutreachStatus" AS ENUM ('Sent', 'Failed', 'Test');

-- CreateEnum
CREATE TYPE "SendMode" AS ENUM ('Test', 'Live');

-- CreateEnum
CREATE TYPE "ContractType" AS ENUM ('C2C', 'W2', 'FullTime', 'Contract');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "passwordHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Candidate" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "linkedin" TEXT,
    "location" TEXT,
    "relocation" TEXT,
    "workAuth" TEXT,
    "availability" TEXT,
    "yearsExperience" TEXT,
    "primaryTech" TEXT,
    "secondaryTechs" TEXT[],
    "targetRoles" TEXT[],
    "status" "CandidateStatus" NOT NULL DEFAULT 'Active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Resume" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "isCustomized" BOOLEAN NOT NULL DEFAULT false,
    "forPostId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Resume_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobPost" (
    "id" TEXT NOT NULL,
    "recruiterName" TEXT,
    "recruiterProfile" TEXT,
    "recruiterEmail" TEXT,
    "company" TEXT,
    "jobTitle" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "technologies" TEXT[],
    "contractType" "ContractType" NOT NULL DEFAULT 'C2C',
    "location" TEXT,
    "city" TEXT,
    "state" TEXT,
    "country" TEXT NOT NULL DEFAULT 'United States',
    "postUrl" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "discoveredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" TEXT NOT NULL DEFAULT 'LinkedIn',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JobPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recruiters" (
    "id" TEXT NOT NULL,
    "recruiter_name" TEXT NOT NULL,
    "recruiter_email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "post_url" TEXT NOT NULL,
    "job_description" TEXT NOT NULL,
    "email_sent_status" "RecruiterStatus" NOT NULL DEFAULT 'Pending',
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "linkedinProfile" TEXT,
    "company" TEXT,
    "location" TEXT,
    "emailValid" BOOLEAN NOT NULL DEFAULT false,
    "matchedCandidateId" TEXT,
    "relevanceScore" INTEGER,
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'PendingReview',
    "postId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "recruiters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Campaign" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mode" "SendMode" NOT NULL DEFAULT 'Test',
    "dailyLimit" INTEGER NOT NULL DEFAULT 25,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Campaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_sent_history" (
    "id" TEXT NOT NULL,
    "recruiter_name" TEXT NOT NULL,
    "recruiter_email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "post_url" TEXT NOT NULL,
    "candidateId" TEXT,
    "candidate" TEXT NOT NULL,
    "email_sent_status" "OutreachStatus" NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subject" TEXT,
    "message_id" TEXT,
    "followup_count" INTEGER NOT NULL DEFAULT 0,
    "last_followup_at" TIMESTAMP(3),
    "replied" BOOLEAN NOT NULL DEFAULT false,
    "mode" "SendMode" NOT NULL DEFAULT 'Test',
    "body" TEXT,
    "recruiterId" TEXT,
    "campaignId" TEXT,

    CONSTRAINT "email_sent_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailThread" (
    "id" TEXT NOT NULL,
    "outreachId" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "inReplyTo" TEXT,
    "references" TEXT[],
    "subject" TEXT,

    CONSTRAINT "EmailThread_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FollowUp" (
    "id" TEXT NOT NULL,
    "outreachId" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subject" TEXT,
    "body" TEXT,

    CONSTRAINT "FollowUp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailReply" (
    "id" TEXT NOT NULL,
    "outreachId" TEXT,
    "fromEmail" TEXT NOT NULL,
    "subject" TEXT,
    "snippet" TEXT,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "matched" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "EmailReply_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AutomationRun" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "detail" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "AutomationRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entity" TEXT,
    "entityId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "JobPost_postUrl_key" ON "JobPost"("postUrl");

-- CreateIndex
CREATE UNIQUE INDEX "recruiters_recruiter_email_post_url_key" ON "recruiters"("recruiter_email", "post_url");

-- CreateIndex
CREATE UNIQUE INDEX "email_sent_history_recruiter_email_candidateId_key" ON "email_sent_history"("recruiter_email", "candidateId");

-- CreateIndex
CREATE UNIQUE INDEX "EmailThread_outreachId_key" ON "EmailThread"("outreachId");

-- AddForeignKey
ALTER TABLE "Resume" ADD CONSTRAINT "Resume_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recruiters" ADD CONSTRAINT "recruiters_postId_fkey" FOREIGN KEY ("postId") REFERENCES "JobPost"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_sent_history" ADD CONSTRAINT "email_sent_history_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_sent_history" ADD CONSTRAINT "email_sent_history_recruiterId_fkey" FOREIGN KEY ("recruiterId") REFERENCES "recruiters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_sent_history" ADD CONSTRAINT "email_sent_history_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailThread" ADD CONSTRAINT "EmailThread_outreachId_fkey" FOREIGN KEY ("outreachId") REFERENCES "email_sent_history"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FollowUp" ADD CONSTRAINT "FollowUp_outreachId_fkey" FOREIGN KEY ("outreachId") REFERENCES "email_sent_history"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailReply" ADD CONSTRAINT "EmailReply_outreachId_fkey" FOREIGN KEY ("outreachId") REFERENCES "email_sent_history"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

