"use client";

import { useEffect, useRef, useState } from "react";
import { Circle, Square } from "lucide-react";

interface Props {
  kind: "audio" | "video";
  disabled?: boolean;
  onBlob: (blob: Blob) => void;
}

function preferredMime(kind: "audio" | "video"): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates =
    kind === "audio"
      ? ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"]
      : ["video/webm;codecs=vp9,opus", "video/webm", "video/mp4"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

export function RecorderControl({ kind, disabled = false, onBlob }: Props) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const previewRef = useRef<HTMLVideoElement | null>(null);
  const onBlobRef = useRef(onBlob);

  useEffect(() => {
    onBlobRef.current = onBlob;
  }, [onBlob]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function start() {
    setError(null);
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Il browser non supporta la registrazione");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia(
        kind === "audio"
          ? { audio: true }
          : {
              audio: true,
              video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } },
            },
      );
      streamRef.current = stream;
      if (kind === "video" && previewRef.current) previewRef.current.srcObject = stream;
      const mime = preferredMime(kind);
      // 2.5 Mbps: 30s di video restano ~9 MB, sotto il limite di 50 MB per file.
      const options: MediaRecorderOptions = {
        ...(mime ? { mimeType: mime } : {}),
        audioBitsPerSecond: 128_000,
        ...(kind === "video" ? { videoBitsPerSecond: 2_500_000 } : {}),
      };
      const recorder = new MediaRecorder(stream, options);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const type =
          recorder.mimeType || preferredMime(kind) || (kind === "audio" ? "audio/webm" : "video/webm");
        onBlobRef.current(new Blob(chunksRef.current, { type }));
      };
      recorder.start();
      setSeconds(0);
      setRecording(true);
      timerRef.current = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    } catch {
      setError(kind === "audio" ? "Microfono non disponibile" : "Fotocamera o microfono non disponibili");
    }
  }

  function stop() {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (previewRef.current) previewRef.current.srcObject = null;
    setRecording(false);
  }

  return (
    <div className="rounded-xl border border-dashed border-[#d9c8b7] bg-white/50 p-3">
      {kind === "video" && (
        <video
          ref={previewRef}
          autoPlay
          muted
          playsInline
          className={`mb-3 w-full rounded-lg bg-[#351722] ${recording ? "block" : "hidden"}`}
        />
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={disabled || recording}
          onClick={start}
          className="btn-outline border-[#a86f75] text-[#7a3247]"
        >
          <Circle className="h-3.5 w-3.5 fill-current" /> Registra {kind === "audio" ? "audio" : "video"}
        </button>
        {recording && (
          <button type="button" onClick={stop} className="btn-primary bg-[#351722]">
            <Square className="h-3.5 w-3.5 fill-current" /> Ferma · {seconds}s
          </button>
        )}
        {recording && <span className="text-xs text-[#9b6b69]">Registrazione in corso…</span>}
      </div>
      {error && <p className="mt-2 text-xs text-[#a33b4b]">{error}</p>}
    </div>
  );
}
