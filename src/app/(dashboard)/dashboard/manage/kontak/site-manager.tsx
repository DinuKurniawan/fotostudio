"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSiteProfile } from "@/lib/dashboard/actions";
import { Card } from "@/components/dashboard/ui";
import { toast } from "@/components/dashboard/overlay";
import type { SiteProfileData } from "@/lib/content";
import {
  AddButton,
  Field,
  RowActions,
  SaveBar,
  errorText,
  inputClass,
  moveItem,
  textareaClass,
} from "@/components/dashboard/content-ui";

export function SiteManager({ initial, canEdit }: { initial: SiteProfileData; canEdit: boolean }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [pending, start] = useTransition();

  function patch(update: (draft: SiteProfileData) => SiteProfileData) {
    setData((current) => update(structuredClone(current)));
  }

  function save() {
    start(async () => {
      const formData = new FormData();
      formData.set("payload", JSON.stringify(data));
      try {
        await saveSiteProfile(formData);
        toast("success", "Identitas situs disimpan");
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menyimpan identitas situs"));
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <Card title="Identitas" subtitle="Dipakai di footer, metadata, dan halaman publik.">
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Nama situs">
            <input className={inputClass} value={data.name} onChange={(event) => patch((draft) => ({ ...draft, name: event.target.value }))} />
          </Field>
          <Field label="Nama legal">
            <input className={inputClass} value={data.legalName} onChange={(event) => patch((draft) => ({ ...draft, legalName: event.target.value }))} />
          </Field>
        </div>
        <Field label="Deskripsi" className="mt-3">
          <textarea className={textareaClass} value={data.description} onChange={(event) => patch((draft) => ({ ...draft, description: event.target.value }))} />
        </Field>
        <Field label="Tagline footer" className="mt-3" hint="Satu atau dua kalimat singkat di bawah logo footer.">
          <textarea
            className={textareaClass}
            value={data.footerTagline}
            onChange={(event) => patch((draft) => ({ ...draft, footerTagline: event.target.value }))}
          />
        </Field>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Field label="Rentang harga">
            <input className={inputClass} value={data.priceRange} onChange={(event) => patch((draft) => ({ ...draft, priceRange: event.target.value }))} />
          </Field>
          <Field label="Telepon">
            <input className={inputClass} value={data.phone} onChange={(event) => patch((draft) => ({ ...draft, phone: event.target.value }))} />
          </Field>
        </div>
      </Card>

      <Card title="Kontak" subtitle="Email dan WhatsApp yang ditampilkan serta dipakai tautan wa.me.">
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Email">
            <input className={inputClass} type="email" value={data.email} onChange={(event) => patch((draft) => ({ ...draft, email: event.target.value }))} />
          </Field>
          <Field label="Nomor WhatsApp (digit + kode negara)">
            <input className={inputClass} inputMode="numeric" value={data.whatsapp} onChange={(event) => patch((draft) => ({ ...draft, whatsapp: event.target.value.replace(/\D/g, "") }))} />
          </Field>
          <Field label="WhatsApp tampil">
            <input className={inputClass} value={data.whatsappDisplay} onChange={(event) => patch((draft) => ({ ...draft, whatsappDisplay: event.target.value }))} />
          </Field>
        </div>
      </Card>

      <Card title="Alamat & peta" subtitle="Alamat juga dipakai untuk data terstruktur LocalBusiness.">
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Alamat" className="md:col-span-2">
            <input className={inputClass} value={data.address.street} onChange={(event) => patch((draft) => ({ ...draft, address: { ...draft.address, street: event.target.value } }))} />
          </Field>
          <Field label="Kecamatan/kota">
            <input className={inputClass} value={data.address.locality} onChange={(event) => patch((draft) => ({ ...draft, address: { ...draft.address, locality: event.target.value } }))} />
          </Field>
          <Field label="Kode pos">
            <input className={inputClass} value={data.address.postalCode} onChange={(event) => patch((draft) => ({ ...draft, address: { ...draft.address, postalCode: event.target.value } }))} />
          </Field>
          <Field label="Kode negara (2 huruf)">
            <input className={inputClass} value={data.address.country} onChange={(event) => patch((draft) => ({ ...draft, address: { ...draft.address, country: event.target.value.toUpperCase().slice(0, 2) } }))} />
          </Field>
          <Field label="Nama negara">
            <input className={inputClass} value={data.address.countryName} onChange={(event) => patch((draft) => ({ ...draft, address: { ...draft.address, countryName: event.target.value } }))} />
          </Field>
          <Field label="Latitude">
            <input
              className={inputClass}
              inputMode="decimal"
              value={data.geo.latitude}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isFinite(value)) patch((draft) => ({ ...draft, geo: { ...draft.geo, latitude: value } }));
              }}
            />
          </Field>
          <Field label="Longitude">
            <input
              className={inputClass}
              inputMode="decimal"
              value={data.geo.longitude}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isFinite(value)) patch((draft) => ({ ...draft, geo: { ...draft.geo, longitude: value } }));
              }}
            />
          </Field>
          <Field label="Query peta">
            <input className={inputClass} value={data.maps.query} onChange={(event) => patch((draft) => ({ ...draft, maps: { ...draft.maps, query: event.target.value } }))} />
          </Field>
          <Field label="URL petunjuk arah (https)">
            <input className={inputClass} value={data.maps.directions} onChange={(event) => patch((draft) => ({ ...draft, maps: { ...draft.maps, directions: event.target.value } }))} />
          </Field>
        </div>
      </Card>

      <Card title="Info akses" subtitle="Tiga catatan yang tampil di bawah peta halaman Kontak.">
        <div className="grid gap-3 md:grid-cols-3">
          <Field label="Patokan">
            <textarea
              className={textareaClass}
              value={data.access.landmark}
              onChange={(event) => patch((draft) => ({ ...draft, access: { ...draft.access, landmark: event.target.value } }))}
            />
          </Field>
          <Field label="Parkir">
            <textarea
              className={textareaClass}
              value={data.access.parking}
              onChange={(event) => patch((draft) => ({ ...draft, access: { ...draft.access, parking: event.target.value } }))}
            />
          </Field>
          <Field label="Transportasi umum">
            <textarea
              className={textareaClass}
              value={data.access.transit}
              onChange={(event) => patch((draft) => ({ ...draft, access: { ...draft.access, transit: event.target.value } }))}
            />
          </Field>
        </div>
      </Card>

      <Card title="Jam operasional" subtitle="Tujuh hari; dipakai badge buka/tutup dan JSON-LD.">
        <div className="flex flex-col gap-2">
          {data.hours.map((entry, index) => (
            <div key={entry.day} className="grid gap-2 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3 sm:grid-cols-[1fr_120px_120px]">
              <input
                className={inputClass}
                value={entry.label}
                aria-label={`Nama hari ${entry.day}`}
                onChange={(event) =>
                  patch((draft) => {
                    draft.hours[index].label = event.target.value;
                    return draft;
                  })
                }
              />
              <input
                className={inputClass}
                value={entry.open}
                aria-label={`Jam buka ${entry.label}`}
                placeholder="09:00"
                onChange={(event) =>
                  patch((draft) => {
                    draft.hours[index].open = event.target.value;
                    return draft;
                  })
                }
              />
              <input
                className={inputClass}
                value={entry.close}
                aria-label={`Jam tutup ${entry.label}`}
                placeholder="18:00"
                onChange={(event) =>
                  patch((draft) => {
                    draft.hours[index].close = event.target.value;
                    return draft;
                  })
                }
              />
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="Media sosial"
        subtitle="Tautan yang tampil di footer dan hero beranda."
        action={
          <AddButton
            label="Tambah sosial"
            disabled={!canEdit || data.socials.length >= 10}
            onClick={() => patch((draft) => ({ ...draft, socials: [...draft.socials, { label: "", href: "https://" }] }))}
          />
        }
      >
        {data.socials.length === 0 ? (
          <p className="text-[13px] text-(--dash-text-secondary)">Belum ada akun sosial.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {data.socials.map((entry, index) => (
              <li key={index} className="flex items-start gap-2">
                <input
                  className={inputClass}
                  value={entry.label}
                  placeholder="Instagram"
                  aria-label={`Label sosial ${index + 1}`}
                  onChange={(event) =>
                    patch((draft) => {
                      draft.socials[index].label = event.target.value;
                      return draft;
                    })
                  }
                />
                <input
                  className={inputClass}
                  value={entry.href}
                  placeholder="https://..."
                  aria-label={`URL sosial ${index + 1}`}
                  onChange={(event) =>
                    patch((draft) => {
                      draft.socials[index].href = event.target.value;
                      return draft;
                    })
                  }
                />
                <RowActions
                  label={`sosial ${index + 1}`}
                  disabled={!canEdit}
                  onUp={index > 0 ? () => patch((draft) => ({ ...draft, socials: moveItem(draft.socials, index, -1) })) : undefined}
                  onDown={index < data.socials.length - 1 ? () => patch((draft) => ({ ...draft, socials: moveItem(draft.socials, index, 1) })) : undefined}
                  onDelete={() => patch((draft) => ({ ...draft, socials: draft.socials.filter((_, i) => i !== index) }))}
                />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <SaveBar pending={pending} canEdit={canEdit} onSave={save} />
    </div>
  );
}
