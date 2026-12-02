"use client";

import { useState } from "react";
import { Star, Check } from "./icons";
import { Turnstile } from "./turnstile";

const FIELD =
  "h-11 w-full rounded-[2px] border border-(--pub-border-strong) bg-white px-4 text-sm outline-none focus:border-(--pub-copper-700) focus:ring-3 focus:ring-(--pub-copper-700)/25";

/** New reviews start as Pending — the studio moderates before publishing. */
export function ReviewForm() {
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileAttempt, setTurnstileAttempt] = useState(0);

  /** Tokens are single-use: remount the widget after any failed submit. */
  function resetTurnstile() {
    setTurnstileToken("");
    setTurnstileAttempt((n) => n + 1);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError(null);
    setStatus("sending");

    try {
      const response = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: String(new FormData(form).get("nama") ?? ""),
          sesi: String(new FormData(form).get("sesi") ?? ""),
          kutipan: String(new FormData(form).get("kutipan") ?? ""),
          rating,
          honeypot: String(new FormData(form).get("honeypot") ?? ""),
          turnstileToken,
        }),
      });
      const result = (await response.json()) as { ok: boolean; message?: string };
      if (!result.ok) {
        setError(result.message ?? "Ulasan belum terkirim. Periksa isian lalu coba lagi.");
        setStatus("idle");
        resetTurnstile();
        return;
      }
      form.reset();
      setRating(0);
      setStatus("sent");
    } catch {
      setError("Gagal terhubung. Periksa koneksi lalu coba lagi.");
      setStatus("idle");
      resetTurnstile();
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="border border-(--pub-sand-200) bg-white p-8">
        <span className="grid size-12 place-items-center rounded-full bg-(--pub-success-bg) text-(--pub-success)">
          <Check className="size-6" />
        </span>
        <h3 className="mt-4 font-display text-2xl">Terima kasih</h3>
        <p className="mt-2 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
          Ulasanmu masuk antrean moderasi. Kami menayangkannya setelah diperiksa, biasanya dalam
          2 hari kerja.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 inline-flex h-11 items-center rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) hover:bg-(--pub-ink-900) hover:text-white"
        >
          Tulis ulasan lain
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="review-nama" className="text-[11px] font-medium uppercase tracking-[0.1em]">
            Nama
          </label>
          <input id="review-nama" name="nama" required autoComplete="name" className={FIELD} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="review-sesi" className="text-[11px] font-medium uppercase tracking-[0.1em]">
            Jenis sesi
          </label>
          <input
            id="review-sesi"
            name="sesi"
            required
            placeholder="mis. Pre-wedding"
            className={FIELD}
          />
        </div>
      </div>

      <fieldset>
        <legend className="text-[11px] font-medium uppercase tracking-[0.1em]">Rating</legend>
        <div className="mt-2 flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} bintang`}
              aria-pressed={rating === star}
              className="flex size-11 items-center justify-center"
            >
              <Star
                className={`size-6 transition-colors ${
                  star <= rating ? "text-(--pub-copper-500)" : "text-(--pub-sand-200)"
                }`}
              />
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="review-kutipan" className="text-[11px] font-medium uppercase tracking-[0.1em]">
          Ulasan
        </label>
        <textarea
          id="review-kutipan"
          name="kutipan"
          rows={4}
          required
          minLength={20}
          className={`${FIELD} h-auto min-h-[112px] py-3`}
        />
      </div>

      {/* Honeypot: hidden from people, irresistible to bots. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="review-website">Website</label>
        <input id="review-website" name="honeypot" tabIndex={-1} autoComplete="off" />
      </div>

      <Turnstile key={turnstileAttempt} onToken={setTurnstileToken} />

      {error ? (
        <p role="alert" className="text-sm text-(--pub-error)">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "sending" || rating === 0}
        className="inline-flex h-12 items-center justify-center rounded-[2px] bg-(--pub-copper-600) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-copper-700) disabled:opacity-60"
      >
        {status === "sending" ? "Mengirim…" : "Kirim Ulasan"}
      </button>
      <p className="text-xs leading-[1.6] text-(--pub-text-on-light-muted)">
        Ulasan ditampilkan setelah diperiksa admin. Kami tidak mengubah isi ulasan.
      </p>
    </form>
  );
}
