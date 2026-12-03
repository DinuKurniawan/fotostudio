import test from "node:test";
import assert from "node:assert/strict";
import { parseBookingDraft, parseBookingSelection } from "./public-storage";

const NOW = Date.parse("2026-12-03T10:00:00.000Z");

function draft(overrides: Record<string, unknown> = {}) {
  return {
    version: 1,
    step: 3,
    paketId: "wedding-essential",
    addonIds: ["makeup", "album"],
    tanggal: "2026-12-20",
    ruang: "studio-a",
    nama: "Rani",
    whatsapp: "081234567890",
    email: "rani@example.com",
    jumlahOrang: "2",
    catatan: "",
    kodePromo: "",
    setuju: false,
    updatedAt: NOW - 1000,
    ...overrides,
  };
}

test("valid draft restores fields", () => {
  const parsed = parseBookingDraft(draft(), NOW);
  assert.equal(parsed?.paketId, "wedding-essential");
  assert.deepEqual(parsed?.addonIds, ["makeup", "album"]);
  assert.equal(parsed?.step, 3);
});

test("expired, future, or wrong-version draft is ignored", () => {
  assert.equal(parseBookingDraft(draft({ updatedAt: NOW - 25 * 60 * 60 * 1000 }), NOW), null);
  assert.equal(parseBookingDraft(draft({ updatedAt: NOW + 10 * 60 * 1000 }), NOW), null);
  assert.equal(parseBookingDraft(draft({ version: 2 }), NOW), null);
});

test("draft only resumes steps 1-4 and drops junk values", () => {
  assert.equal(parseBookingDraft(draft({ step: 5 }), NOW), null);
  assert.equal(parseBookingDraft({ ...draft(), updatedAt: "x" }, NOW), null);

  const parsed = parseBookingDraft(
    draft({
      addonIds: ["ok", 7, "", "x".repeat(200)],
      nama: 42,
      setuju: "yes",
      jumlahOrang: "999999999",
    }),
    NOW,
  );
  assert.deepEqual(parsed?.addonIds, ["ok", "x".repeat(100)]);
  assert.equal(parsed?.nama, "");
  assert.equal(parsed?.setuju, false);
  assert.equal(parsed?.jumlahOrang, "9999");
});

test("selection needs at least one package or add-on", () => {
  assert.equal(parseBookingSelection({ paket: null, addons: [], updatedAt: NOW }), null);
  assert.equal(
    parseBookingSelection({ paket: { id: "", nama: "X", harga: 1 }, addons: [] }),
    null,
  );
  assert.equal(
    parseBookingSelection({ paket: null, addons: [{ id: "a", nama: "A", harga: -1 }] }),
    null,
  );

  const parsed = parseBookingSelection({
    paket: { id: "p", nama: "Paket", harga: 250000 },
    addons: [{ id: "a", nama: "Add-on", harga: 50000 }, null],
    updatedAt: NOW,
  });
  assert.equal(parsed?.paket?.harga, 250000);
  assert.deepEqual(
    parsed?.addons.map((entry) => entry.id),
    ["a"],
  );
});
