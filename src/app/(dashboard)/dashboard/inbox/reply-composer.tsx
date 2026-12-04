"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addReply } from "@/lib/dashboard/actions";
import { useToast } from "@/components/dashboard/overlay";
import { formatDateTime } from "@/lib/dashboard/format";

type Reply = { id: string; actorNama: string; body: string; createdAt: string };
type Result = { ok?: string; error?: string };

export function ReplyComposer({
  message,
}: {
  message: { id: string; nama: string; email: string; subjek: string; replies: Reply[] };
}) {
  const router = useRouter();
  const { show } = useToast();
  const [draft, setDraft] = useState("");

  const [state, action, pending] = useActionState<Result, FormData>(async (prev, formData) => {
    const next = await addReply(prev, formData);
    if (next.ok) setDraft("");
    return next;
  }, {});

  useEffect(() => {
    if (state.ok) {
      show("success", state.ok);
      router.refresh();
    } else if (state.error) {
      show("danger", state.error);
    }
  }, [state, router, show]);

  const mailBody =
    draft.trim() ||
    `Halo ${message.nama},\n\nTerima kasih sudah menghubungi Lenscraft. Kami sudah menerima pesan Anda dan akan membalas dengan detail berikutnya.\n\nSalam,\nLenscraft`;
  const mailto = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subjek}`)}&body=${encodeURIComponent(mailBody)}`;

  return (
    <div className="mt-4 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-4">
      <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">Balas</p>

      {message.replies.length > 0 ? (
        <ol className="mt-3 flex flex-col gap-3">
          {[...message.replies].reverse().map((reply) => (
            <li key={reply.id} className="rounded-(--dash-radius-inner) border border-(--dash-border) bg-(--dash-surface) p-3">
              <p className="text-[12px] text-(--dash-text-tertiary)">
                {reply.actorNama} · {formatDateTime(reply.createdAt)}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-[13px] leading-5 text-(--dash-ink)">{reply.body}</p>
            </li>
          ))}
        </ol>
      ) : null}

      <form action={action} className="mt-3">
        <input type="hidden" name="id" value={message.id} />
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-(--dash-text-secondary)">Tulis balasan</span>
          <textarea
            name="body"
            rows={4}
            maxLength={5_000}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Tulis balasan yang akan dikirim lewat email…"
            className="rounded-(--dash-radius-inner) bg-(--dash-surface) p-3 text-[13px] text-(--dash-ink) outline-none placeholder:text-(--dash-text-tertiary) focus:ring-2 focus:ring-(--dash-ink)"
          />
        </label>
        <p className="mt-1 text-[11px] text-(--dash-text-tertiary)">
          Dikirim lewat email bila server email aktif; riwayat selalu tersimpan di dashboard.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={pending || draft.trim().length < 2}
            className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface) disabled:opacity-50"
          >
            {pending ? "Mengirim…" : "Kirim balasan"}
          </button>
          <a
            href={mailto}
            className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-surface) px-4 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
          >
            Buka di klien email
          </a>
        </div>
      </form>
    </div>
  );
}
