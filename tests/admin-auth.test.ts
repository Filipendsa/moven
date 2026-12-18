import assert from "node:assert/strict";
import { requireAdminAuth } from "@/shared/infrastructure/auth/adminGuard";
import { supabaseServer } from "@/shared/infrastructure/supabase/server";
import {
  GET as getRegistrations,
  PATCH as patchRegistrations,
} from "@/app/api/admin/registrations/route";
import { GET as getAdminForms } from "@/app/api/admin/forms/route";

type GetUserResult = Awaited<ReturnType<typeof supabaseServer.auth.getUser>>;

async function runTests(): Promise<void> {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "pk-test";
  process.env.SUPABASE_SECRET_KEY = "sk-test";
  process.env.ADMIN_EMAILS = "lider@moven.org";

  // 1. Anonymous request (no Authorization header) -> 401
  const anonReq = new Request("https://moven.test/api/admin/registrations");
  const anonRes = await requireAdminAuth(anonReq);
  assert.equal(anonRes.ok, false);
  if (!anonRes.ok) {
    assert.equal(anonRes.response.status, 401);
    assert.equal(anonRes.response.headers.get("cache-control"), "no-store, private");
  }

  // 2. Invalid / expired token -> 401
  const origGetUser = supabaseServer.auth.getUser.bind(supabaseServer.auth);
  supabaseServer.auth.getUser = (async () =>
    ({
      data: { user: null },
      error: { message: "invalid JWT" },
    }) as unknown as GetUserResult) as typeof supabaseServer.auth.getUser;

  const invalidReq = new Request("https://moven.test/api/admin/registrations", {
    headers: { Authorization: "Bearer expired-token" },
  });
  const invalidRes = await requireAdminAuth(invalidReq);
  assert.equal(invalidRes.ok, false);
  if (!invalidRes.ok) {
    assert.equal(invalidRes.response.status, 401);
  }

  // 3. Authenticated common user trying to spoof user_metadata.role = "admin" -> 403
  supabaseServer.auth.getUser = (async () =>
    ({
      data: {
        user: {
          id: "user-1",
          email: "participante@example.com",
          email_confirmed_at: "2026-12-01T00:00:00Z",
          user_metadata: { role: "admin" },
          app_metadata: {},
        },
      },
      error: null,
    }) as unknown as GetUserResult) as typeof supabaseServer.auth.getUser;

  const nonAdminReq = new Request("https://moven.test/api/admin/registrations", {
    headers: { Authorization: "Bearer common-user-token" },
  });
  const nonAdminRes = await requireAdminAuth(nonAdminReq);
  assert.equal(nonAdminRes.ok, false);
  if (!nonAdminRes.ok) {
    assert.equal(nonAdminRes.response.status, 403);
  }

  // 4. Legitimate admin via app_metadata.role === "admin" -> 200 ok
  supabaseServer.auth.getUser = (async () =>
    ({
      data: {
        user: {
          id: "admin-1",
          email: "coord@moven.org",
          email_confirmed_at: "2026-12-01T00:00:00Z",
          user_metadata: {},
          app_metadata: { role: "admin" },
        },
      },
      error: null,
    }) as unknown as GetUserResult) as typeof supabaseServer.auth.getUser;

  const adminReq = new Request("https://moven.test/api/admin/registrations", {
    headers: { Authorization: "Bearer valid-admin-token" },
  });
  const adminRes = await requireAdminAuth(adminReq);
  assert.equal(adminRes.ok, true);
  if (adminRes.ok) {
    assert.equal(adminRes.user.id, "admin-1");
    assert.equal(adminRes.user.email, "coord@moven.org");
  }

  // 5. Legitimate admin via server-side ADMIN_EMAILS allowlist -> ok
  supabaseServer.auth.getUser = (async () =>
    ({
      data: {
        user: {
          id: "admin-2",
          email: "lider@moven.org",
          email_confirmed_at: "2026-12-01T00:00:00Z",
          user_metadata: {},
          app_metadata: {},
        },
      },
      error: null,
    }) as unknown as GetUserResult) as typeof supabaseServer.auth.getUser;

  const allowReq = new Request("https://moven.test/api/admin/registrations", {
    headers: { Authorization: "Bearer allowlist-token" },
  });
  const allowRes = await requireAdminAuth(allowReq);
  assert.equal(allowRes.ok, true);

  // 6-8. Handler-level checks: denied requests must NEVER query or modify Supabase
  let dbCalls = 0;
  const origFrom = supabaseServer.from.bind(supabaseServer);
  supabaseServer.from = ((...args: Parameters<typeof supabaseServer.from>) => {
    dbCalls += 1;
    return origFrom(...args);
  }) as typeof supabaseServer.from;

  const handlerAnonGet = await getRegistrations(
    new Request("https://moven.test/api/admin/registrations")
  );
  assert.equal(handlerAnonGet.status, 401);
  assert.equal(dbCalls, 0);

  supabaseServer.auth.getUser = (async () =>
    ({
      data: {
        user: {
          id: "user-2",
          email: "comum@example.com",
          email_confirmed_at: "2026-12-01T00:00:00Z",
          user_metadata: { role: "admin" },
          app_metadata: {},
        },
      },
      error: null,
    }) as unknown as GetUserResult) as typeof supabaseServer.auth.getUser;

  const handlerForbiddenPatch = await patchRegistrations(
    new Request("https://moven.test/api/admin/registrations", {
      method: "PATCH",
      headers: {
        Authorization: "Bearer common-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id: "reg-1", status: "PAID" }),
    })
  );
  assert.equal(handlerForbiddenPatch.status, 403);
  assert.equal(dbCalls, 0);

  const handlerForbiddenForms = await getAdminForms(
    new Request("https://moven.test/api/admin/forms", {
      headers: { Authorization: "Bearer common-token" },
    })
  );
  assert.equal(handlerForbiddenForms.status, 403);
  assert.equal(dbCalls, 0);

  supabaseServer.from = origFrom;
  supabaseServer.auth.getUser = origGetUser;
  console.log("Moven adminGuard & handler authorization tests OK (8/8)");
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
