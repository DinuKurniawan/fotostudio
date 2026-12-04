"use client";

import Link from "next/link";
import { useActionState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/overlay";
import { deleteBooking, updateBooking } from "@/lib/dashboard/actions";
import { ROOMS } from "@/lib/booking";

type Booking = {
  kode: string;
  nama: string;
  email: string;
  whatsapp: string;
  paketNama: string;
  kategori: string;
  tanggal: string;
  waktu: string;
  ruang: string;
  jumlahOrang: number;
  total: number;
  catatan: string;
  status: string;
};

type Result = { ok?: boolean; error?: string };

export function EditBookingForm({
  booking,
  packages,
  deletable,
}: {
  booking: Booking;
  packages: { id: string; nama: string; kategori: string; harga: number }[];
  deletable: boolean;
}) {
  const router = useRouter();
  const { show } = useToast();
  const [deleting, startDelete] = useTransition();

  const [state, action, pending] = useActionState<Result, FormData>(async (_prev, formData) => {
    try {
      await updateBooking(formData);
      return { ok: true };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Gagal menyimpan booking" };
    }
  }, {});

  useEffect(() => {
    if (!state.ok) return;
    show("success", `Booking ${booking.kode} diperbarui`);
    router.push(`/dashboard/bookings/${booking.kode}`);
  }, [state.ok, booking.kode, router, show]);

  const remove = () => {
    if (!window.confirm(`Hapus ${booking.kode} permanen? Tindakan ini tidak bisa dibatalkan.`)) return;
    startDelete(async () => {
      const formData = new FormData();
      formData.set("kode", booking.kode);
      try {
        await deleteBooking(formData);
        show("success", `Booking ${booking.kode} dihapus`);
        router.push("/dashboard/bookings");
      } catch (error) {
        show("danger", error instanceof Error ? error.message : "Gagal menghapus booking");
      }
    });
  };

  const scheduleLocked = !["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(booking.status);

  return (
    <form action={action} className="grid gap-5 xl:grid-cols-12">
      <input type="hidden" name="kode" value={booking.kode} />

      <div className="flex flex-col gap-5 xl:col-span-8">
        <Card title="Data klien">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama" name="nama" defaultValue={booking.nama} required />
            <Field label="Email" name="email" type="email" defaultValue={booking.email} required />
            <Field label="WhatsApp" name="whatsapp" defaultValue={booking.whatsapp} required />
          </div>
        </Card>

        <Card
          title="Sesi"
          subtitle={scheduleLocked ? "Jadwal terkunci untuk status booking ini; data lain tetap bisa dikoreksi." : undefined}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[13px] font-medium text-(--dash-text-secondary)">Paket</span>
              <select
                name="paketNama"
                defaultValue={booking.paketNama}
                required
                className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
              >
                {packages.some((pkg) => pkg.nama === booking.paketNama) ? null : (
                  <option value={booking.paketNama}>{booking.paketNama}</option>
                )}
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.nama}>
                    {pkg.nama} — Rp {new Intl.NumberFormat("id-ID").format(pkg.harga)}
                  </option>
                ))}
              </select>
            </label>
            <Field label="Kategori" name="kategori" defaultValue={booking.kategori} />
            <Field label="Tanggal" name="tanggal" type="date" defaultValue={booking.tanggal} required />
            <Field label="Jam" name="waktu" type="time" defaultValue={booking.waktu} />
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-(--dash-text-secondary)">Ruang</span>
              <select
                name="ruang"
                defaultValue={booking.ruang}
                className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink) disabled:opacity-60"
              >
                {ROOMS.map((room) => (
                  <option key={room.id} value={room.id}>{room.nama}</option>
                ))}
              </select>
            </label>
            <Field label="Jumlah orang" name="jumlahOrang" type="number" defaultValue={String(booking.jumlahOrang)} min={1} max={20} />
            <Field label="Total (Rp)" name="total" type="number" defaultValue={String(booking.total)} required min={0} className="sm:col-span-2" />
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[13px] font-medium text-(--dash-text-secondary)">Catatan internal</span>
              <textarea
                name="catatan"
                rows={3}
                defaultValue={booking.catatan}
                className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
              />
            </label>
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-5 xl:col-span-4">
        <Card title="Simpan">
          {state.error ? (
            <p role="alert" className="mb-4 rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
              {state.error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="h-12 w-full rounded-(--dash-radius-btn) bg-(--dash-ink) text-[14px] font-medium text-(--dash-surface) disabled:opacity-50"
          >
            {pending ? "Menyimpan…" : "Simpan perubahan"}
          </button>
          <Link
            href={`/dashboard/bookings/${booking.kode}`}
            className="mt-2 inline-flex h-10 w-full items-center justify-center rounded-(--dash-radius-pill) text-[13px] font-medium text-(--dash-text-secondary) hover:text-(--dash-ink)"
          >
            Batal
          </Link>
        </Card>

        <Card title="Zona bahaya">
          {deletable ? (
            <>
              <p className="text-[13px] leading-5 text-(--dash-text-secondary)">
                Booking ini belum punya invoice maupun pembayaran, jadi bisa dihapus permanen.
              </p>
              <button
                type="button"
                onClick={remove}
                disabled={deleting}
                className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-(--dash-radius-pill) bg-(--dash-danger-bg) text-[13px] font-medium text-(--dash-danger-text) hover:opacity-90 disabled:opacity-50"
              >
                {deleting ? "Menghapus…" : "Hapus booking"}
              </button>
            </>
          ) : (
            <p className="text-[13px] leading-5 text-(--dash-text-secondary)">
              Booking dengan invoice atau pembayaran tidak bisa dihapus. Gunakan tombol status di halaman detail
              untuk membatalkan atau refund agar riwayat keuangan tetap tersimpan.
            </p>
          )}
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
      <input
        name={name}
        type={type}
        className="tabular h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink) disabled:opacity-60"
        {...rest}
      />
    </label>
  );
}
