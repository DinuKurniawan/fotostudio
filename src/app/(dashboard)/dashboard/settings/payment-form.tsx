"use client";

import { BankPicker } from "@/components/dashboard/bank-picker";
import { Field, inputClass, textareaClass } from "@/components/dashboard/content-ui";
import { savePaymentSettingsAction } from "@/lib/dashboard/settings-actions";
import type { PaymentSettings } from "@/lib/settings";
import { SettingsForm } from "./settings-form";

export function PaymentForm({ initial }: { initial: PaymentSettings }) {
  return (
    <SettingsForm action={savePaymentSettingsAction}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="DP (%)"
          hint="Dipakai di wizard booking, halaman layanan, FAQ, Syarat & Ketentuan, dan booking manual."
        >
          <input
            type="number"
            name="dpPercent"
            required
            min={1}
            max={100}
            step={1}
            defaultValue={initial.dpPercent}
            className={inputClass}
          />
        </Field>
        <Field
          label="Jatuh tempo invoice (hari)"
          hint="Dihitung dari tanggal invoice dibuat."
        >
          <input
            type="number"
            name="dueDays"
            required
            min={1}
            max={90}
            step={1}
            defaultValue={initial.dueDays}
            className={inputClass}
          />
        </Field>
        <Field
          label="Target pendapatan bulanan (Rp)"
          hint="Dipakai di overview dan laporan. Isi 0 untuk menyembunyikan progres target."
        >
          <input
            type="number"
            name="revenueTarget"
            required
            min={0}
            max={10_000_000_000}
            step={1}
            defaultValue={initial.revenueTarget}
            inputMode="numeric"
            className={inputClass}
          />
        </Field>
      </div>

      <fieldset className="grid gap-4 rounded-(--dash-radius-inner) border border-(--dash-border) p-4 sm:grid-cols-3">
        <legend className="px-1 text-[13px] font-medium text-(--dash-text-secondary)">
          Rekening transfer
        </legend>
        <Field label="Bank">
          <BankPicker defaultValue={initial.bankName} />
        </Field>

        <Field label="Nomor rekening">
          <input
            name="accountNumber"
            maxLength={40}
            defaultValue={initial.accountNumber}
            placeholder="1234567890"
            inputMode="numeric"
            className={inputClass}
          />
        </Field>
        <Field label="Atas nama">
          <input
            name="accountHolder"
            maxLength={80}
            defaultValue={initial.accountHolder}
            placeholder="Lenscraft Photography"
            className={inputClass}
          />
        </Field>
      </fieldset>

      <Field
        label="Instruksi pembayaran"
        hint="Tampil di halaman sukses booking. Kosongkan untuk instruksi bawaan."
      >
        <textarea
          name="instructions"
          rows={4}
          maxLength={600}
          defaultValue={initial.instructions}
          placeholder="Mis. Cantumkan kode booking pada berita transfer."
          className={textareaClass}
        />
      </Field>

      <p className="text-[12px] leading-5 text-(--dash-text-tertiary)">
        Nomor rekening ditampilkan ke publik setelah booking. Pastikan datanya benar.
      </p>
    </SettingsForm>
  );
}
