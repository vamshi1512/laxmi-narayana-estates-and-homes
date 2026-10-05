import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { verifyLocal } from "@/lib/local-session";
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname === "/admin/login") return NextResponse.next();
  let response = NextResponse.next({ request: req });
  let allowed = false;
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const client = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll: () => req.cookies.getAll(),
          setAll(values) {
            values.forEach(({ name, value }) => req.cookies.set(name, value));
            response = NextResponse.next({ request: req });
            values.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options),
            );
          },
        },
      },
    );
    const {
      data: { user },
    } = await client.auth.getUser();
    if (user) {
      const { data } = await client
        .from("profiles")
        .select("id")
        .eq("role", "owner")
        .eq("id", user.id)
        .maybeSingle();
      allowed = Boolean(data);
      if (!allowed)
        return new NextResponse(
          '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Access denied</title><body style="font:18px Arial;padding:32px;background:#0e2131;color:white"><h1>Owner access required</h1><p>This account is not authorised to manage the website.</p><a style="color:#c0a16a" href="/">Return to website</a></body></html>',
          {
            status: 403,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "private, no-store",
            },
          },
        );
    }
  } else allowed = verifyLocal(req.cookies.get("lne_admin")?.value || "");
  if (!allowed) {
    const redirect = NextResponse.redirect(
      new URL("/admin/login?reason=session", req.url),
    );
    for (const c of response.cookies.getAll()) redirect.cookies.set(c);
    return redirect;
  }
  return response;
}
export const config = { matcher: "/admin/:path*" };
