// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------
import { pickerDefine } from "./card-picker.js";
import { VERSION } from "./core.js";
import { PeakOffpeakCard, PeakOffpeakMiniCard } from "./cards.js";
import { PeakOffpeakCardEditor, PeakOffpeakMiniCardEditor } from "./visual-editors.js";

export const define = (name, cls) => {
  if (!customElements.get(name)) pickerDefine(name, cls);
};
define("peak-offpeak-card", PeakOffpeakCard);
define("peak-offpeak-mini-card", PeakOffpeakMiniCard);
define("peak-offpeak-card-editor", PeakOffpeakCardEditor);
define("peak-offpeak-mini-card-editor", PeakOffpeakMiniCardEditor);

window.customCards = window.customCards || [];
for (const card of [
  {
    type: "peak-offpeak-card",
    name: "Peak / Off-peak Card",
    description: "Peak / Off-peak plan: current period and countdown, profitability against Base, energy to shift and peak-hour appliances.",
  },
  {
    type: "peak-offpeak-mini-card",
    name: "Peak / Off-peak Mini Card",
    description: "Compact Peak / Off-peak overview: 24 h dial with the countdown, off-peak share and savings against Base.",
  },
]) {
  if (!window.customCards.some((c) => c.type === card.type))
    window.customCards.push({ ...card, preview: true, documentationURL: "https://github.com/juju35/ha-peak-offpeak-card" });
}

console.info(`%c PEAK-OFFPEAK-CARD %c v${VERSION} `, "color: white; background: #0d9488; font-weight: 700;", "color: #0d9488; background: white; font-weight: 700;");
