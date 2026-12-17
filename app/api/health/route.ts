import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";
// Backend/database status: Supabase (Postgres) when env is configured, else demo-store mode.
export async function GET() {
  try {
    const sb = supabaseAdmin();
    if (!sb) return NextResponse.json({ app: "c2c-recruitflow", database: "not configured (demo localStorage mode)", supabase: false });
    const [cand, posts, recs] = await Promise.all([
      sb.from("Candidate").select("id", { count: "exact", head: true }),
      sb.from("JobPost").select("id", { count: "exact", head: true }),
      sb.from("recruiters").select("id", { count: "exact", head: true }),
    ]);
    const err = cand.error || posts.error || recs.error;
    if (err) { console.error("[health]", err.message); return NextResponse.json({ app: "c2c-recruitflow", supabase: false, database: "Supabase query failed" }, { status: 502 }); }
    return NextResponse.json({
      app: "c2c-recruitflow", supabase: true, database: "Supabase Postgres connected",
      counts: { candidates: cand.count ?? 0, jobPosts: posts.count ?? 0, recruiters: recs.count ?? 0 },
    });
  } catch (e) {
    console.error("[health]", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ app: "c2c-recruitflow", supabase: false, database: "Supabase unreachable" }, { status: 502 });
  }
}
