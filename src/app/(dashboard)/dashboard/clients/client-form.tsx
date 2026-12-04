"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/overlay";
import { createClient, updateClient } from "@/lib/dashboard/actions";

type Client = {
  id: string;
  nama: string;
  email: string;
  whatsapp: string;
  alamat: string | null;
  catatan: string | null;
  tags: string[];
};

type Result = { ok?: boolean; error?: string; id?: string };

/** One form for both create and edit; the presence of `client` picks the action. */
export function ClientForm({ client }: { client?: Client }) {
  const router = useRouter();
  const { show } = useToast();
  const [values, setValues] = useState(() => ({
    nama: client?.nama ?? "",
    email: client?.email ?? "",
    whatsapp: client?.whatsapp ?? "",
    alamat: client?.alamat ?? "",
    catatan: client?.catatan ?? "",
    tags: client?.tags.join(", ") ?? "",
  }));

  const fill = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = event.target;
    if (target.name in values) {
      setValues((current) => ({ ...current, [target.name]: target.value }));
    }
  };

  const [state, action, pending] = useActionState<Result, FormData>(async (_prev, formData) => {
    try {
      const id = client ? await updateClient(formData) : await createClient(formData);
      return { ok: true, id };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Gagal menyimpan klien" };
    }
  }, {});

  useEffect(() => {
    if (!state.ok) return;
    const id = state.id;
    show("success", client ? `Data ${client.nama} diperbarui` : "Klien baru ditambahkan");
    router.push(id ? `/dashboard/clients/${id}` : "/dashboard/clients");
    router.refresh();
  }, [state.ok, state.id, client, router, show]);

  return (
    <form action={action} className="grid gap-5 xl:grid-cols-12">
      {client ? <input type="hidden" name="id" value={client.id} /> : null}

      <div className="flex flex-col gap-5 xl:col-span-8">
        <Card title="Kontak">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama" name="nama" value={values.nama} onChange={fill} minLength={2} maxLength={80} required />
            <Field label="Email" name="email" type="email" value={values.email} onChange={fill} maxLength={160} required />
            <Field label="WhatsApp" name="whatsapp" value={values.whatsapp} onChange={fill} placeholder="08xx" required />
            <Field label="Alamat" name="alamat" value={values.alamat} onChange={fill} maxLength={200} />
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
                value={values.catatan}
                onChange={fill}
                className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
              />
            </label>
            <Field
              label="Tag"
              name="tags"
              value={values.tags}
              onChange={fill}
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
            {pending ? "Menyimpan…" : client ? "Simpan perubahan" : "Tambah klien"}
          </button>
          <Link
            href={client ? `/dashboard/clients/${client.id}` : "/dashboard/clients"}
            className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-(--dash-radius-pill) text-[13px] font-medium text-(--dash-text-secondary) hover:text-(--dash-ink)"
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
