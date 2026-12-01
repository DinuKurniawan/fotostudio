import { whatsappLink } from "@/lib/site-config";
import { ArrowRight } from "./icons";

/** Fallback path for people who would rather ask before committing. */
export function BookingIntro() {
  return (
    <div className="mb-10 flex flex-col items-start justify-between gap-4 border border-(--pub-sand-200) bg-white p-5 sm:flex-row sm:items-center">
      <p className="max-w-[62ch] text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
        Belum yakin paket atau tanggalnya? Tanya dulu — admin membalas pada jam operasional.
      </p>
      <a
        href={whatsappLink(
          "Halo Lenscraft, saya ingin bertanya dulu sebelum memesan sesi. Boleh dibantu?",
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
      >
        Tanya dulu via WhatsApp
        <ArrowRight className="size-3.5" />
      </a>
    </div>
  );
}
