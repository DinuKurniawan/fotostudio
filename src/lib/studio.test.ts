import test from "node:test";
import assert from "node:assert/strict";
import {
  addStudioEntry,
  emptyStudioData,
  normaliseStudioPhoto,
  parseStudioData,
  removeStudioEntry,
  reorderStudioEntry,
  replaceStudioEntry,
  sortStudioItems,
  studioRoomSchema,
} from "./studio";

const room = {
  id: "room-a",
  nama: "Studio A",
  deskripsi: "Ruang utama",
  ukuran: "8 × 12 m",
  kapasitas: 8,
  jam: "09.00–18.00",
  foto: "/images/studio/a.jpg",
  dapatDipesan: true,
  tampil: true,
  urutan: 0,
};

test("stored studio JSON degrades to empty data instead of throwing", () => {
  assert.deepEqual(parseStudioData(null), emptyStudioData());
  assert.deepEqual(parseStudioData({ ruang: "bukan array" }), emptyStudioData());
  assert.deepEqual(parseStudioData({ ruang: [room], tema: [] }), {
    ...emptyStudioData(),
    ruang: [room],
  });
});

test("room schema fills defaults and validates bounds", () => {
  const parsed = studioRoomSchema.parse({ id: "r1", nama: "Ruang kecil" });
  assert.equal(parsed.kapasitas, 1);
  assert.equal(parsed.dapatDipesan, true);
  assert.equal(parsed.tampil, true);
  assert.equal(parsed.foto, "");
  assert.equal(studioRoomSchema.safeParse({ id: "r1", nama: "Ruang", kapasitas: 501 }).success, false);
  assert.equal(studioRoomSchema.safeParse({ id: "r1", nama: "R" }).success, false);
});

test("public lists hide unpublished rows and follow urutan", () => {
  const rows = sortStudioItems([
    { ...room, id: "b", urutan: 2 },
    { ...room, id: "c", urutan: 1, tampil: false },
    { ...room, id: "a", urutan: 0 },
  ]);
  assert.deepEqual(rows.map((row) => row.id), ["a", "b"]);
});

test("studio entries keep contiguous order through add, move, edit, delete", () => {
  const second = { ...room, id: "room-b", nama: "Studio B", urutan: 1 };
  const base = { ...emptyStudioData(), ruang: [room, second] };

  const added = addStudioEntry(base, "ruang", { ...room, id: "room-c", nama: "Studio C", urutan: 99 });
  assert.deepEqual(added.ruang.map((row) => row.id), ["room-a", "room-b", "room-c"]);
  assert.equal(added.ruang[2].urutan, 2);

  const moved = reorderStudioEntry(base, "ruang", "room-b", -1);
  assert.deepEqual(moved.ruang.map((row) => row.id), ["room-b", "room-a"]);
  assert.deepEqual(moved.ruang.map((row) => row.urutan), [0, 1]);

  const edited = replaceStudioEntry(base, "ruang", { ...room, nama: "Studio A besar", urutan: 99 });
  assert.equal(edited.ruang[0].nama, "Studio A besar");
  assert.equal(edited.ruang[0].urutan, 0);

  const removed = removeStudioEntry(base, "ruang", "room-a");
  assert.deepEqual(removed.ruang.map((row) => row.id), ["room-b"]);
  assert.equal(removed.ruang[0].urutan, 0);
  assert.equal(removeStudioEntry(base, "ruang", "tidak-ada"), base);
});

test("studio photos accept local paths and the studio bucket only", () => {
  const previous = process.env.R2_PUBLIC_URL;
  process.env.R2_PUBLIC_URL = "https://cdn.example.test";
  try {
    assert.equal(normaliseStudioPhoto(""), "");
    assert.equal(normaliseStudioPhoto("/images/studio/a.jpg"), "/images/studio/a.jpg");
    assert.equal(
      normaliseStudioPhoto("https://cdn.example.test/studio/a.jpg"),
      "https://cdn.example.test/studio/a.jpg",
    );
    assert.throws(() => normaliseStudioPhoto("https://hotlink.example/a.jpg"), /Foto harus/);
    assert.throws(() => normaliseStudioPhoto("//hotlink.example/a.jpg"), /Foto harus/);
  } finally {
    if (previous === undefined) delete process.env.R2_PUBLIC_URL;
    else process.env.R2_PUBLIC_URL = previous;
  }
});
