// The README screenshots (PNG) and animations (GIF) rendered by scripts/screenshots.mjs.
// Every capture has a twin in the other theme ("-dark" for a light capture, "-light" for a dark one)
// that shows exactly the same state: only the theme differs (checked by test/screenshots.test.mjs).
// `now` is the instant the page lives at (Playwright clock), so countdowns and dates stay the same on every run;
// `stats` names the statistics answer (scripts/mock-states.mjs STATS).
import { AFTERNOON, CONFIG, NIGHT, offPeak } from "./mock-states.mjs";

const full = (file, theme, extra = {}) => ({ file, type: "peak-offpeak-card", theme, width: 460, now: AFTERNOON, stats: "gain", config: CONFIG, ...extra });
const mini = (file, theme, extra = {}) => ({ file, type: "peak-offpeak-mini-card", theme, width: 380, now: AFTERNOON, stats: "gain", config: CONFIG, ...extra });
const FOLDED = { ...CONFIG, collapsed: ["profitability", "coach"] };

export const shots = [
  full("card", "light"),
  full("card-dark", "dark"),
  full("card-folded", "light", { config: FOLDED }),
  full("card-folded-dark", "dark", { config: FOLDED }),
  full("card-loss", "dark", { stats: "loss" }),
  full("card-loss-light", "light", { stats: "loss" }),
  mini("mini-card", "light"),
  mini("mini-card-dark", "dark"),
  mini("mini-card-zoom", "light", { width: 460, clicks: [".zoom"] }),
  mini("mini-card-zoom-dark", "dark", { width: 460, clicks: [".zoom"] }),
  // Narrow cards: the full card at 6 of 12 columns of a phone's Sections view, the mini card at 3.
  full("card-narrow", "light", { width: 260 }),
  full("card-narrow-dark", "dark", { width: 260 }),
  mini("mini-card-narrow", "light", { width: 170 }),
  mini("mini-card-narrow-dark", "dark", { width: 170 }),
];

// One looping GIF per distinct animation of the card (each plays different keyframes):
//   peak      — peak hours: the sun turns its rays, the current runs fast, the dial's hand beats
//   off-peak  — off-peak hours at night: moon and twinkling stars, lit windows, the current slows down
//   loss      — the plan costs more than Base, at peak hours: the warning badge flashes on the roof, the icon pulses
// Each one is followed by its twin in the other theme.
const SCENE = { ...CONFIG, show_profitability: false, show_coach: false };
export const gifs = [
  full("peak", "light", { config: SCENE }),
  full("peak-dark", "dark", { config: SCENE }),
  full("off-peak", "dark", { now: NIGHT, config: SCENE, overrides: offPeak }),
  full("off-peak-light", "light", { now: NIGHT, config: SCENE, overrides: offPeak }),
  full("loss", "light", { config: SCENE, stats: "loss" }),
  full("loss-dark", "dark", { config: SCENE, stats: "loss" }),
];
