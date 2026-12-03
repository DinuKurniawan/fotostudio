import { requireScope, listTestimonials } from "@/lib/dashboard/queries";
import { REVIEW_STATUS, formatDate } from "@/lib/dashboard/format";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconStar } from "@/components/dashboard/icons";
import { ModerationButtons } from "./buttons";

export const instant = false;

export default async function TestimonialsManagePage() {
  const user = await requireScope("manage");
  const canModerate = user.role !== "STAFF";
  const testimonials = await listTestimonials();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Testimoni" description="Ulasan masuk sebagai Pending sampai diperiksa." />
      {testimonials.length === 0 ? (
        <Card>
          <EmptyState icon={<IconStar size={32} />} title="Belum ada ulasan" description="Ulasan dari halaman Testimoni situs akan muncul di sini untuk dimoderasi." />
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {testimonials.map((review) => {
            const status = REVIEW_STATUS[review.status];
            return (
              <li key={review.id} className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-medium text-(--dash-ink)">{review.nama}</p>
                    <p className="text-[12px] text-(--dash-text-secondary)">
                      {review.sesi} · {formatDate(review.createdAt)} · {review.rating} bintang
                    </p>
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>
                <p className="mt-3 text-[14px] leading-6 text-(--dash-ink)">“{review.kutipan}”</p>
                {canModerate ? (
                  <div className="mt-4">
                    <ModerationButtons
                      id={review.id}
                      nama={review.nama}
                      status={review.status}
                      tampilDiHome={review.tampilDiHome}
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
