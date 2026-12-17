import { NextResponse } from "next/server";
import { z } from "zod";

// Server-side AI provider chain: Gemini -> Groq -> OpenRouter -> demo mock.
// Keys are read only here; never sent to the browser.
const body = z.object({ candidateName: z.string().min(1), resumeText: z.string().min(1).max(60000), jobDescription: z.string().min(1).max(20000), jobTitle: z.string().optional() });

async function callGemini(prompt: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY; if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) return null;
  const j = await r.json();
  return j?.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
}
async function callOpenAiCompat(url: string, key: string | undefined, model: string, prompt: string): Promise<string | null> {
  if (!key) return null;
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` }, body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }], response_format: { type: "json_object" } }), signal: AbortSignal.timeout(20000) });
  if (!r.ok) return null;
  const j = await r.json();
  return j?.choices?.[0]?.message?.content ?? null;
}

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { candidateName, resumeText, jobDescription, jobTitle } = parsed.data;
  const prompt = `You tailor a resume WITHOUT inventing experience, skills, projects or history. Only reorder/emphasize existing content toward the job. Return JSON: {"customized":"full tailored resume text","rewrittenSummary":"short summary"}. Candidate: ${candidateName}. Role: ${jobTitle ?? ""}. Job description: ${jobDescription}. Resume: ${resumeText}`;
  let raw: string | null = null; let provider = "Demo (mock)";
  try {
    raw = await callGemini(prompt); if (raw) provider = "Gemini";
    if (!raw) { raw = await callOpenAiCompat("https://api.groq.com/openai/v1/chat/completions", process.env.GROQ_API_KEY, process.env.GROQ_MODEL || "llama-3.3-70b-versatile", prompt); if (raw) provider = "Groq"; }
    if (!raw) { raw = await callOpenAiCompat("https://openrouter.ai/api/v1/chat/completions", process.env.OPENROUTER_API_KEY, process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free", prompt); if (raw) provider = "OpenRouter"; }
  } catch { raw = null; }
  if (raw) {
    try {
      const j = JSON.parse(raw);
      if (typeof j.customized === "string" && j.customized.length > 20) return NextResponse.json({ customized: j.customized.slice(0, 30000), rewrittenSummary: j.rewrittenSummary ?? "", provider });
    } catch { /* fall through to mock */ }
  }
  return NextResponse.json({ provider: "Demo (mock) — no AI key configured on server", mock: true });
}
