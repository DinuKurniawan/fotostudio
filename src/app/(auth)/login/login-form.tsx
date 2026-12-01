"use client";

import { useActionState, useState } from "react";
import { login, type LoginState } from "@/lib/auth/actions";

const initialState: LoginState = {};

const FIELD =
  "h-11 w-full rounded-[12px] border border-transparent bg-(--dash-surface-muted) px-3.5 text-[15px] text-(--dash-ink) outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-(--dash-text-tertiary) focus:border-(--dash-ink) focus:shadow-[0_0_0_3px_rgba(26,26,24,0.08)]";

function Eye({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      {open ? (
        <>
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="M4 4l16 16" />
          <path d="M9.9 5.8A10.6 10.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.4 17.4 0 0 1-3.1 3.9M6.3 7.9A17.3 17.3 0 0 0 2.5 12S6 18.5 12 18.5a10 10 0 0 0 4-.8" />
        </>
      )}
    </svg>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initialState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [jawaban, setJawaban] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="flex flex-col">
      <label htmlFor="email" className="mb-2 text-[13px] font-medium text-(--dash-text-secondary)">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        autoFocus
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className={FIELD}
      />

      <label
        htmlFor="password"
        className="mt-5 mb-2 text-[13px] font-medium text-(--dash-text-secondary)"
      >
        Kata sandi
      </label>
      <div className="relative">
        <input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={`${FIELD} pr-11`}
        />
        <button
          type="button"
          onClick={() => setShowPassword((shown) => !shown)}
          aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          aria-pressed={showPassword}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-[12px] text-(--dash-text-tertiary) transition-colors hover:text-(--dash-ink) focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-(--dash-ink)"
        >
          <Eye open={showPassword} />
        </button>
      </div>

      {state.challenge ? (
        <fieldset className="mt-5 rounded-[12px] border border-(--dash-border) bg-(--dash-surface-muted) px-4 py-3.5">
          <legend className="px-1.5 text-[12px] font-medium text-(--dash-text-secondary)">
            Verifikasi
          </legend>
          <input type="hidden" name="challengeToken" value={state.challenge.token} />
          <div className="flex items-center gap-3">
            <p className="font-mono text-[15px] tabular-nums text-(--dash-ink)">
              {state.challenge.question}
            </p>
            <input
              name="jawaban"
              inputMode="numeric"
              autoComplete="off"
              required
              aria-label="Jawaban verifikasi"
              value={jawaban}
              onChange={(event) => setJawaban(event.target.value)}
              className="h-9 w-20 rounded-[10px] border border-(--dash-border-strong) bg-(--dash-surface) px-2.5 text-center text-[15px] tabular-nums text-(--dash-ink) outline-none focus:border-(--dash-ink)"
            />
          </div>
        </fieldset>
      ) : null}

      {state.error ? (
        <p
          role="alert"
          className="mt-5 rounded-[10px] border-l-2 border-(--dash-danger) bg-(--dash-danger-bg) px-3 py-2 text-[13px] leading-snug text-(--dash-danger)"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-6 h-12 rounded-[12px] bg-(--dash-ink) text-[15px] font-medium text-white transition-colors duration-150 hover:bg-[#2c2c29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--dash-ink) disabled:cursor-progress disabled:opacity-70"
      >
        {pending ? "Memeriksa…" : "Masuk"}
      </button>

      <p className="mt-4 text-[12px] leading-relaxed text-(--dash-text-tertiary)">
        Akses hanya untuk tim studio. Setelah tiga kali gagal, masuk memerlukan verifikasi; lima
        kali gagal mengunci akun selama 15 menit.
      </p>
    </form>
  );
}
