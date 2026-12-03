"use client";

import { useState } from "react";
import { toast } from "@/components/dashboard/overlay";
import { applyDashboardTheme, type DashboardTheme } from "@/lib/dashboard/theme";

type Theme = DashboardTheme;

const OPTIONS: { value: Theme; title: string; description: string }[] = [
  {
    value: "light",
    title: "Terang",
    description: "Latar putih tulang, kontras gelap. Bawaan dashboard.",
  },
  {
    value: "dark",
    title: "Gelap",
    description: "Latar arang, teks terang. Nyaman untuk ruang redup.",
  },
];

export function ThemePicker({ initial }: { initial: Theme }) {
  const [theme, setTheme] = useState<Theme>(initial);

  function choose(next: Theme) {
    setTheme(next);
    applyDashboardTheme(next);
    toast("success", `Tema ${next === "dark" ? "gelap" : "terang"} disimpan`);
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="sr-only">Tema dashboard</legend>
      {OPTIONS.map((option) => {
        const active = theme === option.value;
        return (
          <label
            key={option.value}
            className={`flex cursor-pointer items-start gap-3 rounded-(--dash-radius-inner) border p-4 transition-colors ${
              active
                ? "border-(--dash-ink) bg-(--dash-surface-muted)"
                : "border-(--dash-border) hover:bg-(--dash-surface-muted)"
            }`}
          >
            <input
              type="radio"
              name="theme"
              value={option.value}
              checked={active}
              onChange={() => choose(option.value)}
              className="mt-0.5 size-4 accent-(--dash-ink)"
            />
            <span>
              <span className="block text-[14px] font-medium text-(--dash-ink)">
                {option.title}
              </span>
              <span className="mt-0.5 block text-[13px] leading-5 text-(--dash-text-secondary)">
                {option.description}
              </span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
