// ---------------------------------------------------------------------------
// Entity discovery
// ---------------------------------------------------------------------------
import { fold, valid } from "./helpers.js";

// A source is { entity, attr }: the state of the entity, or one of its attributes. `stat` marks a statistic without
// entity (HA Linky's `linky:…`): read from the long-term statistics only.
export const src = (entity, attr) => (entity ? { entity, attr, stat: !entity.includes(".") || entity.includes(":") } : null);

// Meter indexes and tariff period, by translation key first (Linky TIC, ZHA), then by the end of the entity id
// (Zigbee2MQTT's ZLinky, ESPHome teleinfo, MyElectricalData and the like). An index is an energy sensor.
export const KEYS = {
  hc: ["index_hchc", "index_hc", "tier1_summation_delivered"],
  hp: ["index_hchp", "index_hp", "tier2_summation_delivered"],
  total: ["summation_delivered", "index_base"],
  period: ["current_tarif", "current_tarif_label", "active_register_tier_delivered"],
};
export const IDS = {
  hc: /(_hchc|_index_hc|_index_heures_creuses|_tier1_summ(ation)?_delivered|_easf01)$/,
  hp: /(_hchp|_index_hp|_index_heures_pleines|_tier2_summ(ation)?_delivered|_easf02)$/,
  total: /(_summation_delivered|_summ_delivered|_east|_energie_totale_soutiree|_index_base)$/,
  period: /(_ptec|_ltarf|_current_tarif|_periode_tarifaire(_en_cours)?|_tarif_en_cours|_active_register_tier_delivered)$/,
};
// Tiers 1 and 2 are off-peak and peak only on a Peak / Off-peak meter: a third tier means another plan (Tempo…).
export const MORE_TIERS = /(_tier3_summ(ation)?_delivered|_easf03)$/;

export const isEnergy = (st) => {
  const a = st?.attributes || {};
  return a.device_class === "energy" || /^(k|m)?wh$/i.test(String(a.unit_of_measurement || ""));
};

const roleOf = (e, id, st) => {
  const k = e?.translation_key || "";
  const domain = id.split(".")[0];
  if (domain === "binary_sensor") return /heures_creuses|off_peak|offpeak/.test(fold(id).replace(/[^a-z0-9]+/g, "_")) ? "period" : null;
  if (domain !== "sensor") return null;
  for (const role of ["period", "hc", "hp", "total"]) {
    const energy = role !== "period";
    if (energy && !isEnergy(st)) continue;
    if (KEYS[role].includes(k) || IDS[role].test(id)) return role;
  }
  return null;
};

export const discover = (hass) => {
  const out = {};
  const ids = Object.keys(hass.states || {});
  const tiered = ids.some((id) => MORE_TIERS.test(id));
  for (const id of ids) {
    const st = hass.states[id];
    const role = roleOf(hass.entities?.[id], id, st);
    if (!role || out[role]) continue;
    if (tiered && (role === "hc" || role === "hp") && /tier[12]|easf0[12]/.test(id)) continue;
    out[role] = src(id);
  }
  // Two indexes give the split directly; a total index alone is split by the off-peak hours.
  if (!(out.hc && out.hp)) {
    delete out.hc;
    delete out.hp;
  }
  return out;
};

export const readSrc = (hass, s) => {
  const st = s && !s.stat && hass.states[s.entity];
  if (!valid(st)) return undefined;
  return s.attr ? st.attributes?.[s.attr] : st.state;
};

// Discovery is redone only when the registry or the list of states changed.
export const DISCOVERED = new WeakMap();
export const discovered = (hass) => {
  const key = hass.entities || hass.states;
  let hit = DISCOVERED.get(key);
  if (!hit || hit.states !== hass.states) {
    hit = { states: hass.states, out: discover(hass) };
    DISCOVERED.set(key, hit);
  }
  return hit.out;
};

// The sources the card reads, the options first: { hc, hp, total, period } — `hc` and `hp` together, or `total`.
// An option set to an index replaces what was found for it.
export const sourcesOf = (hass, config) => {
  const c = config || {};
  const opt = (v) => (typeof v === "string" && (v.includes(".") || v.includes(":")) ? src(v) : null);
  const hasIndexes = opt(c.hc_entity) && opt(c.hp_entity);
  const found = discovered(hass);
  const total = opt(c.energy_entity);
  const out = {
    hc: hasIndexes ? opt(c.hc_entity) : total ? null : found.hc || null,
    hp: hasIndexes ? opt(c.hp_entity) : total ? null : found.hp || null,
    total: hasIndexes ? null : total || found.total || null,
    period: opt(c.period_entity) || found.period || null,
  };
  if (out.hc && out.hp) out.total = null;
  return out;
};

// The appliances of the `appliances` option: entity ids, or { entity, name }, each an energy index.
export const appliancesOf = (hass, config) =>
  (Array.isArray(config?.appliances) ? config.appliances : [])
    .map((a) => (typeof a === "string" ? { entity: a } : a && typeof a.entity === "string" ? { entity: a.entity, name: a.name } : null))
    .filter((a) => a?.entity)
    .map((a) => ({ ...a, name: a.name || hass.states[a.entity]?.attributes?.friendly_name || a.entity }));
