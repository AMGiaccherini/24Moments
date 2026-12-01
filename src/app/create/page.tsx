"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Copy, Link2 } from "lucide-react";
import { CoverPicker } from "@/components/CoverPicker";
import { apiFetch } from "@/lib/clientApi";
import type { Cover } from "@/lib/types";

interface Created {
  editorUrl: string;
  viewerUrl: string;
}

export default function CreatePage() {
  const [recipient, setRecipient] = useState("");
  const [creator, setCreator] = useState("");
  const [email, setEmail] = useState("");
  const [cover, setCover] = useState<Cover>("porta");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Created | null>(null);
  const [copied, setCopied] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiFetch<Created>("/api/calendars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientName: recipient, creatorName: creator, editorEmail: email, cover }),
      });
      setCreated(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Creazione non riuscita");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyViewer() {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${created.viewerUrl}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Copia automatica non disponibile: seleziona il link qui sotto");
    }
  }

  if (created) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 py-14">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="paper-panel w-full max-w-xl rounded-[2rem] p-7 md:p-10"
        >
          <p className="eyebrow">È pronto</p>
          <h1 className="mt-3 text-4xl text-[#542333]">Il calendario di {recipient} esiste già.</h1>
          <p className="mt-4 leading-7 text-[#806b69]">
            Ti diamo due link diversi: uno solo tuo per modificare, uno da condividere con lei. Se perdi quello editor, rientri dalla home inserendo l&apos;email che hai usato ora: {email}.
          </p>

          <div className="mt-7 space-y-4">
            <div className="rounded-2xl border border-[#d8b98d] bg-white/60 p-4">
              <p className="text-xs text-[#8b6a63]">Link editor · solo tuo</p>
              <a href={created.editorUrl} className="mt-1 block break-all text-sm text-[#542333] underline decoration-[#d9a9a0]">{created.editorUrl}</a>
            </div>
            <div className="rounded-2xl border border-[#d8b98d] bg-white/60 p-4">
              <p className="flex items-center gap-2 text-xs text-[#8b6a63]"><Link2 className="h-3.5 w-3.5" /> Link da condividere · sola lettura</p>
              <div className="mt-2 flex gap-2">
                <input readOnly value={created.viewerUrl} className="input-soft font-mono text-xs" />
                <button type="button" className="btn-primary shrink-0 px-4" onClick={() => void copyViewer()} aria-label="Copia link destinataria">
                  <Copy className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-[11px] text-[#9b8580]">{copied ? "Copiato!" : "Tocca l'icona per copiarlo."}</p>
            </div>
          </div>

          {error && <p className="mt-4 text-sm text-[#a33b4b]">{error}</p>}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href={created.editorUrl} className="btn-primary flex-1">Vai al tuo calendario</a>
            <button type="button" className="btn-outline" onClick={() => { setCreated(null); setCopied(false); }}>Crea un altro</button>
          </div>
        </motion.section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-14">
      <section className="paper-panel w-full max-w-2xl rounded-[2rem] p-7 md:p-10">
        <Link href="/" className="text-sm text-[#9b6b69] hover:underline">← Torna alla home</Link>
        <p className="eyebrow mt-8">Il primo passo</p>
        <h1 className="mt-3 text-4xl text-[#542333]">Per chi è questo regalo?</h1>
        <p className="mt-3 leading-7 text-[#806b69]">
          Due nomi, una copertina e la tua email: creiamo subito il calendario. L&apos;email ti servirà per rientrare nell&apos;editor se perdi il link. Dopo potrai riempire le 24 porte con foto, parole, audio, video e piccoli buoni.
        </p>

        <form className="mt-8 space-y-6" onSubmit={(event) => void submit(event)}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm text-[#542333]">Nome della destinataria</span>
              <input value={recipient} onChange={(event) => setRecipient(event.target.value)} required maxLength={60} placeholder="Il suo nome" className="input-soft" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-[#542333]">Il tuo nome</span>
              <input value={creator} onChange={(event) => setCreator(event.target.value)} required maxLength={60} placeholder="Il tuo nome" className="input-soft" />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm text-[#542333]">La tua email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={254}
              autoComplete="email"
              placeholder="per rientrare nell'editor"
              className="input-soft"
            />
            <span className="mt-1 block text-[11px] text-[#9b8580]">Con questo indirizzo potrai rientrare nell&apos;editor dalla home.</span>
          </label>

          <div>
            <span className="mb-3 block text-sm text-[#542333]">Copertina</span>
            <CoverPicker value={cover} onChange={setCover} />
            <p className="mt-2 text-[11px] text-[#9b8580]">Potrai cambiarla anche dopo, dall&apos;editor.</p>
          </div>

          {error && <p className="text-sm text-[#a33b4b]">{error}</p>}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-4">
            {submitting ? "Creazione in corso…" : "Crea il calendario"}
          </button>
        </form>
        <p className="mt-5 text-xs leading-5 text-[#9b8580]">Nessuna registrazione: ricevi subito due link privati. L&apos;email serve solo a ritrovare l&apos;editor in futuro; il tuo browser non salva i link.</p>
      </section>
    </main>
  );
}
