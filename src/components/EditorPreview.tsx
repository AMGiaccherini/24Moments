"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/clientApi";
import { buildDayContent, buildDayPreview } from "@/lib/editorDays";
import type { DayContent, EditorPayload, ViewerDay } from "@/lib/types";
import { ViewerCalendar } from "./ViewerCalendar";

const COVERS = {
  busta: { src: "/envelope.svg", ratio: "320 / 280", openMs: 1200 },
  regalo: { src: "/gift-box.svg", ratio: "300 / 280", openMs: 800 },
  porta: { src: "/archdoor.svg", ratio: "240 / 300", openMs: 900 },
} as const;

type Phase = "cover" | "zoom" | "calendar";

export function EditorPreview({ token }: { token: string }) {
  const [data, setData] = useState<EditorPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [coverOpen, setCoverOpen] = useState(false);
  const [coverReady, setCoverReady] = useState(false);
  const [phase, setPhase] = useState<Phase>("cover");
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [content, setContent] = useState<DayContent | null>(null);
  const [openedDays, setOpenedDays] = useState<number[]>([]);
  const coverRef = useRef<HTMLObjectElement>(null);

  const load = useCallback(async () => {
    try {
      const payload = await apiFetch<EditorPayload>(`/api/editor/${token}`);
      setData(payload);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossibile caricare l'anteprima");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // Il click aggiunge la classe "open" al file SVG, che anima l'apertura.
  useEffect(() => {
    if (!coverReady) return;
    coverRef.current?.contentDocument?.documentElement.classList.toggle("open", coverOpen);
  }, [coverOpen, coverReady]);

  // Parte l'ingrandimento solo quando l'apertura dell'SVG è finita.
  useEffect(() => {
    if (!coverOpen || phase !== "cover" || !data) return;
    const timer = window.setTimeout(() => setPhase("zoom"), COVERS[data.calendar.cover].openMs + 100);
    return () => window.clearTimeout(timer);
  }, [coverOpen, phase, data]);

  if (loading) {
    return <main className="rosso-sfondo flex min-h-screen items-center justify-center"><p className="eyebrow">Stiamo preparando l&apos;anteprima…</p></main>;
  }

  if (error && !data) {
    return (
      <main className="rosso-sfondo flex min-h-screen items-center justify-center px-5">
        <div className="paper-panel max-w-md rounded-[2rem] p-8 text-center">
          <h1 className="text-2xl text-[#fbf5eb]">Anteprima non disponibile</h1>
          <p className="mt-3 text-sm text-[#d9c8b7]">{error}</p>
          <button className="btn-primary mt-6" onClick={() => { setLoading(true); void load(); }}><RefreshCw className="h-4 w-4" /> Riprova</button>
        </div>
      </main>
    );
  }

  if (!data) return null;

  const cover = COVERS[data.calendar.cover];
  const days: ViewerDay[] = data.days.map((day) => ({
    day: day.day,
    opened: openedDays.includes(day.day),
    canOpen: true,
    openedAt: null,
    preview: buildDayPreview(day),
  }));

  function openPreviewDay(day: number) {
    const selected = data?.days.find((item) => item.day === day);
    if (!data || !selected) return;
    setContent(buildDayContent(selected, data.calendar.recipientName));
    setOpenDay(day);
    setOpenedDays((current) => (current.includes(day) ? current : [...current, day]));
  }

  return (
    <MotionConfig reducedMotion="never">
      <main className="rosso-sfondo relative flex min-h-screen items-center justify-center overflow-hidden px-5 pb-10 pt-20">
        <AnimatePresence mode="wait">
          {phase !== "calendar" ? (
            <motion.div
              key="copertina"
              className="w-full max-w-md text-center"
              onClick={() => { if (phase === "cover") setCoverOpen(true); }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.p
                className="eyebrow"
                animate={{ opacity: phase === "cover" ? 1 : 0 }}
                transition={{ duration: 0.25 }}
              >
                Qualcuno ha preparato qualcosa per te
              </motion.p>

              <motion.div
                className="my-8 flex justify-center"
                animate={{ scale: phase === "zoom" ? 5 : 1, opacity: phase === "zoom" ? 0 : 1 }}
                transition={{ duration: 0.85, ease: "easeOut", opacity: { duration: 0.85, ease: "easeIn" } }}
                onAnimationComplete={() => { if (phase === "zoom") setPhase("calendar"); }}
              >
                <div className="relative w-72">
                  <div className={`cover-halo absolute inset-6 ${coverOpen ? "cover-halo-on" : ""}`} />
                  <object
                    ref={coverRef}
                    data={cover.src}
                    type="image/svg+xml"
                    role="img"
                    aria-label="La tua sorpresa"
                    onLoad={() => setCoverReady(true)}
                    className="pointer-events-none relative block w-full"
                    style={{ aspectRatio: cover.ratio }}
                  />
                  {data.calendar.cover === "busta" && (
                    <span
                      className={`pointer-events-none absolute left-1/2 top-[55%] font-display text-4xl font-bold text-[#c9a25a] transition-[transform,opacity] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${coverOpen ? "opacity-100 delay-500" : "opacity-0"}`}
                      style={{ transform: `translate(-50%, calc(-50% - ${coverOpen ? 41 : 0}px))` }}
                    >
                      24
                    </span>
                  )}
                </div>
              </motion.div>

              <motion.div
                animate={{ opacity: phase === "cover" ? 1 : 0 }}
                transition={{ duration: 0.25 }}
              >
                <p className="font-display text-2xl font-semibold text-[#fbf5eb]">Per <span className="ml-4 inline-block font-script text-5xl font-bold align-baseline tracking-normal">{data.calendar.recipientName}</span></p>
                <p className="mt-3 text-base text-[#d9c8b7]">Da parte di {data.calendar.creatorName}</p>
                <button type="button" className="mt-8 inline-flex items-center justify-center rounded-full bg-white px-10 py-4 text-lg font-bold tracking-wide text-[#671120] shadow-[0_12px_28px_-14px_rgba(84,35,51,.8)]">Apri il mio regalo</button>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="calendario"
              className="w-full max-w-md py-6"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeIn" }}
            >
              <ViewerCalendar
                calendar={data.calendar}
                days={days}
                content={content}
                openDay={openDay}
                opening={false}
                error={null}
                onOpen={openPreviewDay}
                onClose={() => { setOpenDay(null); setContent(null); }}
                hideHomeLink
                todayDay={24}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
