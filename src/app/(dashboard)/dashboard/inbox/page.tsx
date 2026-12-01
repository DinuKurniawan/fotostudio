import { requireScope, listMessages } from "@/lib/dashboard/queries";
import { Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconMail } from "@/components/dashboard/icons";
import { InboxList } from "./inbox-list";
import { Suspense } from "react";

export const instant = false;

export default function InboxPage() {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Inbox" description="Pesan dari formulir kontak situs. Balasan dikirim lewat email." />
      <Suspense fallback={<div className="h-96 rounded-(--dash-radius-card) bg-(--dash-surface-muted)" aria-hidden="true" />}>
        <InboxBody />
      </Suspense>
    </div>
  );
}

async function InboxBody() {
  await requireScope("inbox");
  const messages = await listMessages();

  if (messages.length === 0) {
    return (
      <Card>
        <EmptyState icon={<IconMail size={32} />} title="Belum ada pesan" description="Pesan dari formulir kontak akan muncul di sini." />
      </Card>
    );
  }

  return (
    <InboxList
      messages={messages.map((message) => ({
        id: message.id,
        nama: message.nama,
        email: message.email,
        subjek: message.subjek,
        pesan: message.pesan,
        status: message.status,
        createdAt: new Date(message.createdAt).toISOString(),
      }))}
    />
  );
}
