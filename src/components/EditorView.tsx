"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, Eye, Lock, RefreshCw, Send } from "lucide-react";
import { apiFetch } from "@/lib/clientApi";
import { hasContent, initialEditorDay } from "@/lib/editorDays";
import type { Cover, EditorDay, EditorPayload } from "@/lib/types";
import { DayEditor } from "./DayEditor";
import { CoverPicker } from "./CoverPicker";

function openingLabel(year: number, day: number): string {
  return new Intl.DateTimeFormat("it-IT", {
    timeZone: "Europe/Rome",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(Date.UTC(year, 11, day)));
}

export function EditorView({ token }: { token: string }) {
  const [data, setData] = useState<EditorPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [coverMenu, setCoverMenu] = useState(false);
  const [coverDraft, setCoverDraft] = useState<Cover>("porta");
  const [coverSaving, setCoverSaving] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const payload = await apiFetch<EditorPayload>(`/api/editor/${token}`);
      setData(payload);
      setActiveDay((current) => current ?? initialEditorDay(payload.days));
      setError(null);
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

  async function refreshDay(day: number): Promise<EditorDay | null> {
    const payload = await apiFetch<EditorPayload>(`/api/editor/${token}`);
    setData(payload);
    return payload.days.find((item) => item.day === day) ?? null;
  }

  function updateDayContent(
    day: number,
    content: Pick<EditorDay, "text" | "gift" | "link">,
  ) {
    setData((current) =>
      current
        ? {
            ...current,
            days: current.days.map((item) =>
              item.day === day ? { ...item, ...content } : item,
            ),
          }
        : current,
    );
  }

  async function copyViewerLink() {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${data.calendar.viewerUrl}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Copia automatica non disponibile: seleziona il link qui sotto");
    }
  }

  async function changeCover(next: Cover) {
    if (!data) return;
    if (next === data.calendar.cover) {
      setCoverMenu(false);
      return;
    }
    setCoverSaving(true);
    setCoverError(null);
    try {
      await apiFetch<{ cover: Cover }>(`/api/editor/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cover: next }),
      });
      setData((current) =>
        current ? { ...current, calendar: { ...current.calendar, cover: next } } : current,
      );
      setCoverMenu(false);
    } catch (cause) {
      setCoverError(cause instanceof Error ? cause.message : "Impossibile cambiare la copertina");
    } finally {
      setCoverSaving(false);
    }
  }

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center"><p className="eyebrow">Caricamento del calendario…</p></main>;
  }

  if (error && !data) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5">
        <div className="paper-panel max-w-md rounded-[2rem] p-8 text-center">
          <h1 className="text-2xl text-[#542333]">Link non disponibile</h1>
          <p className="mt-3 text-sm text-[#806b69]">{error}</p>
          <button className="btn-primary mt-6" onClick={() => { setLoading(true); void load(); }}><RefreshCw className="h-4 w-4" /> Riprova</button>
        </div>
      </main>
    );
  }

  if (!data) return null;

  const active = activeDay === null ? null : data.days.find((item) => item.day === activeDay) ?? null;
  const filled = data.days.filter(hasContent).length;
  const previous = activeDay === null ? null : data.days.find((day) => day.day === activeDay - 1) ?? null;
  const next = activeDay === null ? null : data.days.find((day) => day.day === activeDay + 1) ?? null;

  return (
    <main className="mx-auto w-full max-w-md px-5 py-10">
      <Link href="/" className="text-sm text-[#9b6b69] hover:underline">← Torna alla home</Link>

      <header className="mt-8 flex flex-col gap-6">
        <div>
          <p className="eyebrow">Calendario dell&apos;Avvento · {data.calendar.year}</p>
          <h1 className="mt-3 text-4xl leading-tight text-[#542333]">
            <button
              type="button"
              onClick={() => { setCoverDraft(data.calendar.cover); setCoverError(null); setCoverMenu(true); }}
              aria-haspopup="dialog"
              className="inline-flex flex-wrap items-center gap-x-2 text-left"
            >
              Calendario per <em className="font-bold">{data.calendar.recipientName}</em>
            </button>
          </h1>
          <p className="mt-3 text-sm text-[#806b69]">Preparato con amore da {data.calendar.creatorName}.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/e/${token}/anteprima`} className="btn-outline">
            <Eye className="h-4 w-4" /> Anteprima
          </Link>
          <button
            type="button"
            className="btn-outline"
            onClick={() => void copyViewerLink()}
          >
            <Send className="h-4 w-4" /> Invia
          </button>
          {copied && (
            <span className="inline-flex items-center text-green-600" aria-label="Link copiato">
              <Check className="h-4 w-4" />
            </span>
          )}
        </div>
      </header>

      {error && <p className="mt-6 rounded-xl bg-[#fff0ef] px-4 py-3 text-sm text-[#a33b4b]">{error}</p>}

      <section className="paper-panel mt-8 rounded-[2rem] p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-lg text-[#542333]">Il tuo calendario</h2>
          <p className="text-xs text-[#8b6a63]">{filled} su 24 porte</p>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#ead9c8]">
          <div className="h-full rounded-full bg-[#542333] transition-all" style={{ width: `${(filled / 24) * 100}%` }} />
        </div>
        <p className="mt-4 rounded-xl border border-[#e8d2bf] bg-[#fff8ee] px-4 py-3 text-sm leading-6 text-[#806b69]">
          Non devi fare tutto oggi: puoi tornare a riempire le porte quando vuoi, fino al giorno prima dell&apos;apertura.
        </p>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-xl text-[#542333]">Le 24 porte</h2>
          <p className="flex items-center gap-1 text-xs text-[#9b8580]"><Lock className="h-3.5 w-3.5" /> Si bloccano il giorno prima dell&apos;apertura</p>
        </div>
        <div className="mt-4 -mx-5 overflow-x-auto px-5 pb-2">
          <div className="flex w-max gap-2">
            {data.days.map((day) => {
              const isFilled = hasContent(day);
              return (
                <button
                  key={day.day}
                  type="button"
                  disabled={!day.editable}
                  onClick={() => setActiveDay(day.day)}
                  aria-label={`Giorno ${day.day}${isFilled ? " con contenuto" : " vuoto"}`}
                  className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border transition disabled:opacity-40 ${
                    activeDay === day.day
                      ? "border-[#542333] bg-[#542333] text-white"
                      : isFilled
                        ? "border-[#c8a56a] bg-white/80 text-[#542333]"
                        : "border-[#e0cfc0] bg-white/50 text-[#8b6a63]"
                  }`}
                >
                  {isFilled && <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#c8a56a]" aria-hidden="true" />}
                  <span className="font-semibold">{String(day.day).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-1 text-[11px] text-[#9b8580]">Scorri la riga e tocca un giorno per modificarlo.</p>
      </section>

      {active && (
        <>
          <DayEditor
            key={active.day}
            token={token}
            day={active.day}
            initial={active}
            recipientName={data.calendar.recipientName}
            opensOn={openingLabel(data.calendar.year, active.day)}
            onRefresh={refreshDay}
            onContentChange={updateDayContent}
          />
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="btn-outline min-w-0 w-full whitespace-nowrap px-2 py-1.5 text-[11px] sm:px-3 sm:py-2 sm:text-xs"
              disabled={!previous?.editable}
              onClick={() => previous && setActiveDay(previous.day)}
            >
              ← <span className="hidden sm:inline">Precedente</span><span className="sm:hidden">Prec.</span>
            </button>
            <button
              type="submit"
              form="day-editor-form"
              className="btn-primary min-w-0 whitespace-nowrap px-3 py-1.5 text-xs sm:py-2"
            >
              Salva
            </button>
            <button
              type="button"
              className="btn-outline min-w-0 w-full whitespace-nowrap px-2 py-1.5 text-[11px] sm:px-3 sm:py-2 sm:text-xs"
              disabled={!next?.editable}
              onClick={() => next && setActiveDay(next.day)}
            >
              <span className="hidden sm:inline">Porta successiva →</span><span className="sm:hidden">Succ. →</span>
            </button>
          </div>
        </>
      )}

      {coverMenu && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#351722]/60 p-5"
          onClick={() => { if (!coverSaving) setCoverMenu(false); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cover-dialog-title"
            className="paper-panel w-full max-w-sm rounded-[2rem] p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cover-dialog-title" className="text-xl text-[#542333]">Scegli la copertina</h2>
            <p className="mt-1 text-xs text-[#9b8580]">Vale per tutto il calendario.</p>
            <div className="mt-4">
              <CoverPicker value={coverDraft} onChange={setCoverDraft} disabled={coverSaving} />
            </div>
            {coverError && <p className="mt-3 text-xs text-[#a33b4b]">{coverError}</p>}
            <div className="mt-5 flex gap-2">
              <button type="button" className="btn-outline flex-1" onClick={() => setCoverMenu(false)} disabled={coverSaving}>
                Chiudi
              </button>
              <button type="button" className="btn-primary flex-1" onClick={() => void changeCover(coverDraft)} disabled={coverSaving}>
                {coverSaving ? "Salvo…" : "Salva"}
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}
