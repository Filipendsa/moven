import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MOVEN · Núcleo de Missões · UNASP-HT",
    short_name: "MOVEN",
    description:
      "Escola de Missões, Missão Amazonas 2027 e Lojinha Oficial do MOVEN · Igreja UNASP-HT.",
    start_url: "/pt",
    display: "standalone",
    background_color: "#F2F2F2",
    theme_color: "#15524D",
    orientation: "portrait",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
