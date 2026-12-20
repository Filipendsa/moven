import { NextResponse } from "next/server";
import { publicEnv } from "@/shared/config/env";
import { supabaseServer } from "@/shared/infrastructure/supabase/server";

export interface VerifiedAdminUser {
  id: string;
  email: string;
}

export type AdminAuthCheckResult =
  | { ok: true; user: VerifiedAdminUser }
  | { ok: false; response: NextResponse };

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, private",
  Pragma: "no-cache",
} as const;

function unauthorized(message = "Autenticação administrativa obrigatória."): NextResponse {
  return NextResponse.json(
    { error: message },
    { status: 401, headers: NO_STORE_HEADERS }
  );
}

function forbidden(message = "Acesso restrito a administradores autorizados."): NextResponse {
  return NextResponse.json(
    { error: message },
    { status: 403, headers: NO_STORE_HEADERS }
  );
}

function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

function parseAdminEmailAllowlist(): Set<string> {
  const raw = process.env.ADMIN_EMAILS || "";
  return new Set(
    raw
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  );
}

/**
 * Verifies Supabase Auth Bearer token server-side and enforces admin role
 * via app_metadata (non-user-editable) or server-side ADMIN_EMAILS allowlist.
 * Fail-closed: returns 401 when unauthenticated/invalid, 403 when not an admin.
 */
export async function requireAdminAuth(
  request: Request
): Promise<AdminAuthCheckResult> {
  if (!publicEnv.isSupabaseConfigured) {
    return {
      ok: false,
      response: unauthorized("Autenticação administrativa não configurada."),
    };
  }

  const token = extractBearerToken(request);
  if (!token) {
    return { ok: false, response: unauthorized() };
  }

  try {
    const { data, error } = await supabaseServer.auth.getUser(token);
    if (error || !data?.user) {
      return {
        ok: false,
        response: unauthorized("Sessão administrativa inválida ou expirada."),
      };
    }

    const user = data.user;
    const email = (user.email || "").trim().toLowerCase();
    const appMeta = (user.app_metadata || {}) as Record<string, unknown>;
    const hasAdminAppRole =
      appMeta.role === "admin" || appMeta.is_admin === true;

    const allowlist = parseAdminEmailAllowlist();
    const isAllowlisted =
      Boolean(email) &&
      Boolean(user.email_confirmed_at) &&
      allowlist.has(email);

    if (!hasAdminAppRole && !isAllowlisted) {
      return { ok: false, response: forbidden() };
    }

    return {
      ok: true,
      user: {
        id: user.id,
        email,
      },
    };
  } catch {
    return {
      ok: false,
      response: unauthorized("Falha ao validar sessão administrativa."),
    };
  }
}
