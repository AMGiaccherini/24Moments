"use client";

import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { romeToday } from "@/lib/time";
import type { CalendarMeta, DayContent, DayPreview, ViewerDay } from "@/lib/types";
import { DayContentModal } from "./DayContentModal";

const GRID_AREAS = `"d16 d16 d18 d19" "d9 d7 d6 d19" "d9 d22 d23 d12" "d20 d17 d14 d14" "d4 d21 d8 d2" "d1 d1 d8 d15" "d5 d3 d11 d15" "d10 d24 d24 d24" "d13 d24 d24 d24"`;
const TONES = [0, 0, 3, 2, 1, 0, 2, 2, 3, 0, 1, 0, 1, 3, 3, 0, 2, 2, 1, 1, 3, 1, 2, 0] as const;
const WIDE_DAYS = new Set([1, 8, 9, 14, 15, 16, 19, 24]);
const WAVE = [5, 10, 15, 8, 13, 16, 9, 12, 6];

interface Props {
  calendar: CalendarMeta;
  days: ViewerDay[];
  content: DayContent | null;
  openDay: number | null;
  opening: boolean;
  error: string | null;
  onOpen: (day: number) => void;
  onClose: () => void;
  hideHomeLink?: boolean;
  todayDay?: number | null;
}

function Bow({ day }: { day: number }) {
  const id = `bow-gradient-${day}`;
  return (
    <svg className="bow-ic" viewBox="0 0 64 40" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7e2a8" />
          <stop offset="1" stopColor="#c9973f" />
        </linearGradient>
      </defs>
      <path d="M32 20 C22 2 4 4 8 16 C11 26 24 24 32 20 Z" fill={`url(#${id})`} />
      <path d="M32 20 C42 2 60 4 56 16 C53 26 40 24 32 20 Z" fill={`url(#${id})`} />
      <path d="M29 21 L22 38 L27 36 L30 40 Z M35 21 L42 38 L37 36 L34 40 Z" fill="#d4a24e" />
      <ellipse cx="32" cy="20" rx="5.5" ry="4.5" fill="#e9c574" />
    </svg>
  );
}

function insideClasses(preview: DayPreview): string {
  if (preview.kind === "photo") return "has-photo";
  if (preview.kind === "video") return "in-video";
  if (preview.kind === "audio") return "in-voice";
  if (preview.kind === "gift") return "in-vale";
  return "in-letter";
}

function DoorInsideContent({ preview }: { preview: DayPreview }) {
  if (preview.kind === "photo") return null;

  if (preview.kind === "video") {
    return (
      <span className="play-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
        </svg>
      </span>
    );
  }

  if (preview.kind === "audio") {
    return (
      <>
        <span className="mic">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="8.5" y="2.5" width="7" height="12.5" rx="3.5" fill="currentColor" />
            <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M12 18v3M9 21.2h6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        <span className="voice-wave">
          {WAVE.map((height, index) => (
            <i key={index} style={{ height }} />
          ))}
        </span>
      </>
    );
  }

  if (preview.kind === "gift") {
    return (
      <span className="vale-mini">
        <b>BUONO</b>
        <small>per</small>
      </span>
    );
  }

  return (
    <span className="note-paper" aria-label="Nota">
      <span className="note-pin" />
      <i />
      <i />
      <i style={{ width: "62%" }} />
      <svg className="note-heart" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor" />
      </svg>
    </span>
  );
}

function BigDay({ ready, today }: { ready: boolean; today: boolean }) {
  return (
    <span className="bigday">
      <svg className="bigday-star" viewBox="0 0 100 100" aria-hidden="true">
        <path
          d="M50 4 L61 37 L96 38 L68 59 L78 93 L50 73 L22 93 L32 59 L4 38 L39 37 Z"
          fill="#fffaf0"
          fillOpacity=".92"
          stroke="#fff"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="50" cy="52" r="8" fill="#f0cf7f" />
      </svg>
      <span className="bigday-label">La stella</span>
      <span className="bigday-num">24</span>
      {ready && <span className="ready-dot">{today ? "Oggi" : ""}</span>}
    </span>
  );
}

export function ViewerCalendar({
  calendar,
  days,
  content,
  openDay,
  opening,
  error,
  onOpen,
  onClose,
  hideHomeLink = false,
  todayDay,
}: Props) {
  const openedCount = days.filter((day) => day.opened).length;
  const now = romeToday();
  const today =
    todayDay !== undefined
      ? todayDay
      : now.month === 12 && now.year === calendar.year
        ? now.day
        : null;

  return (
    <>
      <header className="text-center">
        <p className="eyebrow">Avvento · {calendar.year}</p>
        <h1 className="mt-5 font-display text-5xl md:text-7xl text-[#fbf5eb] leading-[1.05]">
          <span className="text-[#d9a56a]">24 piccoli</span>
          <br />
          momenti per te,{" "}
          <span className="font-script text-5xl md:text-7xl font-bold align-baseline tracking-normal">{calendar.recipientName}</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#d9c8b7]">
          Un pensiero al giorno, preparato da{" "}
          <span className="font-script text-xl text-[#d9c8b7]">{calendar.creatorName}</span>
        </p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#d8b98d]/60 bg-white/20 px-4 py-2 text-xs text-[#e0cfc0]">
          <Sparkles className="h-3.5 w-3.5 text-[#d9a56a]" /> {openedCount} di 24 porte aperte
        </p>
      </header>

      {error && <p className="paper-panel mx-auto mt-8 max-w-xl rounded-xl px-4 py-3 text-center text-sm text-[#a33b4b]">{error}</p>}

      <section
        className="board mosaic mt-10"
        style={{ gridTemplateAreas: GRID_AREAS }}
        aria-label="Calendario dell'Avvento"
      >
        {days.map((day) => {
          const ready = day.canOpen && !day.opened;
          const tone = TONES[day.day - 1];
          const classes = [
            "door",
            `tone-${tone}`,
            WIDE_DAYS.has(day.day) ? "door-wide" : "",
            day.day === 24 ? "door-last" : "",
            day.canOpen ? "unlocked" : "locked",
            day.opened ? "opened" : ready ? "ready" : "",
          ]
            .filter(Boolean)
            .join(" ");

          const preview = day.opened ? day.preview : undefined;

          return (
            <button
              key={day.day}
              type="button"
              disabled={!day.canOpen || opening}
              onClick={() => onOpen(day.day)}
              aria-label={`Porta ${day.day}${day.opened ? " aperta" : day.canOpen ? " pronta" : " bloccata"}`}
              className={classes}
              style={{ gridArea: `d${day.day}` }}
            >
              <span
                className={`door-inside ${preview ? insideClasses(preview) : ""}`}
                style={
                  preview?.kind === "photo"
                    ? { backgroundImage: `url("${preview.photoUrl ?? ""}")` }
                    : undefined
                }
              >
                {preview && <DoorInsideContent preview={preview} />}
              </span>
              <span className="door-leaf">
                {day.day === 24 ? (
                  <BigDay ready={ready} today={today === 24} />
                ) : (
                  <>
                    <span className="num">{day.day}</span>
                    {!day.opened && <Bow day={day.day} />}
                    {ready && (
                      <>
                        {today === day.day ? (
                          <span className="ready-dot">Oggi</span>
                        ) : (
                          <span className="ready-dot" />
                        )}
                      </>
                    )}
                  </>
                )}
              </span>
            </button>
          );
        })}
      </section>

      <footer className="mt-16 text-center text-xs tracking-widest text-[#b8a090]">FATTO CON AMORE, UN GIORNO ALLA VOLTA</footer>
      {!hideHomeLink && <div className="mt-4 text-center"><Link href="/" className="text-xs text-[#e0cfc0] hover:underline">Torna alla home</Link></div>}
      <AnimatePresence>
        {openDay !== null && content && (
          <DayContentModal
            key={openDay}
            day={openDay}
            recipientName={calendar.recipientName}
            content={content}
            onClose={onClose}
          />
        )}
      </AnimatePresence>
    </>
  );
}