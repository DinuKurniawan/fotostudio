import test from "node:test";
import assert from "node:assert/strict";
import { activePromoUntil } from "./packages";

const NOW = Date.parse("2026-12-04T10:00:00+07:00");

test("promo is active only with a discount and a future end date", () => {
  assert.equal(
    activePromoUntil({ hargaCoret: 1_000, promoBerakhir: "2026-12-31T23:59:59+07:00" }, NOW),
    "2026-12-31T23:59:59+07:00",
  );
});

test("promo without a discount is inactive", () => {
  assert.equal(
    activePromoUntil({ hargaCoret: null, promoBerakhir: "2026-12-31T23:59:59+07:00" }, NOW),
    null,
  );
});

test("promo without an end date is inactive", () => {
  assert.equal(activePromoUntil({ hargaCoret: 1_000, promoBerakhir: null }, NOW), null);
});

test("expired and malformed end dates are inactive", () => {
  assert.equal(
    activePromoUntil({ hargaCoret: 1_000, promoBerakhir: "2026-12-03T23:59:59+07:00" }, NOW),
    null,
  );
  assert.equal(activePromoUntil({ hargaCoret: 1_000, promoBerakhir: "not-a-date" }, NOW), null);
});
