"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/overlay";
import { updateClient } from "@/lib/dashboard/actions";

type Client = {
  id: string;
  nama: string;
  email: string;
  whatsapp: string;
  alamat: string | null;
  catatan: string | null;
  tags: string[];
};

type Result = { ok?: boolean; error?: string };

export function EditClientForm({ client }: { client: Client }) {
  const router = useRouter();
  const { show } = useToast();

  const [state, action, pending] = useActionState<Result, FormData>(async (_prev, formData) => {
    try {
      await updateClient(formData);
      return { ok: true };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Gagal menyimpan klien" };
    }
  }, {});

  useEffect(() => {
    if (!state.ok) return;
    show("success", `Data ${client.nama} diperbarui`);
    router.push(`/dashboard/clients/${client.id}`);
    router.refresh();
  }, [state.ok, client.id, client.nama, router, show]);

  return (
    <form action={action} className="grid gap-5 xl:grid-cols-12">
      <input type="hidden" name="id" value={client.id} />

      <div className="flex flex-col gap-5 xl:col-span-8">
        <Card title="Kontak">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama" name="nama" defaultValue={client.nama} minLength={2} maxLength={80} required />
            <Field label="Email" name="email" type="email" defaultValue={client.email} maxLength={160} required />
            <Field label="WhatsApp" name="whatsapp" defaultValue={client.whatsapp} placeholder="08xx" required />
            <Field label="Alamat" name="alamat" defaultValue={client.alamat ?? ""} maxLength={200} />
          </div>
        </Card>

        <Card title="Catatan & tag">
          <div className="grid gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-(--dash-text-secondary)">Catatan</span>
              <textarea
                name="catatan"
                rows={4}
                maxLength={1_000}
                defaultValue={client.catatan ?? ""}
                className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
              />
            </label>
            <Field
              label="Tag"
              name="tags"
              defaultValue={client.tags.join(", ")}
              maxLength={400}
              placeholder="repeat, keluarga, korporat"
            />
            <p className="text-[12px] text-(--dash-text-tertiary)">
              Pisahkan dengan koma, maksimal 12 tag.
            </p>
          </div>
        </Card>
      </div>

      <div className="xl:col-span-4">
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
            href={`/dashboard/clients/${client.id}`}
            className="mt-2 inline-flex h-10 w-full items-center justify-center rounded-(--dash-radius-pill) text-[13px] font-medium text-(--dash-text-secondary) hover:text-(--dash-ink)"
          >
            Batal
          </Link>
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
        className="tabular h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
        {...rest}
      />
    </label>
  );
}
