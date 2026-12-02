-- Portfolio category display settings. Slugs stay fixed because packages,
-- bookings, and /portofolio/[kategori] URLs already reference them.
CREATE TABLE "categories" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "tab" TEXT NOT NULL,
    "eyebrow" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "tampil" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- Carry the copy that was hardcoded in src/lib/categories.ts.
INSERT INTO "categories" ("id", "slug", "nama", "tab", "eyebrow", "deskripsi", "urutan", "tampil", "createdAt", "updatedAt") VALUES
('cat_wedding', 'wedding', 'Wedding & Pre-wedding', 'Wedding', 'Wedding', 'Dari akad yang tenang sampai resepsi yang riuh - kami mengikuti alur hari tanpa mengganggu momennya.', 0, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('cat_graduation', 'graduation', 'Graduation', 'Graduation', 'Graduation', 'Sesi wisuda yang rapi dan cepat: potret toga, foto keluarga, dan momen lempar topi dalam satu jadwal.', 1, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('cat_family', 'family', 'Family & Maternity', 'Family', 'Family', 'Sesi keluarga dan kehamilan dengan arahan santai, cocok untuk anak yang sulit duduk diam.', 2, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('cat_product', 'product', 'Product & Commercial', 'Product', 'Commercial', 'Foto produk dan katalog dengan latar bersih, warna akurat, dan file siap pakai untuk toko online.', 3, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('cat_studio', 'studio', 'Self-Photo Studio', 'Studio', 'Studio', 'Booth self-photo dan potret studio dengan properti, latar warna, dan timer yang bisa kamu atur sendiri.', 4, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
