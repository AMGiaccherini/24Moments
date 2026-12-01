"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { apiFetch } from "@/lib/clientApi";

interface Found {
  recipientName: string;
  cover: string;
  year: number;
  editorUrl: string;
}

export function RecoveryPanel() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await apiFetch<{ calendars: Found[] }>("/api/calendars/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (result.calendars.length > 0) {
        router.push(result.calendars[0].editorUrl);
        return;
      }
      setError("Non ho trovato calendari per questa email. Riprova.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ricerca non riuscita");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="paper-panel mt-16 rounded-[2rem] p-6 text-left md:p-8">
      <p className="eyebrow">Hai già creato un calendario?</p>
      <h2 className="mt-2 text-2xl text-[#542333]">Rientra nel tuo editor</h2>
      <p className="mt-2 text-sm leading-6 text-[#806b69]">
        Inserisci l&apos;email usata per crearlo: ti riportiamo al tuo calendario.
      </p>
      <form onSubmit={(event) => void submit(event)} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="La tua email"
          aria-label="Email usata per creare il calendario"
          className="input-soft flex-1"
        />
        <button type="submit" disabled={loading} className="btn-primary shrink-0">
          <Search className="h-4 w-4" /> {loading ? "Ricerca…" : "Trova"}
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-[#a33b4b]">{error}</p>}
      <p className="mt-3 text-[11px] text-[#9b8580]">Chi conosce questa email può accedere all&apos;editor: tienila privata.</p>
    </section>
  );
}
