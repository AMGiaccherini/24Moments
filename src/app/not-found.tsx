import Link from "next/link";

export default function NotFound() {
  return (
    <main className="rosso-sfondo flex min-h-screen items-center justify-center px-5">
      <div className="paper-panel max-w-md rounded-[2rem] p-8 text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-3 text-2xl text-[#fbf5eb]">Pagina non trovata</h1>
        <p className="mt-3 text-sm text-[#d9c8b7]">
          Il link che hai aperto non esiste o è stato spostato.
        </p>
        <Link href="/" className="btn-primary mt-6 inline-flex">
          Torna alla home
        </Link>
      </div>
    </main>
  );
}