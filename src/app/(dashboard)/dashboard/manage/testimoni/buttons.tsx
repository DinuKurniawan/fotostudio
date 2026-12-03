"use client";

import { useState, useTransition } from "react";
import { deleteTestimonial, moderateTestimonial, toggleHomepageReview } from "@/lib/dashboard/actions";
import { Modal, toast } from "@/components/dashboard/overlay";

export function ModerationButtons({
  id,
  nama,
  status,
  tampilDiHome,
}: {
  id: string;
  nama: string;
  status: string;
  tampilDiHome: boolean;
}) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);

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

  function remove() {
    start(async () => {
      const formData = new FormData();
      formData.set("id", id);
      try {
        await deleteTestimonial(formData);
        toast("success", "Testimoni dihapus");
        setConfirming(false);
      } catch {
        toast("danger", "Gagal menghapus testimoni");
      }
    });
  }

  return (
    <>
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
        <button
          type="button"
          disabled={pending}
          onClick={() => setConfirming(true)}
          className="h-9 rounded-(--dash-radius-pill) px-3.5 text-[13px] font-medium text-(--dash-danger-text) hover:bg-(--dash-danger-bg) disabled:opacity-50"
        >
          Hapus
        </button>
      </div>

      <Modal
        open={confirming}
        onClose={() => {
          if (!pending) setConfirming(false);
        }}
        title="Hapus testimoni?"
        danger
      >
        <p>
          Ulasan dari <strong className="text-(--dash-ink)">{nama}</strong> akan dihapus permanen
          dan tidak dapat dikembalikan.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirming(false)}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={remove}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-50"
          >
            {pending ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </Modal>
    </>
  );
}
