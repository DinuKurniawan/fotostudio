"use client";

import { saveNotificationPreferencesAction } from "@/lib/dashboard/settings-actions";
import type { NotificationPreferences } from "@/lib/settings";
import { SettingsForm } from "./settings-form";

const OPTIONS = [
  {
    name: "messages",
    title: "Pesan masuk baru",
    description: "Tampilkan jumlah pesan yang belum dibalas di lonceng dashboard.",
  },
  {
    name: "bookings",
    title: "Booking menunggu konfirmasi",
    description: "Tampilkan booking berstatus pending yang perlu ditinjau.",
  },
  {
    name: "payments",
    title: "Pembayaran 24 jam terakhir",
    description: "Tampilkan pembayaran baru yang dicatat dalam sehari terakhir.",
  },
] as const;

export function NotificationsForm({ initial }: { initial: NotificationPreferences }) {
  return (
    <SettingsForm
      action={saveNotificationPreferencesAction}
      note="Preferensi disimpan per akun. Email transaksional belum aktif."
    >
      <div className="flex flex-col divide-y divide-(--dash-border)">
        {OPTIONS.map((option) => (
          <label
            key={option.name}
            className="flex cursor-pointer items-start gap-3 py-4 first:pt-0 last:pb-0"
          >
            <input
              type="checkbox"
              name={option.name}
              defaultChecked={initial[option.name]}
              className="mt-0.5 size-5 shrink-0 rounded-md accent-(--dash-ink)"
            />
            <span>
              <span className="block text-[14px] font-medium text-(--dash-ink)">
                {option.title}
              </span>
              <span className="mt-0.5 block text-[13px] leading-5 text-(--dash-text-secondary)">
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </div>
      <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3 text-[12px] leading-5 text-(--dash-text-secondary)">
        Notifikasi email dan WhatsApp untuk admin belum tersedia. Preferensi ini hanya
        mengatur indikator di dashboard.
      </p>
    </SettingsForm>
  );
}
