import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "./login-form";
import { LenscraftMark } from "@/components/brand-mark";
import { getPublicPhotos } from "@/lib/public/queries";
import { categoryOf } from "@/lib/categories";
import { getSessionUser } from "@/lib/auth/session";
import { safeNextPath } from "@/lib/auth/redirect";
import { siteConfig } from "@/lib/site-config";
import type { Photo } from "@/lib/photos";

export const instant = false;

export const metadata: Metadata = {
  title: "Masuk — Lenscraft",
  description: "Halaman masuk untuk tim studio Lenscraft Photography.",
  robots: { index: false, follow: false },
};

const FRAME_SIZES = [
  "(min-width: 1280px) 26vw, (min-width: 1024px) 23vw, 100vw",
  "(min-width: 1280px) 16vw, (min-width: 1024px) 14vw, 100vw",
];

type FramePhoto = { id: string; src: string; alt: string };

/** Licensed stock (Unsplash License / Pexels License) for an empty archive only.
 *  Sources: unsplash.com/photos/qQ01rvKkE0w, unsplash.com/photos/PPuWCyPxVCk,
 *  pexels.com/photo/romantic-wedding-couple-under-soft-lights-30273657 */
const FALLBACK_FRAMES: FramePhoto[] = [
  {
    id: "login-bride",
    src: "/images/login/bride-dark.webp",
    alt: "Pengantin wanita berdiri dekat jendela sambil memegang buket, diterangi cahaya hangat dari samping.",
  },
  {
    id: "login-night",
    src: "/images/login/couple-night.webp",
    alt: "Pasangan pengantin berciuman di bawah rangkaian lampu kuning pada malam hari.",
  },
  {
    id: "login-veil",
    src: "/images/login/veil-clouds.webp",
    alt: "Pengantin wanita berbalut veil putih yang tertiup angin di bawah langit berawan.",
  },
];

function Frame({
  photo,
  index,
  priority = false,
}: {
  photo: FramePhoto;
  index: number;
  priority?: boolean;
}) {
  return (
    <figure className="relative min-h-0 overflow-hidden rounded-[2px] bg-(--pub-ink-800) ring-1 ring-white/12">
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        priority={priority}
        sizes={FRAME_SIZES[index === 0 ? 0 : 1]}
        className="object-cover"
      />
      <span
        aria-hidden="true"
        className="absolute left-3 top-3 rounded-[2px] bg-black/45 px-1.5 py-0.5 text-[10px] font-medium tracking-[0.16em] text-white/80 tabular-nums backdrop-blur-sm"
      >
        {String(index + 1).padStart(2, "0")}
      </span>
    </figure>
  );
}

/** Deferred so a gallery cache miss never delays the login form. */
async function ArchiveFrames() {
  // The archive is decoration; a gallery outage must never close the door.
  let photos: Photo[] = [];
  try {
    photos = await getPublicPhotos();
  } catch {
    console.error("Login page: gallery query failed, showing the empty archive.");
  }
  const featured = photos.find((item) => item.kategori === "wedding") ?? photos[0];
  const galleryFrames = featured
    ? [featured, ...photos.filter((item) => item.id !== featured.id).slice(0, 2)]
    : [];
  const frames = galleryFrames.length > 0 ? galleryFrames : FALLBACK_FRAMES;
  const category = featured ? categoryOf(featured.kategori) : undefined;
  const caption = featured?.caption || featured?.alt;

  return (
    <>
      {frames.length > 0 ? (
        frames.length > 2 ? (
          <div className="my-8 grid min-h-0 flex-1 grid-cols-[1.45fr_1fr] gap-3">
            <Frame photo={frames[0]} index={0} priority />
            <div className="grid min-h-0 grid-rows-2 gap-3">
              <Frame photo={frames[1]} index={1} />
              <Frame photo={frames[2]} index={2} />
            </div>
          </div>
        ) : (
          <div
            className={`my-8 grid min-h-0 flex-1 gap-3 ${
              frames.length === 2 ? "grid-cols-2" : ""
            }`}
          >
            {frames.map((photo, index) => (
              <Frame key={photo.id} photo={photo} index={index} priority={index === 0} />
            ))}
          </div>
        )
      ) : (
        <div className="my-8 flex min-h-0 flex-1 flex-col justify-end">
          <p className="max-w-[15ch] font-display text-[clamp(34px,3.4vw,48px)] leading-[1.06] text-white">
            Ruang kerja untuk setiap sesi.
          </p>
          <p className="mt-4 max-w-[30ch] text-[13px] leading-relaxed text-white/55">
            Arsip foto studio akan tampil di sini setelah galeri pertama diterbitkan.
          </p>
        </div>
      )}

      <figure className="border-t border-white/20 pt-4">
        <figcaption>
          {caption ? (
            <span className="line-clamp-2 font-display text-[22px] leading-snug text-white">
              {caption}
            </span>
          ) : (
            <span className="font-display text-[22px] leading-snug text-white">Arsip studio</span>
          )}
          <span className="mt-2 flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.16em] text-white/55">
            <span>{category?.name ?? "Galeri studio"}</span>
            <span>Jakarta</span>
          </span>
        </figcaption>
      </figure>
    </>
  );
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const next = safeNextPath((await searchParams).next);
  const user = await getSessionUser();
  if (user) redirect(next);

  return (
    <main className="min-h-dvh bg-(--dash-bg) p-3 sm:p-4 lg:p-6">
      <div className="mx-auto flex min-h-[calc(100dvh-24px)] max-w-[1280px] flex-col overflow-hidden rounded-[24px] bg-(--dash-surface) sm:min-h-[calc(100dvh-32px)] lg:grid lg:min-h-[calc(100dvh-48px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:rounded-(--dash-radius-shell)">
        {/* Left: the studio archive. Three frames, the way a proof sheet would
            hold them — the form stays the only job on a phone. */}
        <aside className="relative hidden overflow-hidden bg-(--pub-ink-950) lg:flex lg:flex-col">
          <div className="flex h-full flex-col p-8 xl:p-10">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-[2px] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <LenscraftMark
                className="size-[18px] shrink-0 text-white"
                dot="var(--dash-brand-500)"
              />
              <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white">
                Lenscraft
              </span>
              <span className="text-[11px] tracking-[0.08em] text-white/60">Photography</span>
            </Link>

            <Suspense
              fallback={
                <div aria-hidden="true" className="my-8 min-h-0 flex-1 rounded-[2px] bg-white/5" />
              }
            >
              <ArchiveFrames />
            </Suspense>
          </div>
        </aside>

        {/* Right: the door. One centred column, no nested card. */}
        <section className="flex flex-1 flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 lg:py-14">
          <div className="mx-auto w-full max-w-[440px]">
            <Link
              href="/"
              className="mb-10 flex items-center gap-3 rounded-[2px] text-(--dash-ink) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--dash-ink) lg:hidden"
            >
              <LenscraftMark className="size-5 shrink-0 text-(--dash-ink)" dot="var(--dash-brand-500)" />
              <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-(--dash-ink)">
                Lenscraft
              </span>
              <span className="text-[11px] tracking-[0.08em] text-(--dash-text-tertiary)">
                Photography
              </span>
            </Link>

            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--dash-brand-700)">
              Dashboard internal
            </p>
            <h1 className="mt-3 text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] text-(--dash-ink) sm:text-[36px]">
              Masuk ke studio
            </h1>
            <p className="mt-3 max-w-[38ch] text-[14px] leading-relaxed text-(--dash-text-secondary)">
              Kelola booking, klien, dan jadwal sesi dari satu tempat.
            </p>

            <div className="mt-8">
              <LoginForm next={next} />
            </div>

            <div className="mt-8 flex items-start gap-3 border-t border-(--dash-border) pt-5">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-(--dash-text-tertiary)"
              >
                <rect x="4" y="10" width="16" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              <p className="text-[12px] leading-relaxed text-(--dash-text-tertiary)">
                Akses terbatas untuk tim studio. Lupa kata sandi?{" "}
                <a
                  href={`mailto:${siteConfig.email}?subject=${encodeURIComponent("Reset kata sandi dashboard")}`}
                  className="underline underline-offset-4 hover:text-(--dash-ink)"
                >
                  Hubungi owner untuk atur ulang
                </a>
                .
              </p>
            </div>

            <Link
              href="/"
              className="mt-4 inline-flex items-center gap-1.5 text-[12px] text-(--dash-text-tertiary) underline underline-offset-4 hover:text-(--dash-ink)"
            >
              <span aria-hidden="true">←</span> Kembali ke situs
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
