"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "./icons";

const FIELD =
  "h-11 w-full rounded-[2px] border border-(--pub-border-strong) bg-white px-4 text-sm outline-none focus:border-(--pub-copper-700) focus:ring-3 focus:ring-(--pub-copper-700)/25";

type Status = "idle" | "sending" | "sent";

export function ApplyForm({ posisi, jobSlug }: { posisi: string; jobSlug: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setErrors({});
    setError(null);
    setStatus("sending");

    try {
      const response = await fetch("/api/careers/apply", {
        method: "POST",
        body: new FormData(form),
      });
      const result = (await response.json()) as {
        ok: boolean;
        errors?: Record<string, string>;
        message?: string;
      };

      if (!result.ok) {
        setErrors(result.errors ?? {});
        setError(result.message ?? "Lamaran belum terkirim. Periksa isian lalu coba lagi.");
        setStatus("idle");
        return;
      }
      setStatus("sent");
    } catch {
      setError("Gagal terhubung. Periksa koneksi lalu coba lagi.");
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="border border-(--pub-sand-200) bg-white p-8">
        <span className="grid size-12 place-items-center rounded-full bg-(--pub-success-bg) text-(--pub-success)">
          <Check className="size-6" />
        </span>
        <h2 className="mt-4 font-display text-2xl">Lamaran terkirim</h2>
        <p className="mt-2 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
          Kami meninjau berkas dalam 7 hari kerja dan menghubungi lewat email bila cocok. Terima
          kasih sudah meluangkan waktu.
        </p>
        <Link
          href="/karier"
          className="mt-6 inline-flex h-11 items-center rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) hover:bg-(--pub-ink-900) hover:text-white"
        >
          Kembali ke daftar lowongan
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="jobSlug" value={jobSlug} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nama lengkap" name="nama" error={errors.nama} autoComplete="name" required />
        <Field label="Email" name="email" type="email" error={errors.email} autoComplete="email" required />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Nomor WhatsApp"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          placeholder="08xx atau +62 8xx"
          error={errors.whatsapp}
          autoComplete="tel"
          required
        />
        <Field
          label="Posisi yang dilamar"
          name="posisi"
          defaultValue={posisi}
          error={errors.posisi}
          required
        />
      </div>

      <Field
        label="Tautan portofolio"
        name="portofolio"
        type="url"
        placeholder="https://"
        error={errors.portofolio}
      />

      <div className="flex flex-col gap-2">
        <label htmlFor="career-cv" className="text-[11px] font-medium uppercase tracking-[0.1em]">
          CV / portofolio (PDF atau ZIP, maks 10 MB)
        </label>
        <input
          id="career-cv"
          name="cv"
          type="file"
          accept=".pdf,.zip,application/pdf,application/zip"
          aria-describedby={errors.cv ? "career-cv-error" : "career-cv-help"}
          className="w-full rounded-[2px] border border-(--pub-border-strong) bg-white px-3 py-2.5 text-sm file:mr-3 file:rounded-[2px] file:border-0 file:bg-(--pub-ink-900) file:px-3 file:py-1.5 file:text-[11px] file:uppercase file:tracking-[0.1em] file:text-white"
        />
        <p id="career-cv-help" className="text-xs text-(--pub-text-on-light-muted)">
          Berkas dikirim ke admin dan hanya dipakai untuk proses seleksi ini.
        </p>
        {errors.cv ? (
          <p id="career-cv-error" className="text-xs text-(--pub-error)">
            {errors.cv}
          </p>
        ) : null}
      </div>

      <Field label="Pesan singkat" name="pesan" textarea error={errors.pesan} />

      <div className="flex flex-col gap-2">
        <label className="flex gap-3 text-sm leading-[1.6] text-(--pub-text-on-light-muted)">
          <input
            type="checkbox"
            name="persetujuan"
            value="ya"
            required
            className="mt-1 size-4 shrink-0 accent-(--pub-copper-600)"
            aria-invalid={errors.persetujuan ? true : undefined}
            aria-describedby={errors.persetujuan ? "career-consent-error" : undefined}
          />
          <span>
            Saya setuju data pribadi dan berkas yang dikirim diproses untuk keperluan seleksi
            sesuai{" "}
            <Link
              href="/kebijakan-privasi"
              className="text-(--pub-copper-700) underline underline-offset-4"
            >
              Kebijakan Privasi
            </Link>
            .
          </span>
        </label>
        {errors.persetujuan ? (
          <p id="career-consent-error" className="text-xs text-(--pub-error)">
            {errors.persetujuan}
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-(--pub-error)">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex h-12 items-center justify-center rounded-[2px] bg-(--pub-copper-600) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-copper-700) disabled:opacity-60"
      >
        {status === "sending" ? "Mengirim…" : "Kirim Lamaran"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  textarea,
  ...rest
}: {
  label: string;
  name: string;
  error?: string;
  textarea?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `career-${name}`;
  const describedBy = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[11px] font-medium uppercase tracking-[0.1em]">
        {label}
      </label>
      {textarea ? (
        <textarea
          id={id}
          name={name}
          rows={4}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${FIELD} h-auto min-h-[112px] py-3`}
        />
      ) : (
        <input
          id={id}
          name={name}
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
