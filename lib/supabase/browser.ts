"use client";
import { createBrowserClient } from "@supabase/ssr";

/** Browser Supabase client (publishable key only; the session lives in cookies). */
export const supabaseBrowser = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
