"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { KeyRound, ShieldAlert, ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { supabaseBrowser } from "@/shared/infrastructure/supabase/client";
import { publicEnv } from "@/shared/config/env";
import { ThemeToggle } from "@/components/theme";

function ChangePasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isFirstAccess = searchParams.get("first_access") === "true";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (newPassword.length < 6) {
      setErrorMessage("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("As senhas não coincidem.");
      return;
    }

    setLoading(true);

    try {
      if (publicEnv.isSupabaseConfigured) {
        const { error } = await supabaseBrowser.auth.updateUser({
          password: newPassword,
          data: {
            password_changed: true,
          },
        });

        if (error) {
          throw error;
        }
      }

      sessionStorage.setItem("moven_password_changed", "true");
      setSuccessMessage("Senha alterada com sucesso! Redirecionando para o painel...");

      setTimeout(() => {
        router.push("/admin");
      }, 1500);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Erro ao atualizar senha. Verifique sua conexão.";
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex items-center justify-center py-12 px-5">
      <div className="max-w-md w-full bg-surface p-8 sm:p-10 rounded-3xl border border-line shadow-xl">
        <div className="flex items-center justify-between gap-3 mb-6">
          {!isFirstAccess ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 min-h-[44px] text-sm text-moven-secondary dark:text-moven-blue font-semibold hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Voltar ao Painel
            </Link>
          ) : (
            <div />
          )}
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-2xl bg-moven-primary/10 text-moven-primary dark:bg-moven-olive/20 dark:text-moven-olive">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-heading text-ink">
              {isFirstAccess ? "Definir Nova Senha" : "Alterar Senha"}
            </h1>
            <p className="text-xs text-ink-muted">
              Painel de Gestão · MOVEN
            </p>
          </div>
        </div>

        {isFirstAccess && (
          <div className="mt-4 p-4 rounded-xl bg-status-warning/12 border border-status-warning/35 text-ink text-xs flex items-start gap-2.5 leading-relaxed">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5 text-status-warning" />
            <span>
              <strong>Primeiro acesso detectado:</strong> Como sua conta foi criada pela coordenação com uma senha provisória, por segurança é obrigatório cadastrar uma nova senha pessoal para continuar.
            </span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 p-4 rounded-xl bg-status-danger/10 border border-status-danger/35 text-status-danger text-xs flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mt-4 p-4 rounded-xl bg-status-success/12 border border-status-success/35 text-status-success text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Nova Senha *
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Mínimo 6 caracteres"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full min-h-[44px] bg-surface-sunken border border-line-strong rounded-xl px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-moven-primary dark:focus:border-moven-olive"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Confirmar Nova Senha *
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Repita a nova senha"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
                Salvando Nova Senha...
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                Salvar Nova Senha
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas">
          <Loader2 className="w-8 h-8 animate-spin text-moven-primary dark:text-moven-olive" />
        </div>
      }
    >
      <ChangePasswordContent />
    </Suspense>
  );
}
