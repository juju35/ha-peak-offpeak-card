// ---------------------------------------------------------------------------
// Cards
// ---------------------------------------------------------------------------
import { APPLIANCE_DAYS, DEFAULT_TZ, ICONS, SIM_DEFAULT, SIM_MAX, SIM_STEP, STATS_TTL } from "./core.js";
import { esc, fmtDuration, fmtMoney, fmtNum, fmtTime, intlLocale, periodAt, periodOf, svgIcon, t, wall } from "./helpers.js";
import { appliancePeak, consumption, dialArcs, monthsBack, pricesOf, profitability, rangesFor, simulate } from "./analysis.js";
import { appliancesOf, readSrc, sourcesOf } from "./entity-discovery.js";
import { BANNER_STYLE, BASE_STYLE, FULL_STYLE, MINI_STYLE, SCENE_STYLE, fitScene, sceneSvg } from "./styles.js";
import { rcMorph } from "./in-place-redraw.js";

// Elements a click acts on, and how one is told from the others across renders (focus kept by keyboard users).
export const FOCUS_SELECTOR = "[data-action], [data-entity]";
export const focusKey = (el) => {
  const data = Object.entries({ ...el.dataset });
  return data.length ? `${el.tagName}|${JSON.stringify(data)}` : "";
};
export const DIALOG_TAGS = new Set(["HA-MORE-INFO-DIALOG", "HA-DIALOG", "DIALOG"]);
export const isOutside = (card, ev) => {
  const path = ev.composedPath();
  return !path.includes(card) && !path.some((n) => DIALOG_TAGS.has(n.tagName));
};

// "A click elsewhere" is caught on the pointer, not only on the click event: on iOS (Safari and the companion app)
// a tap on something that is not clickable (the background, an empty spot, a card with no action) sends no click to
// the page. It counts when the press and the release are both outside the card (a slider dragged out of the card
// does not fold it), and a scroll does not count (the browser cancels the pointer). Keyboard clicks still go through
// the click event.
export const watchOutside = (card, handler) => {
  let downOutside = false;
  const onDown = (ev) => {
    downOutside = isOutside(card, ev);
  };
  const onUp = (ev) => {
    if (downOutside && isOutside(card, ev)) handler(ev);
    downOutside = false;
  };
  const onClick = (ev) => {
    if (ev.detail === 0 && isOutside(card, ev)) handler(ev);
  };
  return {
    on() {
      document.addEventListener("pointerdown", onDown, true);
      document.addEventListener("pointerup", onUp, true);
      document.addEventListener("click", onClick, true);
    },
    // A tap (press and release at the same spot), for the tests.
    tap(ev) {
      onDown(ev);
      onUp(ev);
    },
    off() {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("click", onClick, true);
    },
  };
};

// No rewrite of the card between a press and its click: Home Assistant updates the card several times a second, and a
// rewrite under the pointer replaces the element pressed, so that the click lands on the card itself and does nothing
// (a button or a row that does not react). While a press is in progress (`_pressing`), a render is left pending
// (`_dirty`): it is done at the click, or right after the release when no click follows (a drag, a scroll).
// `_byPointer` tells a mouse or touch use from the keyboard: after a rewrite, the focus is put back only for the
// keyboard (no focus ring after a click), and always in a text field.
export const holdUnderPress = (card, render) => {
  const root = card.shadowRoot;
  card._onPressEnd = () => {
    window.removeEventListener?.("pointerup", card._onPressEnd, true);
    window.removeEventListener?.("pointercancel", card._onPressEnd, true);
    setTimeout(() => card._endPress(), 0);
  };
  card._endPress = () => {
    card._pressing = false;
    if (!card._dirty) return;
    card._dirty = false;
    render();
  };
  // Left in the middle of a press (see disconnectedCallback).
  card._dropPress = () => {
    card._pressing = false;
    card._dirty = false;
    window.removeEventListener?.("pointerup", card._onPressEnd, true);
    window.removeEventListener?.("pointercancel", card._onPressEnd, true);
  };
  root.addEventListener?.("pointerdown", () => {
    card._byPointer = true;
    card._pressing = true;
    window.addEventListener?.("pointerup", card._onPressEnd, true);
    window.addEventListener?.("pointercancel", card._onPressEnd, true);
  });
  root.addEventListener?.("keydown", () => {
    card._byPointer = false;
  });
  // At the click (capture: before the card acts on it) the press is over, and what the click changes is drawn at once.
  card._pressClick = (ev) => {
    card._pressing = false;
    if (ev.detail === 0) card._byPointer = false;
  };
  root.addEventListener?.("click", card._pressClick, true);
};

// Whether the focus goes back to `el` after a rewrite (see holdUnderPress).
export const keepsFocus = (card, el) => !card._byPointer || typeof el?.selectionStart === "number";

// Night picture: forced by illustration_theme, else Home Assistant's dark theme alone (a light theme keeps the day picture after sunset).
export const isNight = (hass, config) => {
  const theme = config?.illustration_theme;
  if (theme === "night") return true;
  if (theme === "day") return false;
  return !!hass?.themes?.darkMode;
};

export let tcUid = 0;

// The banner's ground strip (the lawn), that the title block keeps clear of, and the gap between the title and the
// status pill on its row (.trow).
export const PILL_GROUND_PX = 10;
export const PILL_GAP_PX = 8;

// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
export const tcTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};

export class PeakOffpeakCard extends HTMLElement {
  constructor() {
    super();
    this._uid = ++tcUid;
    this.attachShadow({ mode: "open" });
    this._html = "";
    holdUnderPress(this, () => this._update());
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    // The simulation slider: points of consumption moved to off-peak hours.
    this.shadowRoot.addEventListener("input", (ev) => {
      if (ev.target?.dataset?.sim === undefined) return;
      this._sim = Number(ev.target.value) || 0;
      this._update();
    });
    // Enter / Space on an element with the button role acts as a click, as on a <button>.
    this.shadowRoot.addEventListener("keydown", (ev) => {
      if ((ev.key !== "Enter" && ev.key !== " ") || ev.target?.getAttribute?.("role") !== "button") return;
      ev.preventDefault();
      ev.target.click();
    });
  }

  static getConfigElement() {
    return document.createElement("peak-offpeak-card-editor");
  }

  static getStubConfig() {
    return {};
  }

  // Masonry rows of 50 px: the drawn height once the card is on the page (sections hidden or folded), 7 before it is.
  getCardSize() {
    const h = this.shadowRoot?.querySelector("ha-card")?.offsetHeight;
    return h > 0 ? Math.max(2, Math.ceil(h / 50)) : 7;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._config = { ...config };
    this.toggleAttribute?.("hide-title", config.show_title === false);
    this.toggleAttribute?.("hide-subtitle", config.show_subtitle === false);
    this._html = "";
    this._lastDeps = null;
    this._stats = null;
    this._update();
  }

  // Home Assistant pushes a new hass on every state change: the card is rebuilt only when what it shows changed.
  set hass(hass) {
    this._hass = hass;
    const deps = this._deps();
    const prev = this._lastDeps;
    if (deps && prev && deps.length === prev.length && deps.every((d, i) => d === prev[i])) return;
    this._lastDeps = deps;
    this._update();
  }

  get hass() {
    return this._hass;
  }

  _deps() {
    const h = this._hass;
    if (!h || !this._config) return null;
    const s = sourcesOf(h, this._config);
    const ids = Object.values(s).map((x) => x?.entity);
    // The minute: countdown and period move on their own.
    return [h.entities, h.language, h.locale, h.themes?.darkMode, h.config?.time_zone, Math.floor(this._now() / 60000), this._stats, this._sim, ...ids.map((id) => id && h.states[id])];
  }

  connectedCallback() {
    // A click elsewhere on the page folds the sections back to their defaults.
    this._outside ??= watchOutside(this, () => {
      if (!this._toggled?.size) return;
      this._toggled = new Map();
      this._update();
      this.dispatchEvent(new CustomEvent("iron-resize", { bubbles: true, composed: true }));
    });
    this._outside.on();
    this._watchPill();
    // Back on the page after leaving it: rendered again in its default state.
    if (this._hass && this._config) this._update();
    clearInterval(this._tick);
    this._tick = setInterval(() => {
      if (this._hass) this.hass = this._hass;
    }, 20000);
  }

  disconnectedCallback() {
    clearInterval(this._tick);
    this._tick = null;
    this._outside?.off();
    this._unwatchPill();
    this._dropPress();
    // Left (another dashboard view, a conditional card hidden): back to the defaults, so that the card does not
    // come back unfolded.
    this._toggled = new Map();
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill goes on the title row, right after the title, only when the whole title and the pill's whole
  // label fit there; otherwise it takes its own line under the subtitle (the subtitle then on one line). In the
  // banner, when title, subtitle and pill still do not fit above the ground strip (or the pill's label runs past the
  // text, over the picture), the pill keeps its dot only.
  // Measured after each render and on every new width (or once the web font is loaded), never by a fixed width.
  _measurePill() {
    for (const t of this.shadowRoot?.querySelectorAll?.(".titles") || []) {
      const row = t.querySelector?.(".trow");
      const name = row?.querySelector(".name");
      const chips = row ? [...row.children].filter((n) => n.classList.contains("chip")) : [];
      if (!name?.getBoundingClientRect || !chips.length) continue;
      t.classList.remove("pill-below", "pill-dot");
      // The title's whole width (fractional, see tcTextWidth).
      const need = chips.reduce((w, c) => w + PILL_GAP_PX + c.getBoundingClientRect().width, tcTextWidth(name));
      if (need <= row.getBoundingClientRect().width + 0.05) continue;
      t.classList.add("pill-below");
      const banner = t.closest(".banner");
      if (!banner) continue;
      const box = banner.getBoundingClientRect();
      const ground = box.bottom - PILL_GROUND_PX;
      const right = t.getBoundingClientRect().right;
      const out = [name, ...t.querySelectorAll(".sub"), ...chips].some((n) => {
        const r = n.getBoundingClientRect();
        return r.height > 0 && (r.top < box.top - 0.5 || r.bottom > ground + 0.5 || r.right > right + 0.5);
      });
      if (out) t.classList.add("pill-dot");
    }
    fitScene(this.shadowRoot, ".htext :is(.name, .chip, .sub)", 0.55);
  }

  _watchPill() {
    if (typeof ResizeObserver !== "function") return;
    this._pillResize ??= new ResizeObserver((entries) => {
      // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
      const w = entries.at(-1).contentRect.width;
      if (w === this._pillWidth) return;
      this._pillWidth = w;
      cancelAnimationFrame(this._pillFrame);
      this._pillFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._pillResize.observe(this);
    document.fonts?.ready?.then(() => this._fitPill());
  }

  _unwatchPill() {
    this._pillResize?.disconnect();
    this._pillWidth = null;
  }

  _now() {
    return Date.now();
  }

  _tz() {
    return this._hass?.config?.time_zone || DEFAULT_TZ;
  }

  _t(key, vars) {
    return t(this._hass, this._config, key, vars);
  }

  _locale() {
    return intlLocale(this._hass, this._config);
  }

  _update() {
    if (!this._hass || !this._config) return;
    // Held under a press (see holdUnderPress), drawn after its click.
    if (this._pressing) {
      this._dirty = true;
      return;
    }
    this._dirty = false;
    const html = this._render();
    if (html === this._html) return;
    const kept = this._focusedSpot();
    this._html = html;
    // In place (see rcMorph): the nodes stay, so the card keeps its height, its animations and its focus.
    rcMorph(this.shadowRoot, html);
    this._fitPill();
    if (kept) this._focusables(kept.key)[kept.index]?.focus({ preventScroll: true });
  }

  _focusedSpot() {
    const el = this.shadowRoot.activeElement;
    if (!el?.dataset || !keepsFocus(this, el)) return null;
    const key = focusKey(el);
    const index = key ? this._focusables(key).indexOf(el) : -1;
    return index < 0 ? null : { key, index };
  }

  _focusables(key) {
    return [...this.shadowRoot.querySelectorAll(FOCUS_SELECTOR)].filter((n) => focusKey(n) === key);
  }

  _onClick(ev) {
    const el = ev.composedPath().find((n) => n.dataset && (n.dataset.entity || n.dataset.action));
    if (!el) return;
    ev.stopPropagation();
    const { action, entity } = el.dataset;
    if (action === "zoom") return this._toggleZoom(ev);
    if (action === "toggle_section") {
      const key = el.dataset.section;
      this._toggled = new Map(this._toggled).set(key, !this._isCollapsed(key));
      this._update();
      // getCardSize() changed: the masonry view measures the card again.
      return this.dispatchEvent(new CustomEvent("iron-resize", { bubbles: true, composed: true }));
    }
    if (entity) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: entity }, bubbles: true, composed: true }));
  }

  _toggleZoom() {}

  _isCollapsed(key) {
    if (this._toggled?.has(key)) return this._toggled.get(key);
    const c = this._config.collapsed ?? [];
    return (Array.isArray(c) ? c : [c]).includes(key);
  }

  // Everything the cards show, read once per render.
  _model() {
    const h = this._hass;
    const c = this._config;
    const tz = this._tz();
    const now = this._now();
    const s = sourcesOf(h, c);
    const w = wall(now, tz);
    const ranges = rangesFor(c, w.mo);
    const computed = periodAt(now, tz, ranges);
    const reported = periodOf(readSrc(h, s.period));
    const period = reported || computed.period;
    // The bounds come from the off-peak hours; when the meter disagrees with them, no countdown is shown.
    const agree = period === computed.period;
    const prices = pricesOf(c);
    const next = period === "hc" ? "hp" : "hc";
    const usage = this._usage(s, tz, now);
    const p = usage && !usage.failed ? profitability(usage, prices, now) : null;
    return {
      s,
      tz,
      now,
      ranges,
      period,
      next,
      start: agree ? computed.start : null,
      end: agree ? computed.end : null,
      price: prices[`price_${period}`],
      nextPrice: prices[`price_${next}`],
      prices,
      usage,
      p,
      apps: usage && !usage.failed ? this._apps(tz, prices) : [],
      currency: c.currency || "EUR",
      sim: this._sim ?? SIM_DEFAULT,
    };
  }

  // The statistics the analysis reads: the indexes per month (or the total index per hour) over the last 12 months,
  // and the appliances per hour over the last 30 days. null while loading, { failed } when the query failed.
  _usage(s, tz, now) {
    const indexes = s.hc && s.hp;
    const ids = indexes ? [s.hc.entity, s.hp.entity] : s.total ? [s.total.entity] : [];
    if (!ids.length) return { none: true, failed: true };
    const apps = appliancesOf(this._hass, this._config).map((a) => a.entity);
    const start = monthsBack(now, tz)[0].start;
    const key = JSON.stringify([ids, apps, start, indexes ? "" : [this._config.offpeak_hours, this._config.offpeak_seasons]]);
    const fresh = this._stats && this._stats.key === key && now - this._stats.at < STATS_TTL;
    if (!fresh && !this._statsLoading) this._loadStats({ ids, apps, indexes, start, key, now });
    if (!this._stats || this._stats.key !== key) return null;
    if (this._stats.failed) return { failed: true };
    const d = this._stats.data;
    return consumption(indexes ? { hc: d[ids[0]], hp: d[ids[1]] } : { total: d[ids[0]] }, now, tz, this._config);
  }

  _apps(tz, prices) {
    const data = this._stats?.apps || {};
    return appliancesOf(this._hass, this._config)
      .map((a) => ({ ...a, ...appliancePeak(data[a.entity], tz, this._config, prices, APPLIANCE_DAYS) }))
      .filter((a) => a.peak > 0)
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 5);
  }

  _loadStats({ ids, apps, indexes, start, key, now }) {
    if (typeof this._hass.callWS !== "function") return;
    this._statsLoading = true;
    const query = (statistic_ids, period, from) =>
      this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: new Date(from).toISOString(),
        end_time: new Date(now + 3600000).toISOString(),
        statistic_ids,
        period,
        types: ["change"],
        // Home Assistant converts Wh / MWh indexes.
        units: { energy: "kWh" },
      });
    Promise.all([query(ids, indexes ? "month" : "hour", start), apps.length ? query(apps, "hour", now - APPLIANCE_DAYS * 86400000) : {}])
      .then(
        ([data, appData]) => {
          this._stats = { key, at: now, data: data || {}, apps: appData || {} };
        },
        () => {
          // A failed refresh keeps the figures already read; a first read that fails shows none (not a zero).
          this._stats = this._stats?.key === key && !this._stats.failed ? { ...this._stats, at: now } : { key, at: now, data: {}, apps: {}, failed: true };
        },
      )
      .finally(() => {
        this._statsLoading = false;
        this._update();
      });
  }

  _render() {
    const m = this._model();
    const c = this._config;
    const parts = [];
    if (c.show_period !== false) parts.push(this._periodSection(m));
    if (c.show_profitability !== false) parts.push(this._profitSection(m));
    if (c.show_coach !== false) parts.push(this._coachSection(m));
    return `<style>${BASE_STYLE}${FULL_STYLE}${this._bannerStyle()}</style>
      <ha-card>
        ${this._header(m)}
        <div class="content">${parts.filter(Boolean).join("")}</div>
      </ha-card>`;
  }

  _periodName(p, short = false) {
    return this._t(p === "hc" ? (short ? "offpeak_short" : "offpeak") : short ? "peak_short" : "peak");
  }

  _illustrated() {
    return this._config.illustration !== false;
  }

  // The illustration's styles, only when it is shown.
  _bannerStyle() {
    return this._illustrated() ? `${SCENE_STYLE}${BANNER_STYLE}` : "";
  }

  // How the plan fares: gain (green), same (grey), loss (red), or unknown while there is no figure.
  _status(m) {
    return m.p?.status || "unknown";
  }

  _header(m) {
    const c = this._config;
    const cls = `c-${m.period}`;
    const locale = this._locale();
    const priceText = `${fmtMoney(m.price, m.currency, locale, 4)}/kWh`;
    const sub = `<span class="sub-k">${esc(this._t("current_price"))} · </span>${esc(priceText)}`;
    const subText = `${this._t("current_price")} · ${priceText}`;
    const chipLabel = this._periodName(m.period);
    const chipEntity = m.s.period && !m.s.period.stat ? m.s.period.entity : null;
    const chipAttrs = chipEntity ? ` clickable" role="button" tabindex="0" data-entity="${esc(chipEntity)}` : "";
    const icon = `<div class="type-icon ${cls} st-${this._status(m)}">${svgIcon(ICONS.clock)}</div>`;
    const subDiv = `<div class="sub" title="${esc(subText)}">${sub}</div>`;
    const name = `<div class="name">${esc(c.title || this._t("card_title"))}</div>`;
    if (this._illustrated()) {
      // On the sky, the pill (a dot in the period's color and its name) follows the title on its row; on a narrow
      // card it drops under the subtitle, and on a very narrow one only its dot stays (the label in its title).
      const pill = `<span class="chip ${cls}${chipAttrs}" title="${esc(chipLabel)}" aria-label="${esc(chipLabel)}"><span class="dot"></span><span class="chip-text">${esc(chipLabel)}</span></span>`;
      const night = isNight(this._hass, c);
      const zoom = this._zoomButton();
      return `
      <div class="banner b-${m.period}${night ? " night" : ""}${zoom ? " zoomable" : ""}">${sceneSvg(m.period, this._status(m), night)}<div class="po-ground"></div>
        <div class="htext">${icon}<div class="titles"><div class="trow">${name}${pill}</div>${subDiv}</div></div>
        ${zoom}
      </div>`;
    }
    const chip = `<span class="chip ${cls}${chipAttrs}" title="${esc(chipLabel)}" aria-label="${esc(chipLabel)}">${svgIcon(m.period === "hc" ? ICONS.night : ICONS.sun)}<span class="chip-text">${esc(chipLabel)}</span></span>`;
    return `
      <div class="header">
        ${icon}
        <div class="titles"><div class="trow">${name}${chip}</div>${subDiv}</div>
        ${this._zoomButton()}
      </div>`;
  }

  _zoomButton() {
    return "";
  }

  _sectionTitle(key, icon, label) {
    const closed = this._isCollapsed(key);
    return `<div class="section-title" role="button" tabindex="0" data-action="toggle_section" data-section="${key}" aria-expanded="${!closed}">${svgIcon(icon)}<span>${esc(
      label,
    )}</span>${svgIcon(ICONS.chevron_down, "chevron")}</div>`;
  }

  _section(key, icon, label, body) {
    if (!body) return "";
    return `<div class="section">${this._sectionTitle(key, icon, label)}${this._isCollapsed(key) ? "" : `<div class="section-body">${body}</div>`}</div>`;
  }

  // The 24 h dial: off-peak arcs over the peak ring, midnight at the top, a mark every 6 hours, a hand at the current
  // time and the time left until the next change in the middle.
  _dial(m, size = "") {
    const R = 46;
    const pt = (f, r = R) => {
      const a = f * 2 * Math.PI - Math.PI / 2;
      return `${(60 + r * Math.cos(a)).toFixed(2)} ${(60 + r * Math.sin(a)).toFixed(2)}`;
    };
    const arcs = dialArcs(m.ranges)
      .map(([a, b]) => `<path class="arc" d="M${pt(a)}A${R} ${R} 0 ${b - a > 0.5 ? 1 : 0} 1 ${pt(b - a >= 1 ? b - 0.0001 : b)}"/>`)
      .join("");
    const w = wall(m.now, m.tz);
    const frac = (w.h * 60 + w.mi) / 1440;
    const ticks = [0, 0.25, 0.5, 0.75].map((f) => `<path class="tick" d="M${pt(f, 36)}L${pt(f, 39)}"/>`).join("");
    const locale = this._locale();
    const left = m.end ? fmtDuration(m.end - m.now, locale) : "";
    const until = m.end ? this._t("until", { period: this._periodName(m.next, true) }) : "";
    const label = m.end ? `${this._periodName(m.period)} · ${left} ${until}` : this._periodName(m.period);
    const [hx, hy] = pt(frac).split(" ");
    return `<div class="dial ${size} c-${m.period}" role="img" aria-label="${esc(label)}"><svg viewBox="0 0 120 120" aria-hidden="true">
      <circle class="ring" cx="60" cy="60" r="${R}"/>${arcs}${ticks}
      <circle class="hand" cx="${hx}" cy="${hy}" r="5.5"/><circle class="hand-dot" cx="${hx}" cy="${hy}" r="2.2"/>
    </svg><div class="dial-text"><span class="left">${esc(left || this._periodName(m.period, true))}</span><span class="until">${esc(until)}</span></div></div>`;
  }

  _tile(k, v, s = "", cls = "") {
    return `<div class="tile${cls ? ` ${cls}` : ""}"><div class="k"><span>${esc(k)}</span></div><div class="v">${esc(v)}</div>${s ? `<div class="s">${esc(s)}</div>` : ""}</div>`;
  }

  _periodSection(m) {
    const locale = this._locale();
    const priceText = (p) => `${fmtMoney(p, m.currency, locale, 4)}/kWh`;
    const range = m.start && m.end ? `${fmtTime(m.start, m.tz, locale)} – ${fmtTime(m.end, m.tz, locale)}` : "";
    const tiles = `<div class="tiles col">${this._tile(this._t("current_price"), priceText(m.price), range, `c-${m.period}`)}${this._tile(
      this._t("then_period", { period: this._periodName(m.next) }),
      priceText(m.nextPrice),
      m.end ? this._t("from_time", { time: fmtTime(m.end, m.tz, locale) }) : "",
      `c-${m.next}`,
    )}</div>`;
    return this._section("period", m.period === "hc" ? ICONS.night : ICONS.sun, this._t("show_period"), `<div class="live">${this._dial(m)}${tiles}</div>`);
  }

  // The line shown in a section while the statistics load or when there are none.
  _noFigures(m) {
    if (m.usage === null) return `<div class="muted">${esc(this._t("loading"))}</div>`;
    return `<div class="muted">${esc(this._t(m.usage?.none ? "no_index" : "no_data"))}</div>`;
  }

  _over(p) {
    const locale = this._locale();
    return p.days >= 360 ? this._t("last_12_months") : this._t("last_days", { days: fmtNum(Math.floor(p.days), 0, locale) });
  }

  _verdict(m) {
    const p = m.p;
    const locale = this._locale();
    const amount = fmtMoney(Math.abs(p.forecast), m.currency, locale, 0);
    const key = { gain: "verdict_gain", loss: "verdict_loss", same: "verdict_same" }[p.status];
    return `<div class="verdict st-${p.status}"><span class="dot"></span><span>${esc(this._t(key, { amount }))}</span></div>`;
  }

  // The off-peak share against the break-even share: the bar is red below it, green above, with a marker at the share.
  _gauge(m) {
    const p = m.p;
    const locale = this._locale();
    const pct = (v) => `${fmtNum(v * 100, 0, locale)} %`;
    const be = p.breakEven === null ? null : Math.max(0, Math.min(1, p.breakEven));
    const share = Math.max(0, Math.min(1, p.share));
    const stops = be === null ? "" : ` style="--be:${(be * 100).toFixed(1)}%"`;
    const caption = be === null ? "" : `<span>${esc(this._t("break_even", { pct: pct(p.breakEven) }))}</span>`;
    return `<div class="gauge-k"><span>${esc(this._t("offpeak_share"))}</span>${caption}</div>
      <div class="gauge${be === null ? " flat" : ""}"${stops} role="img" aria-label="${esc(`${this._t("offpeak_share")}: ${pct(p.share)}`)}"><div class="mark st-${p.status}" style="left:${(share * 100).toFixed(1)}%"><span>${esc(pct(p.share))}</span></div></div>`;
  }

  // Savings of each month against Base: bars up (green) when Peak / Off-peak cost less, down (red) when more.
  _trend(m) {
    const rows = m.p.perMonth.filter((x) => x.saving !== null);
    if (rows.length < 2) return "";
    const locale = this._locale();
    const max = Math.max(...rows.map((r) => Math.abs(r.saving)), 0.01);
    const neg = rows.some((r) => r.saving < 0);
    const pos = rows.some((r) => r.saving >= 0);
    const cols = rows
      .map((r) => {
        const date = new Date(Date.UTC(r.y, r.mo - 1, 15));
        const name = `${date.toLocaleDateString(locale, { timeZone: "UTC", month: "long", year: "numeric" })}: ${fmtMoney(r.saving, m.currency, locale)}`;
        const pct = Math.max(3, (Math.abs(r.saving) / max) * 100).toFixed(1);
        return `<div class="m" title="${esc(name)}">${pos ? `<div class="up">${r.saving >= 0 ? `<i style="height:${pct}%"></i>` : ""}</div>` : ""}${
          neg ? `<div class="down">${r.saving < 0 ? `<i style="height:${pct}%"></i>` : ""}</div>` : ""
        }<span>${esc(date.toLocaleDateString(locale, { timeZone: "UTC", month: "narrow" }))}</span></div>`;
      })
      .join("");
    return `<div class="gauge-k"><span>${esc(this._t("trend"))}</span></div><div class="trend${neg && pos ? " neg" : ""}${pos ? "" : " all-down"}" aria-hidden="true">${cols}</div>`;
  }

  _profitSection(m) {
    const p = m.p;
    if (!p) return this._section("profitability", ICONS.scale, this._t("show_profitability"), this._noFigures(m));
    const locale = this._locale();
    const money = (v) => fmtMoney(v, m.currency, locale);
    const gain = p.savings >= 0;
    const tiles = `<div class="tiles">${this._tile(this._t(gain ? "saved" : "extra_cost"), money(Math.abs(p.savings)), this._over(p), `st-${gain ? "gain" : "loss"}`)}${this._tile(
      this._t("forecast"),
      money(Math.abs(p.forecast)),
      this._t(gain ? "saved_year" : "extra_year"),
    )}</div>`;
    const kwh = (v) => `${fmtNum(v, 0, locale)} kWh`;
    const costs = `<div class="rows"><span class="dot c-hc"></span><span class="lbl">${esc(this._t("plan_hchp"))}</span><span class="kwh">${esc(
      `${this._periodName("hc", true)} ${kwh(p.hc)} · ${this._periodName("hp", true)} ${kwh(p.hp)}`,
    )}</span><span class="v">${esc(money(p.costHchp))}</span><span class="dot c-base"></span><span class="lbl">${esc(this._t("plan_base"))}</span><span class="kwh">${esc(kwh(p.total))}</span><span class="v">${esc(
      money(p.costBase),
    )}</span></div>`;
    return this._section("profitability", ICONS.scale, this._t("show_profitability"), this._verdict(m) + this._gauge(m) + tiles + costs + this._trend(m));
  }

  _coachSection(m) {
    const p = m.p;
    if (!p) return this._section("coach", ICONS.shuffle, this._t("show_coach"), this._noFigures(m));
    const locale = this._locale();
    const money = (v) => fmtMoney(v, m.currency, locale, 0);
    const signed = (v) => `${v >= 0 ? "+" : ""}${money(v)}`;
    const pct = (v) => `${fmtNum(v * 100, 0, locale)} %`;
    let advice;
    if (p.toShift === null) advice = this._tile(this._t("no_spread"), "—");
    else if (p.toShift > 0) advice = this._tile(this._t("to_break_even", { pct: pct(p.breakEven) }), `${fmtNum(p.toShift, 0, locale)} kWh`, this._t("shift_per_year"), "st-loss");
    else advice = this._tile(this._t("past_break_even", { pct: pct(p.breakEven) }), this._t("margin_pts", { pts: fmtNum((p.share - p.breakEven) * 100, 0, locale) }), this._t("keep_going"), "st-gain");
    const gain = simulate(p, m.sim);
    const after = p.forecast + gain;
    const simLabel = this._t("simulate", { pts: fmtNum(m.sim, 0, locale) });
    const sim = `<div class="sim"><label class="gauge-k" for="sim-${this._uid}"><span>${esc(simLabel)}</span></label>
      <input id="sim-${this._uid}" type="range" data-sim min="0" max="${SIM_MAX}" step="${SIM_STEP}" value="${m.sim}">
      <div class="sim-out" aria-live="polite" aria-atomic="true">${esc(this._t("sim_result", { gain: money(gain), total: signed(after) }))}</div></div>`;
    const apps = m.apps.length
      ? `<div class="gauge-k"><span>${esc(this._t("top_peak", { days: APPLIANCE_DAYS }))}</span></div><div class="rows apps">${m.apps
          .map(
            (a) =>
              `<span class="lbl clickable" role="button" tabindex="0" data-entity="${esc(a.entity)}">${esc(a.name)}</span><span class="kwh">${esc(`${fmtNum(a.peak, 1, locale)} kWh`)}</span><span class="v">${esc(
                this._t("per_year", { amount: money(a.yearSaving) }),
              )}</span>`,
          )
          .join("")}</div>`
      : "";
    return this._section("coach", ICONS.shuffle, this._t("show_coach"), `<div class="tiles one">${advice}</div>${sim}${apps}`);
  }
}

export class PeakOffpeakMiniCard extends PeakOffpeakCard {
  constructor() {
    super();
    this._unzoom = watchOutside(this, () => {
      if (this._zoomed) this._setZoom(false);
    });
  }

  static getConfigElement() {
    return document.createElement("peak-offpeak-mini-card-editor");
  }

  connectedCallback() {
    super.connectedCallback();
    this._unzoom.on();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unzoom.off();
    // Back to the compact view once off the screen.
    this._zoomed = false;
  }

  getCardSize() {
    return this._zoomed ? super.getCardSize() : 3;
  }

  getGridOptions() {
    return { ...(this._zoomed ? super.getGridOptions() : { columns: 6, min_columns: 3 }), rows: "auto" };
  }

  _zoomButton() {
    if (this._config.zoom === false) return "";
    const z = this._zoomed;
    const label = esc(this._t(z ? "zoom_out" : "zoom_in"));
    return `<button class="zoom" data-action="zoom" title="${label}" aria-label="${label}">${svgIcon(z ? ICONS.collapse : ICONS.expand)}</button>`;
  }

  _setZoom(on) {
    this._zoomed = on;
    this._update();
    // getCardSize()/getGridOptions() changed: the view re-measures the card.
    this.dispatchEvent(new CustomEvent("iron-resize", { bubbles: true, composed: true }));
  }

  _toggleZoom(ev) {
    this._setZoom(!this._zoomed);
    if (ev.detail === 0) this.shadowRoot.querySelector(".zoom")?.focus({ preventScroll: true });
  }

  _render() {
    if (this._zoomed) return super._render();
    const m = this._model();
    const locale = this._locale();
    const p = m.p;
    const wait = m.usage === null ? "…" : "—";
    const share = p ? `${fmtNum(p.share * 100, 0, locale)} %` : wait;
    const year = p ? fmtMoney(p.forecast, m.currency, locale, 0) : wait;
    const st = p ? (p.forecast >= 0 ? "st-gain" : "st-loss") : "";
    return `<style>${BASE_STYLE}${MINI_STYLE}${this._bannerStyle()}</style>
      <ha-card>
        ${this._header(m)}
        <div class="content">${this._dial(m, "small")}<div class="tiles col">${this._tile(this._t("offpeak_share"), share)}${this._tile(this._t("vs_base"), year, "", st)}</div></div>
      </ha-card>`;
  }
}
