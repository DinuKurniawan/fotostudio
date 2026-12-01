"use client";

import { useTransition } from "react";
import { toggleUserActive } from "@/lib/dashboard/actions";
import { toast } from "@/components/dashboard/overlay";

export function UserToggle({ id, active }: { id: string; active: boolean }) {
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const formData = new FormData();
          formData.set("id", id);
          try {
            await toggleUserActive(formData);
            toast("success", active ? "Akun dinonaktifkan" : "Akun diaktifkan");
          } catch {
            toast("danger", "Gagal mengubah status akun");
          }
        })
      }
      className="text-[12px] font-medium text-(--dash-brand-700) hover:underline disabled:opacity-50"
    >
      {active ? "Nonaktifkan" : "Aktifkan"}
    </button>
  );
}
