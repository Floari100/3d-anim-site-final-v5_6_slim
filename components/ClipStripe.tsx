"use client";
import { useEffect, useRef } from "react";
type Props = { side: "left" | "right"; title?: string; bullets?: string[]; caption?: string; src?: string; type?: string; poster?: string; };
export default function ClipStripe({ side, title, bullets, caption, src, type = "video/mp4", poster }: Props) {
  const isLeft = side === "left";
  return (
    <section className="full-bleed py-12 md:py-16">
      <div className="grid md:grid-cols-2 gap-6 md:gap-10">
        {isLeft ? <Clip src={src} type={type} poster={poster} /> : <Text title={title} bullets={bullets} caption={caption} />}
        {isLeft ? <Text title={title} bullets={bullets} caption={caption} /> : <Clip src={src} type={type} poster={poster} />}
      </div>
    </section>
  );
}
function Clip({ src, type, poster }: { src?: string; type?: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    let raf = 0;
    const tick = () => { if (v.readyState >= 2) { const end = v.duration || 0; if (end && v.currentTime >= end - 0.06) v.currentTime = 0.001; } raf = requestAnimationFrame(tick); };
    const onLoaded = () => { v.currentTime = 0.001; v.play().catch(()=>{}); };
    v.addEventListener("loadeddata", onLoaded);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); v.removeEventListener("loadeddata", onLoaded); };
  }, [src]);
  return (
    <div className="md:pr-0"><div className="clip">
      {src ? (
        <video ref={ref} className="w-full h-full" playsInline muted autoPlay preload="auto" controls={false} poster={poster}>
          <source src={src} type={type} />
        </video>
      ) : (<div>Clip‑Platzhalter (1:1)</div>)}
    </div></div>
  );
}
function Text({ title, bullets, caption }: { title?: string; bullets?: string[]; caption?: string }) {
  return (
    <div className="px-6 py-12 md:py-20 md:px-16">
      {title && <h3 className="text-xl font-semibold mb-4">{title}</h3>}
      {bullets && bullets.length > 0 && (
        <ul className="space-y-6 text-gray-300">
          {bullets.map((b) => { const [h, s] = b.split("|"); return (
            <li key={b}><div className="font-medium text-gray-100 mb-1">{h}</div>{s && <div className="text-sm text-gray-400">{s}</div>}</li>
          ); })}
        </ul>
      )}
      {caption && <p className="text-sm text-gray-400 mt-6">{caption}</p>}
    </div>
  );
}