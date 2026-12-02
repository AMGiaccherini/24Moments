"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/clientApi";
import { previewFromContent } from "@/lib/editorDays";
import { romeToday } from "@/lib/time";
import type { DayContent, OpenPayload, ViewerPayload } from "@/lib/types";
import { ViewerCalendar } from "./ViewerCalendar";

const COVERS = {
  busta: { src: "/envelope.svg", ratio: "320 / 280", openMs: 1200 },
  regalo: { src: "/gift-box.svg", ratio: "300 / 280", openMs: 800 },
  porta: { src: "/archdoor.svg", ratio: "240 / 300", openMs: 900 },
} as const;

type Phase = "cover" | "zoom" | "calendar";

export function RecipientView({ token }: { token: string }) {
  const [data, setData] = useState<ViewerPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<Phase>("cover");
  const [coverOpen, setCoverOpen] = useState(false);
  const [coverReady, setCoverReady] = useState(false);
  const coverRef = useRef<HTMLObjectElement>(null);
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [content, setContent] = useState<DayContent | null>(null);
  const [opening, setOpening] = useState(false);

  const load = useCallback(async () => {
    try {
      // Load the small summary first so the cover can appear before media and
      // content URLs finish loading on slow mobile connections.
      const summary = await apiFetch<ViewerPayload>(`/api/c/${token}?summary=1`);
      setData(summary);
      setError(null);
      setLoading(false);

      const payload = await apiFetch<ViewerPayload>(`/api/c/${token}`);
      setData((current) => {
        if (!current) return payload;
        // Keep a door opened by the user while the slower full response is
        // replacing the summary in state.
        const currentDays = new Map(current.days.map((day) => [day.day, day]));
        return {
          ...payload,
          days: payload.days.map((day) => {
            const currentDay = currentDays.get(day.day);
            return currentDay?.opened && !day.opened
              ? { ...day, opened: true, openedAt: currentDay.openedAt, preview: currentDay.preview }
              : day;
          }),
        };
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossibile caricare il calendario");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    // Il fetch è async: gli setState avvengono dopo l'await, non durante il render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  useEffect(() => {
    if (!coverReady) return;
    coverRef.current?.contentDocument?.documentElement.classList.toggle("open", coverOpen);
  }, [coverOpen, coverReady]);
  useEffect(() => {
    if (!coverOpen || phase !== "cover" || !data) return;
    const cover = COVERS[data.calendar.cover];
    const timer = setTimeout(() => setPhase("zoom"), cover.openMs + 100);
    return () => clearTimeout(timer);
  }, [coverOpen, phase, data]);

  useEffect(() => {
    if (phase !== "zoom") return;
    const timer = setTimeout(() => setPhase("calendar"), 850);
    return () => clearTimeout(timer);
  }, [phase]);

  async function openDoor(day: number) {
    setOpening(true);
    setError(null);
    try {
      const payload = await apiFetch<OpenPayload>(`/api/c/${token}/days/${day}`, { method: "POST" });
      setContent(payload.content);
      setOpenDay(day);
      setData((current) =>
        current
          ? {
              ...current,
              days: current.days.map((item) =>
                item.day === day
                  ? { ...item, opened: true, preview: previewFromContent(payload.content) }
                  : item,
              ),
            }
          : current,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossibile aprire la porta");
    } finally {
      setOpening(false);
    }
  }

  if (loading) {
    return <main className="rosso-sfondo flex min-h-screen items-center justify-center"><p className="eyebrow">Stiamo preparando la sorpresa…</p></main>;
  }

  if (error && !data) {
    return (
      <main className="rosso-sfondo flex min-h-screen items-center justify-center px-5">
        <div className="paper-panel max-w-md rounded-[2rem] p-8 text-center">
          <h1 className="text-2xl text-[#fbf5eb]">Questo link non si apre</h1>
          <p className="mt-3 text-sm text-[#d9c8b7]">{error}</p>
          <button className="btn-primary mt-6" onClick={() => { setLoading(true); void load(); }}><RefreshCw className="h-4 w-4" /> Riprova</button>
        </div>
      </main>
    );
  }

  if (!data) return null;

  const cover = COVERS[data.calendar.cover];
  const showCover = phase !== "calendar";

  return (
    <MotionConfig reducedMotion="never">
      <main className="rosso-sfondo flex min-h-screen w-full items-center justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-md px-5 py-10">
          <AnimatePresence mode="wait">
            {!showCover ? (
              <motion.div
                key="calendario"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <ViewerCalendar
                  calendar={data.calendar}
                  days={data.days}
                  content={content}
                  openDay={openDay}
                  opening={opening}
                  error={error}
                  onOpen={(day) => void openDoor(day)}
                  onClose={() => { setOpenDay(null); setContent(null); }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="copertina"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="w-full max-w-md mx-auto text-center"
                onClick={() => {
                  if (phase !== "cover") return;
                  setCoverOpen(true);
                }}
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
                  style={{ transformOrigin: "center center", willChange: "transform, opacity" }}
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
                        {Math.min(romeToday().day, 24)}
                      </span>
                    )}
                  </div>
                </motion.div>

                <motion.div animate={{ opacity: phase === "cover" ? 1 : 0 }} transition={{ duration: 0.25 }}>
                  <p className="font-display text-2xl font-semibold text-[#fbf5eb]">
                    Per <span className="ml-4 inline-block font-script text-5xl font-bold align-baseline tracking-normal">{data.calendar.recipientName}</span>
                  </p>
                  <p className="mt-3 text-base text-[#d9c8b7]">Da parte di {data.calendar.creatorName}</p>
                  <button type="button" className="mt-8 inline-flex items-center justify-center rounded-full bg-white px-10 py-4 text-lg font-bold tracking-wide text-[#671120] shadow-[0_12px_28px_-14px_rgba(84,35,51,.8)]">
                    Apri il mio regalo
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </MotionConfig>
  );
}
