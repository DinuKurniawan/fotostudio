"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

/** Toast host — DESIGN-DASHBOARD.md §4.13. Mounted once in the shell. */
type Toast = { id: number; tone: "success" | "danger"; message: string };

let nextId = 1;
const listeners = new Set<(toast: Toast) => void>();

export function toast(tone: Toast["tone"], message: string) {
  const item = { id: nextId++, tone, message };
  listeners.forEach((listener) => listener(item));
}

/** Same call, exposed as a hook for components that want it imported by name. */
export function useToast() {
  return { show: toast };
}

export function ToastHost() {
  const [items, setItems] = useState<Toast[]>([]);

  useEffect(() => {
    const listener = (item: Toast) => {
      setItems((current) => [...current, item]);
      window.setTimeout(() => {
        setItems((current) => current.filter((entry) => entry.id !== item.id));
      }, item.tone === "danger" ? 8000 : 5000);
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[70] flex w-[min(92vw,380px)] flex-col gap-2">
      {items.map((item) => (
        <div
          key={item.id}
          role={item.tone === "danger" ? "alert" : "status"}
          className={`dash-toast pointer-events-auto rounded-(--dash-radius-inner) border px-4 py-3 text-[14px] shadow-(--dash-shadow-pop) ${
            item.tone === "danger"
              ? "border-(--dash-danger) bg-(--dash-danger-bg) text-(--dash-danger-text)"
              : "border-(--dash-border) bg-(--dash-surface) text-(--dash-ink)"
          }`}
        >
          {item.message}
        </div>
      ))}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  danger = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  danger?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="dash-fade fixed inset-0 z-[60] grid place-items-center bg-(--dash-scrim) p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`dash-rise w-full rounded-(--dash-radius-card) bg-(--dash-surface) p-6 shadow-(--dash-shadow-modal) ${
          danger ? "max-w-[420px]" : "max-w-[560px]"
        }`}
      >
        <h2 className="text-[20px] font-semibold leading-7 text-(--dash-ink)">{title}</h2>
        <div className="mt-3 text-[14px] leading-5 text-(--dash-text-secondary)">{children}</div>
        {footer ? <div className="mt-6 flex justify-end gap-3">{footer}</div> : null}
      </div>
    </div>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="dash-fade fixed inset-0 z-[50] flex justify-end bg-(--dash-scrim)"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="dash-slide-right flex h-full w-full max-w-[640px] flex-col bg-(--dash-surface) shadow-(--dash-shadow-modal)">
        <header className="sticky top-0 flex items-start justify-between gap-4 border-b border-(--dash-border) bg-(--dash-surface) px-6 py-5">
          <div>
            <h2 className="text-[20px] font-semibold leading-7 text-(--dash-ink)">{title}</h2>
            {subtitle ? <p className="mt-1 text-[13px] text-(--dash-text-secondary)">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="grid size-9 place-items-center rounded-full bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
          >
            ✕
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer ? (
          <footer className="sticky bottom-0 flex justify-end gap-3 border-t border-(--dash-border) bg-(--dash-surface) px-6 py-4">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  );
}
