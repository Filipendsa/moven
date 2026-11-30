"use client";

import { useEffect, useRef } from "react";

export default function HeroBackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
    el.play().catch(() => {
      // Autoplay blocked by browser policy; keep silent
    });
  }, []);

  return (
    <video
      ref={videoRef}
      src="/movies/background.mp4"
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-65"
    />
  );
}
