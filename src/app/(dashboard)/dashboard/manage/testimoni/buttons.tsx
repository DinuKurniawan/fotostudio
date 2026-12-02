"use client";

import { useTransition } from "react";
import { moderateTestimonial, toggleHomepageReview } from "@/lib/dashboard/actions";
import { toast } from "@/components/dashboard/overlay";

export function ModerationButtons({
  id,
  status,
  tampilDiHome,
}: {
  id: string;
  status: string;
  tampilDiHome: boolean;
}) {
  const [pending, start] = useTransition();

  function toggleHome() {
    start(async () => {
      const formData = new FormData();
      formData.set("id", id);
      try {
        await toggleHomepageReview(formData);
        toast("success", tampilDiHome ? "Dilepas dari beranda" : "Ditampilkan di beranda");
      } catch {
        toast("danger", "Gagal mengubah tampilan beranda");
      }
    });
  }

  function submit(next: "APPROVED" | "HIDDEN" | "PENDING") {
    start(async () => {
      const formData = new FormData();
      formData.set("id", id);
      formData.set("status", next);
      try {
        await moderateTestimonial(formData);
        toast("success", next === "APPROVED" ? "Ulasan ditampilkan" : next === "HIDDEN" ? "Ulasan disembunyikan" : "Ulasan dikembalikan ke pending");
      } catch {
        toast("danger", "Gagal mengubah status ulasan");
      }
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status !== "APPROVED" ? (
        <button type="button" disabled={pending} onClick={() => submit("APPROVED")} className="h-9 rounded-(--dash-radius-pill) bg-(--dash-ink) px-3.5 text-[13px] font-medium text-(--dash-surface) disabled:opacity-50">
          Tampilkan
        </button>
      ) : null}
      {status !== "HIDDEN" ? (
        <button type="button" disabled={pending} onClick={() => submit("HIDDEN")} className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink) disabled:opacity-50">
          Sembunyikan
        </button>
      ) : null}
      {status !== "PENDING" ? (
        <button type="button" disabled={pending} onClick={() => submit("PENDING")} className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink) disabled:opacity-50">
          Pending
        </button>
      ) : null}
      {status === "APPROVED" ? (
        <button
          type="button"
          disabled={pending}
          onClick={toggleHome}
          aria-pressed={tampilDiHome}
          className="h-9 rounded-(--dash-radius-pill) border border-(--dash-border) px-3.5 text-[13px] font-medium text-(--dash-text-secondary) disabled:opacity-50"
        >
          {tampilDiHome ? "Lepas dari beranda" : "Pin ke beranda"}
        </button>
      ) : null}
    </div>
  );
}
