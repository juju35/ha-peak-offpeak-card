// Keyboard access, readable names and reduced motion.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CONFIG } from "../scripts/mock-states.mjs";
import { load, makeHass } from "./load.mjs";
import { source } from "./source.mjs";

const tc = load();
const clickables = (html) => html.match(/<[a-z-]+\b[^>]*\bdata-(?:entity|action)="[^"]*"[^>]*>/g) || [];

test("every clickable element of the full and mini cards can be reached and used from the keyboard", async () => {
  const full = new tc.PeakOffpeakCard();
  full.setConfig(CONFIG);
  full.hass = makeHass();
  const mini = new tc.PeakOffpeakMiniCard();
  mini.setConfig(CONFIG);
  mini.hass = makeHass();
  await new Promise((r) => setTimeout(r, 10));
  for (const card of [full, mini]) {
    const tags = clickables(card.shadowRoot.innerHTML);
    assert.ok(tags.length > 1);
    for (const tag of tags) {
      if (tag.startsWith("<button")) continue;
      assert.match(tag, /\brole="button"/, tag);
      assert.match(tag, /\btabindex="0"/, tag);
    }
  }
});

test("Enter and Space on a button role act as a click", () => {
  const card = new tc.PeakOffpeakCard();
  let clicks = 0;
  let prevented = 0;
  const target = { getAttribute: (a) => (a === "role" ? "button" : null), click: () => clicks++ };
  for (const key of ["Enter", " ", "a"]) card.shadowRoot.listeners.keydown({ key, target, preventDefault: () => prevented++ });
  assert.equal(clicks, 2);
  assert.equal(prevented, 2);
});

test("the dial, the gauge and the status have a name, the pictures are hidden from screen readers", async () => {
  const card = new tc.PeakOffpeakCard();
  card.setConfig(CONFIG);
  card.hass = makeHass();
  await new Promise((r) => setTimeout(r, 10));
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="dial[^"]*" role="img" aria-label="Peak hours · 6 hr 18 min until Off-peak"/);
  assert.match(html, /class="gauge"[^>]*role="img" aria-label="Off-peak share: 46 %"/);
  assert.match(html, /class="chip[^"]*"[^>]*aria-label="Peak hours"/);
  assert.match(html, /<svg class="scene[^"]*"[^>]*aria-hidden="true"/);
  assert.match(html, /<label class="gauge-k" for="sim-\d+">/);
  assert.match(html, /class="sim-out" aria-live="polite" aria-atomic="true"/);
});

test("every animation stops with the reduced motion setting", () => {
  const src = source;
  assert.match(src, /@media \(prefers-reduced-motion: reduce\) \{ \*, \*::before, \*::after \{ transition: none !important; animation: none !important; \} \}/);
});
