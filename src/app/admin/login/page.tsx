"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { supabaseBrowser } from "@/shared/infrastructure/supabase/client";
import { publicEnv } from "@/shared/config/env";
import { ThemeToggle } from "@/components/theme";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      let mustChangePassword = false;

      if (publicEnv.isSupabaseConfigured) {
        const { data, error } = await supabaseBrowser.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          throw error;
        }

        const hasChangedPassword = Boolean(data.user?.user_metadata?.password_changed);
        if (!hasChangedPassword) {
          mustChangePassword = true;
        }
      }

      sessionStorage.setItem("moven_admin_logged", "true");
      sessionStorage.setItem("moven_admin_email", email);
      sessionStorage.setItem("moven_password_changed", mustChangePassword ? "false" : "true");

      if (mustChangePassword) {
        router.push("/admin/change-password?first_access=true");
      } else {
        router.push("/admin");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "E-mail ou senha incorretos. Acesso restrito à liderança.";
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex items-center justify-center py-12 px-5">
      <div className="max-w-md w-full bg-surface p-8 sm:p-10 rounded-3xl border border-line shadow-xl">
        <div className="flex items-center justify-between gap-3 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm text-moven-secondary dark:text-moven-blue font-semibold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar ao Início
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-2xl bg-moven-primary/10 text-moven-primary dark:bg-moven-olive/20 dark:text-moven-olive">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-heading text-ink">
              Painel Admin · MOVEN
            </h1>
            <p className="text-xs text-ink-muted">
              Acesso restrito à liderança do núcleo
            </p>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 p-4 rounded-xl bg-status-danger/10 border border-status-danger/35 text-status-danger text-xs flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              E-mail Autorizado
            </label>
            <input
              type="email"
              required
              placeholder="lideranca@moven.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] bg-surface-sunken border border-line-strong rounded-xl px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-moven-primary dark:focus:border-moven-olive"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Senha
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] bg-surface-sunken border border-line-strong rounded-xl px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-moven-primary dark:focus:border-moven-olive"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] bg-moven-primary hover:bg-moven-primary-hover text-moven-light dark:bg-moven-olive dark:hover:bg-[#9fb86b] dark:text-[#0B2422] font-heading font-bold py-3 rounded-full transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50 mt-2 shadow-md cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Autenticando...
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                Entrar no Painel
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
