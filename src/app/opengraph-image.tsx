import { ImageResponse } from "next/og";

export const alt = "MOVEN · Núcleo de Missões · Igreja UNASP-HT";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #072119 0%, #0d3227 55%, #123e31 100%)",
          color: "#e9e1d0",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
          }}
        >
          <div
            style={{
              backgroundColor: "#8fa66a",
              color: "#072119",
              fontSize: 22,
              fontWeight: 800,
              padding: "8px 20px",
              borderRadius: "999px",
              letterSpacing: "0.08em",
            }}
          >
            MOVEN · UNASP-HT
          </div>
          <div
            style={{
              fontSize: 20,
              color: "#8fa66a",
              fontWeight: 600,
            }}
          >
            Núcleo de Missões
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              color: "#faf8f3",
              maxWidth: "980px",
            }}
          >
            Movidos pelo amor. Enviados para servir.
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#cfc9b8",
              maxWidth: "900px",
            }}
          >
            Escola de Missões · Missão Amazonas 2027 · Lojinha Oficial
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(143, 166, 106, 0.3)",
            paddingTop: "24px",
            fontSize: 22,
            color: "#8fa66a",
            fontWeight: 600,
          }}
        >
          <span>Igreja Adventista UNASP-HT · Hortolândia, SP</span>
          <span>@moven.nucleodemissoes</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
