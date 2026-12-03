"use client";

import { Field, inputClass } from "@/components/dashboard/content-ui";
import { saveBookingSettingsAction } from "@/lib/dashboard/settings-actions";
import type { BookingSettings } from "@/lib/settings";
import { SettingsForm } from "./settings-form";

const WEEKDAYS = [
  { value: 1, label: "Senin" },
  { value: 2, label: "Selasa" },
  { value: 3, label: "Rabu" },
  { value: 4, label: "Kamis" },
  { value: 5, label: "Jumat" },
  { value: 6, label: "Sabtu" },
  { value: 0, label: "Minggu" },
];

export function BookingForm({ initial }: { initial: BookingSettings }) {
  return (
    <SettingsForm action={saveBookingSettingsAction}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Jam buka" hint="Waktu Jakarta (WIB), format 24 jam.">
          <input
            type="number"
            name="openHour"
            required
            min={0}
            max={23}
            step={1}
            defaultValue={initial.openHour}
            className={inputClass}
          />
        </Field>
        <Field label="Jam tutup" hint="Sesi terakhir harus selesai sebelum jam ini.">
          <input
            type="number"
            name="closeHour"
            required
            min={1}
            max={24}
            step={1}
            defaultValue={initial.closeHour}
            className={inputClass}
          />
        </Field>
        <Field label="Jarak slot (menit)" hint="Selisih antar pilihan jam mulai.">
          <select name="slotStepMinutes" defaultValue={initial.slotStepMinutes} className={inputClass}>
            <option value={15}>15 menit</option>
            <option value={30}>30 menit</option>
            <option value={60}>60 menit</option>
          </select>
        </Field>
        <Field label="Maksimal orang per sesi">
          <input
            type="number"
            name="maxPeople"
            required
            min={1}
            max={100}
            step={1}
            defaultValue={initial.maxPeople}
            className={inputClass}
          />
        </Field>
        <Field label="Penahanan slot (menit)" hint="Hitung mundur di wizard sebelum slot dilepas.">
          <input
            type="number"
            name="holdMinutes"
            required
            min={5}
            max={120}
            step={1}
            defaultValue={initial.holdMinutes}
            className={inputClass}
          />
        </Field>
      </div>

      <fieldset className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
        <legend className="px-1 text-[13px] font-medium text-(--dash-text-secondary)">
          Hari studio tutup
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {WEEKDAYS.map((day) => (
            <label key={day.value} className="flex items-center gap-2 text-[13px] text-(--dash-ink)">
              <input
                type="checkbox"
                name="closedWeekdays"
                value={day.value}
                defaultChecked={initial.closedWeekdays.includes(day.value)}
                className="size-4 accent-(--dash-ink)"
              />
              {day.label}
            </label>
          ))}
        </div>
      </fieldset>

      <p className="text-[12px] leading-5 text-(--dash-text-tertiary)">
        Perubahan langsung dipakai halaman booking publik. Tanggal yang sudah diblokir manual
        tetap tertutup.
      </p>
    </SettingsForm>
  );
}
