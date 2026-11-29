import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MOVEN · Núcleo de Missões · UNASP-HT",
    short_name: "MOVEN",
    description:
      "Escola de Missões, Missão Amazonas 2027 e Lojinha Oficial do MOVEN · Igreja UNASP-HT.",
    start_url: "/pt",
    display: "standalone",
    background_color: "#faf8f3",
    theme_color: "#072119",
    orientation: "portrait",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
      {
        src: "/images/moven-logo.jpg",
        sizes: "512x512",
        type: "image/jpeg",
        purpose: "any",
      },
    ],
  };
}
