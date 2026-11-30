"use client";

import { useEffect } from "react";

// Browsers don't animate GIF favicons (Chrome/Edge/Safari only show the first frame),
// so we play the clock animation by swapping the tab icon frame by frame.
// The static app/icon.png stays in the HTML as the fallback (no JS, reduced motion).
const SPRITE = "/favicon-sprite.png"; // 48 frames of 64×64 side by side, built from the source video
const FRAME = 64;
const FRAMES = 48;
const FRAME_MS = 100;

export function AnimatedFavicon() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: number | undefined;
    let link: HTMLLinkElement | undefined;
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = FRAME;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // pre-render every frame once so each tick is just an href swap
      const urls = Array.from({ length: FRAMES }, (_, i) => {
        ctx.clearRect(0, 0, FRAME, FRAME);
        ctx.drawImage(img, i * FRAME, 0, FRAME, FRAME, 0, 0, FRAME, FRAME);
        return canvas.toDataURL("image/png");
      });

      // our own <link>, appended last so it wins over the static one Next.js renders
      link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/png";
      link.href = urls[0];
      document.head.appendChild(link);

      let i = 0;
      timer = window.setInterval(() => {
        if (document.hidden) return;
        i = (i + 1) % FRAMES;
        link!.href = urls[i];
      }, FRAME_MS);
    };
    img.src = SPRITE;

    return () => {
      img.onload = null;
      window.clearInterval(timer);
      link?.remove();
    };
  }, []);

  return null;
}
