import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";
// Backend/database status: Supabase (Postgres) when env is configured, else demo-store mode.
export async function GET() {
  const sb = supabaseAdmin();
  if (!sb) return NextResponse.json({ app: "c2c-recruitflow", database: "not configured (demo localStorage mode)", supabase: false });
  const [cand, posts, recs] = await Promise.all([
    sb.from("Candidate").select("id", { count: "exact", head: true }),
    sb.from("JobPost").select("id", { count: "exact", head: true }),
    sb.from("recruiters").select("id", { count: "exact", head: true }),
  ]);
  const err = cand.error || posts.error || recs.error;
  return NextResponse.json({
    app: "c2c-recruitflow", supabase: !err,
    database: err ? `error: ${err.message}` : "Supabase Postgres connected",
    counts: { candidates: cand.count ?? 0, jobPosts: posts.count ?? 0, recruiters: recs.count ?? 0 },
  }, { status: err ? 502 : 200 });
}
