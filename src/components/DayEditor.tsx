"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Gift, ImagePlus, Link2, Mic, Trash2, Video } from "lucide-react";
import { apiFetch } from "@/lib/clientApi";
import { browserClient } from "@/lib/supabaseBrowser";
import type { SaveStatus } from "@/lib/useAutosave";
import { fileExtension } from "@/lib/validation";
import type { EditorDay, MediaItem, MediaKind, MediaStartResponse } from "@/lib/types";
import { RecorderControl } from "./RecorderControl";

interface Props {
  token: string;
  day: number;
  initial: EditorDay;
  recipientName: string;
  opensOn: string;
  onRefresh: (day: number) => Promise<EditorDay | null>;
  onContentChange: (day: number, content: Pick<EditorDay, "text" | "gift" | "link">) => void;
}

interface MediaDraft {
  kind: MediaKind;
  contentType: string;
}

type ExtraSection = "photo" | "audio" | "video" | "link" | "gift";

const FALLBACK_MIME: Record<MediaKind, string> = {
  photo: "image/jpeg",
  audio: "audio/webm",
  video: "video/webm",
};

const GIFT_PRESETS = [
  "Cena a tua scelta",
  "Serata film insieme",
  "Passeggiata al tramonto",
  "Massaggio rilassante",
  "Colazione a letto",
  "Giornata insieme",
];

/** Riduce le foto a 1600px lato lungo, lasciando le GIF animate intatte. */
async function shrinkPhoto(file: File): Promise<File> {
  if (file.type === "image/gif" || typeof createImageBitmap === "undefined") return file;
  const bitmap = await createImageBitmap(file);
  const edge = Math.max(bitmap.width, bitmap.height);
  if (edge <= 1600 && file.size <= 1_000_000) {
    bitmap.close();
    return file;
  }
  const scale = Math.min(1, 1600 / edge);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  return blob ? new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" }) : file;
}

/** Riconverte un video caricato a 720p24, mantenendo l'audio. In caso di unsupported torna il file originale. */
async function compressVideo(file: File): Promise<File> {
  if (
    file.size <= 8 * 1024 * 1024 ||
    typeof MediaRecorder === "undefined" ||
    typeof HTMLCanvasElement.prototype.captureStream !== "function"
  ) {
    return file;
  }

  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.src = url;
  video.playsInline = true;
  video.preload = "auto";
  let audioCtx: AudioContext | null = null;
  let stream: MediaStream | null = null;
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("Video non leggibile"));
    });

    const edge = Math.max(video.videoWidth, video.videoHeight);
    const scale = Math.min(1, 720 / edge);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    stream = canvas.captureStream(24);

    try {
      audioCtx = new AudioContext();
      const source = audioCtx.createMediaElementSource(video);
      const silent = audioCtx.createGain();
      silent.gain.value = 0;
      source.connect(silent).connect(audioCtx.destination);
      const destination = audioCtx.createMediaStreamDestination();
      source.connect(destination);
      destination.stream.getAudioTracks().forEach((track) => stream?.addTrack(track));
    } catch {
      void audioCtx?.close();
      audioCtx = null;
    }

    const mime = ["video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find(
      (value) => MediaRecorder.isTypeSupported(value),
    );
    // 360 Mbit/durata tiene il video sotto ~45 MB anche per clip lunghi.
    const bitrate = Math.min(2_500_000, Math.floor(360_000_000 / Math.max(video.duration, 1)));
    const recorder = new MediaRecorder(stream, {
      ...(mime ? { mimeType: mime } : {}),
      videoBitsPerSecond: bitrate,
      audioBitsPerSecond: 96_000,
    });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    const done = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType || "video/webm" }));
    });

    await video.play();
    recorder.start();
    video.onended = () => {
      if (recorder.state !== "inactive") recorder.stop();
    };
    const draw = () => {
      if (video.ended) {
        if (recorder.state !== "inactive") recorder.stop();
        return;
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      requestAnimationFrame(draw);
    };
    draw();

    const blob = await done;
    const name = file.name.replace(/\.[^.]+$/, `.${fileExtension(blob.type)}`);
    return new File([blob], name, { type: blob.type || "video/webm" });
  } finally {
    video.pause();
    video.onended = null;
    stream?.getTracks().forEach((track) => track.stop());
    void audioCtx?.close();
    URL.revokeObjectURL(url);
  }
}

function Status({ status, error }: { status: SaveStatus; error: string | null }) {
  if (status === "error") return <span className="text-[11px] text-[#a33b4b]">{error}</span>;
  const label: Record<SaveStatus, string> = {
    idle: "",
    pending: "In attesa…",
    saving: "Salvataggio…",
    saved: "Salvato ✓",
    error: "",
  };
  return <span className="text-[11px] text-[#8b6a63]">{label[status]}</span>;
}

function Section({
  title,
  hint,
  status,
  error,
  id,
  children,
}: {
  title: string;
  hint?: string;
  status?: SaveStatus;
  error?: string | null;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-t border-[#e6d6c5] pt-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="text-sm text-[#542333]">{title}</h3>
          {hint && <p className="mt-0.5 text-[11px] text-[#9b8580]">{hint}</p>}
        </div>
        {status && <Status status={status} error={error ?? null} />}
      </div>
      {children}
    </section>
  );
}

export function DayEditor({
  token,
  day,
  initial,
  recipientName,
  opensOn,
  onRefresh,
  onContentChange,
}: Props) {
  const [text, setText] = useState(initial.text ?? "");
  const [gift, setGift] = useState({ title: initial.gift?.title ?? "" });
  const [link, setLink] = useState({
    url: initial.link?.url ?? "",
    label: initial.link?.label ?? "",
  });
  const [media, setMedia] = useState<MediaItem[]>(initial.media);
  const [openSections, setOpenSections] = useState<Record<ExtraSection, boolean>>(() => ({
    photo: initial.media.some((item) => item.kind === "photo"),
    audio: initial.media.some((item) => item.kind === "audio"),
    video: initial.media.some((item) => item.kind === "video"),
    link: Boolean(initial.link?.url?.trim()),
    gift: Boolean(initial.gift && Object.values(initial.gift).some((value) => value?.trim())),
  }));
  const [busy, setBusy] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement | null>(null);
  const videoInput = useRef<HTMLInputElement | null>(null);

  async function patch(
    payload: Record<string, unknown>,
    refresh = false,
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      const result = await apiFetch<{ errors?: Record<string, string> }>(
        `/api/editor/${token}/days/${day}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const messages = Object.values(result.errors ?? {});
      if (messages.length) return { ok: false, error: messages.join(" ") };
      if (refresh) await onRefresh(day).catch(() => undefined);
      return { ok: true };
    } catch (cause) {
      return { ok: false, error: cause instanceof Error ? cause.message : "Errore" };
    }
  }

  async function saveFields() {
    setSaveStatus("saving");
    setSaveError(null);
    // Text fields are saved together, but without reloading the whole editor:
    // the parent state is updated locally after all three requests succeed.
    const results = await Promise.all([
      patch({ text }),
      patch({ gift }),
      patch({ link }),
    ]);
    const failed = results.find((result) => !result.ok);
    if (failed) {
      setSaveStatus("error");
      setSaveError(failed.error ?? "Salvataggio non riuscito");
      return;
    }
    onContentChange(day, { text, gift, link });
    setSaveStatus("saved");
  }

  const photos = media.filter((item) => item.kind === "photo");
  const audio = media.find((item) => item.kind === "audio") ?? null;
  const video = media.find((item) => item.kind === "video") ?? null;

  async function refreshMedia() {
    const fresh = await onRefresh(day);
    if (fresh) setMedia(fresh.media);
  }

  async function upload(kind: MediaKind, file: File) {
    setUploadError(null);
    setBusy(true);
    const draft: MediaDraft = { kind, contentType: file.type || FALLBACK_MIME[kind] };
    let reservedId: string | null = null;
    try {
      // Reserve the database row first, upload directly to storage, then mark
      // it complete. A failed upload is removed in the catch block below.
      const start = await apiFetch<MediaStartResponse>(`/api/editor/${token}/days/${day}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, contentType: draft.contentType, size: file.size }),
      });
      reservedId = start.id;
      const { error } = await browserClient()
        .storage.from(start.bucket)
        .uploadToSignedUrl(start.path, start.token, file, { contentType: draft.contentType });
      if (error) throw error;
      await apiFetch(`/api/editor/${token}/days/${day}/media/${start.id}`, { method: "POST" });
      await refreshMedia();
    } catch (cause) {
      if (reservedId) {
        await apiFetch(`/api/editor/${token}/days/${day}/media/${reservedId}`, {
          method: "DELETE",
        }).catch(() => undefined);
      }
      setUploadError(cause instanceof Error ? cause.message : "Caricamento non riuscito");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: MediaItem) {
    setBusy(true);
    setUploadError(null);
    try {
      await apiFetch(`/api/editor/${token}/days/${day}/media/${item.id}`, { method: "DELETE" });
      await refreshMedia();
    } catch (cause) {
      setUploadError(cause instanceof Error ? cause.message : "Eliminazione non riuscita");
    } finally {
      setBusy(false);
    }
  }

  function recorded(blob: Blob) {
    const contentType = blob.type || FALLBACK_MIME.audio;
    const file = new File([blob], `audio-${Date.now()}.${fileExtension(contentType)}`, {
      type: contentType,
    });
    void upload("audio", file);
  }

  async function uploadPhotos(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      let prepared = file;
      try {
        prepared = await shrinkPhoto(file);
      } catch {
        // Se il browser non supporta il resize, procediamo con il file originale.
      }
      await upload("photo", prepared);
    }
  }

  async function uploadVideo(file: File) {
    setCompressing(true);
    try {
      let prepared = file;
      try {
        prepared = await compressVideo(file);
      } catch {
        // Senza supporto browser carichiamo l'originale: il server applicherà il limite.
      }
      await upload("video", prepared);
    } finally {
      setCompressing(false);
    }
  }

  const tiles = [
    { key: "photo", label: "Foto", Icon: ImagePlus },
    { key: "audio", label: "Voce", Icon: Mic },
    { key: "video", label: "Video", Icon: Video },
    { key: "link", label: "Link", Icon: Link2 },
    { key: "gift", label: "Buono", Icon: Gift },
  ] as const;

  function toggleSection(section: ExtraSection) {
    setOpenSections((current) => ({ ...current, [section]: !current[section] }));
  }

  return (
    <motion.form
      id="day-editor-form"
      onSubmit={(event) => { event.preventDefault(); void saveFields(); }}
      className="paper-panel mt-8 w-full scroll-mt-6 rounded-[2rem] p-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div>
        <p className="eyebrow">Porta {String(day).padStart(2, "0")}</p>
        <h2 className="mt-2 text-3xl text-[#542333]">Un pensiero per {recipientName}</h2>
        <p className="mt-1 text-xs text-[#9b8580]">Si apre {opensOn}</p>
      </div>

      <div className="mt-5 grid grid-cols-5 gap-2">
        {tiles.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => toggleSection(key)}
            aria-pressed={openSections[key]}
            className={`flex h-[75px] flex-col items-center justify-center gap-1 rounded-2xl border text-[11px] font-bold transition ${
              openSections[key]
                ? "border-[#542333] bg-[#542333] text-white"
                : "border-[#d8b98d] bg-white/70 text-[#542333]"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

        {uploadError && (
          <p className="mt-5 rounded-xl border border-[#d9a3a3] bg-[#fff0ef] px-4 py-3 text-sm text-[#a33b4b]">
            {uploadError}
          </p>
        )}
        {compressing && <p className="mt-4 text-xs text-[#9b6b69]">Compressione del video in corso…</p>}

        <div className="mt-6 space-y-6">
          {openSections.photo && (
          <Section id="editor-photo" title="Foto" hint={`${photos.length}/3 · jpg, png, webp, gif`}>
            {photos.length > 0 && (
              <div className="mb-3 grid grid-cols-3 gap-2">
                {photos.map((item) => (
                  <div key={item.id} className="group relative aspect-square overflow-hidden rounded-xl border border-[#d8b98d]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt={`Foto per il giorno ${day}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => void remove(item)}
                      disabled={busy}
                      className="absolute right-1 top-1 rounded-full bg-white/90 p-1 opacity-0 transition group-hover:opacity-100 focus:opacity-100"
                      aria-label="Elimina foto"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#7a3247]" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <input
              ref={photoInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="hidden"
              onChange={(event) => {
                void uploadPhotos(event.target.files);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              className="btn-outline"
              disabled={busy || photos.length >= 3}
              onClick={() => photoInput.current?.click()}
            >
              <ImagePlus className="h-4 w-4" /> Aggiungi o scatta foto
            </button>
          </Section>
          )}

          <Section id="editor-testo" title="Testo" hint="Massimo 2000 caratteri" status={saveStatus} error={saveError}>
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={2200}
              rows={5}
              className="input-soft resize-y leading-7 text-[#542333]"
              placeholder="Scrivi qualcosa che la faccia sorridere…"
            />
          </Section>

          {openSections.audio && (
          <Section id="editor-audio" title="Voce" hint="Massimo 1">
            {audio ? (
              <div className="rounded-xl border border-[#d8b98d] bg-white/70 p-3">
                <audio controls src={audio.url} className="w-full" />
                <button type="button" onClick={() => void remove(audio)} disabled={busy} className="mt-2 text-xs text-[#9b4b53] hover:underline">
                  Elimina registrazione
                </button>
              </div>
            ) : (
              <RecorderControl kind="audio" disabled={busy} onBlob={(blob) => recorded(blob)} />
            )}
          </Section>
          )}

          {openSections.video && (
          <Section id="editor-video" title="Video" hint="Massimo 1">
            {video ? (
              <div className="rounded-xl border border-[#d8b98d] bg-white/70 p-3">
                <video controls src={video.url} className="w-full rounded-lg" />
                <button type="button" onClick={() => void remove(video)} disabled={busy} className="mt-2 text-xs text-[#9b4b53] hover:underline">
                  Elimina video
                </button>
              </div>
            ) : (
              <>
                <input
                  ref={videoInput}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void uploadVideo(file);
                    event.target.value = "";
                  }}
                />
                <button type="button" className="btn-outline" disabled={busy} onClick={() => videoInput.current?.click()}>
                  <Video className="h-4 w-4" /> Aggiungi o registra video
                </button>
              </>
            )}
          </Section>
          )}

          {openSections.gift && (
          <Section
            id="editor-buono"
            title="Buono regalo"
            hint="Massimo 1 · scegli un'idea o scrivi la tua"
            status={saveStatus}
            error={saveError}
          >
            <div className="grid grid-cols-2 gap-2">
              {GIFT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setGift({ title: preset })}
                  aria-pressed={gift.title === preset}
                  className={`rounded-xl border px-3 py-3 text-left text-xs transition ${
                    gift.title === preset
                      ? "border-[#542333] bg-[#542333] text-white"
                      : "border-[#d8b98d] bg-white/70 text-[#542333]"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <textarea
              className="input-soft mt-3 resize-y leading-6"
              value={gift.title}
              maxLength={80}
              rows={3}
              placeholder="Oppure scrivi il tuo buono personalizzato"
              onChange={(event) => setGift({ title: event.target.value })}
            />
          </Section>
          )}

          {openSections.link && (
          <Section id="editor-link" title="Link" hint="Massimo 1" status={saveStatus} error={saveError}>
            <div className="grid gap-3">
              <input className="input-soft" value={link.url} maxLength={500} placeholder="https://…" onChange={(event) => setLink((value) => ({ ...value, url: event.target.value }))} />
              <input className="input-soft" value={link.label} maxLength={80} placeholder="Apri" onChange={(event) => setLink((value) => ({ ...value, label: event.target.value }))} />
            </div>
          </Section>
          )}
        </div>
    </motion.form>
  );
}
