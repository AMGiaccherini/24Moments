import Link from "next/link";
import { EditorPreview } from "@/components/EditorPreview";

export default async function PreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <>
      <div className="anteprima-topbar fixed inset-x-0 top-0 z-40 border-b border-[#c8a56a]/40 bg-gradient-to-b from-[#671120] to-[#3a0a12] text-center">
        <Link href={`/e/${token}`} className="inline-block px-4 py-5 text-xs font-bold tracking-[.18em] text-[#e8c5c2] transition hover:text-white">
          ← Torna all&apos;editor
        </Link>
      </div>
      <EditorPreview token={token} />
    </>
  );
}
