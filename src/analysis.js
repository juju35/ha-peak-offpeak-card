// ---------------------------------------------------------------------------
// Analysis: off-peak hours of a day, consumption per month and the plan's profitability against Base
// ---------------------------------------------------------------------------
import { DEFAULT_PRICES, MONTHS, SAME_RATIO } from "./core.js";
import { epochOf, num, parseRanges, wall } from "./helpers.js";

// Off-peak ranges of a month (1-12): the first of `offpeak_seasons` ({ months: [4, 5, …], hours: "02:00-06:00,
// 11:00-15:00" }) that lists the month, else `offpeak_hours`.
export const rangesFor = (config, mo) => {
  const seasons = Array.isArray(config?.offpeak_seasons) ? config.offpeak_seasons : [];
  const season = seasons.find((s) => Array.isArray(s?.months) && s.months.map(Number).includes(mo));
  return parseRanges(season?.hours ?? config?.offpeak_hours);
};

export const inRanges = (minute, ranges) => ranges.some(([a, b]) => (b > a ? minute >= a && minute < b : minute >= a || minute < b));

// Whether an hour of the statistics is off-peak: by the minute in its middle (hourly statistics can't split 22:30).
export const hourIsOffpeak = (start, tz, config) => {
  const w = wall(start + 30 * 60000, tz);
  return inRanges(w.h * 60 + w.mi, rangesFor(config, w.mo));
};

// The 24 h dial of a day: its off-peak arcs as [start, end] fractions of the day (an arc over midnight split in two).
export const dialArcs = (ranges) => {
  const arcs = [];
  for (const [a, b] of ranges) {
    if (b > a) arcs.push([a / 1440, b / 1440]);
    else {
      if (a < 1440) arcs.push([a / 1440, 1]);
      if (b > 0) arcs.push([0, b / 1440]);
    }
  }
  return arcs;
};

const startOf = (r) => (typeof r.start === "number" ? r.start : Date.parse(r.start));
const monthKey = (w) => `${w.y}-${String(w.mo).padStart(2, "0")}`;

// The months the analysis covers, oldest first: the current one and the 11 before, { key, y, mo, start, end }.
export const monthsBack = (now, tz, count = MONTHS) => {
  const w = wall(now, tz);
  const out = [];
  for (let i = count - 1; i >= 0; i--) {
    const idx = w.y * 12 + (w.mo - 1) - i;
    const y = Math.floor(idx / 12);
    const mo = (idx % 12) + 1;
    out.push({ key: monthKey({ y, mo }), y, mo, start: epochOf(tz, y, mo, 1), end: epochOf(tz, y, mo + 1, 1) });
  }
  return out;
};

// Off-peak and peak kWh per month, from the statistics: two indexes (`hc`, `hp`) read per month or per hour, or a
// single total index (`total`) read per hour and split by the off-peak hours. Each month also tells the first and
// last instant its statistics cover. { months, start } — start: the first instant covered, null without data.
export const consumption = ({ hc, hp, total }, now, tz, config) => {
  const months = monthsBack(now, tz);
  const byKey = new Map(months.map((m) => [m.key, { ...m, hc: 0, hp: 0, from: null, to: null }]));
  const add = (rows, pick) => {
    for (const r of rows || []) {
      const start = startOf(r);
      const change = num(r.change);
      if (!Number.isFinite(start) || change === null) continue;
      const m = byKey.get(monthKey(wall(start, tz)));
      if (!m) continue;
      const period = pick(start);
      m[period] += Math.max(0, change);
      m.from = m.from === null ? start : Math.min(m.from, start);
      m.to = Math.max(m.to ?? start, start);
    }
  };
  if (hc || hp) {
    add(hc, () => "hc");
    add(hp, () => "hp");
  } else add(total, (start) => (hourIsOffpeak(start, tz, config) ? "hc" : "hp"));
  const list = [...byKey.values()];
  const firsts = list.map((m) => m.from).filter((v) => v !== null);
  return { months: list, start: firsts.length ? Math.min(...firsts) : null };
};

export const pricesOf = (config) => {
  const out = {};
  for (const [k, v] of Object.entries(DEFAULT_PRICES)) out[k] = num(config?.[k]) ?? v;
  out.sub_hchp = num(config?.sub_hchp) ?? 0;
  out.sub_base = num(config?.sub_base) ?? 0;
  return out;
};

const DAY = 86400000;
const AVG_MONTH_DAYS = 365.25 / 12;

// Profitability of the Peak / Off-peak plan against Base over what the statistics cover (the last 12 months, fewer
// the first year): costs of both plans with their subscriptions, the off-peak share, the break-even share, the
// savings (positive: Peak / Off-peak costs less), the yearly forecast and the savings of each month. null without data.
export const profitability = (usage, prices, now) => {
  if (!usage?.start) return null;
  let hc = 0;
  let hp = 0;
  const perMonth = [];
  for (const m of usage.months) {
    hc += m.hc;
    hp += m.hp;
    // A month's share of the subscriptions: the part of it the statistics cover.
    const from = Math.max(m.start, usage.start);
    const to = Math.min(m.end, now);
    const covered = to > from ? (to - from) / (m.end - m.start) : 0;
    const t = m.hc + m.hp;
    const saving = covered ? t * prices.price_base + covered * prices.sub_base - (m.hc * prices.price_hc + m.hp * prices.price_hp + covered * prices.sub_hchp) : null;
    perMonth.push({ key: m.key, y: m.y, mo: m.mo, hc: m.hc, hp: m.hp, saving });
  }
  const total = hc + hp;
  const days = Math.max(1, (now - usage.start) / DAY);
  if (total <= 0) return null;
  const subMonths = days / AVG_MONTH_DAYS;
  const costHchp = hc * prices.price_hc + hp * prices.price_hp + subMonths * prices.sub_hchp;
  const costBase = total * prices.price_base + subMonths * prices.sub_base;
  const savings = costBase - costHchp;
  const spread = prices.price_hp - prices.price_hc;
  // The off-peak share at which both plans cost the same: total·base + subBase = s·total·hc + (1−s)·total·hp + subHchp.
  const breakEven = spread > 0 ? (total * (prices.price_hp - prices.price_base) + subMonths * (prices.sub_hchp - prices.sub_base)) / (total * spread) : null;
  const share = hc / total;
  const year = 365 / days;
  const status = Math.abs(savings) < SAME_RATIO * Math.min(costBase, costHchp) ? "same" : savings > 0 ? "gain" : "loss";
  return {
    hc,
    hp,
    total,
    days,
    share,
    breakEven,
    costHchp,
    costBase,
    savings,
    status,
    forecast: savings * year,
    yearKwh: total * year,
    spread,
    // kWh a year to move from peak to off-peak hours to reach the break-even share (0 once past it).
    toShift: breakEven === null ? null : Math.max(0, (breakEven - share) * total * year),
    perMonth,
  };
};

// Yearly savings added by moving `points` percentage points of the consumption from peak to off-peak hours.
export const simulate = (p, points) => (p ? (points / 100) * p.yearKwh * p.spread : 0);

// Peak-hour kWh of each appliance over its hourly statistics, and what shifting it would save a year.
export const appliancePeak = (rows, tz, config, prices, days) => {
  let peak = 0;
  for (const r of rows || []) {
    const start = startOf(r);
    const change = num(r.change);
    if (!Number.isFinite(start) || change === null) continue;
    if (!hourIsOffpeak(start, tz, config)) peak += Math.max(0, change);
  }
  return { peak, cost: peak * prices.price_hp, yearSaving: (peak * (prices.price_hp - prices.price_hc) * 365) / days };
};
