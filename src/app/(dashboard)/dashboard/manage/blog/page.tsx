import { requireScope, listPosts } from "@/lib/dashboard/queries";
import { CONTENT_STATUS, formatDate } from "@/lib/dashboard/format";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconFile } from "@/components/dashboard/icons";

export const instant = false;

export default async function BlogManagePage() {
  await requireScope("manage");
  const posts = await listPosts();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Blog" description="Artikel Journal yang tampil di situs publik." />
      {posts.length === 0 ? (
        <Card>
          <EmptyState icon={<IconFile size={32} />} title="Belum ada artikel di database" description="Setiap artikel yang disimpan di database akan muncul di sini dan di halaman Journal." />
        </Card>
      ) : (
        <Card>
          <ul className="divide-y divide-(--dash-border)">
            {posts.map((post) => {
              const status = CONTENT_STATUS[post.status];
              return (
                <li key={post.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium text-(--dash-ink)">{post.judul}</span>
                    <span className="block text-[12px] text-(--dash-text-secondary)">
                      {post.kategori} · {formatDate(post.createdAt)}
                    </span>
                  </span>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
