"use client";

import { useEffect, useRef, useState } from "react";

export type SaveStatus = "idle" | "pending" | "saving" | "saved" | "error";

interface SaveResult {
  ok: boolean;
  error?: string;
}

/** Salva l'ultimo valore, attendendo il termine della richiesta precedente. */
export function useAutosave<T>(
  value: T,
  save: (value: T) => Promise<SaveResult>,
  delay = 600,
) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(value);
  const saved = useRef(value);
  const inFlight = useRef(false);
  const queued = useRef(false);
  const saveRef = useRef(save);
  const flushRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    saveRef.current = save;
    flushRef.current = async () => {
      if (inFlight.current) {
        queued.current = true;
        return;
      }
      if (latest.current === saved.current) return;
      inFlight.current = true;
      setStatus("saving");
      try {
        const next = latest.current;
        const result = await saveRef.current(next);
        saved.current = next;
        if (result.ok) {
          setStatus("saved");
          setError(null);
        } else {
          setStatus("error");
          setError(result.error ?? "Salvataggio non riuscito");
        }
      } catch (cause) {
        setStatus("error");
        setError(cause instanceof Error ? cause.message : "Salvataggio non riuscito");
      } finally {
        inFlight.current = false;
        if (queued.current && latest.current !== saved.current) {
          queued.current = false;
          void flushRef.current();
        }
      }
    };
  }, [save]);

  useEffect(() => {
    latest.current = value;
    if (value === saved.current) return;
    setStatus("pending");
    const timer = setTimeout(() => void flushRef.current(), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  useEffect(() => () => { void flushRef.current(); }, []);

  return { status, error, flush: () => flushRef.current() };
}
