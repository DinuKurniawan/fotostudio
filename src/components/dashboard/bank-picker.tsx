"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { inputClass } from "@/components/dashboard/content-ui";
import { IconCheck, IconChevronDown, IconSearch } from "@/components/dashboard/icons";
import { BANK_GROUPS, bankInitials, findBank, type Bank } from "@/lib/banks";
import { useMarkDirty } from "@/app/(dashboard)/dashboard/settings/settings-form";

type Entry = Bank & { group: string };

const NONE: Entry = { name: "", group: "" };

const ENTRIES: Entry[] = BANK_GROUPS.flatMap((group) =>
  group.banks.map((bank) => ({ ...bank, group: group.label })),
);

function BankLogo({ bank }: { bank?: Bank }) {
  if (bank?.name && bank.logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static local SVG, no optimizer needed
      <img
        src={`/banks/${bank.logo}.svg`}
        alt=""
        width={24}
        height={24}
        loading="lazy"
        className="size-6 shrink-0 object-contain"
      />
    );
  }
  return (
    <span
      aria-hidden
      className="grid size-6 shrink-0 place-items-center rounded-md bg-(--dash-surface-muted) text-[10px] font-semibold text-(--dash-text-secondary)"
    >
      {bank?.name ? bankInitials(bank.name) : "–"}
    </span>
  );
}

/** Searchable bank combobox with logos. Keeps a hidden input so the surrounding
 *  settings form submits the selected bank name. */
export function BankPicker({ defaultValue = "" }: { defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const markDirty = useMarkDirty();
  const listId = useId();

  const selected = findBank(value);
  const options = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = needle
      ? ENTRIES.filter((bank) => bank.name.toLowerCase().includes(needle))
      : ENTRIES;
    const head: Entry[] = needle ? [] : [NONE];
    // Keep a legacy value that is not in the catalogue selectable.
    if (value && !findBank(value) && !list.some((bank) => bank.name === value)) {
      head.push({ name: value, group: "Tersimpan" });
    }
    return [...head, ...list];
  }, [query, value]);

  useEffect(() => {
    if (!open) return;
    function away(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  function choose(bank: Bank) {
    setValue(bank.name);
    setQuery("");
    setOpen(false);
    markDirty();
  }

  function move(delta: number) {
    if (!options.length) return;
    setActive((index) => (index + delta + options.length) % options.length);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) setOpen(true);
      else move(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (open) move(-1);
    } else if (event.key === "Enter") {
      if (open && options[active]) {
        event.preventDefault();
        choose(options[active]);
      }
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Home") {
      setActive(0);
    } else if (event.key === "End") {
      setActive(options.length - 1);
    }
  }

  const activeOption = open ? options[active] : undefined;

  return (
    <div ref={rootRef} className="relative">
      <input type="hidden" name="bankName" value={value} />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((state) => !state);
          setActive(0);
        }}
        className={`${inputClass} flex items-center gap-2 text-left`}
      >
        {selected || value ? <BankLogo bank={selected ?? { name: value }} /> : null}
        <span className={`min-w-0 flex-1 truncate ${value ? "" : "text-(--dash-text-tertiary)"}`}>
          {value || "Pilih bank"}
        </span>
        <IconChevronDown className={`size-4 shrink-0 text-(--dash-text-tertiary) ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-(--dash-radius-inner) border border-(--dash-border) bg-(--dash-surface) shadow-lg">
          <div className="flex items-center gap-2 border-b border-(--dash-border) px-3">
            <IconSearch className="size-4 shrink-0 text-(--dash-text-tertiary)" />
            <input
              ref={searchRef}
              role="combobox"
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeOption ? `${listId}-${active}` : undefined}
              aria-label="Cari bank"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder="Cari bank..."
              className="h-10 w-full bg-transparent text-[14px] text-(--dash-ink) outline-none placeholder:text-(--dash-text-tertiary)"
            />
          </div>
          <ul id={listId} role="listbox" aria-label="Daftar bank" className="max-h-64 overflow-y-auto py-1">
            {options.length === 0 ? (
              <li className="px-3 py-6 text-center text-[13px] text-(--dash-text-tertiary)">
                Bank tidak ditemukan.
              </li>
            ) : (
              options.map((bank, index) => {
                const previous = options[index - 1];
                return (
                  <li key={`${bank.group}-${bank.name}`}>
                    {bank.group && (!previous || previous.group !== bank.group) ? (
                      <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-(--dash-text-tertiary)">
                        {bank.group}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      id={`${listId}-${index}`}
                      role="option"
                      aria-selected={bank.name === value}
                      onPointerDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => choose(bank)}
                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[14px] ${
                        index === active ? "bg-(--dash-surface-muted)" : ""
                      }`}
                    >
                      <BankLogo bank={bank} />
                      <span className="min-w-0 flex-1 truncate text-(--dash-ink)">{bank.name || "Tanpa rekening bank"}</span>
                      {bank.name === value ? (
                        <IconCheck className="size-4 shrink-0 text-(--dash-ink)" />
                      ) : null}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
