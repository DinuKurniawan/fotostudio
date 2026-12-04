"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { contactSchema, type ContactResult } from "@/lib/validation";
import { siteConfig } from "@/lib/site-config";
import { Check } from "./icons";
import { Turnstile } from "./turnstile";

const FIELD =
  "h-12 w-full rounded-[2px] border border-(--pub-border-strong) bg-white px-4 text-sm outline-none focus:border-(--pub-copper-700) focus:ring-3 focus:ring-(--pub-copper-700)/25 disabled:bg-(--pub-sand-100)";

type Status = "idle" | "sending" | "sent";

export function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileAttempt, setTurnstileAttempt] = useState(0);
  const [turnstileFailed, setTurnstileFailed] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  /** Tokens are single-use: remount the widget after any failed submit. */
  function resetTurnstile() {
    setTurnstileToken("");
    setTurnstileAttempt((n) => n + 1);
  }

  function retryTurnstile() {
    setTurnstileFailed(false);
    resetTurnstile();
  }

  useEffect(() => {
    if (status === "sent") successRef.current?.focus();
  }, [status]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const payload = {
      nama: String(data.nama ?? ""),
      email: String(data.email ?? ""),
      subjek: String(data.subjek ?? ""),
      pesan: String(data.pesan ?? ""),
      honeypot: String(data.honeypot ?? ""),
      turnstileToken,
    };

    // Client-side check first: same schema as the server, so messages match.
    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      setMessage(null);
      const first = Object.keys(next)[0];
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    if (siteConfig.turnstileSiteKey && !turnstileToken) {
      setErrors({});
      setMessage("Selesaikan verifikasi keamanan dulu, lalu kirim lagi.");
      return;
    }

    setErrors({});
    setMessage(null);
    setStatus("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        signal: AbortSignal.timeout(15_000),
      });
      const result = (await response.json()) as ContactResult;
      if (!result.ok) {
        setErrors(result.errors ?? {});
        setMessage(result.message ?? "Pesan belum terkirim. Coba lagi.");
        setStatus("idle");
        resetTurnstile();
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setMessage("Gagal terhubung atau server terlalu lama merespons. Periksa koneksi lalu coba lagi.");
      setStatus("idle");
      resetTurnstile();
    }
  }

  if (status === "sent") {
    return (
      <div
        ref={successRef}
        role="status"
        tabIndex={-1}
        className="border border-(--pub-sand-200) bg-white p-8 outline-none"
      >
        <span className="grid size-12 place-items-center rounded-full bg-(--pub-success-bg) text-(--pub-success)">
          <Check className="size-6" />
        </span>
        <h2 className="mt-4 font-display text-2xl">Pesan terkirim</h2>
        <p className="mt-2 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
          Kami membalas lewat email pada jam operasional, biasanya dalam satu jam. Untuk hal
          mendesak, pakai WhatsApp.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 inline-flex h-11 items-center rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) hover:bg-(--pub-ink-900) hover:text-white"
        >
          Kirim pesan lain
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nama" name="nama" error={errors.nama} autoComplete="name" required />
        <Field
          label="Email"
          name="email"
          type="email"
          error={errors.email}
          autoComplete="email"
          required
        />
      </div>
      <Field label="Subjek" name="subjek" error={errors.subjek} required />
      <Field label="Pesan" name="pesan" error={errors.pesan} textarea required />

      {/* Honeypot: hidden from people, irresistible to bots. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="kontak-website">Website</label>
        <input id="kontak-website" name="honeypot" tabIndex={-1} autoComplete="off" />
      </div>

      <Turnstile
        key={turnstileAttempt}
        onToken={(token) => {
          setTurnstileToken(token);
          if (token) setTurnstileFailed(false);
        }}
        onError={() => setTurnstileFailed(true)}
      />

      {turnstileFailed ? (
        <p role="alert" className="text-sm text-(--pub-error)">
          Verifikasi keamanan gagal dimuat. Periksa koneksi, lalu{" "}
          <button
            type="button"
            onClick={retryTurnstile}
            className="underline underline-offset-4 hover:text-(--pub-copper-700)"
          >
            coba lagi
          </button>
          .
        </p>
      ) : null}

      {message ? (
        <p role="alert" className="text-sm text-(--pub-error)">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex h-12 items-center justify-center rounded-[2px] bg-(--pub-copper-600) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-copper-700) disabled:opacity-60"
      >
        {status === "sending" ? "Mengirim…" : "Kirim Pesan"}
      </button>

      <p className="text-xs leading-[1.6] text-(--pub-text-on-light-muted)">
        Dengan mengirim pesan, kamu setuju data yang diisi dipakai untuk membalas pertanyaan ini.
        Baca{" "}
        <Link
          href="/kebijakan-privasi"
          className="underline underline-offset-4 hover:text-(--pub-copper-700)"
        >
          Kebijakan Privasi
        </Link>{" "}
        untuk detail.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  textarea,
  required,
  ...rest
}: {
  label: string;
  name: string;
  error?: string;
  textarea?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `contact-${name}`;
  const describedBy = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[11px] font-medium uppercase tracking-[0.1em]">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-(--pub-copper-700)">
            {" "}
            *
          </span>
        ) : null}
      </label>
      {textarea ? (
        <textarea
          id={id}
          name={name}
          rows={5}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${FIELD} h-auto min-h-[140px] py-3`}
        />
      ) : (
        <input
          id={id}
          name={name}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={FIELD}
          {...rest}
        />
      )}
      {error ? (
        <p id={describedBy} className="text-xs text-(--pub-error)">
          {error}
        </p>
      ) : null}
    </div>
  );
}
