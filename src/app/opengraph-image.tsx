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
            "linear-gradient(135deg, #0B2422 0%, #15524D 58%, #025373 100%)",
          color: "#F2F2F2",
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
              backgroundColor: "#8DA658",
              color: "#0B2422",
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
              color: "#8DA658",
              fontWeight: 600,
            }}
          >
            Núcleo de Missões
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              color: "#F2F2F2",
              maxWidth: "980px",
            }}
          >
            <span>Movidos pelo amor.</span>
            <span>Enviados para servir.</span>
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#C7D8D2",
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
            borderTop: "2px solid rgba(141, 166, 88, 0.35)",
            paddingTop: "24px",
            fontSize: 22,
            color: "#8DA658",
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
