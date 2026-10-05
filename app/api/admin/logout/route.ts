import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { configured, authClient } from "@/lib/supabase";
import { guard } from "@/lib/security";
export async function POST(req: NextRequest) {
  const rejected = await guard(req, 30);
  if (rejected) return rejected;
  if (configured()) await (await authClient()).auth.signOut();
  (await cookies()).delete("lne_admin");
  return NextResponse.json({ ok: true });
}
