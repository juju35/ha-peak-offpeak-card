import assert from "node:assert/strict";
import { test } from "node:test";
import { AFTERNOON, CONFIG, HC_ID, HP_ID, NIGHT, offPeak, states, statistics, statisticsLoss } from "../scripts/mock-states.mjs";
import { load, makeHass } from "./load.mjs";

const tick = () => new Promise((r) => setTimeout(r, 10));
const TZ = "Europe/Paris";
const html = (card) => card.shadowRoot.innerHTML;
const text = (card) => html(card).replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

const newCard = async (config = CONFIG, { now = AFTERNOON, overrides = {}, hass = {}, mini = false } = {}) => {
  const tc = load({ now });
  const card = new (mini ? tc.PeakOffpeakMiniCard : tc.PeakOffpeakCard)();
  card.setConfig(config);
  card.hass = makeHass(overrides, hass);
  card.connectedCallback();
  await tick();
  return { tc, card };
};

const tc = load();
const plain = (v) => JSON.parse(JSON.stringify(v));

test("periods are read from binary sensors and tariff labels", () => {
  for (const v of ["on", true, "HC", "HC..", "HEURES CREUSES", "Heures creuses", "off-peak"]) assert.equal(tc.periodOf(v), "hc", String(v));
  for (const v of ["off", false, "HP", "HP..", "HEURES PLEINES", "Heures pleines", "peak"]) assert.equal(tc.periodOf(v), "hp", String(v));
  assert.equal(tc.periodOf("unknown"), null);
});

test("off-peak hours are parsed from a string or a list", () => {
  assert.deepEqual(plain(tc.parseRanges("22:00-06:00")), [[1320, 360]]);
  assert.deepEqual(plain(tc.parseRanges(["12:30-14:30", "23h00-07h00"])), [
    [750, 870],
    [1380, 420],
  ]);
  assert.deepEqual(plain(tc.parseRanges("nonsense")), [[1320, 360]]);
});

test("seasonal off-peak hours: the first season listing the month wins, else offpeak_hours", () => {
  const config = { offpeak_hours: "22:30-06:30", offpeak_seasons: [{ months: [4, 5, 6, 7, 8, 9, 10], hours: "02:00-06:00, 11:00-15:00" }] };
  assert.deepEqual(plain(tc.rangesFor(config, 7)), [
    [120, 360],
    [660, 900],
  ]);
  assert.deepEqual(plain(tc.rangesFor(config, 12)), [[1350, 390]]);
  // An hour of the statistics counts by its middle: with 22:30-06:30, 22:00-23:00 is off-peak and 06:00-07:00 peak.
  assert.equal(tc.hourIsOffpeak(Date.parse("2026-12-10T22:00:00+01:00"), TZ, config), true);
  assert.equal(tc.hourIsOffpeak(Date.parse("2026-12-11T06:00:00+01:00"), TZ, config), false);
  assert.equal(tc.hourIsOffpeak(Date.parse("2026-12-10T21:00:00+01:00"), TZ, config), false);
  assert.equal(tc.hourIsOffpeak(Date.parse("2026-07-10T12:00:00+02:00"), TZ, config), true);
});

test("the current period and its bounds follow the off-peak hours in Paris time", () => {
  const r = tc.parseRanges("22:00-06:00");
  const at = (iso) => tc.periodAt(Date.parse(iso), TZ, r);
  const peak = at(AFTERNOON);
  assert.equal(peak.period, "hp");
  assert.equal(peak.start, Date.parse("2026-12-10T06:00:00+01:00"));
  assert.equal(peak.end, Date.parse("2026-12-10T22:00:00+01:00"));
  const night = at(NIGHT);
  assert.equal(night.period, "hc");
  assert.equal(night.end, Date.parse("2026-12-11T06:00:00+01:00"));
  // Summer time: the bounds keep their wall-clock time.
  assert.equal(at("2026-07-01T12:00:00+02:00").end, Date.parse("2026-07-01T22:00:00+02:00"));
});

test("the dial's arcs: one per range, split at midnight", () => {
  assert.deepEqual(plain(tc.dialArcs(tc.parseRanges("22:00-06:00"))), [
    [1320 / 1440, 1],
    [0, 0.25],
  ]);
  assert.deepEqual(plain(tc.dialArcs(tc.parseRanges("12:00-14:00"))), [[0.5, 14 / 24]]);
});

test("the ZLinky's tier indexes and tariff period are found; tiers of a Tempo meter are not", () => {
  const found = tc.discover(makeHass());
  assert.equal(found.hc.entity, HC_ID);
  assert.equal(found.hp.entity, HP_ID);
  assert.equal(found.period.entity, "sensor.zlinky_active_register_tier_delivered");
  assert.equal(found.total.entity, "sensor.zlinky_current_summ_delivered");
  const kwh = { unit_of_measurement: "kWh", device_class: "energy" };
  const tempo = tc.discover(makeHass({ "sensor.zlinky_current_tier3_summ_delivered": { state: "1", attributes: kwh } }));
  assert.equal(tempo.hc, undefined);
  assert.equal(tempo.hp, undefined);
});

test("Linky TIC by translation key; a price sensor named like an index is not an index", () => {
  const kwh = { unit_of_measurement: "kWh", device_class: "energy" };
  const hass = {
    states: {
      "sensor.linky_hc": { entity_id: "sensor.linky_hc", state: "1200", attributes: kwh },
      "sensor.linky_hp": { entity_id: "sensor.linky_hp", state: "1500", attributes: kwh },
      "sensor.tarif_index_heures_creuses": { entity_id: "sensor.tarif_index_heures_creuses", state: "0.16", attributes: { unit_of_measurement: "€/kWh" } },
    },
    entities: {
      "sensor.linky_hc": { entity_id: "sensor.linky_hc", platform: "linkytic", translation_key: "index_hchc" },
      "sensor.linky_hp": { entity_id: "sensor.linky_hp", platform: "linkytic", translation_key: "index_hchp" },
    },
  };
  const found = tc.discover(hass);
  assert.equal(found.hc.entity, "sensor.linky_hc");
  assert.equal(found.hp.entity, "sensor.linky_hp");
});

test("the options come first: two indexes, or one total index (an HA Linky statistic too)", () => {
  const h = makeHass();
  const both = tc.sourcesOf(h, { hc_entity: "sensor.a", hp_entity: "sensor.b" });
  assert.equal(both.hc.entity, "sensor.a");
  assert.equal(both.total, null);
  const total = tc.sourcesOf(h, { energy_entity: "linky:12345678901234_consumption" });
  assert.equal(total.hc, null);
  assert.equal(total.total.entity, "linky:12345678901234_consumption");
  assert.equal(total.total.stat, true);
  const found = tc.sourcesOf(h, {});
  assert.equal(found.hc.entity, HC_ID);
  assert.equal(found.total, null, "the indexes win over the total index");
});

test("consumption per month: from two monthly indexes, or a total split hour by hour", () => {
  const now = Date.parse(AFTERNOON);
  const u = tc.consumption({ hc: statistics.month[HC_ID], hp: statistics.month[HP_ID] }, now, TZ, {});
  assert.equal(u.months.length, 12);
  assert.equal(u.months[0].key, "2026-01");
  assert.equal(u.months[11].key, "2026-12");
  assert.equal(u.months[0].hc, 742);
  assert.equal(u.months[0].hp, 828);
  assert.equal(u.start, Date.parse("2026-01-01T00:00:00+01:00"));
  // A total index: 23:00 and 03:00 are off-peak, 12:00 and 20:00 peak (22:00-06:00).
  const h = (iso, change) => ({ start: Date.parse(iso), change });
  const t = tc.consumption({ total: [h("2026-12-09T23:00:00+01:00", 2), h("2026-12-10T03:00:00+01:00", 1.5), h("2026-12-10T12:00:00+01:00", 1), h("2026-12-10T20:00:00+01:00", 0.5)] }, now, TZ, {});
  assert.equal(t.months[11].hc, 3.5);
  assert.equal(t.months[11].hp, 1.5);
});

test("profitability: costs with subscriptions, break-even share, savings and forecast", () => {
  const now = Date.parse(AFTERNOON);
  const prices = tc.pricesOf({ ...CONFIG });
  const p = tc.profitability(tc.consumption({ hc: statistics.month[HC_ID], hp: statistics.month[HP_ID] }, now, TZ, {}), prices, now);
  assert.equal(p.hc, 4803);
  assert.equal(p.hp, 5681);
  assert.equal(p.status, "gain");
  assert.ok(Math.abs(p.share - 4803 / 10484) < 1e-9);
  const months = p.days / (365.25 / 12);
  assert.ok(Math.abs(p.costHchp - (4803 * 0.1635 + 5681 * 0.2081 + months * 16.12)) < 1e-6);
  assert.ok(Math.abs(p.costBase - (10484 * 0.1952 + months * 15.65)) < 1e-6);
  // At the break-even share both plans cost the same.
  const at = p.breakEven;
  const hchp = 10484 * at * 0.1635 + 10484 * (1 - at) * 0.2081 + months * 16.12;
  assert.ok(Math.abs(hchp - p.costBase) < 1e-6);
  assert.equal(p.toShift, 0);
  assert.ok(Math.abs(p.forecast - (p.savings * 365) / p.days) < 1e-9);
  // Below the break-even share: the kWh to move a year to reach it.
  const loss = tc.profitability(tc.consumption({ hc: statisticsLoss.month[HC_ID], hp: statisticsLoss.month[HP_ID] }, now, TZ, {}), prices, now);
  assert.equal(loss.status, "loss");
  assert.ok(Math.abs(loss.toShift - (loss.breakEven - loss.share) * loss.yearKwh) < 1e-6);
  // Moving points of consumption off-peak saves the spread on them.
  assert.ok(Math.abs(tc.simulate(p, 10) - 0.1 * p.yearKwh * (0.2081 - 0.1635)) < 1e-9);
});

test("the full card: dial and countdown, verdict, gauge, trend, advice, simulation and appliances", async () => {
  const { card } = await newCard();
  const t = text(card);
  assert.match(html(card), /class="dial {2}c-hp" role="img" aria-label="Peak hours · 6 hr 18 min until Off-peak"/);
  assert.match(t, /Current price €0\.2081\/kWh 6:00 AM – 10:00 PM/);
  assert.match(t, /Then Off-peak hours €0\.1635\/kWh from 10:00 PM/);
  assert.match(t, /Peak \/ Off-peak saves you €78 a year/);
  assert.match(t, /Break-even 30 %/);
  assert.match(html(card), /class="mark st-gain" style="left:45\.8%"/);
  assert.match(t, /Saved against Base €73\.66 Last 343 days/);
  assert.equal((html(card).match(/<div class="m" /g) || []).length, 12);
  assert.match(t, /Past the break-even share \(30 %\) 16 points ahead/);
  assert.match(t, /\+€50 a year, so \+€128 a year against Base/);
  assert.match(t, /Peak-hour use · last 30 days Dishwasher 21\.0 kWh €11 a year if shifted/);
});

test("the statistics: the indexes per month over 12 months, the appliances per hour over 30 days, in kWh", async () => {
  const { card } = await newCard();
  const calls = card._hass.calls;
  assert.equal(calls.length, 2);
  assert.equal(calls[0].period, "month");
  assert.deepEqual(plain(calls[0].statistic_ids), [HC_ID, HP_ID]);
  assert.equal(calls[0].start_time, new Date(Date.parse("2026-01-01T00:00:00+01:00")).toISOString());
  assert.deepEqual(plain(calls[0].units), { energy: "kWh" });
  assert.equal(calls[1].period, "hour");
  assert.equal(calls[1].statistic_ids.length, 3);
  // A total index alone is read per hour.
  const { card: total } = await newCard({ energy_entity: "sensor.zlinky_current_summ_delivered" });
  assert.equal(total._hass.calls[0].period, "hour");
});

test("a plan that costs more than Base: red verdict, kWh to shift, warning on the roof at peak hours", async () => {
  const { card } = await newCard(CONFIG, { hass: { stats: statisticsLoss } });
  const t = text(card);
  assert.match(t, /Base would cost you €75 less a year/);
  assert.match(t, /Off-peak share to reach: 30 % 1,675 kWh/);
  assert.match(html(card), /<svg class="scene c-hp p-hp st-loss"/);
  assert.match(html(card), /class="type-icon c-hp st-loss"/);
});

test("the simulation slider changes the forecast", async () => {
  const { card } = await newCard();
  card.shadowRoot.listeners.input({ target: { dataset: { sim: "" }, value: "20" } });
  assert.match(text(card), /Simulate: \+20 points/);
  assert.match(text(card), /\+€99 a year, so \+€178 a year against Base/);
});

test("statistics that cannot be read, or no index at all: a line says so, no zero", async () => {
  const { card } = await newCard(CONFIG, {
    hass: {
      stats: () => {
        throw new Error("no");
      },
    },
  });
  assert.match(text(card), /No consumption in the statistics yet/);
  assert.doesNotMatch(text(card), /€0\.00/);
  const t = load();
  const none = new t.PeakOffpeakCard();
  none.setConfig({});
  none.hass = { ...makeHass(), states: {}, entities: {} };
  assert.match(text(none), /No energy index found/);
  assert.match(text(none), /until Off-peak/, "the period still shows from the off-peak hours");
});

test("a failed refresh keeps the figures already read", async () => {
  const { card } = await newCard();
  card._hass.callWS = async () => {
    throw new Error("down");
  };
  card._stats = { ...card._stats, at: 0 };
  card._update();
  await tick();
  assert.match(text(card), /saves you €78 a year/);
});

test("off-peak at night: moon, lit windows, the next peak price", async () => {
  const { card } = await newCard(CONFIG, { now: NIGHT, overrides: offPeak });
  assert.match(html(card), /<svg class="scene c-hc p-hc st-gain"/);
  assert.match(html(card), /class="night"/);
  assert.match(text(card), /Then Peak hours €0\.2081\/kWh from 6:00 AM/);
});

test("when the meter disagrees with the off-peak hours, no countdown is shown", async () => {
  const { card } = await newCard(CONFIG, { overrides: offPeak });
  assert.match(html(card), /class="dial {2}c-hc" role="img" aria-label="Off-peak hours"/);
});

test("sections can be hidden or folded, and fold back on a click elsewhere", async () => {
  const { tc: t, card } = await newCard({ ...CONFIG, show_coach: false, collapsed: ["profitability"] });
  assert.doesNotMatch(html(card), /Optimization/);
  assert.match(html(card), /data-section="profitability" aria-expanded="false"/);
  assert.doesNotMatch(text(card), /saves you/);
  const title = { dataset: { action: "toggle_section", section: "profitability" } };
  card.events = [];
  card.shadowRoot.listeners.click({ composedPath: () => [title, card], stopPropagation() {} });
  assert.match(text(card), /saves you/);
  assert.ok(card.events.some((e) => e.type === "iron-resize"));
  t.fire("pointerdown", { composedPath: () => [] });
  t.fire("pointerup", { composedPath: () => [] });
  assert.doesNotMatch(text(card), /saves you/);
});

test("the masonry size follows the drawn height, 7 before the card is drawn", async () => {
  const { card } = await newCard();
  assert.equal(card.getCardSize(), 7);
  card.shadowRoot.querySelector = (sel) => (sel === "ha-card" ? { offsetHeight: 420 } : null);
  assert.equal(card.getCardSize(), 9);
});

test("the mini card shows the dial, the share and the savings, and switches to the full card and back", async () => {
  const { tc: t, card } = await newCard(CONFIG, { mini: true });
  assert.match(html(card), /class="dial small c-hp"/);
  assert.match(text(card), /Off-peak share 46 % vs Base \/ year €78/);
  assert.deepEqual(plain(card.getGridOptions()), { columns: 6, min_columns: 3, rows: "auto" });
  card.shadowRoot.listeners.click({ composedPath: () => [{ dataset: { action: "zoom" } }, card], stopPropagation() {}, detail: 1 });
  assert.match(text(card), /Profitability/);
  t.fire("pointerdown", { composedPath: () => [] });
  t.fire("pointerup", { composedPath: () => [] });
  assert.doesNotMatch(text(card), /Profitability/);
  const noZoom = await newCard({ zoom: false }, { mini: true });
  assert.doesNotMatch(html(noZoom.card), /data-action="zoom"/);
});

test("a click on an appliance or the period pill opens its entity", async () => {
  const { card } = await newCard();
  assert.match(html(card), /data-entity="sensor\.zlinky_active_register_tier_delivered"/);
  card.shadowRoot.listeners.click({ composedPath: () => [{ dataset: { entity: "sensor.dishwasher_energy" } }, card], stopPropagation() {} });
  const ev = card.events.at(-1);
  assert.equal(ev.type, "hass-more-info");
  assert.equal(ev.detail.entityId, "sensor.dishwasher_energy");
});

test("the cards are translated", async () => {
  const { card } = await newCard({ ...CONFIG, language: "fr" });
  assert.match(text(card), /Heures pleines/);
  assert.match(text(card), /avant les HC/);
  assert.match(text(card), /Rentabilité/);
});

test("every language has every text, and the editor lists them all", () => {
  const keys = Object.keys(tc.STRINGS.en).sort();
  for (const [l, table] of Object.entries(tc.STRINGS)) assert.deepEqual(plain(Object.keys(table).sort()), keys, l);
  assert.deepEqual(plain(tc.LANGUAGES.map(([l]) => l).sort()), Object.keys(tc.STRINGS).sort());
  assert.equal(Object.keys(tc.STRINGS).length, 22);
  // Every placeholder of English is kept.
  for (const [l, table] of Object.entries(tc.STRINGS))
    for (const k of keys) assert.deepEqual(plain((table[k].match(/\{\w+\}/g) || []).sort()), plain((tc.STRINGS.en[k].match(/\{\w+\}/g) || []).sort()), `${l}.${k}`);
});

test("the editor keeps the YAML minimal and the price fields flat", () => {
  const config = tc.cleanConfig({
    type: "custom:peak-offpeak-card",
    title: "",
    show_period: true,
    show_coach: false,
    prices: { price_hc: 0.1635, price_hp: 0.25, price_base: 0.1952 },
    subscriptions: { sub_hchp: 16.12, sub_base: undefined },
    currency: "EUR",
  });
  assert.deepEqual(plain(config), { type: "custom:peak-offpeak-card", show_coach: false, price_hp: 0.25, sub_hchp: 16.12 });
});

test("the visual editor builds its form, with the prices grouped", () => {
  const ed = new tc.PeakOffpeakCardEditor();
  ed.hass = makeHass();
  ed.setConfig({ type: "custom:peak-offpeak-card", price_hp: 0.25 });
  const form = ed._form;
  const names = form.schema.map((s) => s.name);
  for (const n of ["energy_entity", "hc_entity", "hp_entity", "period_entity", "offpeak_hours", "prices", "subscriptions", "currency", "language"]) assert.ok(names.includes(n), n);
  assert.equal(form.data.prices.price_hp, 0.25);
  assert.equal(form.data.prices.price_hc, 0.1635);
  assert.equal(form.data.price_hp, undefined);
  const mini = new tc.PeakOffpeakMiniCardEditor();
  mini.hass = makeHass();
  mini.setConfig({});
  const toggles = mini._form.schema.find((s) => s.type === "grid").schema.map((s) => s.name);
  for (const n of ["zoom", "show_period", "show_profitability", "show_coach"]) assert.ok(toggles.includes(n), n);
});

test("visual editor: schema and labels set again once the language's translations are in", () => {
  const t = load();
  const fr = { ...t.STRINGS.fr };
  for (const k of Object.keys(fr)) t.STRINGS.fr[k] = t.STRINGS.en[k];
  const ed = new t.PeakOffpeakCardEditor();
  const config = { type: "custom:peak-offpeak-card", language: "fr" };
  ed.hass = makeHass();
  ed.setConfig(config);
  const form = ed._form;
  const [schema, label] = [form.schema, form.computeLabel];
  assert.equal(label({ name: "energy_entity" }), t.STRINGS.en.energy_entity);
  Object.assign(t.STRINGS.fr, fr);
  ed.setConfig(config);
  assert.notEqual(form.schema, schema);
  assert.notEqual(form.computeLabel, label);
  assert.equal(form.computeLabel({ name: "energy_entity" }), fr.energy_entity);
});

test("mock states carry no personal name", () => {
  assert.ok(Object.keys(states).every((id) => /^sensor\.(zlinky|dishwasher|washing_machine|water_heater)_/.test(id)));
});

test("folding: a tap elsewhere (pointer) folds, not a press in the card; a keyboard click too; leaving the page folds back", async () => {
  const { tc: t, card } = await newCard({ ...CONFIG, collapsed: ["profitability"] });
  const title = { dataset: { action: "toggle_section", section: "profitability" } };
  const open = () => card.shadowRoot.listeners.click({ composedPath: () => [title, card], stopPropagation() {} });
  open();
  t.fire("pointerdown", { composedPath: () => [card] });
  t.fire("pointerup", { composedPath: () => [] });
  assert.match(text(card), /saves you/);
  t.fire("click", { detail: 1, composedPath: () => [] });
  assert.match(text(card), /saves you/);
  t.fire("click", { detail: 0, composedPath: () => [] });
  assert.doesNotMatch(text(card), /saves you/);
  open();
  card.disconnectedCallback();
  card.connectedCallback();
  assert.doesNotMatch(text(card), /saves you/);
});

test("no rewrite under a press: drawn after its release, and at once by its click", async () => {
  const { card } = await newCard({ ...CONFIG, collapsed: ["profitability"] });
  const before = html(card);
  card._pressing = true;
  card._toggled = new Map([["profitability", false]]);
  card._update();
  assert.equal(html(card), before, "no rewrite under the pointer");
  card._onPressEnd();
  await tick();
  assert.match(text(card), /saves you/, "drawn right after the release");
  card.disconnectedCallback();
  assert.equal(card._pressing, false);
});

test("the illustrated header: the scene in the banner, night with a dark theme, unique ids per card", async () => {
  const { tc: mod, card } = await newCard();
  const h = html(card);
  assert.match(h, /<div class="banner">/);
  assert.match(h, /class="po-ground"/);
  assert.match(h, /class="type-icon c-hp st-gain"/, "icon in the period's color");
  const other = new mod.PeakOffpeakCard();
  other.setConfig(CONFIG);
  other.hass = makeHass();
  const ids = (x) => [...html(x).matchAll(/id="(po-[\w-]+)"/g)].map((m) => m[1]);
  assert.ok(ids(card).length > 0);
  assert.equal(ids(card).filter((id) => ids(other).includes(id)).length, 0, "no id shared between two cards");
  const { card: night } = await newCard(CONFIG, { hass: { themes: { darkMode: true } } });
  assert.match(html(night), /<div class="banner night">/);
  const { card: day } = await newCard({ ...CONFIG, illustration_theme: "day" }, { hass: { themes: { darkMode: true } } });
  assert.match(html(day), /<div class="banner">/);
  const { card: classic } = await newCard({ ...CONFIG, illustration: false });
  assert.doesNotMatch(html(classic), /class="banner/);
  assert.match(html(classic), /<div class="header">/);
  const { card: mini } = await newCard(CONFIG, { mini: true });
  assert.match(html(mini), /class="banner zoomable"/);
});

test("charter: no filled button, tiles with a 10 px radius", async () => {
  const { card } = await newCard();
  const css = html(card).match(/<style>([\s\S]*?)<\/style>/g).join("\n");
  const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  assert.doesNotMatch(rule(".zoom"), /background:/);
  for (const [, sel, body] of css.matchAll(/([^{}]*(?:button|\.btn)[^{}]*)\{([^}]*)\}/g)) {
    if (/:hover|:focus/.test(sel)) continue;
    assert.doesNotMatch(body, /background: (?!transparent|none)/, sel.trim());
  }
  assert.match(rule(".tile"), /border-radius: 10px/);
});
