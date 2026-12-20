// Mock Home Assistant data for the screenshots and the tests: a ZLinky read by Zigbee2MQTT on a Peak / Off-peak
// meter (off-peak index on tier 1, peak index on tier 2, the tariff period), on Thursday 10 December 2026, and three
// appliances with their own energy sensors.
const sensor = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes });

export const states = {};
export const entities = {};
const add = (platform, s, extra = {}) => {
  states[s.entity_id] = s;
  entities[s.entity_id] = { entity_id: s.entity_id, platform, device_id: platform, ...extra };
};

const KWH = { unit_of_measurement: "kWh", device_class: "energy", state_class: "total_increasing" };
add("mqtt", sensor("sensor.zlinky_current_tier1_summ_delivered", "28412.6", { ...KWH, friendly_name: "ZLinky Off-peak index" }));
add("mqtt", sensor("sensor.zlinky_current_tier2_summ_delivered", "33871.2", { ...KWH, friendly_name: "ZLinky Peak index" }));
add("mqtt", sensor("sensor.zlinky_active_register_tier_delivered", "HP..", { friendly_name: "ZLinky Tariff period" }));
add("mqtt", sensor("sensor.zlinky_current_summ_delivered", "62283.8", { ...KWH, friendly_name: "ZLinky Energy" }));
add("shelly", sensor("sensor.dishwasher_energy", "412.3", { ...KWH, friendly_name: "Dishwasher" }));
add("shelly", sensor("sensor.washing_machine_energy", "655.8", { ...KWH, friendly_name: "Washing machine" }));
add("shelly", sensor("sensor.water_heater_energy", "3120.4", { ...KWH, friendly_name: "Water heater" }));

export const hassConfig = { time_zone: "Europe/Paris" };

export const HC_ID = "sensor.zlinky_current_tier1_summ_delivered";
export const HP_ID = "sensor.zlinky_current_tier2_summ_delivered";

// Monthly off-peak and peak kWh from January to December 2026 (December up to the 10th), a winter-heated house that
// runs its water heater and part of its loads off-peak: 46 % off-peak over the year.
const HC = [742, 655, 560, 402, 298, 241, 236, 228, 270, 395, 562, 214];
const HP = [828, 739, 655, 482, 361, 300, 301, 296, 335, 468, 664, 252];
// The same house with most of its use at peak hours: 15 % off-peak, Peak / Off-peak costs more than Base.
const HC_LOSS = HC.map((v, i) => Math.round((v + HP[i]) * 0.15));
const HP_LOSS = HC.map((v, i) => v + HP[i] - HC_LOSS[i]);

const monthRows = (values) => values.map((change, i) => ({ start: Date.UTC(2026, i, 1) - 3600000, end: Date.UTC(2026, i + 1, 1) - 3600000, change }));

// Hourly use of the appliances over the last 30 days: the dishwasher and the washing machine run in the evening, at
// peak hours, the water heater at night off-peak with a top-up at noon.
const NOW = Date.parse("2026-12-10T15:42:00+01:00");
const hourly = (pick) => {
  const rows = [];
  for (let t = NOW - 30 * 86400000; t < NOW; t += 3600000) {
    const start = Math.floor(t / 3600000) * 3600000;
    const h = new Date(start + 3600000).getUTCHours();
    rows.push({ start, end: start + 3600000, change: pick(h, Math.floor((start - NOW) / 86400000)) });
  }
  return rows;
};
const apps = {
  "sensor.dishwasher_energy": hourly((h, d) => (h === 20 && d % 2 === 0 ? 1.1 : h === 21 && d % 2 === 0 ? 0.3 : 0)),
  "sensor.washing_machine_energy": hourly((h, d) => (h === 19 && d % 3 === 0 ? 0.9 : h === 18 && d % 3 === 0 ? 0.6 : 0)),
  "sensor.water_heater_energy": hourly((h) => (h >= 0 && h < 4 ? 1.8 : h === 13 ? 0.7 : 0)),
};

// The statistics answer of each query (recorder/statistics_during_period), by its period: the indexes per month, the
// appliances per hour.
export const statistics = { month: { [HC_ID]: monthRows(HC), [HP_ID]: monthRows(HP) }, hour: apps };
export const statisticsLoss = { month: { [HC_ID]: monthRows(HC_LOSS), [HP_ID]: monthRows(HP_LOSS) }, hour: apps };
export const STATS = { gain: statistics, loss: statisticsLoss };

// Instants of the captures (Paris time): mid-afternoon at peak hours, late evening off-peak.
export const AFTERNOON = "2026-12-10T15:42:00+01:00";
export const NIGHT = "2026-12-10T23:10:00+01:00";

// Overrides of the animated states.
export const offPeak = { "sensor.zlinky_active_register_tier_delivered": { state: "HC.." } };

// Neutral subscriptions and appliances of the screenshots.
export const CONFIG = {
  sub_hchp: 16.12,
  sub_base: 15.65,
  appliances: ["sensor.dishwasher_energy", "sensor.washing_machine_energy", "sensor.water_heater_energy"],
};
