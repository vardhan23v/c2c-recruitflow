-- Enable RLS on every public table.
-- The Next.js app accesses Supabase server-side with the service_role key only
-- (which bypasses RLS anyway); this policy documents that intent and, with no
-- anon/authenticated policies, locks those roles out by default.

ALTER TABLE public."User" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."User" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."Candidate" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."Candidate" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."Resume" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."Resume" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."JobPost" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."JobPost" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."recruiters" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."recruiters" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."Campaign" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."Campaign" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."email_sent_history" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."email_sent_history" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."EmailThread" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."EmailThread" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."FollowUp" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."FollowUp" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."EmailReply" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."EmailReply" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."AutomationRun" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."AutomationRun" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);

ALTER TABLE public."AuditLog" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service_role_all" ON public."AuditLog" AS PERMISSIVE FOR ALL TO service_role USING (true) WITH CHECK (true);
