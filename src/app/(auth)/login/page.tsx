import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "./login-form";
import { LenscraftMark } from "@/components/brand-mark";
import { getPublicPhotos } from "@/lib/public/queries";
import { categoryOf } from "@/lib/categories";

export const instant = false;

export const metadata: Metadata = {
  title: "Masuk — Lenscraft",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const photos = await getPublicPhotos();
  const photo = photos.find((item) => item.kategori === "wedding") ?? photos[0];
  const category = photo ? categoryOf(photo.kategori) : undefined;

  return (
    <main className="grid min-h-full flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Left: one print from the gallery, labelled like a gallery placard.
          Hidden below lg — the form is the whole page on a phone. */}
      <aside className="relative hidden overflow-hidden bg-(--pub-ink-950) lg:block">
        {photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="42vw"
            className="object-cover"
          />
        ) : null}
        <div
          className="absolute inset-0 bg-linear-to-t from-(--pub-ink-950)/90 via-(--pub-ink-950)/10 to-(--pub-ink-950)/30"
          aria-hidden="true"
        />

        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <div className="flex items-center gap-3">
            <LenscraftMark
              className="size-[18px] shrink-0 text-white"
              dot="var(--dash-brand-500)"
            />
            <span className="text-[13px] font-medium">Lenscraft</span>
            <span className="text-[13px] text-white/60">Photography</span>
          </div>

          {photo ? (
            <figure className="max-w-[30ch] border-t border-white/25 pt-4">
              <figcaption>
                <span className="font-display text-[22px] leading-snug">{photo.caption}</span>
                <span className="mt-1 block text-[12px] text-white/65">
                  {category?.name ?? "Galeri studio"} — arsip studio, Jakarta
                </span>
              </figcaption>
            </figure>
          ) : null}
        </div>
      </aside>

      {/* Right: the form, on the dashboard's layered greys. */}
      <div className="flex items-center justify-center bg-(--dash-bg) px-5 py-14 sm:px-10">
        <section className="w-full max-w-[400px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <LenscraftMark
              className="size-[18px] shrink-0 text-(--dash-ink)"
              dot="var(--dash-brand-500)"
            />
            <span className="text-[13px] font-medium text-(--dash-ink)">Lenscraft</span>
          </div>

          <h1 className="text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-(--dash-ink)">
            Masuk
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-(--dash-text-secondary)">
            Dashboard internal studio — booking, klien, dan jadwal sesi.
          </p>

          <div className="mt-8 rounded-[24px] bg-(--dash-surface) p-6 sm:p-8">
            <LoginForm />
          </div>

          <p className="mt-6 text-[12px] text-(--dash-text-tertiary)">
            Lupa kata sandi? Hubungi owner studio untuk atur ulang.
          </p>
        </section>
      </div>
    </main>
  );
}
