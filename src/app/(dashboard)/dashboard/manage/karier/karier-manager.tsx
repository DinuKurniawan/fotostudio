"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteJob, saveJob, updateApplicantStatus } from "@/lib/dashboard/actions";
import { Badge, Card } from "@/components/dashboard/ui";
import { Modal, toast } from "@/components/dashboard/overlay";
import { APPLICANT_STATUS, JOB_STATUS, formatDate } from "@/lib/dashboard/format";
import {
  AddButton,
  Field,
  SaveBar,
  errorText,
  inputClass,
  secondaryButton,
  textareaClass,
} from "@/components/dashboard/content-ui";
import { IconBriefcase, IconUsers } from "@/components/dashboard/icons";

export type JobRow = {
  id: string;
  posisi: string;
  slug: string;
  tipe: string;
  lokasi: string;
  ditutup: string;
  ringkas: string;
  deskripsi: string;
  status: string;
  applicants: number;
};

export type ApplicantRow = {
  id: string;
  nama: string;
  email: string;
  whatsapp: string;
  portofolio: string;
  pesan: string;
  cvUrl: string;
  status: string;
  createdAt: string;
  posisi: string;
};

type JobDraft = Omit<JobRow, "applicants"> & { id: string };

function emptyJob(): JobDraft {
  const inThirtyDays = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  return {
    id: "",
    posisi: "",
    slug: "",
    tipe: "Full-time",
    lokasi: "Jakarta Selatan",
    ditutup: inThirtyDays,
    ringkas: "",
    deskripsi: "",
    status: "OPEN",
  };
}

export function KarierManager({
  jobs,
  applicants,
  canEditJobs,
  canEditApplicants,
}: {
  jobs: JobRow[];
  applicants: ApplicantRow[];
  canEditJobs: boolean;
  canEditApplicants: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<JobDraft | null>(null);
  const [deleting, setDeleting] = useState<JobRow | null>(null);
  const [pending, start] = useTransition();

  function patch(update: (value: JobDraft) => JobDraft) {
    setDraft((current) => (current ? update(structuredClone(current)) : current));
  }

  function save() {
    if (!draft) return;
    start(async () => {
      const formData = new FormData();
      formData.set("payload", JSON.stringify(draft));
      try {
        await saveJob(formData);
        toast("success", draft.id ? "Lowongan diperbarui" : "Lowongan dibuat");
        setDraft(null);
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menyimpan lowongan"));
      }
    });
  }

  function remove() {
    if (!deleting) return;
    start(async () => {
      const formData = new FormData();
      formData.set("id", deleting.id);
      try {
        await deleteJob(formData);
        toast("success", "Lowongan dihapus");
        setDeleting(null);
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menghapus lowongan"));
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <Card
        title="Lowongan"
        subtitle="Lowongan berstatus Dibuka tampil di halaman Karier sampai tanggal tutup."
        action={
          <AddButton label="Lowongan baru" disabled={!canEditJobs} onClick={() => setDraft(emptyJob())} />
        }
      >
        {jobs.length === 0 ? (
          <p className="text-[13px] text-(--dash-text-secondary)">Belum ada lowongan.</p>
        ) : (
          <ul className="divide-y divide-(--dash-border)">
            {jobs.map((job) => {
              const status = JOB_STATUS[job.status as keyof typeof JOB_STATUS] ?? JOB_STATUS.DRAFT;
              return (
                <li key={job.id} className="flex flex-wrap items-center gap-3 py-3">
                  <IconBriefcase size={20} className="text-(--dash-text-tertiary)" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium text-(--dash-ink)">{job.posisi}</span>
                    <span className="block text-[12px] text-(--dash-text-secondary)">
                      {job.tipe} &middot; {job.lokasi} &middot; tutup {formatDate(`${job.ditutup}T00:00:00Z`)} &middot;{" "}
                      {job.applicants} pelamar
                    </span>
                  </span>
                  <Badge tone={status.tone}>{status.label}</Badge>
                  {canEditJobs ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className={secondaryButton}
                        onClick={() => setDraft(job)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="h-11 rounded-(--dash-radius-pill) px-4 text-[14px] font-medium text-(--dash-danger-text)"
                        onClick={() => setDeleting(job)}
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

      {draft ? (
        <Card title={draft.id ? "Edit lowongan" : "Lowongan baru"} subtitle="Slug dibuat otomatis dari posisi bila dikosongkan.">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Posisi">
              <input className={inputClass} value={draft.posisi} onChange={(event) => patch((value) => ({ ...value, posisi: event.target.value }))} />
            </Field>
            <Field label="Slug URL">
              <input className={inputClass} value={draft.slug} onChange={(event) => patch((value) => ({ ...value, slug: event.target.value }))} />
            </Field>
            <Field label="Tipe">
              <input className={inputClass} value={draft.tipe} onChange={(event) => patch((value) => ({ ...value, tipe: event.target.value }))} />
            </Field>
            <Field label="Lokasi">
              <input className={inputClass} value={draft.lokasi} onChange={(event) => patch((value) => ({ ...value, lokasi: event.target.value }))} />
            </Field>
            <Field label="Tanggal tutup">
              <input type="date" className={inputClass} value={draft.ditutup} onChange={(event) => patch((value) => ({ ...value, ditutup: event.target.value }))} />
            </Field>
            <Field label="Status">
              <select className={inputClass} value={draft.status} onChange={(event) => patch((value) => ({ ...value, status: event.target.value }))}>
                <option value="DRAFT">Draft</option>
                <option value="OPEN">Dibuka</option>
                <option value="CLOSED">Ditutup</option>
              </select>
            </Field>
          </div>
          <Field label="Ringkasan" className="mt-3">
            <textarea className={textareaClass} value={draft.ringkas} onChange={(event) => patch((value) => ({ ...value, ringkas: event.target.value }))} />
          </Field>
          <Field label="Deskripsi" className="mt-3" hint="Teks biasa; baris kosong dipisahkan menjadi paragraf.">
            <textarea className={`${textareaClass} min-h-56`} value={draft.deskripsi} onChange={(event) => patch((value) => ({ ...value, deskripsi: event.target.value }))} />
          </Field>
          <div className="mt-4 flex flex-col gap-3">
            <SaveBar pending={pending} canEdit={canEditJobs} label="Simpan lowongan" onSave={save} />
            <button type="button" className={secondaryButton} disabled={pending} onClick={() => setDraft(null)}>
              Tutup editor
            </button>
          </div>
        </Card>
      ) : null}

      <Card title="Pelamar" subtitle={`${applicants.length} berkas. Ubah tahap seleksi lewat menu di tiap kartu.`}>
        {applicants.length === 0 ? (
          <p className="text-[13px] text-(--dash-text-secondary)">Belum ada pelamar.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {applicants.map((applicant) => (
              <ApplicantCard key={applicant.id} applicant={applicant} canEdit={canEditApplicants} />
            ))}
          </ul>
        )}
      </Card>

      <Modal open={Boolean(deleting)} onClose={() => (pending ? null : setDeleting(null))} title="Hapus lowongan?" danger>
        <p>
          <strong className="text-(--dash-ink)">{deleting?.posisi}</strong> beserta lamaran yang masuk akan dihapus.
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

function ApplicantCard({ applicant, canEdit }: { applicant: ApplicantRow; canEdit: boolean }) {
  const [pending, start] = useTransition();
  const meta = APPLICANT_STATUS[applicant.status as keyof typeof APPLICANT_STATUS] ?? APPLICANT_STATUS.SCREENING;

  function change(status: string) {
    start(async () => {
      const formData = new FormData();
      formData.set("id", applicant.id);
      formData.set("status", status);
      try {
        await updateApplicantStatus(formData);
        toast("success", `Tahap ${applicant.nama} diperbarui`);
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal memperbarui pelamar"));
      }
    });
  }

  return (
    <li className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[14px] font-medium text-(--dash-ink)">{applicant.nama}</p>
          <p className="truncate text-[12px] text-(--dash-text-secondary)">{applicant.posisi}</p>
        </div>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </div>
      <ul className="mt-3 flex flex-col gap-1 text-[12px] text-(--dash-text-secondary)">
        <li className="truncate">
          <a href={`mailto:${applicant.email}`} className="hover:text-(--dash-ink)">{applicant.email}</a>
        </li>
        <li>
          <a href={`https://wa.me/${applicant.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="hover:text-(--dash-ink)">
            {applicant.whatsapp}
          </a>
        </li>
        {applicant.portofolio ? (
          <li className="truncate">
            <a href={applicant.portofolio} target="_blank" rel="noopener noreferrer" className="hover:text-(--dash-ink)">Portofolio</a>
          </li>
        ) : null}
        {applicant.cvUrl ? (
          <li className="truncate">
            <a href={applicant.cvUrl} target="_blank" rel="noopener noreferrer" className="hover:text-(--dash-ink)">CV</a>
          </li>
        ) : null}
        {applicant.pesan ? <li className="line-clamp-3">{applicant.pesan}</li> : null}
      </ul>
      {canEdit ? (
        <label className="mt-3 flex items-center gap-2 text-[12px] text-(--dash-text-secondary)">
          <IconUsers size={14} />
          Tahap
          <select
            className="h-9 flex-1 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-2 text-[13px] text-(--dash-ink) disabled:opacity-50"
            value={applicant.status}
            disabled={pending}
            onChange={(event) => change(event.target.value)}
          >
            {Object.entries(APPLICANT_STATUS).map(([value, option]) => (
              <option key={value} value={value}>{option.label}</option>
            ))}
          </select>
        </label>
      ) : null}
    </li>
  );
}
