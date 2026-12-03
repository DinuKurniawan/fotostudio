"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@/components/dashboard/ui";
import { primaryButton, secondaryButton } from "@/components/dashboard/content-ui";
import { Modal, toast } from "@/components/dashboard/overlay";
import {
  regenerateCalendarTokenAction,
  saveIntegrationSettingsAction,
} from "@/lib/dashboard/settings-actions";
import type { IntegrationSettings } from "@/lib/settings";
import { SettingsForm } from "./settings-form";

export function IntegrationSection({
  initial,
  feedUrl,
  whatsapp,
  whatsappDisplay,
}: {
  initial: IntegrationSettings;
  feedUrl: string | null;
  whatsapp: string;
  whatsappDisplay: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();

  async function save(formData: FormData) {
    await saveIntegrationSettingsAction(formData);
    router.refresh();
  }

  function regenerate() {
    start(async () => {
      try {
        await regenerateCalendarTokenAction();
        setConfirming(false);
        router.refresh();
        toast("success", "Tautan kalender baru dibuat");
      } catch {
        toast("danger", "Gagal membuat tautan baru");
      }
    });
  }

  async function copy() {
    if (!feedUrl) return;
    try {
      await navigator.clipboard.writeText(feedUrl);
      toast("success", "Tautan kalender disalin");
    } catch {
      toast("danger", "Gagal menyalin. Salin manual dari kolom tautan.");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <SettingsForm action={save}>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="calendarEnabled"
            defaultChecked={initial.calendarEnabled}
            className="mt-0.5 size-5 shrink-0 rounded-md accent-(--dash-ink)"
          />
          <span>
            <span className="block text-[14px] font-medium text-(--dash-ink)">
              Aktifkan feed kalender
            </span>
            <span className="mt-0.5 block text-[13px] leading-5 text-(--dash-text-secondary)">
              Booking aktif tampil sebagai acara 60 menit di kalender langganan.
            </span>
          </span>
        </label>

        {feedUrl ? (
          <div className="flex flex-col gap-3 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-4">
            <p className="text-[13px] font-medium text-(--dash-ink)">Tautan langganan</p>
            <code className="break-all rounded-[8px] bg-(--dash-surface) px-3 py-2 text-[12px] leading-5 text-(--dash-text-secondary)">
              {feedUrl}
            </code>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copy} className={secondaryButton}>
                Salin tautan
              </button>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="h-11 rounded-(--dash-radius-pill) px-4 text-[14px] font-medium text-(--dash-danger-text) hover:bg-(--dash-danger-bg)"
              >
                Buat ulang tautan
              </button>
            </div>
            <p className="text-[12px] leading-5 text-(--dash-text-tertiary)">
              Di Google Calendar: Other calendars → From URL → tempel tautan ini.
              Siapa pun yang memiliki tautan dapat membaca jadwal — perlakukan seperti kata sandi.
            </p>
          </div>
        ) : (
          <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3 text-[13px] text-(--dash-text-secondary)">
            Tautan kalender belum dibuat. Aktifkan feed lalu simpan, atau buat tautan
            pertama lewat tombol di bawah.
          </p>
        )}
      </SettingsForm>

      {!feedUrl ? (
        <div>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={pending}
            className={primaryButton}
          >
            Buat tautan kalender
          </button>
        </div>
      ) : null}

      <div className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-medium text-(--dash-ink)">WhatsApp studio</p>
            <p className="mt-0.5 text-[13px] text-(--dash-text-secondary)">
              {whatsappDisplay} · {whatsapp}
            </p>
          </div>
          <Badge tone="neutral">Tautan publik</Badge>
        </div>
        <p className="mt-3 text-[12px] leading-5 text-(--dash-text-tertiary)">
          Nomor ini dipakai tautan WhatsApp publik dan tombol konfirmasi booking. Ubah di
          Identitas situs.
        </p>
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex text-[13px] font-medium text-(--dash-brand-700) hover:underline"
        >
          Buka WhatsApp
        </a>
      </div>

      <div className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-medium text-(--dash-ink)">Payment gateway</p>
            <p className="mt-0.5 text-[13px] text-(--dash-text-secondary)">
              Midtrans, Xendit, atau penyedia lain.
            </p>
          </div>
          <Badge tone="neutral">Belum tersedia</Badge>
        </div>
        <p className="mt-3 text-[12px] leading-5 text-(--dash-text-tertiary)">
          Integrasi gateway memerlukan kredensial merchant dan verifikasi pembayaran.
          Pembayaran saat ini manual lewat transfer bank.
        </p>
      </div>

      <Modal
        open={confirming}
        onClose={() => {
          if (!pending) setConfirming(false);
        }}
        title={feedUrl ? "Buat ulang tautan kalender?" : "Buat tautan kalender?"}
        danger={Boolean(feedUrl)}
        footer={
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() => setConfirming(false)}
              className={secondaryButton}
            >
              Batal
            </button>
            <button type="button" disabled={pending} onClick={regenerate} className={primaryButton}>
              {pending ? "Membuat..." : feedUrl ? "Buat ulang" : "Buat tautan"}
            </button>
          </>
        }
      >
        {feedUrl
          ? "Tautan lama langsung berhenti bekerja. Kalender yang sudah berlangganan perlu diperbarui."
          : "Tautan baru akan aktif dan menampilkan booking yang belum dibatalkan."}
      </Modal>
    </div>
  );
}
