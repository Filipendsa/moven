"use client";

import { useEffect } from "react";
import { sendMovenObservatoryBeacon } from "@/shared/infrastructure/observatory/observatoryClient";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    sendMovenObservatoryBeacon("browser_error", window.location.pathname || "/", {
      name: error.name || "NextGlobalError",
      message: error.message || "Render error in Moven",
      stack: error.stack || null,
      severity: "error",
      meta: { digest: error.digest || null },
    });
  }, [error]);

  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex flex-col items-center justify-center bg-[#0B2422] text-[#F2F2F2] p-6 text-center">
        <h2 className="text-2xl font-bold mb-2">Algo inesperado aconteceu</h2>
        <p className="text-sm text-[#C7D8D2] mb-6 max-w-md">
          Nossa equipe técnica já foi notificada. Tente recarregar a página.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#8DA658] text-[#0B2422] font-semibold cursor-pointer hover:bg-[#9fb86b] transition-colors"
        >
          Tentar novamente
        </button>
      </body>
    </html>
  );
}
