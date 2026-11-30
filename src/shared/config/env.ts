function assertEnv(value: string | undefined, name: string): string {
  if (!value || value.trim() === "") {
    throw new Error(
      `[MOVEN Config] Missing required environment variable: ${name}. Check .env.local or Vercel Environment Variables.`
    );
  }
  return value.trim();
}

export type AppLocale = "pt" | "es" | "en";

export const publicEnv = {
  get appUrl(): string {
    return assertEnv(process.env.NEXT_PUBLIC_APP_URL, "NEXT_PUBLIC_APP_URL");
  },
  get paymentMode(): "EVEN3" | "INFINITEPAY" {
    return process.env.NEXT_PUBLIC_PAYMENT_MODE === "INFINITEPAY"
      ? "INFINITEPAY"
      : "EVEN3";
  },
  get supabaseUrl(): string {
    return assertEnv(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      "NEXT_PUBLIC_SUPABASE_URL"
    );
  },
  get supabasePublishableKey(): string {
    const key =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return assertEnv(key, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  },
  get isSupabaseConfigured(): boolean {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    return Boolean(url && !url.includes("placeholder"));
  },
  get pixKey(): string {
    return assertEnv(process.env.NEXT_PUBLIC_PIX_KEY, "NEXT_PUBLIC_PIX_KEY");
  },
  get receiptWhatsapp(): string {
    return assertEnv(
      process.env.NEXT_PUBLIC_RECEIPT_WHATSAPP,
      "NEXT_PUBLIC_RECEIPT_WHATSAPP"
    );
  },
  get receiptContactName(): string {
    return assertEnv(
      process.env.NEXT_PUBLIC_RECEIPT_CONTACT_NAME,
      "NEXT_PUBLIC_RECEIPT_CONTACT_NAME"
    );
  },
  get communityWhatsapp(): string {
    return assertEnv(
      process.env.NEXT_PUBLIC_COMMUNITY_WHATSAPP,
      "NEXT_PUBLIC_COMMUNITY_WHATSAPP"
    );
  },
  get communityContactName(): string {
    return assertEnv(
      process.env.NEXT_PUBLIC_COMMUNITY_CONTACT_NAME,
      "NEXT_PUBLIC_COMMUNITY_CONTACT_NAME"
    );
  },
  get communityWhatsappGroupUrl(): string {
    return assertEnv(
      process.env.NEXT_PUBLIC_COMMUNITY_WHATSAPP_GROUP_URL,
      "NEXT_PUBLIC_COMMUNITY_WHATSAPP_GROUP_URL"
    );
  },
  get instagramUrl(): string {
    return assertEnv(
      process.env.NEXT_PUBLIC_INSTAGRAM_URL,
      "NEXT_PUBLIC_INSTAGRAM_URL"
    );
  },
  get poweredByUrl(): string {
    return assertEnv(
      process.env.NEXT_PUBLIC_POWERED_BY_URL,
      "NEXT_PUBLIC_POWERED_BY_URL"
    );
  },
  get defaultLocale(): AppLocale {
    const loc = process.env.NEXT_PUBLIC_DEFAULT_LOCALE;
    if (loc === "es" || loc === "en") return loc;
    return "pt";
  },
};

export function buildPoweredByYesodeUrl(
  placement: "footer" | "admin_support" = "footer"
): string {
  const base = publicEnv.poweredByUrl.trim();
  const ref =
    placement === "admin_support"
      ? "powered_by_moven_admin"
      : "powered_by_moven";
  try {
    const url = new URL(base);
    url.searchParams.set("utm_source", "moven");
    url.searchParams.set("utm_medium", "powered_by");
    url.searchParams.set("utm_campaign", placement);
    url.searchParams.set("ref", ref);
    return url.toString();
  } catch {
    const sep = base.includes("?") ? "&" : "?";
    return `${base}${sep}utm_source=moven&utm_medium=powered_by&utm_campaign=${placement}&ref=${ref}`;
  }
}

export const serverEnv = {
  get supabaseSecretKey(): string {
    const key =
      process.env.SUPABASE_SECRET_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return assertEnv(key, "SUPABASE_SECRET_KEY");
  },
  get infinitePayApiKey(): string | undefined {
    return process.env.INFINITEPAY_API_KEY?.trim() || undefined;
  },
  get infinitePayWebhookSecret(): string | undefined {
    return process.env.INFINITEPAY_WEBHOOK_SECRET?.trim() || undefined;
  },
  get infinitePayApiUrl(): string {
    return assertEnv(
      process.env.INFINITEPAY_API_URL,
      "INFINITEPAY_API_URL"
    );
  },
  get even3SchoolCheckoutUrl(): string {
    return assertEnv(
      process.env.EVEN3_SCHOOL_CHECKOUT_URL,
      "EVEN3_SCHOOL_CHECKOUT_URL"
    );
  },
  get even3MissionCheckoutUrl(): string {
    return assertEnv(
      process.env.EVEN3_MISSION_CHECKOUT_URL,
      "EVEN3_MISSION_CHECKOUT_URL"
    );
  },
  get gmailUser(): string {
    return assertEnv(process.env.GMAIL_USER, "GMAIL_USER");
  },
  get gmailAppPassword(): string | undefined {
    return process.env.GMAIL_APP_PASSWORD?.trim() || undefined;
  },
  get cronSecret(): string | undefined {
    return process.env.CRON_SECRET?.trim() || undefined;
  },
};
