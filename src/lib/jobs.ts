/** A non-draft job as the public site consumes it. */
export type Job = {
  slug: string;
  posisi: string;
  tipe: string;
  lokasi: string;
  /** Date-only string in Asia/Jakarta (YYYY-MM-DD). */
  ditutup: string;
  ringkas: string;
  deskripsi: string;
  createdAt: string;
};

/** Date-only string, so a job closes at the end of its listed day in WIB. */
export function isJobOpen(job: Job, now = new Date()): boolean {
  const closes = new Date(`${job.ditutup}T23:59:59+07:00`).getTime();
  return now.getTime() <= closes;
}

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function formatClosing(value: string): string {
  return dateFormat.format(new Date(`${value}T00:00:00+07:00`));
}
