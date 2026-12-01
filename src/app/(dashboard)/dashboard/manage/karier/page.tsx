import { requireScope, listJobs, listApplicants } from "@/lib/dashboard/queries";
import { APPLICANT_STATUS, JOB_STATUS, formatDate, relativeTime } from "@/lib/dashboard/format";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconBriefcase, IconUsers } from "@/components/dashboard/icons";

export const instant = false;

export default async function CareersManagePage() {
  await requireScope("manage");
  const [jobs, applicants] = await Promise.all([listJobs(), listApplicants()]);

  const columns = Object.keys(APPLICANT_STATUS) as (keyof typeof APPLICANT_STATUS)[];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Karier" description="Lowongan dan pelamar, dikelompokkan per tahap seleksi." />

      <Card title="Lowongan" subtitle={`${jobs.length} posisi`}>
        {jobs.length === 0 ? (
          <EmptyState icon={<IconBriefcase size={32} />} title="Belum ada lowongan di database" description="Lowongan yang disimpan di database akan tampil di halaman Karier selama statusnya dibuka." />
        ) : (
          <ul className="divide-y divide-(--dash-border)">
            {jobs.map((job) => {
              const status = JOB_STATUS[job.status];
              return (
                <li key={job.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium text-(--dash-ink)">{job.posisi}</span>
                    <span className="block text-[12px] text-(--dash-text-secondary)">
                      {job.tipe} · {job.lokasi} · tutup {formatDate(job.ditutup)}
                    </span>
                  </span>
                  <span className="tabular text-[13px] text-(--dash-text-secondary)">{job._count.applicants} pelamar</span>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card title="Pelamar" subtitle={`${applicants.length} berkas`}>
        {applicants.length === 0 ? (
          <EmptyState icon={<IconUsers size={32} />} title="Belum ada pelamar" description="Lamaran dari halaman Karier situs akan muncul di sini." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {columns.map((status) => {
              const meta = APPLICANT_STATUS[status];
              const list = applicants.filter((applicant) => applicant.status === status);
              return (
                <section key={status} className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3">
                  <h3 className="flex items-center justify-between px-1 text-[12px] font-semibold uppercase tracking-[0.06em] text-(--dash-text-secondary)">
                    {meta.label}
                    <span className="tabular rounded-(--dash-radius-pill) bg-(--dash-surface) px-1.5 text-[11px]">{list.length}</span>
                  </h3>
                  <ul className="mt-2 flex flex-col gap-2">
                    {list.map((applicant) => (
                      <li key={applicant.id} className="rounded-(--dash-radius-sm) bg-(--dash-surface) p-3">
                        <p className="text-[13px] font-medium text-(--dash-ink)">{applicant.nama}</p>
                        <p className="text-[12px] text-(--dash-text-secondary)">{applicant.job.posisi}</p>
                        <p className="mt-1 text-[11px] text-(--dash-text-tertiary)">{relativeTime(applicant.createdAt)}</p>
                      </li>
                    ))}
                    {list.length === 0 ? <li className="px-1 py-2 text-[12px] text-(--dash-text-tertiary)">Kosong</li> : null}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
