"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deletePost, savePost } from "@/lib/dashboard/actions";
import { Badge, Card } from "@/components/dashboard/ui";
import { Modal, toast } from "@/components/dashboard/overlay";
import { CONTENT_STATUS, formatDate } from "@/lib/dashboard/format";
import {
  AddButton,
  Field,
  ImageField,
  RowActions,
  SaveBar,
  errorText,
  inputClass,
  moveItem,
  secondaryButton,
  textareaClass,
} from "@/components/dashboard/content-ui";

export type PostRecord = {
  id: string;
  judul: string;
  slug: string;
  kategori: string;
  ringkas: string;
  isi: { tipe: "p" | "h2" | "callout"; teks: string }[];
  sampul: string;
  sampulAlt: string;
  seoTitle: string;
  seoDescription: string;
  seoImage: string;
  status: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
  publishedAt: string;
};

function emptyPost(): PostRecord {
  return {
    id: "",
    judul: "",
    slug: "",
    kategori: "",
    ringkas: "",
    isi: [{ tipe: "p", teks: "" }],
    sampul: "",
    sampulAlt: "",
    seoTitle: "",
    seoDescription: "",
    seoImage: "",
    status: "DRAFT",
    publishedAt: "",
  };
}

function toRecord(row: PostRow): PostRecord {
  return {
    id: row.id,
    judul: row.judul,
    slug: row.slug,
    kategori: row.kategori,
    ringkas: row.ringkas,
    isi: Array.isArray(row.isi) ? (row.isi as PostRecord["isi"]) : [],
    sampul: row.sampul,
    sampulAlt: row.sampulAlt,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    seoImage: row.seoImage,
    status: row.status as PostRecord["status"],
    publishedAt: row.publishedAt ? new Date(row.publishedAt).toISOString().slice(0, 16) : "",
  };
}

export type PostRow = {
  id: string;
  judul: string;
  slug: string;
  kategori: string;
  ringkas: string;
  isi: unknown;
  sampul: string;
  sampulAlt: string;
  seoTitle: string;
  seoDescription: string;
  seoImage: string;
  status: string;
  publishedAt: string | null;
  updatedAt: string;
};

export function BlogManager({
  posts,
  canEdit,
  openNew = false,
}: {
  posts: PostRow[];
  canEdit: boolean;
  openNew?: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<PostRecord | null>(() => (openNew && canEdit ? emptyPost() : null));
  const [deleting, setDeleting] = useState<PostRow | null>(null);
  const [pending, start] = useTransition();

  function save() {
    if (!editing) return;
    start(async () => {
      const formData = new FormData();
      formData.set("payload", JSON.stringify(editing));
      try {
        const result = await savePost(formData);
        toast("success", editing.id ? "Artikel diperbarui" : `Artikel dibuat: /blog/${result.slug}`);
        setEditing(null);
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menyimpan artikel"));
      }
    });
  }

  function remove() {
    if (!deleting) return;
    start(async () => {
      const formData = new FormData();
      formData.set("id", deleting.id);
      try {
        await deletePost(formData);
        toast("success", "Artikel dihapus");
        setDeleting(null);
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menghapus artikel"));
      }
    });
  }

  function patch(update: (draft: PostRecord) => PostRecord) {
    setEditing((current) => (current ? update(structuredClone(current)) : current));
  }

  return (
    <div className="flex flex-col gap-5">
      <Card
        title="Artikel"
        subtitle="Artikel yang terbit tampil di /blog dan halaman detailnya."
        action={
          <AddButton
            label="Artikel baru"
            disabled={!canEdit}
            onClick={() => setEditing(emptyPost())}
          />
        }
      >
        {posts.length === 0 ? (
          <p className="text-[13px] text-(--dash-text-secondary)">Belum ada artikel.</p>
        ) : (
          <ul className="divide-y divide-(--dash-border)">
            {posts.map((post) => {
              const status = CONTENT_STATUS[post.status as keyof typeof CONTENT_STATUS] ?? CONTENT_STATUS.DRAFT;
              return (
                <li key={post.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium text-(--dash-ink)">{post.judul}</span>
                    <span className="block text-[12px] text-(--dash-text-secondary)">
                      {post.kategori} &middot; {formatDate(post.updatedAt)}
                    </span>
                  </span>
                  <Badge tone={status.tone}>{status.label}</Badge>
                  {canEdit ? (
                    <div className="flex items-center gap-2">
                      <button type="button" className={secondaryButton} onClick={() => setEditing(toRecord(post))}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="h-11 rounded-(--dash-radius-pill) px-4 text-[14px] font-medium text-(--dash-danger-text)"
                        onClick={() => setDeleting(post)}
                      >
                        Hapus
                      </button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {editing ? (
        <Card
          title={editing.id ? "Edit artikel" : "Artikel baru"}
          subtitle="Blok isi: paragraf, subjudul, atau catatan. Sampul opsional tetapi disarankan."
        >
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Judul">
              <input className={inputClass} value={editing.judul} onChange={(event) => patch((draft) => ({ ...draft, judul: event.target.value }))} />
            </Field>
            <Field label="Kategori" hint="Contoh: Tips, Behind the Scene, Wedding.">
              <input className={inputClass} value={editing.kategori} onChange={(event) => patch((draft) => ({ ...draft, kategori: event.target.value }))} />
            </Field>
          </div>

          <Field label="Slug URL" className="mt-3" hint="Kosongkan untuk dibuat otomatis dari judul.">
            <input className={inputClass} value={editing.slug} onChange={(event) => patch((draft) => ({ ...draft, slug: event.target.value }))} />
          </Field>

          <Field label="Ringkasan" className="mt-3">
            <textarea className={textareaClass} value={editing.ringkas} onChange={(event) => patch((draft) => ({ ...draft, ringkas: event.target.value }))} />
          </Field>

          <div className="mt-4">
            <ImageField
              value={editing.sampul}
              alt={editing.sampulAlt || editing.judul}
              onChange={(src) => patch((draft) => ({ ...draft, sampul: src }))}
              label="Sampul"
            />
            <Field label="Alt sampul" className="mt-3">
              <input className={inputClass} value={editing.sampulAlt} onChange={(event) => patch((draft) => ({ ...draft, sampulAlt: event.target.value }))} />
            </Field>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Field label="Status">
              <select
                className={inputClass}
                value={editing.status}
                onChange={(event) => patch((draft) => ({ ...draft, status: event.target.value as PostRecord["status"] }))}
              >
                <option value="DRAFT">Draf</option>
                <option value="PUBLISHED">Terbit</option>
                <option value="SCHEDULED">Terjadwal</option>
                <option value="ARCHIVED">Arsip</option>
              </select>
            </Field>
            <Field label="Tanggal terbit" hint="Wajib untuk status Terbit atau Terjadwal.">
              <input
                type="datetime-local"
                className={inputClass}
                value={editing.publishedAt}
                onChange={(event) => patch((draft) => ({ ...draft, publishedAt: event.target.value }))}
              />
            </Field>
          </div>

          <div className="mt-5 rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
            <p className="text-[13px] font-semibold text-(--dash-ink)">SEO &amp; berbagi</p>
            <p className="mt-1 text-[12px] leading-5 text-(--dash-text-tertiary)">
              Opsional. Kosongkan untuk memakai judul, ringkasan, dan sampul artikel.
            </p>
            <Field label="Meta title" className="mt-3" hint="Tampil di tab browser dan hasil pencarian. Ideal ≤60 karakter.">
              <input
                maxLength={70}
                className={inputClass}
                value={editing.seoTitle}
                onChange={(event) => patch((draft) => ({ ...draft, seoTitle: event.target.value }))}
              />
            </Field>
            <Field label="Meta description" className="mt-3" hint="Deskripsi di hasil pencarian. Ideal ≤160 karakter.">
              <textarea
                maxLength={200}
                className={textareaClass}
                value={editing.seoDescription}
                onChange={(event) => patch((draft) => ({ ...draft, seoDescription: event.target.value }))}
              />
            </Field>
            <div className="mt-4">
              <ImageField
                label="Gambar berbagi"
                hint="Kartu Open Graph. Kosongkan untuk memakai sampul artikel."
                value={editing.seoImage}
                alt={editing.seoTitle || editing.judul}
                onChange={(src) => patch((draft) => ({ ...draft, seoImage: src }))}
              />
            </div>
          </div>

          <div className="mt-4 rounded-(--dash-radius-inner) border border-(--dash-border) bg-(--dash-surface-muted) p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-(--dash-text-secondary)">Pratinjau SEO</p>
              <span className="tabular text-[11px] text-(--dash-text-tertiary)">
                {editing.seoTitle ? `Title ${editing.seoTitle.length}/60` : "Title otomatis"} ·{" "}
                {editing.seoDescription ? `Deskripsi ${editing.seoDescription.length}/160` : "Deskripsi otomatis"}
              </span>
            </div>
            <p className="mt-2 truncate text-[12px] text-(--dash-text-tertiary)">
              /blog/{editing.slug || "judul-otomatis"}
            </p>
            <p className="mt-2 text-[17px] font-medium leading-6 text-(--dash-ink)">
              {editing.seoTitle.trim() || editing.judul || "Judul artikel belum diisi"}
            </p>
            <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-(--dash-text-secondary)">
              {editing.seoDescription.trim() || editing.ringkas || "Ringkasan akan dipakai sebagai meta description."}
            </p>
            {(editing.seoTitle.trim() || editing.judul).length > 60 ? (
              <p className="mt-2 text-[12px] text-(--dash-danger-text)">
                Judul yang tampil melebihi 60 karakter dan bisa terpotong di hasil pencarian.
              </p>
            ) : null}
            {(editing.seoDescription.trim() || editing.ringkas).length > 160 ? (
              <p className="mt-1 text-[12px] text-(--dash-danger-text)">
                Deskripsi yang tampil melebihi 160 karakter dan bisa terpotong sebagai meta description.
              </p>
            ) : null}
            {!editing.seoImage && !editing.sampul ? (
              <p className="mt-1 text-[12px] text-(--dash-text-tertiary)">
                Sampul kosong: kartu sosial memakai gambar bawaan situs.
              </p>
            ) : null}
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-(--dash-text-secondary)">Isi artikel</p>
              <AddButton
                label="Tambah blok"
                disabled={!canEdit || editing.isi.length >= 200}
                onClick={() => patch((draft) => ({ ...draft, isi: [...draft.isi, { tipe: "p", teks: "" }] }))}
              />
            </div>
            <ul className="mt-3 flex flex-col gap-2">
              {editing.isi.map((block, index) => (
                <li key={index} className="flex items-start gap-2 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3">
                  <select
                    className={`${inputClass} w-[110px] shrink-0`}
                    value={block.tipe}
                    aria-label={`Jenis blok ${index + 1}`}
                    onChange={(event) =>
                      patch((draft) => {
                        draft.isi[index].tipe = event.target.value as PostRecord["isi"][number]["tipe"];
                        return draft;
                      })
                    }
                  >
                    <option value="p">Paragraf</option>
                    <option value="h2">Subjudul</option>
                    <option value="callout">Catatan</option>
                  </select>
                  <textarea
                    className={`${textareaClass} min-h-20`}
                    value={block.teks}
                    aria-label={`Teks blok ${index + 1}`}
                    onChange={(event) =>
                      patch((draft) => {
                        draft.isi[index].teks = event.target.value;
                        return draft;
                      })
                    }
                  />
                  <RowActions
                    label={`blok ${index + 1}`}
                    disabled={!canEdit}
                    onUp={index > 0 ? () => patch((draft) => ({ ...draft, isi: moveItem(draft.isi, index, -1) })) : undefined}
                    onDown={index < editing.isi.length - 1 ? () => patch((draft) => ({ ...draft, isi: moveItem(draft.isi, index, 1) })) : undefined}
                    onDelete={editing.isi.length > 1 ? () => patch((draft) => ({ ...draft, isi: draft.isi.filter((_, i) => i !== index) })) : undefined}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <SaveBar pending={pending} canEdit={canEdit} label="Simpan artikel" onSave={save} />
            <button type="button" className={secondaryButton} onClick={() => setEditing(null)} disabled={pending}>
              Tutup editor
            </button>
          </div>
        </Card>
      ) : null}

      <Modal open={Boolean(deleting)} onClose={() => (pending ? null : setDeleting(null))} title="Hapus artikel?" danger>
        <p>
          Artikel <strong className="text-(--dash-ink)">{deleting?.judul}</strong> akan dihapus permanen.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className={secondaryButton} onClick={() => setDeleting(null)} disabled={pending}>
            Batal
          </button>
          <button
            type="button"
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-50"
            onClick={remove}
            disabled={pending}
          >
            {pending ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
