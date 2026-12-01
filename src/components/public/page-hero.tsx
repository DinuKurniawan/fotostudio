import Image from "next/image";
import Link from "next/link";

type Crumb = { label: string; href?: string };

type Props = {
  /** Omit when the database has no published photo: the ink background stays. */
  image?: string;
  imageAlt?: string;
  eyebrow: string;
  title: string;
  description: string;
  meta?: string;
  crumbs: Crumb[];
};

/** Inner-page hero: photo + dark overlay, breadcrumb, H1, one-line description. */
export function PageHero({ image, imageAlt, eyebrow, title, description, meta, crumbs }: Props) {
  return (
    <section className="on-dark relative isolate flex min-h-[240px] items-end overflow-hidden bg-(--pub-ink-950) text-white md:min-h-[320px]">
      {image ? (
        <Image
          src={image}
          alt={imageAlt ?? ""}
          fill
          preload
          sizes="100vw"
          className="-z-10 object-cover"
        />
      ) : null}
      {image ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{ background: "var(--pub-overlay-hero)" }}
        />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-2/5"
        style={{ background: "var(--pub-overlay-hero-top)" }}
      />

      <div className="mx-auto w-full max-w-[1200px] px-6 pb-12 pt-28 md:px-10 md:pb-16">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-white/70">
            {crumbs.map((crumb, i) => (
              <li key={crumb.label} className="flex items-center gap-2">
                {i > 0 ? <span aria-hidden="true">/</span> : null}
                {crumb.href ? (
                  <Link href={crumb.href} className="transition-colors hover:text-white">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-white">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-300)">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-display text-[clamp(40px,5vw,56px)] leading-[1.1]">{title}</h1>
        <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.65] text-(--pub-text-on-dark-muted)">
          {description}
        </p>
        {meta ? (
          <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-white/55">{meta}</p>
        ) : null}
      </div>
    </section>
  );
}
