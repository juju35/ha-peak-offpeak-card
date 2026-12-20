/*
 * Peak / Off-peak Card for Home Assistant
 * https://github.com/juju35/ha-peak-offpeak-card
 *
 * Lovelace cards for Peak / Off-peak electricity plans (HP/HC): the current period with its price and countdown on
 * a 24 h dial, whether the plan pays off against a Base plan over the last 12 months (off-peak share, break-even
 * point, savings, monthly trend and yearly forecast), and how to get more out of it (energy to shift, a simulation
 * and the appliances that use the most at peak hours).
 * Consumption comes from the long-term statistics of the meter's indexes (Linky TIC, ZLinky through Zigbee2MQTT or
 * ZHA), of a single energy index split by the off-peak hours, or of a statistic without entity (HA Linky).
 */

export const VERSION = "__VERSION__";

export const PERIODS = ["hc", "hp"];
// Example prices per kWh and no subscription: everyone sets their own (the README says so).
export const DEFAULT_PRICES = { price_hc: 0.1635, price_hp: 0.2081, price_base: 0.1952 };
export const PRICE_KEYS = Object.keys(DEFAULT_PRICES);
export const SUB_KEYS = ["sub_hchp", "sub_base"];
export const DEFAULT_OFFPEAK = "22:00-06:00";
export const DEFAULT_TZ = "Europe/Paris";
// Statistics are read again after an hour (the 12 months) and the appliances' 30 days with them.
export const STATS_TTL = 60 * 60000;
export const APPLIANCE_DAYS = 30;
export const MONTHS = 12;
// Two costs less than 2 % apart are "about the same".
export const SAME_RATIO = 0.02;
export const SIM_MAX = 30;
export const SIM_STEP = 5;
export const SIM_DEFAULT = 10;
export const SECTIONS = ["period", "profitability", "coach"];

export const ICONS = {
  clock: "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",
  sun: "M12,8A4,4 0 0,0 8,12A4,4 0 0,0 12,16A4,4 0 0,0 16,12A4,4 0 0,0 12,8M12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6A6,6 0 0,1 18,12A6,6 0 0,1 12,18M20,8.69V4H15.31L12,0.69L8.69,4H4V8.69L0.69,12L4,15.31V20H8.69L12,23.31L15.31,20H20V15.31L23.31,12L20,8.69Z",
  night: "M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.92 20.37,16.71 19.92,17.4C19.65,17.83 19.37,18.24 19.03,18.65C16.17,22.12 11.07,22.59 7.6,19.73C4.13,16.87 3.66,11.77 6.5,8.3C6.85,7.88 7.23,7.5 7.63,7.16C8.25,6.6 9.18,7 9.25,7.82C9.36,10.06 10.36,12.21 12.23,13.75C14.12,15.3 16.5,15.97 18.97,15.95Z",
  scale: "M12,3C10.73,3 9.6,3.8 9.18,5H3V7H4.95L2,14C1.53,16 3,17 5.5,17C8,17 9.56,16 9,14L6.05,7H9.17C9.5,7.85 10.15,8.5 11,8.83V20H2V22H22V20H13V8.82C13.85,8.5 14.5,7.85 14.82,7H17.95L15,14C14.53,16 16,17 18.5,17C21,17 22.56,16 22,14L19.05,7H21V5H14.83C14.4,3.8 13.27,3 12,3M12,5A1,1 0 0,1 13,6A1,1 0 0,1 12,7A1,1 0 0,1 11,6A1,1 0 0,1 12,5M5.5,10.25L7,14H4L5.5,10.25M18.5,10.25L20,14H17L18.5,10.25Z",
  shuffle: "M14.83,13.41L13.42,14.82L16.55,17.95L14.5,20H20V14.5L17.96,16.54L14.83,13.41M14.5,4L16.54,6.04L4,18.59L5.41,20L17.96,7.46L20,9.5V4M10.59,9.17L5.41,4L4,5.41L9.17,10.58L10.59,9.17Z",
  chevron_down: "M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
};

export const LANGUAGES = [
  ["en", "English"],
  ["fr", "Français"],
  ["de", "Deutsch"],
  ["es", "Español"],
  ["sr", "Српски"],
  ["sr-Latn", "Srpski (latinica)"],
  ["it", "Italiano"],
  ["nl", "Nederlands"],
  ["pt", "Português (Portugal)"],
  ["pl", "Polski"],
  ["ro", "Română"],
  ["da", "Dansk"],
  ["sv", "Svenska"],
  ["bg", "Български"],
  ["ru", "Русский"],
  ["uk", "Українська"],
  ["hu", "Magyar"],
  ["sk", "Slovenčina"],
  ["cs", "Čeština"],
  ["sl", "Slovenščina"],
  ["lv", "Latviešu"],
  ["el", "Ελληνικά"],
];
