import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ISSUE_TYPES = ["wording", "translation", "pronunciation", "explanation"] as const;

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "回報資料格式不正確。" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "回報資料格式不正確。" }, { status: 400 });
  }
  const report = body as Record<string, unknown>;
  if ([report.storyId, report.episodeId, report.lineId].some((value) => typeof value !== "string" || value.length < 1 || value.length > 120)
    || typeof report.issueType !== "string" || !ISSUE_TYPES.includes(report.issueType as (typeof ISSUE_TYPES)[number])
    || typeof report.details !== "string" || report.details.length > 2000) {
    return NextResponse.json({ message: "請檢查回報內容後再送出。" }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ message: "回報服務尚未設定，請稍後再試。" }, { status: 503 });
  const { error } = await supabase.from("line_reports").insert({
    story_id: report.storyId,
    episode_id: report.episodeId,
    line_id: report.lineId,
    issue_type: report.issueType,
    details: report.details,
  });
  if (error) return NextResponse.json({ message: "回報未能送出，請重試。" }, { status: 503 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
