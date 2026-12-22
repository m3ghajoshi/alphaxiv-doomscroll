"use client";

import { useEffect, useState, type RefObject } from "react";
import { captionAt, parseVtt, type Cue } from "@/lib/captions";

type Props = { src: string; videoRef: RefObject<HTMLVideoElement | null> };

/**
 * Draws WebVTT captions over the video. They are deliberately not a <track>:
 * iPhone Safari can refuse to load a video that has one, and a cross-origin
 * <track> also forces the video itself into CORS mode. Mount only while shown.
 */
export function Captions({ src, videoRef }: Props) {
  const [text, setText] = useState("");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const controller = new AbortController();
    let cues: Cue[] = [];
    const update = () => setText(captionAt(cues, video.currentTime));
    fetch(src, { signal: controller.signal })
      .then((response) => (response.ok ? response.text() : ""))
      .then((vtt) => {
        cues = parseVtt(vtt);
        update();
      })
      // Captions are optional: the video plays on without them.
      .catch(() => undefined);
    video.addEventListener("timeupdate", update);
    video.addEventListener("seeked", update);
    return () => {
      controller.abort();
      video.removeEventListener("timeupdate", update);
      video.removeEventListener("seeked", update);
    };
  }, [src, videoRef]);

  if (!text) return null;
  return (
    <p className="absolute inset-x-3 bottom-2 z-10 text-center text-[13px] leading-snug font-semibold whitespace-pre-line">
      <span className="rounded bg-black/75 box-decoration-clone px-1.5 py-0.5">{text}</span>
    </p>
  );
}
