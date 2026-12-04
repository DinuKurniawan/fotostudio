"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/overlay";
import { createManualBooking } from "@/lib/dashboard/actions";

type Client = { id: string; nama: string; email: string; whatsapp: string };
type CreateResult = { error?: string; ok?: string };

/** Manual booking form — spec §5.5. Uses the same fields as the public wizard
 *  so staff and clients describe a session the same way. */
export function NewBookingForm({
  clients,
  packages,
  dpPercent,
  defaultTanggal = "",
  defaultRuang = "studio-a",
  defaultKlien = "",
}: {
  clients: Client[];
  packages: { id: string; nama: string; kategori: string; harga: number }[];
  dpPercent: number;
  defaultTanggal?: string;
  defaultRuang?: string;
  defaultKlien?: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const { show } = useToast();
  const preselected = clients.find((client) => client.id === defaultKlien);

  const [state, action, pending] = useActionState<CreateResult, FormData>(async (_prev, formData) => {
    try {
      const kode = await createManualBooking(formData);
      return { ok: kode };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Gagal membuat booking" };
    }
  }, {});

  useEffect(() => {
    if (!state.ok) return;
    show("success", `Booking ${state.ok} dibuat`);
    router.push(`/dashboard/bookings/${state.ok}`);
  }, [state.ok, router, show]);

  return (
    <form ref={formRef} action={action} className="grid gap-5 xl:grid-cols-12">
      <div className="flex flex-col gap-5 xl:col-span-8">
        <Card title="Data klien">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama" name="nama" defaultValue={preselected?.nama ?? ""} required />
            <Field label="Email" name="email" type="email" defaultValue={preselected?.email ?? ""} required />
            <Field label="WhatsApp" name="whatsapp" defaultValue={preselected?.whatsapp ?? ""} required placeholder="08xx" />
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[13px] font-medium text-(--dash-text-secondary)">Klien tersimpan</span>
              <select
                onChange={(event) => {
                  const picked = clients.find((client) => client.id === event.target.value);
                  if (!picked || !formRef.current) return;
                  (formRef.current.elements.namedItem("nama") as HTMLInputElement).value = picked.nama;
                  (formRef.current.elements.namedItem("email") as HTMLInputElement).value = picked.email;
                  (formRef.current.elements.namedItem("whatsapp") as HTMLInputElement).value = picked.whatsapp;
                }}
                defaultValue={preselected?.id ?? ""}
                className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
              >
                <option value="">— pilih untuk mengisi otomatis —</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.nama} · {client.email}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Card>

        <Card title="Sesi">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[13px] font-medium text-(--dash-text-secondary)">Paket</span>
              <select name="paketNama" className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)" required>
                <option value="">— pilih paket —</option>
                {packages.length > 0
                  ? packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.nama}>
                        {pkg.nama} — Rp {new Intl.NumberFormat("id-ID").format(pkg.harga)}
                      </option>
                    ))
                  : null}
                <option value="Konsultasi custom">Konsultasi custom</option>
              </select>
            </label>
            <Field label="Kategori" name="kategori" defaultValue="studio" />
            <Field label="Tanggal" name="tanggal" type="date" required defaultValue={defaultTanggal} />
            <Field label="Jam" name="waktu" type="time" defaultValue="10:00" />
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-(--dash-text-secondary)">Ruang</span>
              <select name="ruang" defaultValue={defaultRuang} className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)">
                <option value="studio-a">Studio A</option>
                <option value="studio-b">Studio B</option>
                <option value="self-photo">Self-Photo Room</option>
              </select>
            </label>
            <Field label="Jumlah orang" name="jumlahOrang" type="number" defaultValue="2" min={1} max={20} />
            <Field label="Total (Rp)" name="total" type="number" required min={0} className="sm:col-span-2" />
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[13px] font-medium text-(--dash-text-secondary)">Catatan internal</span>
              <textarea name="catatan" rows={3} className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)" />
            </label>
          </div>
        </Card>
      </div>

      <div className="xl:col-span-4">
        <Card title="Simpan">
          <p className="text-[13px] leading-5 text-(--dash-text-secondary)">
            DP dihitung otomatis {dpPercent}% dari total. Booking masuk dengan status Pending dan klien dibuat bila belum ada.
          </p>
          {state.error ? (
            <p role="alert" className="mt-4 rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
              {state.error}
            </p>
          ) : null}
          <button type="submit" disabled={pending} className="mt-5 h-12 w-full rounded-(--dash-radius-btn) bg-(--dash-ink) text-[14px] font-medium text-(--dash-surface) disabled:opacity-50">
            {pending ? "Menyimpan…" : "Buat booking"}
          </button>
        </Card>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  className = "",
  ...rest
}: { label: string; name: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-[13px] font-medium text-(--dash-text-secondary)">{label}</span>
      <input name={name} type={type} className="tabular h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)" {...rest} />
    </label>
  );
}
