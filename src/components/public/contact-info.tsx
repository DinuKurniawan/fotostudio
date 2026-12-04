"use client";

import { useEffect, useState } from "react";
import { openStatusFor, whatsappLinkFor, type OpeningHour } from "@/lib/site-config";
import { Mail, MapPin, Phone, Clock, ArrowRight } from "./icons";

type ContactProfile = {
  email: string;
  phone: string;
  whatsapp: string;
  whatsappDisplay: string;
  address: { street: string; locality: string; postalCode: string; countryName: string };
  maps: { directions: string };
  socials: { label: string; href: string }[];
};

type Props = {
  hours: readonly OpeningHour[];
  profile: ContactProfile;
};

/** Opening badge is computed in the browser so a static page can't show a
 *  stale "Buka sekarang" from build time. */
export function OpenBadge({ hours }: { hours: readonly OpeningHour[] }) {
  const [status, setStatus] = useState<{ open: boolean; text: string } | null>(null);

  useEffect(() => {
    const update = () => setStatus(openStatusFor(hours));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [hours]);

  if (!status)
    return <span aria-hidden="true" className="block h-6" />;

  return (
    <p
      className={`inline-flex h-6 items-center gap-2 rounded-full px-3 text-[11px] uppercase tracking-[0.1em] ${
        status.open
          ? "bg-(--pub-success-bg) text-(--pub-success)"
          : "bg-(--pub-error-bg) text-(--pub-error)"
      }`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status.open ? "Buka sekarang" : "Tutup"}
      <span className="normal-case tracking-normal opacity-80">&middot; {status.text}</span>
    </p>
  );
}

export function ContactInfo({ hours, profile }: Props) {
  return (
    <div>
      <h2 className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]">
        Kunjungi atau hubungi kami
      </h2>

      <div className="mt-5">
        <OpenBadge hours={hours} />
      </div>

      <ul className="mt-8 flex flex-col gap-6 text-sm">
        <li className="flex gap-4">
          <MapPin className="mt-0.5 size-5 shrink-0 text-(--pub-ink-900)" aria-hidden="true" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
              Alamat
            </p>
            <p className="mt-1 leading-[1.6] text-(--pub-text-on-light)">
              {profile.address.street}
              <br />
              {profile.address.locality} {profile.address.postalCode}
              <br />
              {profile.address.countryName}
            </p>
            <a
              href={profile.maps.directions}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-(--pub-copper-700) hover:text-(--pub-ink-900)"
            >
              Petunjuk arah
              <ArrowRight className="size-3" />
            </a>
          </div>
        </li>

        <li className="flex gap-4">
          <Phone className="mt-0.5 size-5 shrink-0 text-(--pub-ink-900)" aria-hidden="true" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
              WhatsApp admin
            </p>
            <p className="mt-1 text-(--pub-text-on-light)">{profile.whatsappDisplay}</p>
            <a
              href={whatsappLinkFor(profile.whatsapp, "Halo, saya ingin bertanya soal sesi foto.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex h-10 items-center gap-2 rounded-[2px] bg-(--pub-ink-900) px-4 text-[11px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
            >
              Chat via WhatsApp
              <ArrowRight className="size-3.5" />
            </a>
          </div>
        </li>

        <li className="flex gap-4">
          <Phone className="mt-0.5 size-5 shrink-0 text-(--pub-ink-900)" aria-hidden="true" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
              Telepon studio
            </p>
            <a
              href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
              className="mt-1 inline-block text-(--pub-text-on-light) underline underline-offset-4 hover:text-(--pub-copper-700)"
            >
              {profile.phone}
            </a>
          </div>
        </li>

        <li className="flex gap-4">
          <Mail className="mt-0.5 size-5 shrink-0 text-(--pub-ink-900)" aria-hidden="true" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
              Email
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-1 inline-block text-(--pub-text-on-light) underline underline-offset-4 hover:text-(--pub-copper-700)"
            >
              {profile.email}
            </a>
          </div>
        </li>

        <li className="flex gap-4">
          <Clock className="mt-0.5 size-5 shrink-0 text-(--pub-ink-900)" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
              Jam operasional (WIB)
            </p>
            <table className="mt-2 text-sm">
              <caption className="sr-only">Jam operasional studio per hari</caption>
              <tbody>
                {hours.map((entry) => (
                  <tr key={entry.day}>
                    <th scope="row" className="pr-6 text-left font-normal text-(--pub-text-on-light-muted)">
                      {entry.label}
                    </th>
                    <td className="tabular-nums text-(--pub-text-on-light)">
                      {entry.open.replace(":", ".")} - {entry.close.replace(":", ".")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </li>
      </ul>

      <div className="mt-8">
        <p className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
          Media sosial
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {profile.socials.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-(--pub-text-on-light) hover:text-(--pub-copper-700)"
              >
                {social.label}
                <ArrowRight className="size-3" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
