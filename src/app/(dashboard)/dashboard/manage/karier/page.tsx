import type { Metadata } from "next";
import Link from "next/link";
import { requireScope, listApplicants, listJobs } from "@/lib/dashboard/queries";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { ManageTabs } from "@/components/dashboard/manage-tabs";
import { KarierManager, type ApplicantRow, type JobRow } from "./karier-manager";

export const instant = false;

export const metadata: Metadata = { title: "Karier — Lenscraft" };

export default async function CareersManagePage() {
  const user = await requireScope("manage");
  const [jobs, applicants] = await Promise.all([listJobs(), listApplicants()]);

  const jobRows: JobRow[] = jobs.map((job) => ({
    id: job.id,
    posisi: job.posisi,
    slug: job.slug,
    tipe: job.tipe,
    lokasi: job.lokasi,
    ditutup: job.ditutup.toISOString().slice(0, 10),
    ringkas: job.ringkas,
    deskripsi: job.deskripsi,
    status: job.status,
    applicants: job._count.applicants,
  }));

  const applicantRows: ApplicantRow[] = applicants.map((applicant) => ({
    id: applicant.id,
    nama: applicant.nama,
    email: applicant.email,
    whatsapp: applicant.whatsapp,
    portofolio: applicant.portofolio ?? "",
    pesan: applicant.pesan ?? "",
    cvUrl: applicant.cvUrl ?? "",
    status: applicant.status,
    createdAt: applicant.createdAt.toISOString(),
    posisi: applicant.job.posisi,
  }));

  const canEditJobs = user.role === "OWNER" || user.role === "EDITOR";
  const canEditApplicants = user.role !== "EDITOR";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Karier"
        description="Lowongan yang tampil di situs dan tahap seleksi pelamar."
        actions={
          <Link
            href="/dashboard/manage"
            className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
          >
            <IconChevronLeft size={16} />
            Kembali
          </Link>
        }
      />
      <ManageTabs />
      <KarierManager
        jobs={jobRows}
        applicants={applicantRows}
        canEditJobs={canEditJobs}
        canEditApplicants={canEditApplicants}
      />
    </div>
  );
}
