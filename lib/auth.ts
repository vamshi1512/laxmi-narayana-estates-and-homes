import "server-only";
import { cookies } from "next/headers";
import { verifyLocal } from "./local-session";
export { localEnabled, signLocal, verifyLocal } from "./local-session";
import { authClient, configured } from "./supabase";
export async function isAdmin() {
  if (configured()) {
    const client = await authClient();
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return false;
    const { data } = await client
      .from("profiles")
      .select("id")
      .eq("role", "owner")
      .eq("id", user.id)
      .maybeSingle();
    return Boolean(data);
  }
  return verifyLocal((await cookies()).get("lne_admin")?.value || "");
}
