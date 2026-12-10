import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};
export const contentType = "image/png";

export default function AppIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#15524D",
          color: "#F2F2F2",
          borderRadius: "96px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            fontSize: 280,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: "-0.04em",
          }}
        >
          M
        </div>
        <div
          style={{
            width: "160px",
            height: "18px",
            borderRadius: "999px",
            backgroundColor: "#8DA658",
            marginTop: "12px",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
