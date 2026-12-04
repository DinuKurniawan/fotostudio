"use client";

import { useEffect, useRef, useState, useActionState } from "react";
import { login, type LoginState } from "@/lib/auth/actions";
import {
  LOGIN_CAPTCHA_AFTER,
  LOGIN_LOCK_MS,
  LOGIN_MAX_FAILURES,
  SESSION_TTL_MS,
} from "@/lib/auth/policy";
import { siteConfig } from "@/lib/site-config";
import { Turnstile } from "@/components/public/turnstile";

const initialState: LoginState = {};
const LOCK_MINUTES = Math.round(LOGIN_LOCK_MS / 60_000);
const SESSION_DAYS = Math.round(SESSION_TTL_MS / 86_400_000);
const USE_TURNSTILE = Boolean(siteConfig.turnstileSiteKey);

const FIELD =
  "h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 text-[14px] text-(--dash-ink) outline-none transition-[background-color] duration-150 placeholder:text-(--dash-text-secondary) hover:bg-(--dash-surface-sunken) focus:outline-2 focus:outline-offset-2 focus:outline-(--dash-ink) aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-(--dash-danger)";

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

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initialState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [jawaban, setJawaban] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [capsLock, setCapsLock] = useState(false);
  // Cancelling applies only to the exact action result that showed the code
  // step; the next submission returns a new state object and reopens it.
  const [cancelledFor, setCancelledFor] = useState<LoginState | null>(null);
  const cancelTwoFactor = cancelledFor === state;
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileAttempt, setTurnstileAttempt] = useState(0);
  const [turnstileFailed, setTurnstileFailed] = useState(false);
  const challengeRef = useRef<HTMLFieldSetElement>(null);

  const twoFactor = state.twoFactor && !cancelTwoFactor ? state.twoFactor : undefined;

  // A fresh challenge token means the server rejected the previous answer:
  // move focus to the new check so keyboard users are not stranded.
  useEffect(() => {
    if (!state.challenge) return;
    const target = document.getElementById("login-jawaban") ?? challengeRef.current;
    target?.focus();
  }, [state.challenge]);

  // Point the caret at the field the server blamed.
  useEffect(() => {
    if (!state.errorField || state.errorField === "captcha") return;
    const id = state.errorField === "otp" ? "login-otp" : `login-${state.errorField}`;
    document.getElementById(id)?.focus();
  }, [state.error, state.errorField]);

  return (
    <form action={action} className="flex flex-col">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="remember" value={remember ? "1" : "0"} />
      <input type="hidden" name="turnstileToken" value={turnstileToken} />

      {twoFactor ? (
        <fieldset className="flex flex-col">
          <input type="hidden" name="twoFactorToken" value={twoFactor.token} />
          <input type="hidden" name="twoFactorEmail" value={twoFactor.email} />
          {twoFactor.email ? (
            <p className="mb-1 text-[12px] font-medium text-(--dash-text-tertiary)">
              Verifikasi untuk {twoFactor.email}
            </p>
          ) : null}
          <p className="text-[13px] leading-5 text-(--dash-text-secondary)">
            Kata sandi benar. Masukkan kode 6 digit dari aplikasi authenticator, atau salah satu
            kode pemulihan.
          </p>
          <label
            htmlFor="otp"
            className="mt-4 mb-1.5 text-[13px] font-medium text-(--dash-text-secondary)"
          >
            Kode verifikasi
          </label>
          <input
            id="login-otp"
            name="otp"
            autoFocus
            required
            autoComplete="one-time-code"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={17}
            value={otp}
            onChange={(event) => setOtp(event.target.value)}
            aria-invalid={state.errorField === "otp" || undefined}
            aria-describedby={state.error ? "login-error" : undefined}
            className={`${FIELD} tracking-[0.12em]`}
          />
          <button
            type="button"
            onClick={() => {
              setCancelledFor(state);
              setOtp("");
            }}
            className="mt-3 self-start text-[12px] text-(--dash-text-tertiary) underline underline-offset-4 hover:text-(--dash-ink)"
          >
            Batal, masuk dengan akun lain
          </button>
        </fieldset>
      ) : (
        <>
          <label
            htmlFor="email"
            className="mb-1.5 text-[13px] font-medium text-(--dash-text-secondary)"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={state.errorField === "email" || undefined}
            aria-describedby={state.error ? "login-error" : undefined}
            className={FIELD}
          />

          <div className="mt-5 mb-1.5 flex items-baseline justify-between gap-3">
            <label htmlFor="password" className="text-[13px] font-medium text-(--dash-text-secondary)">
              Kata sandi
            </label>
            {capsLock ? (
              <span role="status" className="text-[12px] text-(--dash-danger-text)">
                Caps Lock aktif
              </span>
            ) : null}
          </div>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onKeyDown={(event) => setCapsLock(event.getModifierState("CapsLock"))}
              onKeyUp={(event) => setCapsLock(event.getModifierState("CapsLock"))}
              onBlur={() => setCapsLock(false)}
              aria-invalid={state.errorField === "password" || undefined}
              aria-describedby={state.error ? "login-error" : undefined}
              className={`${FIELD} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-(--dash-radius-inner) text-(--dash-text-tertiary) transition-colors hover:text-(--dash-ink) focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-(--dash-ink)"
            >
              <Eye open={showPassword} />
            </button>
          </div>

          <label className="mt-4 flex items-start gap-2.5 text-[13px] text-(--dash-text-secondary)">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="mt-0.5 size-4 accent-(--dash-ink)"
            />
            <span>Ingat saya di perangkat ini</span>
          </label>
          <p className="mt-1 text-[12px] leading-relaxed text-(--dash-text-tertiary)">
            Dengan centang, sesi berlaku {SESSION_DAYS} hari. Tanpa centang, sesi berakhir saat
            browser ditutup.
          </p>
        </>
      )}

      {state.challenge ? (
        <fieldset
          id="login-challenge"
          ref={challengeRef}
          tabIndex={-1}
          className="mt-5 rounded-[12px] border border-(--dash-border) bg-(--dash-surface-muted) px-4 py-3.5 outline-none"
        >
          <legend className="px-1.5 text-[12px] font-medium text-(--dash-text-secondary)">
            Verifikasi keamanan
          </legend>
          <input type="hidden" name="challengeToken" value={state.challenge.token} />
          {USE_TURNSTILE ? (
            <div className="flex flex-col gap-2">
              <p className="text-[12px] leading-5 text-(--dash-text-secondary)">
                Selesaikan verifikasi di bawah sebelum mengirim.
              </p>
              <Turnstile
                key={`${state.challenge.token}:${turnstileAttempt}`}
                onToken={(token) => {
                  setTurnstileToken(token);
                  if (token) setTurnstileFailed(false);
                }}
                onError={() => setTurnstileFailed(true)}
              />
              {turnstileFailed ? (
                <p role="alert" className="text-[12px] leading-5 text-(--dash-danger-text)">
                  Verifikasi gagal dimuat.{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setTurnstileFailed(false);
                      setTurnstileToken("");
                      setTurnstileAttempt((value) => value + 1);
                    }}
                    className="underline underline-offset-4"
                  >
                    Coba lagi
                  </button>
                  .
                </p>
              ) : null}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <p className="font-mono text-[15px] tabular-nums text-(--dash-ink)">
                {state.challenge.question}
              </p>
              <input
                id="login-jawaban"
                name="jawaban"
                inputMode="numeric"
                autoComplete="off"
                required
                aria-label="Jawaban verifikasi"
                aria-invalid={state.errorField === "captcha" || undefined}
                value={jawaban}
                onChange={(event) => setJawaban(event.target.value)}
                className="h-10 w-20 rounded-(--dash-radius-sm) border border-(--dash-border-strong) bg-(--dash-surface) px-2.5 text-center text-[15px] tabular-nums text-(--dash-ink) outline-none focus:outline-2 focus:outline-offset-2 focus:outline-(--dash-ink) aria-invalid:border-(--dash-danger)"
              />
            </div>
          )}
        </fieldset>
      ) : null}

      {state.error && !cancelTwoFactor ? (
        <p
          id="login-error"
          role="alert"
          className="mt-5 rounded-[10px] border-l-2 border-(--dash-danger) bg-(--dash-danger-bg) px-3 py-2 text-[13px] leading-snug text-(--dash-danger-text)"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-(--dash-radius-btn) bg-(--dash-ink) px-6 text-[14px] font-medium text-(--dash-surface) transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--dash-ink) disabled:cursor-progress disabled:opacity-45"
      >
        {pending ? (
          <>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden="true"
              className="size-4 animate-spin"
            >
              <path d="M12 3a9 9 0 1 0 9 9" />
            </svg>
            Memeriksa…
          </>
        ) : twoFactor ? (
          "Verifikasi"
        ) : (
          "Masuk"
        )}
      </button>

      <p className="mt-4 text-[12px] leading-relaxed text-(--dash-text-tertiary)">
        Akses hanya untuk tim studio. Setelah {LOGIN_CAPTCHA_AFTER} kali gagal, masuk memerlukan
        verifikasi keamanan; {LOGIN_MAX_FAILURES} kali gagal mengunci akun selama {LOCK_MINUTES}{" "}
        menit.
      </p>
    </form>
  );
}
