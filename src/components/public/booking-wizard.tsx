"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ROOMS, isRoomId, type RoomId } from "@/lib/booking";
import { formatRupiah, type AddOn, type Package } from "@/lib/packages";
import {
  clearBookingDraft,
  clearBookingSelection,
  readBookingDraft,
  readBookingSelection,
  writeBookingDraft,
} from "@/lib/public-storage";
import { whatsappLink } from "@/lib/site-config";
import { CalendarSlotPicker } from "./calendar-slot-picker";
import { Turnstile } from "./turnstile";
import { Check, Lock, ArrowRight, Search, Shield } from "./icons";

type Step = 1 | 2 | 3 | 4 | 5;

const STEPS = ["Paket", "Jadwal", "Data", "Konfirmasi", "Selesai"] as const;

/** First-touch source for the reports: explicit `utm_source`, else the external
 *  referrer host. Same-origin referrers are not a source. */
function inquirySource(): string {
  const utm = new URLSearchParams(window.location.search).get("utm_source");
  if (utm) return utm;
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    if (host && host !== window.location.hostname) return host;
  } catch {
    // A malformed referrer means no usable source.
  }
  return "langsung";
}

type Confirmation = {
  kode: string;
  tanggal: string;
  waktu: string;
  ruang: string;
  paketId: string;
  total: number;
  dp: number;
};

const FIELD =
  "h-12 w-full rounded-[2px] border border-(--pub-border-strong) bg-white px-4 text-sm outline-none focus:border-(--pub-copper-700) focus:ring-3 focus:ring-(--pub-copper-700)/25";

function formatTanggal(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(`${iso}T12:00:00+07:00`));
}

function roomName(id: string) {
  return ROOMS.find((room) => room.id === id)?.nama ?? id;
}

export function BookingWizard({
  packages,
  addons,
  categories,
  dpPercent,
  maxPeople,
  holdMinutes,
  closedWeekdays,
  payment,
  initialPaket,
  initialLayanan,
  initialRuang,
}: {
  packages: Package[];
  addons: AddOn[];
  categories: { slug: string; name: string }[];
  dpPercent: number;
  maxPeople: number;
  holdMinutes: number;
  closedWeekdays: number[];
  payment: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    instructions: string;
  };
  initialPaket?: string;
  initialLayanan?: string;
  initialRuang?: RoomId;
}) {
  const [step, setStep] = useState<Step>(1);
  const [paketId, setPaketId] = useState(initialPaket ?? "");
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [tanggal, setTanggal] = useState("");
  const [waktu, setWaktu] = useState("");
  const [ruang, setRuang] = useState<RoomId>(initialRuang ?? ROOMS[0].id);
  const [holdExpires, setHoldExpires] = useState<number | null>(null);

  const [nama, setNama] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [jumlahOrang, setJumlahOrang] = useState("2");
  const [catatan, setCatatan] = useState("");
  const [kodePromo, setKodePromo] = useState("");
  const [setuju, setSetuju] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileAttempt, setTurnstileAttempt] = useState(0);

  /** Tokens are single-use: remount the widget after any failed submit. */
  function resetTurnstile() {
    setTurnstileToken("");
    setTurnstileAttempt((n) => n + 1);
  }

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  /** Storage is browser-only, so the draft is restored after mount. URL params
   *  and the consent checkbox are never taken from storage. */
  const restored = useRef(false);
  /* eslint-disable react-hooks/set-state-in-effect -- sessionStorage can only be read after hydration */
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;

    const draft = readBookingDraft();
    if (draft) {
      if (!initialPaket && packages.some((entry) => entry.id === draft.paketId)) {
        setPaketId(draft.paketId);
      }
      setAddonIds(draft.addonIds.filter((id) => addons.some((entry) => entry.id === id)));
      setTanggal(draft.tanggal);
      // A slot hold cannot survive a reload; the picker asks for a fresh time.
      if (isRoomId(draft.ruang)) setRuang(draft.ruang);
      setNama(draft.nama);
      setWhatsapp(draft.whatsapp);
      setEmail(draft.email);
      setJumlahOrang(draft.jumlahOrang || "2");
      setCatatan(draft.catatan);
      setKodePromo(draft.kodePromo);
      setStep(draft.step === 2 || draft.step === 3 ? draft.step : 1);
      return;
    }

    const selection = readBookingSelection();
    if (!selection) return;
    if (!initialPaket && selection.paket && packages.some((entry) => entry.id === selection.paket?.id)) {
      setPaketId(selection.paket.id);
    }
    setAddonIds(
      selection.addons
        .map((entry) => entry.id)
        .filter((id) => addons.some((addon) => addon.id === id)),
    );
  }, [addons, initialPaket, packages]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!restored.current || step === 5 || confirmation) return;
    writeBookingDraft({
      step: step === 4 ? 3 : step,
      paketId,
      addonIds,
      tanggal,
      waktu: "",
      ruang,
      nama,
      whatsapp,
      email,
      jumlahOrang,
      catatan,
      kodePromo,
      setuju: false,
    });
  }, [
    addonIds,
    catatan,
    confirmation,
    email,
    jumlahOrang,
    kodePromo,
    nama,
    paketId,
    ruang,
    step,
    tanggal,
    whatsapp,
  ]);

  const pkg = paketId ? packages.find((entry) => entry.id === paketId) : undefined;
  const selectedAddons = addons.filter((addon) => addonIds.includes(addon.id));
  const addonTotal = selectedAddons.reduce((sum, addon) => sum + addon.harga, 0);
  const total = (pkg?.harga ?? 0) + addonTotal;
  const dp = Math.round((total * dpPercent) / 100);

  // Derived guard: a hold that expired while the user was on step 3 must not
  // let them pay for a slot they no longer own.
  const [holdLeft, setHoldLeft] = useState(0);
  useEffect(() => {
    if (holdExpires === null) return;
    const tick = () => {
      const left = Math.max(0, Math.floor((holdExpires - Date.now()) / 1000));
      setHoldLeft(left);
      if (left === 0) setHoldExpires(null);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [holdExpires]);

  const groups = useMemo(() => {
    const allowed = initialLayanan
      ? categories.filter((category) => category.slug === initialLayanan)
      : categories;
    return allowed
      .map((category) => ({
        category,
        packages: packages.filter((entry) => entry.kategori === category.slug),
      }))
      .filter((group) => group.packages.length > 0);
  }, [categories, initialLayanan, packages]);

  function toggleAddon(id: string) {
    setAddonIds((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id],
    );
  }

  function goToStep(next: Step) {
    setErrors({});
    setNotice(null);
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function validateStep2(): boolean {
    if (!tanggal || !waktu) {
      setNotice("Pilih tanggal dan jam dulu.");
      return false;
    }
    if (holdLeft === 0) {
      setNotice("Penahanan slot sudah habis. Pilih jam lagi.");
      setWaktu("");
      return false;
    }
    return true;
  }

  function validateStep3(): boolean {
    const next: Record<string, string> = {};
    if (nama.trim().length < 2) next.nama = "Nama minimal 2 karakter.";
    if (!/^(\+?62|0)8[1-9][0-9]{6,11}$/.test(whatsapp.replace(/[\s-]/g, ""))) {
      next.whatsapp = "Gunakan format 08xx atau +62 8xx.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Format email tidak valid.";
    const people = Number(jumlahOrang);
    if (!Number.isInteger(people) || people < 1) next.jumlahOrang = "Minimal 1 orang.";
    else if (people > maxPeople) {
      next.jumlahOrang = `Maksimal ${maxPeople} orang.`;
    }
    if (!setuju) next.setuju = "Centang persetujuan Syarat & Ketentuan.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit() {
    setBusy(true);
    setNotice(null);
    setSuggestions([]);
    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paket: paketId,
          ruang,
          tanggal,
          waktu,
          addons: addonIds,
          nama,
          whatsapp,
          email,
          jumlahOrang: Number(jumlahOrang),
          catatan,
          kodePromo,
          sumber: inquirySource(),
          setuju: setuju ? "ya" : "tidak",
          turnstileToken,
        }),
      });

      const result = (await response.json()) as {
        ok: boolean;
        kode?: string;
        total?: number;
        dp?: number;
        message?: string;
        errors?: Record<string, string>;
        conflict?: { slots: string[] };
      };

      if (response.status === 409) {
        setNotice(result.message ?? "Slot sudah terisi.");
        setSuggestions(result.conflict?.slots ?? []);
        setWaktu("");
        resetTurnstile();
        goToStep(2);
        return;
      }

      if (!result.ok) {
        setErrors(result.errors ?? {});
        setNotice(result.message ?? "Booking gagal dibuat. Periksa isian lalu coba lagi.");
        resetTurnstile();
        return;
      }

      setConfirmation({
        kode: result.kode!,
        tanggal,
        waktu,
        ruang,
        paketId,
        total: result.total ?? total,
        dp: result.dp ?? dp,
      });
      clearBookingDraft();
      clearBookingSelection();
      setStep(5);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setNotice("Gagal terhubung. Periksa koneksi lalu coba lagi.");
      resetTurnstile();
    } finally {
      setBusy(false);
    }
  }

  if (step === 5 && confirmation) {
    return <Confirmation data={confirmation} packages={packages} payment={payment} />;
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7">
        <Stepper step={step} onBack={(next) => goToStep(next)} />

        {step === 1 ? (
          <section aria-labelledby="langkah-1" className="mt-8">
            <h2 id="langkah-1" className="font-display text-[clamp(24px,2.6vw,32px)]">
              1. Pilih layanan & paket
            </h2>

            {groups.map(({ category, packages }) => (
              <div key={category.slug} className="mt-8">
                <p className="text-[11px] uppercase tracking-[0.22em] text-(--pub-copper-700)">
                  {category.name}
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {packages.map((entry) => (
                    <li key={entry.id}>
                      <label
                        className={`flex cursor-pointer items-center justify-between gap-4 border p-4 transition-colors ${
                          paketId === entry.id
                            ? "border-(--pub-copper-600) bg-(--pub-sand-100)"
                            : "border-(--pub-sand-200) bg-white hover:border-(--pub-ink-900)"
                        }`}
                      >
                        <span className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="paket"
                            value={entry.id}
                            checked={paketId === entry.id}
                            onChange={() => {
                              setPaketId(entry.id);
                              setWaktu("");
                            }}
                            className="mt-1 size-4 accent-(--pub-copper-600)"
                          />
                          <span>
                            <span className="block text-sm font-medium text-(--pub-text-on-light)">
                              {entry.nama}
                            </span>
                            <span className="mt-0.5 block text-xs text-(--pub-text-on-light-muted)">
                              {Math.round(entry.durasiMenit / 60)} jam · {entry.fotoEdit} file edit ·{" "}
                              maks {entry.maxOrang} orang
                            </span>
                          </span>
                        </span>
                        <span className="shrink-0 text-sm tabular-nums text-(--pub-text-on-light)">
                          {formatRupiah(entry.harga)}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="mt-8">
              <p className="text-[11px] uppercase tracking-[0.22em] text-(--pub-copper-700)">
                Add-on
              </p>
              <ul className="mt-3 flex flex-col gap-2">
                {addons.map((addon) => (
                  <li key={addon.id}>
                    <label className="flex cursor-pointer items-center justify-between gap-4 border border-(--pub-sand-200) bg-white p-3.5 hover:border-(--pub-ink-900)">
                      <span className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={addonIds.includes(addon.id)}
                          onChange={() => toggleAddon(addon.id)}
                          className="mt-1 size-4 accent-(--pub-copper-600)"
                        />
                        <span>
                          <span className="block text-sm text-(--pub-text-on-light)">
                            {addon.nama}
                          </span>
                          <span className="mt-0.5 block text-xs text-(--pub-text-on-light-muted)">
                            {addon.keterangan}
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 text-sm tabular-nums text-(--pub-text-on-light)">
                        {formatRupiah(addon.harga)}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!paketId}
                onClick={() => goToStep(2)}
                className="inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-copper-600) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-(--pub-copper-700) disabled:opacity-50"
              >
                Lanjut ke jadwal
                <ArrowRight className="size-4" />
              </button>
            </div>
          </section>
        ) : null}

        {step === 2 ? (
          <section aria-labelledby="langkah-2" className="mt-8">
            <h2 id="langkah-2" className="font-display text-[clamp(24px,2.6vw,32px)]">
              2. Pilih tanggal & jam
            </h2>
            <p className="mt-2 text-sm text-(--pub-text-on-light-muted)">
              Durasi paket {pkg?.nama}: {Math.round((pkg?.durasiMenit ?? 0) / 60)} jam. Slot yang
              kamu pilih ditahan {holdMinutes} menit.
            </p>

            {notice ? (
              <div role="alert" className="mt-4 border-l-2 border-(--pub-warning) bg-(--pub-sand-100) px-4 py-3 text-sm">
                <p>{notice}</p>
                {suggestions.length > 0 ? (
                  <p className="mt-2">
                    Slot terdekat yang masih kosong:{" "}
                    {suggestions.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          setWaktu(slot);
                          setHoldExpires(Date.now() + holdMinutes * 60_000);
                          setNotice(null);
                          setSuggestions([]);
                        }}
                        className="mr-2 mt-1 rounded-[2px] border border-(--pub-ink-900) px-2 py-1 text-xs tabular-nums hover:bg-(--pub-ink-900) hover:text-white"
                      >
                        {slot}
                      </button>
                    ))}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="mt-6">
              <CalendarSlotPicker
                paketId={paketId}
                tanggal={tanggal}
                waktu={waktu}
                ruang={ruang}
                closedWeekdays={closedWeekdays}
                holdMinutes={holdMinutes}
                onChange={(next) => {
                  if (next.tanggal !== undefined) setTanggal(next.tanggal);
                  if (next.waktu !== undefined) setWaktu(next.waktu);
                  if (next.ruang !== undefined) setRuang(next.ruang);
                }}
                onHoldChange={setHoldExpires}
              />
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="inline-flex h-12 items-center rounded-[2px] border border-(--pub-ink-900) px-6 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) hover:bg-(--pub-ink-900) hover:text-white"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => validateStep2() && goToStep(3)}
                className="inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-copper-600) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-(--pub-copper-700)"
              >
                Lanjut ke data
                <ArrowRight className="size-4" />
              </button>
            </div>
          </section>
        ) : null}

        {step === 3 ? (
          <section aria-labelledby="langkah-3" className="mt-8">
            <h2 id="langkah-3" className="font-display text-[clamp(24px,2.6vw,32px)]">
              3. Data diri
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label="Nama lengkap" id="bk-nama" error={errors.nama}>
                <input
                  id="bk-nama"
                  value={nama}
                  onChange={(event) => setNama(event.target.value)}
                  autoComplete="name"
                  className={FIELD}
                  aria-invalid={errors.nama ? true : undefined}
                />
              </Field>
              <Field label="Nomor WhatsApp" id="bk-wa" error={errors.whatsapp}>
                <input
                  id="bk-wa"
                  type="tel"
                  inputMode="tel"
                  value={whatsapp}
                  onChange={(event) => setWhatsapp(event.target.value)}
                  placeholder="08xx atau +62 8xx"
                  autoComplete="tel"
                  className={FIELD}
                  aria-invalid={errors.whatsapp ? true : undefined}
                />
              </Field>
              <Field label="Email" id="bk-email" error={errors.email}>
                <input
                  id="bk-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  className={FIELD}
                  aria-invalid={errors.email ? true : undefined}
                />
              </Field>
              <Field label="Jumlah orang" id="bk-people" error={errors.jumlahOrang}>
                <input
                  id="bk-people"
                  type="number"
                  min={1}
                  max={maxPeople}
                  value={jumlahOrang}
                  onChange={(event) => setJumlahOrang(event.target.value)}
                  className={FIELD}
                  aria-invalid={errors.jumlahOrang ? true : undefined}
                />
              </Field>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <label htmlFor="bk-catatan" className="text-[11px] font-medium uppercase tracking-[0.1em]">
                Tema / catatan
              </label>
              <textarea
                id="bk-catatan"
                rows={3}
                value={catatan}
                onChange={(event) => setCatatan(event.target.value)}
                placeholder="Konsep, referensi, atau kebutuhan khusus"
                className={`${FIELD} h-auto min-h-[96px] py-3`}
              />
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:max-w-xs">
              <label htmlFor="bk-promo" className="text-[11px] font-medium uppercase tracking-[0.1em]">
                Kode promo (opsional)
              </label>
              <input
                id="bk-promo"
                value={kodePromo}
                onChange={(event) => setKodePromo(event.target.value)}
                className={FIELD}
              />
            </div>

            <div className="mt-6">
              <label className="flex gap-3 text-sm leading-[1.6] text-(--pub-text-on-light-muted)">
                <input
                  type="checkbox"
                  checked={setuju}
                  onChange={(event) => setSetuju(event.target.checked)}
                  className="mt-1 size-4 accent-(--pub-copper-600)"
                  aria-invalid={errors.setuju ? true : undefined}
                />
                <span>
                  Saya sudah membaca dan setuju dengan{" "}
                  <a
                    href="/syarat-ketentuan"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-(--pub-copper-700) underline underline-offset-4"
                  >
                    Syarat & Ketentuan
                  </a>{" "}
                  serta{" "}
                  <a
                    href="/kebijakan-privasi"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-(--pub-copper-700) underline underline-offset-4"
                  >
                    Kebijakan Privasi
                  </a>
                  .
                </span>
              </label>
              {errors.setuju ? (
                <p className="mt-1 text-xs text-(--pub-error)">{errors.setuju}</p>
              ) : null}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="inline-flex h-12 items-center rounded-[2px] border border-(--pub-ink-900) px-6 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) hover:bg-(--pub-ink-900) hover:text-white"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => validateStep3() && goToStep(4)}
                className="inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-copper-600) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-(--pub-copper-700)"
              >
                Lanjut ke pembayaran
                <ArrowRight className="size-4" />
              </button>
            </div>
          </section>
        ) : null}

        {step === 4 ? (
          <section aria-labelledby="langkah-4" className="mt-8">
            <h2 id="langkah-4" className="font-display text-[clamp(24px,2.6vw,32px)]">
              4. Ringkasan & konfirmasi
            </h2>

            <dl className="mt-6 divide-y divide-(--pub-sand-200) border-y border-(--pub-sand-200) text-sm">
              <Row label="Paket" value={`${pkg?.nama ?? "-"}`} />
              <Row label="Tanggal" value={tanggal ? formatTanggal(tanggal) : "-"} />
              <Row label="Jam" value={waktu || "-"} />
              <Row label="Ruang" value={roomName(ruang)} />
              <Row label="Nama" value={nama} />
              <Row label="WhatsApp" value={whatsapp} />
              {selectedAddons.length > 0 ? (
                <Row label="Add-on" value={selectedAddons.map((addon) => addon.nama).join(", ")} />
              ) : null}
            </dl>

            {holdLeft === 0 ? (
              <div role="alert" className="mt-6 border-l-2 border-(--pub-error) bg-(--pub-error-bg) px-4 py-3 text-sm">
                Penahanan slot sudah habis.{" "}
                <button type="button" onClick={() => goToStep(2)} className="underline underline-offset-4">
                  Pilih jam lagi
                </button>
                .
              </div>
            ) : null}

            {notice ? (
              <p role="alert" className="mt-4 text-sm text-(--pub-error)">
                {notice}
              </p>
            ) : null}

            <div className="mt-4">
              <Turnstile key={turnstileAttempt} onToken={setTurnstileToken} />
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => goToStep(3)}
                className="inline-flex h-12 items-center rounded-[2px] border border-(--pub-ink-900) px-6 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) hover:bg-(--pub-ink-900) hover:text-white"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={busy || holdLeft === 0}
                className="inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-copper-600) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-(--pub-copper-700) disabled:opacity-50"
              >
                <Lock className="size-4" />
                {busy ? "Membuat booking…" : "Buat Booking"}
              </button>
            </div>
          </section>
        ) : null}
      </div>

      <aside className="lg:col-span-5">
        <BookingSummary
          pkg={pkg}
          addons={selectedAddons}
          total={total}
          dp={dp}
          dpPercent={dpPercent}
          tanggal={tanggal}
          waktu={waktu}
          ruang={ruang}
          holdLeft={holdLeft}
          step={step}
        />
      </aside>
    </div>
  );
}

function Stepper({ step, onBack }: { step: Step; onBack: (next: Step) => void }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-3 gap-y-2" aria-label="Langkah pemesanan">
      {STEPS.map((label, index) => {
        const number = index + 1;
        const done = number < step;
        const active = number === step;
        return (
          <li key={label} className="flex items-center gap-3">
            {index > 0 ? (
              <span aria-hidden="true" className="h-px w-5 bg-(--pub-sand-200)" />
            ) : null}
            <button
              type="button"
              onClick={() => done && number < 5 && onBack(number as Step)}
              disabled={!done || number === 5}
              aria-current={active ? "step" : undefined}
              className={`flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] ${
                active
                  ? "text-(--pub-ink-900)"
                  : done
                    ? "text-(--pub-copper-700) hover:underline hover:underline-offset-4"
                    : "text-(--pub-text-on-light-muted)/60"
              }`}
            >
              <span
                className={`grid size-7 place-items-center rounded-full text-xs tabular-nums ${
                  active
                    ? "bg-(--pub-ink-900) text-white"
                    : done
                      ? "bg-(--pub-copper-600) text-white"
                      : "border border-(--pub-border-strong)"
                }`}
              >
                {done ? <Check className="size-3.5" /> : number}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[11px] font-medium uppercase tracking-[0.1em]">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-(--pub-error)">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-(--pub-text-on-light-muted)">{label}</dt>
      <dd className="text-right text-(--pub-text-on-light)">{value}</dd>
    </div>
  );
}

function BookingSummary({
  pkg,
  addons,
  total,
  dp,
  dpPercent,
  tanggal,
  waktu,
  ruang,
  holdLeft,
  step,
}: {
  pkg: Package | undefined;
  addons: { id: string; nama: string; harga: number }[];
  total: number;
  dp: number;
  dpPercent: number;
  tanggal: string;
  waktu: string;
  ruang: string;
  holdLeft: number;
  step: Step;
}) {
  return (
    <div className="lg:sticky lg:top-24">
      <div className="border border-(--pub-sand-200) bg-(--pub-sand-100) p-6">
        <h2 className="font-display text-xl">Ringkasan</h2>
        {!pkg ? (
          <p className="mt-4 text-sm text-(--pub-text-on-light-muted)">
            Pilih paket untuk melihat rincian harga.
          </p>
        ) : (
          <>
            <p className="mt-4 text-sm font-medium text-(--pub-text-on-light)">{pkg.nama}</p>
            <p className="text-xs text-(--pub-text-on-light-muted)">
              {tanggal ? formatTanggal(tanggal) : "Tanggal belum dipilih"}
              {waktu ? ` · ${waktu}` : ""}
            </p>
            <p className="mt-1 text-xs text-(--pub-text-on-light-muted)">Ruang: {roomName(ruang)}</p>

            <dl className="mt-5 border-t border-(--pub-sand-200) pt-4 text-sm">
              <div className="flex justify-between gap-4 py-1">
                <dt className="text-(--pub-text-on-light-muted)">Paket</dt>
                <dd className="tabular-nums">{formatRupiah(pkg.harga)}</dd>
              </div>
              {addons.map((addon) => (
                <div key={addon.id} className="flex justify-between gap-4 py-1">
                  <dt className="text-(--pub-text-on-light-muted)">{addon.nama}</dt>
                  <dd className="tabular-nums">{formatRupiah(addon.harga)}</dd>
                </div>
              ))}
              <div className="mt-2 flex justify-between gap-4 border-t border-(--pub-sand-200) pt-2 text-base font-medium">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatRupiah(total)}</dd>
              </div>
              <div className="mt-3 flex justify-between gap-4 border-t-2 border-(--pub-copper-500) pt-3">
                <dt className="text-(--pub-text-on-light)">
                  DP {dpPercent}%
                </dt>
                <dd className="font-semibold tabular-nums text-(--pub-text-on-light)">
                  {formatRupiah(dp)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 pt-1 text-xs text-(--pub-text-on-light-muted)">
                <dt>Sisa saat sesi</dt>
                <dd className="tabular-nums">{formatRupiah(total - dp)}</dd>
              </div>
            </dl>
          </>
        )}

        {holdLeft > 0 && step >= 2 ? (
          <p className="mt-4 text-xs text-(--pub-copper-700)">
            Slot ditahan{" "}
            <span className="tabular-nums">
              {String(Math.floor(holdLeft / 60)).padStart(2, "0")}:
              {String(holdLeft % 60).padStart(2, "0")}
            </span>
          </p>
        ) : null}

        <div className="mt-6 flex items-center gap-2 text-xs text-(--pub-text-on-light-muted)">
          <Shield className="size-4 shrink-0" aria-hidden="true" />
          Data hanya dipakai untuk memproses booking ini.
        </div>
      </div>
    </div>
  );
}

function Confirmation({
  data,
  packages,
  payment,
}: {
  data: Confirmation;
  packages: Package[];
  payment: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    instructions: string;
  };
}) {
  const pkg = packages.find((entry) => entry.id === data.paketId);
  const summary = `Booking ${data.kode} — ${pkg?.nama ?? ""} pada ${formatTanggal(data.tanggal)} pukul ${data.waktu} di ${roomName(data.ruang)}. DP ${formatRupiah(data.dp)}.`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lenscraft//Booking//ID",
    "BEGIN:VEVENT",
    `UID:${data.kode}@lenscraft`,
    `DTSTART;TZID=Asia/Jakarta:${data.tanggal.replace(/-/g, "")}T${data.waktu.replace(":", "")}00`,
    `SUMMARY:Sesi foto — ${pkg?.nama ?? ""}`,
    `LOCATION:Lenscraft Photography, ${roomName(data.ruang)}`,
    `DESCRIPTION:Booking ${data.kode}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return (
    <div className="mx-auto max-w-[720px]">
      <div className="border border-(--pub-sand-200) bg-white p-8">
        <span className="grid size-14 place-items-center rounded-full bg-(--pub-sand-100) text-(--pub-ink-900)">
          <Check className="size-7" />
        </span>
        <h2 className="mt-5 font-display text-[clamp(26px,3vw,36px)] leading-[1.15]">
          Booking diterima — menunggu verifikasi DP
        </h2>
        <p className="mt-2 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
          Transfer DP secara manual, lalu kirim buktinya lewat WhatsApp. Admin memverifikasi
          pembayaran dan mengonfirmasi tanggal sesi. Slot dilepas otomatis setelah 24 jam.
        </p>

        <p className="mt-6 font-mono text-2xl tracking-tight text-(--pub-ink-900)">{data.kode}</p>

        <dl className="mt-6 divide-y divide-(--pub-sand-200) border-y border-(--pub-sand-200) text-sm">
          <Row label="Paket" value={pkg?.nama ?? "-"} />
          <Row label="Tanggal" value={formatTanggal(data.tanggal)} />
          <Row label="Jam" value={data.waktu} />
          <Row label="Ruang" value={roomName(data.ruang)} />
          <Row label="Total" value={formatRupiah(data.total)} />
          <Row label="DP" value={formatRupiah(data.dp)} />
        </dl>

        <div className="mt-6 border-l-2 border-(--pub-copper-500) bg-(--pub-sand-100) px-4 py-4 text-sm">
          <p className="font-medium text-(--pub-text-on-light)">Cara membayar DP</p>
          {payment.bankName || payment.accountNumber ? (
            <dl className="mt-3 space-y-1 text-(--pub-text-on-light-muted)">
              {payment.bankName ? (
                <div className="flex flex-wrap gap-x-2">
                  <dt>Bank</dt>
                  <dd className="font-medium text-(--pub-text-on-light)">{payment.bankName}</dd>
                </div>
              ) : null}
              {payment.accountNumber ? (
                <div className="flex flex-wrap gap-x-2">
                  <dt>Nomor rekening</dt>
                  <dd className="font-mono font-medium text-(--pub-text-on-light)">{payment.accountNumber}</dd>
                </div>
              ) : null}
              {payment.accountHolder ? (
                <div className="flex flex-wrap gap-x-2">
                  <dt>Atas nama</dt>
                  <dd className="font-medium text-(--pub-text-on-light)">{payment.accountHolder}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
          {payment.instructions ? (
            <p className="mt-3 whitespace-pre-line text-(--pub-text-on-light-muted)">{payment.instructions}</p>
          ) : null}
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-(--pub-text-on-light-muted)">
            {payment.bankName || payment.accountNumber ? null : (
              <li>Hubungi admin lewat WhatsApp di bawah untuk mendapat nomor rekening studio.</li>
            )}
            <li>
              Transfer DP <strong className="font-medium text-(--pub-text-on-light)">{formatRupiah(data.dp)}</strong>{" "}
              sesuai instruksi admin.
            </li>
            <li>Simpan foto atau tangkapan layar bukti transfer.</li>
            <li>Kirim bukti itu lewat chat yang sama, sertakan kode booking.</li>
          </ol>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`}
            download={`${data.kode}.ics`}
            className="inline-flex h-11 items-center rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) hover:bg-(--pub-ink-900) hover:text-white"
          >
            Tambah ke kalender
          </a>
          <a
            href={`/booking/reschedule?kode=${data.kode}`}
            className="inline-flex h-11 items-center rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) hover:bg-(--pub-ink-900) hover:text-white"
          >
            Jadwal ulang
          </a>
          <a
            href={whatsappLink(`${summary} Mohon info nomor rekening dan verifikasi bukti transfernya.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-[2px] bg-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-white hover:bg-(--pub-ink-950)"
          >
            Kirim bukti via WhatsApp
          </a>
        </div>
      </div>

      <p className="mt-6 flex items-start gap-2 text-sm text-(--pub-text-on-light-muted)">
        <Search className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        Simpan kode booking-mu. Untuk perubahan atau pertanyaan, kirim kode ini lewat WhatsApp admin.
      </p>
    </div>
  );
}
