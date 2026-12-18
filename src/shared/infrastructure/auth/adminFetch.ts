"use client";

import { supabaseBrowser } from "@/shared/infrastructure/supabase/client";
import { publicEnv } from "@/shared/config/env";

/**
 * Authenticated fetch wrapper for /api/admin/* endpoints.
 * Attaches the active Supabase session Bearer token and redirects on 401.
 */
export async function adminFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);

  if (publicEnv.isSupabaseConfigured) {
    const { data } = await supabaseBrowser.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(input, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (response.status === 401 && typeof window !== "undefined") {
    sessionStorage.removeItem("moven_admin_logged");
    window.location.replace(new URL("/admin/login", window.location.origin).toString());
  }

  return response;
}
