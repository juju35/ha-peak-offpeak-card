// ---------------------------------------------------------------------------
// Visual editors (ha-form)
// ---------------------------------------------------------------------------
import { DEFAULT_PRICES, LANGUAGES, PRICE_KEYS, SECTIONS, SUB_KEYS } from "./core.js";
import { lang, t } from "./helpers.js";

export const DEFAULTS = {
  illustration: true,
  animations: true,
  illustration_theme: "auto",
  show_title: true,
  show_subtitle: true,
  show_period: true,
  show_profitability: true,
  show_coach: true,
  zoom: true,
  collapsed: [],
  currency: "EUR",
  ...DEFAULT_PRICES,
};

// The groups of the form: their fields stay flat in the YAML (price_hc, sub_base…).
export const GROUPS = { prices: PRICE_KEYS, subscriptions: SUB_KEYS };

export class PeakOffpeakCardEditor extends HTMLElement {
  static get toggles() {
    return ["illustration", "animations", "show_title", "show_subtitle", "show_period", "show_profitability", "show_coach"];
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _label(name) {
    return t(this._hass, this._config, name);
  }

  _schema() {
    const tr = (k) => t(this._hass, this._config, k);
    const energy = { entity: { domain: "sensor", device_class: "energy" } };
    const expandable = (name, icon, schema) => ({ type: "expandable", name, title: tr(name), icon, schema });
    const money = (step) => ({ number: { min: 0, step, mode: "box" } });
    return [
      { name: "title", selector: { text: {} } },
      { name: "energy_entity", selector: energy },
      { name: "hc_entity", selector: energy },
      { name: "hp_entity", selector: energy },
      { name: "period_entity", selector: { entity: { domain: ["sensor", "binary_sensor"] } } },
      { name: "offpeak_hours", selector: { text: {} } },
      { type: "grid", name: "", schema: this.constructor.toggles.map((name) => ({ name, selector: { boolean: {} } })) },
      {
        name: "illustration_theme",
        selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: tr(`theme_${value}`) })) } },
      },
      // The mini card too: its detail button shows the full card's content with this same configuration.
      {
        name: "collapsed",
        selector: { select: { multiple: true, mode: "list", options: SECTIONS.map((value) => ({ value, label: tr(`show_${value}`) })) } },
      },
      expandable(
        "prices",
        "mdi:currency-eur",
        PRICE_KEYS.map((name) => ({ name, selector: { number: { min: 0, step: 0.0001, mode: "box", unit_of_measurement: "/kWh" } } })),
      ),
      expandable(
        "subscriptions",
        "mdi:calendar-month",
        SUB_KEYS.map((name) => ({ name, selector: money(0.01) })),
      ),
      { name: "currency", selector: { text: {} } },
      { name: "language", selector: { select: { mode: "dropdown", options: [{ value: "", label: tr("lang_auto") }, ...LANGUAGES.map(([value, label]) => ({ value, label }))] } } },
    ];
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._config = cleanConfig(ev.detail.value);
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    const data = { ...DEFAULTS, ...this._config };
    // The nested forms take an object: the flat price and subscription fields are grouped for them.
    for (const [group, keys] of Object.entries(GROUPS)) {
      data[group] = Object.fromEntries(keys.filter((k) => data[k] !== undefined).map((k) => [k, data[k]]));
      for (const k of keys) delete data[k];
    }
    this._form.hass = this._hass;
    if (this._dataFor !== this._config) {
      this._dataFor = this._config;
      this._form.data = data;
    }
    // The schema carries translated labels: it is set again when they change too, e.g. once the language's translations
    // have loaded after a first render in English, with new label functions so that the field names follow.
    const schema = this._schema();
    const key = JSON.stringify([lang(this._hass, this._config), schema, this._label("energy_entity"), this._label("zoom")]);
    if (this._schemaKey !== key) {
      this._schemaKey = key;
      this._form.computeLabel = (s) => this._label(s.name);
      this._form.computeHelper = (s) => (s.name === "zoom" ? t(this._hass, this._config, "zoom_helper") : undefined);
      this._form.schema = schema;
    }
  }
}

// Keeps the YAML minimal: the groups flattened back, no empty value, no option left at its default.
export const cleanConfig = (value) => {
  const config = { ...value };
  for (const group of Object.keys(GROUPS)) {
    if (config[group] && typeof config[group] === "object") Object.assign(config, config[group]);
    delete config[group];
  }
  for (const [k, v] of Object.entries(config)) {
    if (v === "" || v === undefined || v === null || (k in DEFAULTS && JSON.stringify(v) === JSON.stringify(DEFAULTS[k]))) delete config[k];
  }
  return config;
};

// The full card's sections too: the detail button shows the full card's content with this same configuration.
export class PeakOffpeakMiniCardEditor extends PeakOffpeakCardEditor {
  static get toggles() {
    return ["illustration", "animations", "show_title", "show_subtitle", "zoom", "show_period", "show_profitability", "show_coach"];
  }
}
