import test from "node:test";
import assert from "node:assert/strict";
import { showreelEmbed } from "./showreel";

test("showreelEmbed accepts YouTube and Vimeo share links", () => {
  assert.equal(
    showreelEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0",
  );
  assert.equal(
    showreelEmbed("https://youtu.be/dQw4w9WgXcQ?t=10"),
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0",
  );
  assert.equal(
    showreelEmbed("https://www.youtube.com/shorts/dQw4w9WgXcQ"),
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0",
  );
  assert.equal(
    showreelEmbed("https://vimeo.com/76979871"),
    "https://player.vimeo.com/video/76979871?autoplay=1",
  );
});

test("showreelEmbed rejects missing, non-https, and unknown hosts", () => {
  assert.equal(showreelEmbed(""), null);
  assert.equal(showreelEmbed("javascript:alert(1)"), null);
  assert.equal(showreelEmbed("http://vimeo.com/76979871"), null);
  assert.equal(showreelEmbed("https://example.com/video"), null);
  assert.equal(showreelEmbed("https://www.youtube.com/watch?v=short"), null);
});
