"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Field, inputClass, secondaryButton } from "@/components/dashboard/content-ui";
import { Badge } from "@/components/dashboard/ui";
import { Modal, toast } from "@/components/dashboard/overlay";
import {
  LOGIN_CAPTCHA_AFTER,
  LOGIN_LOCK_MS,
  LOGIN_MAX_FAILURES,
  PASSWORD_MIN_LENGTH,
  SESSION_TTL_MS,
} from "@/lib/auth/policy";
import { describeDevice } from "@/lib/auth/device";
import type { DeviceSession, LoginEvent } from "@/lib/settings";
import {
  beginTotpSetupAction,
  cancelTotpSetupAction,
  changePasswordAction,
  confirmTotpAction,
  disableTotpAction,
  revokeDeviceAction,
  revokeOtherSessionsAction,
} from "@/lib/dashboard/settings-actions";
import { SettingsForm } from "./settings-form";

const SESSION_DAYS = Math.round(SESSION_TTL_MS / 86_400_000);
const LOCK_MINUTES = Math.round(LOGIN_LOCK_MS / 60_000);
const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

function when(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast("success", "Disalin ke clipboard");
  } catch {
    toast("danger", "Gagal menyalin. Pilih teksnya secara manual.");
  }
}

export function SecuritySection({
  totpEnabled,
  recoveryLeft,
  currentSid,
  currentUserAgent,
  devices,
  loginHistory,
}: {
  totpEnabled: boolean;
  recoveryLeft: number;
  currentSid: string | null;
  currentUserAgent: string;
  devices: DeviceSession[];
  loginHistory: LoginEvent[];
}) {
  const router = useRouter();
  const [revokingAll, setRevokingAll] = useState(false);
  const [target, setTarget] = useState<DeviceSession | null>(null);
  const [disabling, setDisabling] = useState(false);
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [pending, start] = useTransition();

  const others = devices.filter((device) => device.id !== currentSid);

  function revokeAll() {
    start(async () => {
      try {
        await revokeOtherSessionsAction();
        setRevokingAll(false);
        toast("success", "Sesi perangkat lain dicabut");
        router.refresh();
      } catch {
        toast("danger", "Gagal mencabut sesi. Coba lagi.");
      }
    });
  }

  function revokeOne() {
    if (!target) return;
    start(async () => {
      try {
        await revokeDeviceAction(target.id);
        setTarget(null);
        toast("success", "Perangkat dikeluarkan");
        router.refresh();
      } catch (cause) {
        toast("danger", cause instanceof Error ? cause.message : "Gagal mengeluarkan perangkat");
      }
    });
  }

  function beginSetup() {
    start(async () => {
      try {
        setSetup(await beginTotpSetupAction());
      } catch (cause) {
        toast("danger", cause instanceof Error ? cause.message : "Gagal memulai 2FA");
      }
    });
  }

  function cancelSetup() {
    setSetup(null);
    start(async () => {
      try {
        await cancelTotpSetupAction();
      } catch {
        toast("danger", "Gagal membatalkan pengaturan 2FA");
      }
    });
  }

  function confirmSetup(formData: FormData) {    start(async () => {
      try {
        const codes = await confirmTotpAction(formData);
        setSetup(null);
        setRecoveryCodes(codes);
        toast("success", "2FA aktif");
        router.refresh();
      } catch (cause) {
        toast("danger", cause instanceof Error ? cause.message : "Kode tidak valid");
      }
    });
  }

  function disable(formData: FormData) {
    start(async () => {
      try {
        await disableTotpAction(formData);
        setDisabling(false);
        toast("success", "2FA nonaktif");
        router.refresh();
      } catch (cause) {
        toast("danger", cause instanceof Error ? cause.message : "Gagal menonaktifkan 2FA");
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h3 className="text-[16px] font-semibold text-(--dash-ink)">Ubah kata sandi</h3>
        <p className="text-[13px] leading-5 text-(--dash-text-secondary)">
          Minimal {PASSWORD_MIN_LENGTH} karakter. Setelah diganti, semua perangkat lain
          otomatis keluar.
        </p>
        <SettingsForm
          action={changePasswordAction}
          submitLabel="Ubah kata sandi"
          note="Kata sandi tidak pernah ditampilkan kembali."
          resetOnSuccess
        >
          <Field label="Kata sandi saat ini">
            <input
              type="password"
              name="currentPassword"
              required
              autoComplete="current-password"
              className={inputClass}
            />
          </Field>
          <Field label="Kata sandi baru">
            <input
              type="password"
              name="newPassword"
              required
              minLength={PASSWORD_MIN_LENGTH}
              maxLength={200}
              autoComplete="new-password"
              className={inputClass}
            />
          </Field>
          <Field label="Ulangi kata sandi baru">
            <input
              type="password"
              name="confirmPassword"
              required
              minLength={PASSWORD_MIN_LENGTH}
              maxLength={200}
              autoComplete="new-password"
              className={inputClass}
            />
          </Field>
        </SettingsForm>
      </section>

      <section className="flex flex-col gap-3 border-t border-(--dash-border) pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-semibold text-(--dash-ink)">Sesi & perangkat</h3>
            <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">
              Sesi &ldquo;Ingat saya&rdquo; berlaku {SESSION_DAYS} hari; tanpa itu, sesi berakhir saat browser
              ditutup. Keluarkan perangkat yang tidak kamu kenali.
            </p>
          </div>
          {others.length > 0 ? (
            <button
              type="button"
              onClick={() => setRevokingAll(true)}
              className={secondaryButton}
            >
              Keluar dari semua perangkat lain
            </button>
          ) : null}
        </div>

        <ul className="divide-y divide-(--dash-border) rounded-(--dash-radius-inner) border border-(--dash-border)">
          <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-(--dash-ink)">
                {describeDevice(currentUserAgent).browser} · {describeDevice(currentUserAgent).os}
              </p>
              <p className="mt-0.5 text-[12px] text-(--dash-text-tertiary)">
                {currentSid
                  ? `Perangkat ini · terdaftar ${when(devices.find((device) => device.id === currentSid)?.createdAt ?? "")}`
                  : "Perangkat ini · sesi lama, masuk ulang agar tercatat di daftar"}
              </p>
            </div>
            <Badge tone="success">Aktif</Badge>
          </li>
          {others.map((device) => (
            <li key={device.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-(--dash-ink)">
                  {describeDevice(device.userAgent).browser} · {describeDevice(device.userAgent).os}
                </p>
                <p className="mt-0.5 text-[12px] text-(--dash-text-tertiary)">
                  {device.ip ? `${device.ip} · ` : ""}Terakhir aktif {when(device.lastSeenAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTarget(device)}
                className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 text-[13px] font-medium text-(--dash-ink) disabled:opacity-50"
                disabled={pending}
              >
                Akhiri
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3 border-t border-(--dash-border) pt-6">
        <div>
          <h3 className="text-[16px] font-semibold text-(--dash-ink)">Riwayat masuk</h3>
          <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">
            Sepuluh percobaan terakhir untuk akun ini, berhasil maupun gagal.
          </p>
        </div>
        {loginHistory.length > 0 ? (
          <ul className="divide-y divide-(--dash-border) rounded-(--dash-radius-inner) border border-(--dash-border)">
            {loginHistory.map((entry, index) => (
              <li
                key={`${entry.at}-${index}`}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-(--dash-ink)">
                    {describeDevice(entry.userAgent).browser} ·{" "}
                    {describeDevice(entry.userAgent).os}
                  </p>
                  <p className="mt-0.5 text-[12px] text-(--dash-text-tertiary)">
                    {entry.ip ? `${entry.ip} · ` : ""}
                    {when(entry.at)}
                  </p>
                </div>
                <Badge tone={entry.ok ? "success" : "danger"}>
                  {entry.ok ? "Berhasil" : "Gagal"}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13px] text-(--dash-text-tertiary)">Belum ada riwayat masuk.</p>
        )}
      </section>

      <section className="flex flex-col gap-3 border-t border-(--dash-border) pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-semibold text-(--dash-ink)">
              Autentikasi dua faktor
            </h3>
            <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">
              Kode TOTP dari aplikasi authenticator.{" "}
              {totpEnabled ? `Sisa kode pemulihan: ${recoveryLeft}.` : "Belum aktif."}
            </p>
          </div>
          <Badge tone={totpEnabled ? "success" : "neutral"}>
            {totpEnabled ? "Aktif" : "Nonaktif"}
          </Badge>
        </div>

        {totpEnabled ? (
          <div>
            <button type="button" onClick={() => setDisabling(true)} className={secondaryButton}>
              Nonaktifkan 2FA
            </button>
          </div>
        ) : setup ? (
          <div className="flex flex-col gap-4 rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
            <p className="text-[13px] leading-5 text-(--dash-text-secondary)">
              Tambahkan akun di aplikasi authenticator (Google Authenticator, Authy, 1Password),
              lalu masukkan kode 6 digit.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="rounded-(--dash-radius-sm) bg-(--dash-surface-muted) px-3 py-2 text-[13px] tracking-[0.08em] text-(--dash-ink)">
                {setup.secret}
              </code>
              <button type="button" onClick={() => copyText(setup.secret)} className={secondaryButton}>
                Salin kunci
              </button>
              <button type="button" onClick={() => copyText(setup.uri)} className={secondaryButton}>
                Salin tautan otpauth
              </button>
            </div>
            <form action={confirmSetup} className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-(--dash-text-secondary)">Kode 6 digit</span>
                <input
                  name="otp"
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  className={inputClass}
                />
              </label>
              <button type="submit" disabled={pending} className={secondaryButton}>
                {pending ? "Memeriksa..." : "Aktifkan 2FA"}
              </button>
              <button type="button" onClick={cancelSetup} className="text-[13px] text-(--dash-text-tertiary)">
                Batal
              </button>
            </form>
          </div>
        ) : (
          <div>
            <button type="button" onClick={beginSetup} disabled={pending} className={secondaryButton}>
              {pending ? "Menyiapkan..." : "Aktifkan 2FA"}
            </button>
          </div>
        )}

        <p className="text-[12px] leading-5 text-(--dash-text-tertiary)">
          Kunci TOTP disimpan terenkripsi. Kode pemulihan hanya ditampilkan sekali — simpan di
          tempat aman. Jika kehilangan perangkat dan kode pemulihan, minta owner mereset akun.
        </p>
      </section>

      <section className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3">
        <p className="text-[13px] font-medium text-(--dash-ink)">Kebijakan login</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[12px] leading-5 text-(--dash-text-secondary)">
          <li>Verifikasi keamanan muncul setelah {LOGIN_CAPTCHA_AFTER} percobaan gagal.</li>
          <li>Akun terkunci {LOCK_MINUTES} menit setelah {LOGIN_MAX_FAILURES} percobaan gagal.</li>
          <li>Pesan login tidak membedakan email tidak dikenal dan kata sandi salah.</li>
          <li>Login dari perangkat baru dikirim ke admin studio.</li>
        </ul>
      </section>

      <Modal
        open={revokingAll}
        onClose={() => {
          if (!pending) setRevokingAll(false);
        }}
        title="Keluar dari semua perangkat lain?"
        danger
        footer={
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() => setRevokingAll(false)}
              className={secondaryButton}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={revokeAll}
              className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-50"
            >
              {pending ? "Mencabut..." : "Cabut sesi lain"}
            </button>
          </>
        }
      >
        Sesi di perangkat ini tetap aktif. Perangkat lain harus masuk ulang dengan kata sandi.
      </Modal>

      <Modal
        open={target !== null}
        onClose={() => {
          if (!pending) setTarget(null);
        }}
        title="Akhiri sesi perangkat ini?"
        danger
        footer={
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() => setTarget(null)}
              className={secondaryButton}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={revokeOne}
              className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-50"
            >
              {pending ? "Mengakhiri..." : "Akhiri sesi"}
            </button>
          </>
        }
      >
        {target ? (
          <>
            {describeDevice(target.userAgent).browser} · {describeDevice(target.userAgent).os}
            {target.ip ? ` (${target.ip})` : ""} harus masuk ulang. Sesi ini tidak terpengaruh.
          </>
        ) : null}
      </Modal>

      <Modal
        open={disabling}
        onClose={() => {
          if (!pending) setDisabling(false);
        }}
        title="Nonaktifkan 2FA?"
        danger
        footer={
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() => setDisabling(false)}
              className={secondaryButton}
            >
              Batal
            </button>
          </>
        }
      >
        <form action={disable} className="flex flex-col gap-3">
          <p className="text-[13px] leading-5 text-(--dash-text-secondary)">
            Masukkan kata sandi saat ini. Login berikutnya tidak lagi meminta kode.
          </p>
          <Field label="Kata sandi saat ini">
            <input
              type="password"
              name="currentPassword"
              required
              autoComplete="current-password"
              className={inputClass}
            />
          </Field>
          <button
            type="submit"
            disabled={pending}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-50"
          >
            {pending ? "Menonaktifkan..." : "Nonaktifkan 2FA"}
          </button>
        </form>
      </Modal>

      <Modal
        open={recoveryCodes !== null}
        onClose={() => setRecoveryCodes(null)}
        title="Simpan kode pemulihan"
        footer={
          <>
            <button type="button" onClick={() => setRecoveryCodes(null)} className={secondaryButton}>
              Selesai
            </button>
          </>
        }
      >
        <p className="text-[13px] leading-5 text-(--dash-text-secondary)">
          Setiap kode bisa dipakai sekali jika aplikasi authenticator tidak tersedia. Kode ini
          tidak akan ditampilkan lagi.
        </p>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {(recoveryCodes ?? []).map((code) => (
            <li
              key={code}
              className="rounded-(--dash-radius-sm) bg-(--dash-surface-muted) px-3 py-2 font-mono text-[13px] tracking-[0.06em] text-(--dash-ink)"
            >
              {code}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => copyText((recoveryCodes ?? []).join("\n"))}
          className={`${secondaryButton} mt-3`}
        >
          Salin semua kode
        </button>
      </Modal>
    </div>
  );
}
