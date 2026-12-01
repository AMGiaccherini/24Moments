import Link from "next/link";
import type { Metadata } from "next";
import { RecoveryPanel } from "@/components/RecoveryPanel";

export const metadata: Metadata = {
  title: "24 piccoli momenti — Calendario dell'Avvento",
  description: "Crea un calendario dell'Avvento personalizzato.",
  openGraph: {
    title: "24 piccoli momenti — Calendario dell'Avvento",
    description: "Crea un calendario dell'Avvento personalizzato.",
    images: ["/icon.png"],
  },
};

const STEPS = [
  ["01", "Personalizza", "Scegli per chi è il regalo e prepara 24 sorprese."],
  ["02", "Riempi le porte", "Aggiungi fotografie, messaggi, audio, video e buoni."],
  ["03", "Condividi", "Invia il link privato e lascia che la magia inizi."],
] as const;

export default function Home() {
  return (
    <main className="rosso-sfondo px-5 py-16 flex items-center justify-center">
      <section className="w-full max-w-3xl text-center">
        <p className="eyebrow text-[#e0cfc0]">Natale · un pensiero al giorno</p>
        <h1 className="mt-5 font-display text-5xl md:text-7xl text-[#fbf5eb] leading-[1.05]">
          <span className="text-[#d9a56a]">24 piccoli</span>
          <br />
          <em className="font-script not-italic text-[1.15em]">momenti</em> per te
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-[#d9c8b7]">
          Un regalo fatto di parole, ricordi e piccole sorprese. Ogni giorno una nuova finestrella da aprire.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/create" className="rounded-full bg-[#c8a56a] px-8 py-4 text-sm tracking-wide text-[#671120] shadow-lg shadow-[#542333]/15 hover:bg-[#e0cfc0] transition">
            Crea il tuo calendario
          </Link>
          <a href="#come-funziona" className="rounded-full border border-[#d9a56a] px-8 py-4 text-sm text-[#fbf5eb] hover:bg-white/20 transition">
            Scopri come funziona
          </a>
        </div>

        <RecoveryPanel />

        <div id="come-funziona" className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          {STEPS.map(([number, title, description]) => (
            <article key={number} className="rounded-2xl border border-[#d9c8b7] bg-[#fffaf3]/75 p-5">
              <span className="text-xs tracking-[.25em] text-[#b18a57]">{number}</span>
              <h2 className="mt-3 text-xl text-[#542333] font-weight-bold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#806b69]">{description}</p>
            </article>
          ))}
        </div>

        <p className="mt-14 text-xs tracking-widest text-[#b8a090]">CREATO CON AMORE, UN GIORNO ALLA VOLTA</p>
      </section>
    </main>
  );
}
