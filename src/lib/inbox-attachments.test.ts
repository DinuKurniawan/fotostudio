import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ATTACHMENT_MAX_FILES,
  declaredAttachmentKind,
  safeAttachmentName,
  sniffAttachmentType,
} from "./inbox-attachments";

test("sniffs allowed attachment bytes", () => {
  assert.equal(sniffAttachmentType(new TextEncoder().encode("%PDF-1.7")), "pdf");
  assert.equal(sniffAttachmentType(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])), "jpg");
  assert.equal(
    sniffAttachmentType(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    "png",
  );
  assert.equal(sniffAttachmentType(new TextEncoder().encode("<html>")), null);
  assert.equal(ATTACHMENT_MAX_FILES, 3);
});

test("maps declared types and sanitises file names", () => {
  assert.equal(declaredAttachmentKind("application/pdf"), "pdf");
  assert.equal(declaredAttachmentKind("image/jpeg"), "jpg");
  assert.equal(declaredAttachmentKind("image/png"), "png");
  assert.equal(declaredAttachmentKind("text/html"), null);

  assert.equal(safeAttachmentName("../../brief.pdf"), "brief.pdf");
  assert.equal(safeAttachmentName('undangan "akhir".pdf'), "undangan akhir.pdf");
  assert.equal(safeAttachmentName("   "), "lampiran");
  assert.equal(safeAttachmentName("a".repeat(200)).length, 120);
});
