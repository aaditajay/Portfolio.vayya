import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/** Supabase client bound to the visitor's auth cookies (publishable key only). */
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* called from a Server Component: the proxy refreshes cookies instead */
        }
      },
    },
  });
}

/**
 * Server-side authorisation gate for every admin page and action.
 * Verifies the session with Supabase Auth (getUser, not just the cookie) and
 * the admins table via is_admin(). RLS enforces the same rule in the database.
 */
export async function requireAdmin() {
  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin, error } = await sb.rpc("is_admin");
  if (error || !isAdmin) redirect("/admin/login?error=forbidden");
  return { sb, user };
}
