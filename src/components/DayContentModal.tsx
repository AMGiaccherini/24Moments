"use client";

import { motion } from "framer-motion";
import { ExternalLink, Gift, Heart, Music2, X } from "lucide-react";
import type { DayContent } from "@/lib/types";

interface Props {
  day: number;
  recipientName: string;
  content: DayContent;
  onClose: () => void;
}

function conteggi(content: DayContent) {
  let n = 0;
  if (content.message) n++;
  if (content.text) n++;
  if (content.link) n++;
  if (content.audio) n++;
  if (content.video) n++;
  if (content.gift && Object.values(content.gift).some(Boolean)) n++;
  n += content.photos.length;
  return n;
}

export function DayContentModal({ day, recipientName, content, onClose }: Props) {
  const n = conteggi(content);
  const single = n === 1;
  const hasGift = content.gift && Object.values(content.gift).some(Boolean);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#351722]/65 p-0 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        className="paper-panel max-h-[94vh] w-full max-w-md overflow-y-auto rounded-t-[2rem] p-6"
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Finestrella {String(day).padStart(2, "0")}</p>
            <h2 className="mt-2 text-3xl text-[#542333]">Per te, {recipientName}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-white/70" aria-label="Chiudi">
            <X className="h-5 w-5 text-[#7a5c5c]" />
          </button>
        </div>

        <div className="gold-rule my-6" />

        {/* Solo testo o solo link -> letterina con linee e cuore */}
        {single && (content.message || content.text || content.link) && (
          <div className="rounded-2xl border border-[#e5cdbf] bg-[#fffdf8] p-6 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22><path d=%22M0 19.5h20v-2H0zM0 13.5h20v-2H0zM0 7.5h20v-2H0zM0 1.5h20v-2H0z%22 fill=%22%23d8b98d/%22 fill-opacity=%220.35%22/></svg>')] opacity-60 pointer-events-none" />
            <Heart className="mx-auto h-6 w-6 fill-[#d99a9b] text-[#d99a9b]" />
            <p className="mt-4 text-lg leading-8 text-[#542333]">{content.message || content.text || (content.link?.label || "Apri")}</p>
            {content.link && (
              <a href={content.link.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block btn-primary">
                {content.link.label || "Apri"} <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        )}

        {/* Solo audio -> microfono */}
        {single && content.audio && !content.message && !content.text && !content.link && !content.video && !hasGift && content.photos.length === 0 && (
          <section className="rounded-2xl border border-[#e5cdbf] bg-white/60 p-6 text-center">
            <Music2 className="mx-auto h-8 w-8 text-[#8b6a63]" />
            <p className="mt-4 text-sm text-[#542333]">Un audio per te</p>
            <audio controls src={content.audio.url} className="mt-4 w-full" />
          </section>
        )}

        {/* Solo video -> player video */}
        {single && content.video && !content.message && !content.text && !content.link && !content.audio && !hasGift && content.photos.length === 0 && (
          <section className="overflow-hidden rounded-2xl border border-[#e5cdbf] bg-white/60 p-3">
            <video controls src={content.video.url} className="w-full rounded-xl" />
          </section>
        )}

        {/* Solo buono -> riquadro dorato "Buono per" */}
        {single && hasGift && !content.message && !content.text && !content.link && !content.audio && !content.video && content.photos.length === 0 && (
          <section className="rounded-2xl border border-[#d8b98d] bg-gradient-to-br from-[#fff8ec] to-[#f6e6d4] p-6 text-center">
            <Gift className="mx-auto h-6 w-6 fill-[#a8766d] text-[#a8766d]" />
            <h3 className="mt-3 text-xl text-[#542333]">Buono per</h3>
            <p className="mt-2 text-xs font-bold uppercase tracking-[.12em] text-[#a8766d]">
              Valido una sola volta · Non scade
            </p>
            {content.gift?.title && <p className="mt-2 text-lg text-[#7a3247]">{content.gift.title}</p>}
            {content.gift?.code && <p className="mt-2 break-all font-mono text-sm text-[#7a3247]">{content.gift.code}</p>}
            {content.gift?.note && <p className="mt-2 text-sm leading-6 text-[#806b69]">{content.gift.note}</p>}
          </section>
        )}

        {/* Solo foto -> foto */}
        {single && content.photos.length === 1 && !content.message && !content.text && !content.link && !content.audio && !content.video && !hasGift && (
          <img src={content.photos[0].url} alt={`Ricordo per il giorno ${day}`} className="w-full rounded-2xl border border-[#d8b98d] object-cover" />
        )}

        {/* Multi contenuto o default -> letterina con linee e cuore */}
        {!single && (
          <div className="rounded-2xl border border-[#e5cdbf] bg-[#fffdf8] p-6 text-center relative overflow-hidden space-y-4">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22><path d=%22M0 19.5h20v-2H0zM0 13.5h20v-2H0zM0 7.5h20v-2H0zM0 1.5h20v-2H0z%22 fill=%22%23d8b98d/%22 fill-opacity=%220.35%22/></svg>')] opacity-60 pointer-events-none" />
            <Heart className="mx-auto h-6 w-6 fill-[#d99a9b] text-[#d99a9b]" />
            {content.message && <p className="text-lg leading-8 text-[#542333]">{content.message}</p>}
            {content.text && (
              <div className="text-left text-[#542333]">
                {content.text.split("\n").map((line, index) => <p key={index}>{line || "\u00a0"}</p>)}
              </div>
            )}
            {content.link && (
              <a href={content.link.url} target="_blank" rel="noopener noreferrer" className="inline-block btn-primary">
                {content.link.label || "Apri"} <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {content.audio && (
              <>
                <p className="text-xs text-[#8b6a63]"><Music2 className="h-3 w-3" /> Una voce per te</p>
                <audio controls src={content.audio.url} className="w-full" />
              </>
            )}
            {content.video && <video controls src={content.video.url} className="w-full rounded-xl" />}
            {hasGift && (
              <div className="text-left">
                <p className="flex items-center gap-2 text-xs uppercase tracking-[.2em] text-[#a8766d]"><Gift className="h-3 w-3" /> Buono regalo</p>
                {content.gift?.title && <p className="text-lg text-[#542333]">{content.gift.title}</p>}
                {content.gift?.code && <p className="break-all font-mono text-sm text-[#7a3247]">{content.gift.code}</p>}
                {content.gift?.note && <p className="text-sm leading-6 text-[#806b69]">{content.gift.note}</p>}
              </div>
            )}
            {content.photos.map((photo) => (
              <img key={photo.id} src={photo.url} alt={`Ricordo per il giorno ${day}`} className="w-full rounded-2xl border border-[#d8b98d] object-cover" />
            ))}
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <button type="button" className="btn-outline" onClick={onClose}>Chiudi la finestrella</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
