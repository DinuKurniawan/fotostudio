import Link from "next/link";
import { requireScope, listPosts } from "@/lib/dashboard/queries";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { BlogManager, type PostRow } from "./blog-manager";

export const instant = false;

export default async function BlogManagePage() {
  const user = await requireScope("manage");
  const posts = await listPosts();
  const rows: PostRow[] = posts.map((post) => ({
    id: post.id,
    judul: post.judul,
    slug: post.slug,
    kategori: post.kategori,
    ringkas: post.ringkas,
    isi: post.isi,
    sampul: post.sampul,
    sampulAlt: post.sampulAlt,
    status: post.status,
    publishedAt: post.publishedAt?.toISOString() ?? null,
    updatedAt: post.updatedAt.toISOString(),
  }));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Blog"
        description="Tulis, jadwalkan, terbitkan, dan arsipkan artikel Journal."
        actions={
          <Link
            href="/dashboard/manage"
            className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
          >
            <IconChevronLeft size={16} />
            Kembali
          </Link>
        }
      />
      <BlogManager posts={rows} canEdit={user.role === "OWNER" || user.role === "EDITOR"} />
    </div>
  );
}
