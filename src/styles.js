// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

export const BASE_STYLE = `
  :host { --po-hc: #0d9488; --po-hp: #d97706; --po-base: #64748b; --po-gain: var(--success-color, #43a047); --po-loss: var(--error-color, #e53935);
          --po-ok: var(--success-color, #43a047); --po-idle: var(--secondary-text-color, #9e9e9e); --po-accent: #0d9488;
          display: block; min-width: 0; --po-natural-width: 360px; }
  /* A size container has no width of its own content: this empty grid gives the card a natural width without a minimum. */
  :host::before { content: ""; display: grid; grid-template-columns: minmax(0, var(--po-natural-width)); height: 0; }
  ha-card { overflow: hidden; container: po-card / inline-size; }
  .icon { width: 18px; height: 18px; fill: currentColor; flex: none; }
  .clickable { cursor: pointer; }
  [role="button"]:focus-visible, button:focus-visible { outline: 2px solid var(--primary-color, var(--po-accent)); outline-offset: 2px; border-radius: 6px; }
  /* Tint (--c, text and backgrounds) and fill (--disc) of each period, of the Base plan and of each verdict. */
  .c-hc { --c: var(--po-hc); --disc: var(--po-hc); }
  .c-hp { --c: var(--po-hp); --disc: var(--po-hp); }
  .c-base { --c: var(--po-base); --disc: var(--po-base); }
  .st-gain { --c: var(--po-gain); --disc: var(--po-gain); }
  .st-loss { --c: var(--po-loss); --disc: var(--po-loss); }
  .st-same, .st-unknown { --c: var(--po-idle); --disc: var(--po-idle); }
  .header { display: flex; align-items: center; gap: 10px; padding: 12px 12px 0; }
  .type-icon { position: relative; width: 40px; height: 40px; border-radius: 50%; display: flex; flex: none; align-items: center; justify-content: center;
               background: color-mix(in srgb, var(--c, var(--po-accent)) 16%, transparent); transition: background-color .3s ease; }
  .type-icon .icon { width: 24px; height: 24px; fill: color-mix(in srgb, var(--c, var(--po-accent)) 70%, var(--primary-text-color)); }
  .titles { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
  :host([hide-title]) .titles .name, :host([hide-subtitle]) .titles > .sub { display: none; }
  .name { font-size: 16px; font-weight: 500; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sub { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .chip { display: inline-flex; align-items: center; gap: 4px; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; white-space: nowrap;
          background: color-mix(in srgb, var(--c) 15%, transparent);
          color: color-mix(in srgb, var(--c) 55%, var(--primary-text-color)); flex: none; box-sizing: border-box; }
  .chip .icon { width: 14px; height: 14px; fill: var(--c); }
  .chip-text { white-space: nowrap; }
  /* The status pill (classic header and banner): on the title row, 8 px after the title, only when the whole title
     and the pill's whole label fit there; otherwise on its own line under the subtitle, which then keeps one line.
     Its dot (or icon) alone at 200 px or less, or when the banner has no room left for its label (pill-dot): the
     label stays in its title and for screen readers. Measured after each render (_fitPill), in every language,
     never by a fixed width. */
  .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .trow .name { flex: 0 1 auto; min-width: 0; }
  .titles.pill-below .trow { display: contents; }
  .titles.pill-below .sub { order: 1; }
  .titles.pill-below .chip { order: 2; align-self: flex-start; margin-top: 2px; }
  .titles.pill-dot .chip { padding: 4px; }
  .titles.pill-dot .chip-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .warning { padding: 16px; color: var(--secondary-text-color); }
  /* The current time on the dial pulses gently. */
  .dial .hand { fill: var(--card-background-color, #fff); stroke: var(--c); stroke-width: 2; }
  .dial .hand-dot { fill: var(--c); transform-box: fill-box; transform-origin: center; animation: po-beat 2.4s ease-in-out infinite; }
  @keyframes po-beat { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.35); } }
  @keyframes po-spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }
  .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
  .tiles.col { grid-template-columns: minmax(0, 1fr); }
  .tile { display: flex; flex-direction: column; gap: 2px; padding: 6px 10px; border-radius: 10px; min-width: 0;
          background: var(--secondary-background-color, rgba(127,127,127,.08)); }
  .tile .k { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; }
  .tile .k span { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .tile .v { font-size: 15px; font-weight: 500; line-height: 1.3; overflow-wrap: anywhere; }
  .tile[class*=" c-"] .v, .tile[class*=" st-"] .v { color: color-mix(in srgb, var(--c) 65%, var(--primary-text-color)); }
  .tile .s { font-size: 11px; color: var(--secondary-text-color); }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--disc); flex: none; }
  /* The 24 h dial: peak ring, off-peak arcs, hours, the hand at the current time and the countdown in the middle. */
  .dial { position: relative; flex: none; width: 124px; height: 124px; }
  .dial.small { width: 96px; height: 96px; }
  .dial svg { width: 100%; height: 100%; display: block; }
  .dial .ring { fill: none; stroke: color-mix(in srgb, var(--po-hp) 55%, transparent); stroke-width: 11; }
  .dial .arc { fill: none; stroke: var(--po-hc); stroke-width: 11; }
  .dial .arc { stroke-linecap: butt; }
  .dial .tick { stroke: var(--secondary-text-color); stroke-width: 1.4; stroke-linecap: round; opacity: .6; }
  .dial-text { position: absolute; inset: 22%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; line-height: 1.15; }
  .dial-text .left { font-size: 13px; font-weight: 500; white-space: nowrap; color: color-mix(in srgb, var(--c) 65%, var(--primary-text-color)); }
  .dial-text .until { font-size: 10px; color: var(--secondary-text-color); }
  .dial.small .dial-text .left { font-size: 11px; } .dial.small .dial-text .until { font-size: 9px; } .dial.small .tick { display: none; }
  .zoom { all: unset; flex: none; cursor: pointer; width: 24px; height: 24px; margin: -4px -4px -4px 0; border-radius: 50%;
          display: grid; place-items: center; color: var(--secondary-text-color); }
  .zoom .icon { width: 16px; height: 16px; }
  .zoom:hover { background: color-mix(in srgb, var(--po-idle) 16%, transparent); color: var(--primary-text-color); }
  @container po-card (max-width: 330px) {
    .sub-k { display: none; }
  }
  @container po-card (max-width: 230px) { .header { gap: 6px; } }
  @container po-card (max-width: 200px) {
    .chip { padding: 4px; }
    .chip-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  }
`;

export const FULL_STYLE = `
  .content { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 12px; }
  .section-title { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500;
                   text-transform: uppercase; letter-spacing: .04em; color: var(--secondary-text-color); cursor: pointer; user-select: none; }
  .section-title .icon { width: 16px; height: 16px; }
  .section-title span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .section-title .chevron { margin-left: auto; transition: transform .2s ease; }
  .section-title[aria-expanded="false"] .chevron { transform: rotate(-90deg); }
  .section-body { margin-top: 8px; display: flex; flex-direction: column; gap: 8px; }
  .live { display: flex; gap: 12px; align-items: center; }
  .live .tiles { flex: 1; min-width: 0; }
  .muted { color: var(--secondary-text-color); font-size: 13px; }
  .verdict { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; color: color-mix(in srgb, var(--c) 60%, var(--primary-text-color)); }
  .verdict .dot { width: 10px; height: 10px; }
  .gauge-k { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--secondary-text-color); }
  .gauge-k span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  /* Red up to the break-even share, green past it. */
  .gauge { position: relative; height: 10px; border-radius: 5px; margin: 2px 0 18px;
           background: linear-gradient(90deg, color-mix(in srgb, var(--po-loss) 45%, transparent) 0 var(--be, 0%), color-mix(in srgb, var(--po-gain) 45%, transparent) var(--be, 0%) 100%); }
  .gauge.flat { background: var(--divider-color, rgba(127,127,127,.25)); }
  .gauge .mark { position: absolute; top: -4px; width: 4px; height: 18px; margin-left: -2px; border-radius: 2px; background: var(--primary-text-color); }
  .gauge .mark span { position: absolute; top: 19px; left: 50%; transform: translateX(-50%); font-size: 11px; font-weight: 500; white-space: nowrap;
                      color: color-mix(in srgb, var(--c) 60%, var(--primary-text-color)); }
  .tiles.one { grid-template-columns: minmax(0, 1fr); }
  .rows { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto auto; align-items: center; gap: 6px 8px; font-size: 12px; }
  .rows .lbl { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rows .kwh { text-align: right; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .rows .v { text-align: right; font-weight: 500; white-space: nowrap; }
  .rows.apps { grid-template-columns: minmax(0, 1fr) auto auto; }
  .trend { display: flex; gap: 4px; align-items: stretch; }
  .trend .m { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: stretch; }
  .trend .up, .trend .down { height: 34px; display: flex; }
  .trend .up { align-items: flex-end; border-bottom: 1px solid var(--divider-color, rgba(127,127,127,.3)); }
  .trend.neg .up, .trend.neg .down { height: 22px; }
  .trend .down { align-items: flex-start; }
  .trend.all-down .down { border-top: 1px solid var(--divider-color, rgba(127,127,127,.3)); }
  .trend i { display: block; width: 100%; border-radius: 3px; background: var(--po-gain); }
  .trend .down i { background: var(--po-loss); }
  .trend span { margin-top: 3px; font-size: 10px; text-align: center; color: var(--secondary-text-color); }
  .sim { display: flex; flex-direction: column; gap: 4px; }
  .sim input { width: 100%; margin: 0; accent-color: var(--po-hc); }
  .sim-out { font-size: 12px; color: var(--secondary-text-color); }
  @container po-card (max-width: 330px) {
    .live { flex-direction: column; align-items: stretch; }
    .live .dial { align-self: center; }
    .rows { grid-template-columns: 10px minmax(0, 1fr) auto; }
    .rows .kwh { display: none; }
    .rows.apps { grid-template-columns: minmax(0, 1fr) auto; }
  }
`;

export const MINI_STYLE = `
  :host { --po-natural-width: 300px; }
  .content { padding: 10px 12px 12px; display: flex; gap: 10px; align-items: center; }
  .content .tiles { flex: 1; min-width: 0; }
  @container po-card (max-width: 220px) {
    .content { flex-direction: column; align-items: stretch; }
    .content .dial { align-self: center; }
  }
`;

// The banner's picture, 230 × 80 (x 200 to 430), fading in after the text: a street with a building fed by a line and a
// big clock whose ring shows the two periods, orange at peak hours and teal off-peak, the current one thicker. At peak
// hours the sun shines, the windows are lit and the current runs fast along the line; off-peak the moon glows among
// twinkling stars, one window stays lit and the current slows down. When the plan costs more than Base, a warning badge
// flashes on the clock at peak hours. Every animation loops in 2.4 s, so the README GIFs loop seamlessly.
// prefers-reduced-motion keeps it still. No ids, so that two cards on a page never share one.
export const SPARKLE = (x, y, r) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
export const WIRE = "M196 30Q236 46 276 27";
export const sceneSvg = (period, status, night) => {
  const k = (day, dark) => (night ? dark : day);
  const hc = period === "hc";
  const off = k("#e3eef6", "#33425f");
  const lit = hc ? off : "#ffd257";
  const tower = (x, y, w) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${80 - y}" fill="${k(hc ? "#a9b4d6" : "#e9b893", "#2b3a55")}"/>${[5, 13, 21, 29]
      .filter((r) => y + r < 77)
      .map((r) => `<path d="M${x + 4} ${y + r}h3.500v4h-3.500zM${x + w - 8} ${y + r}h3.500v4h-3.500z" fill="${k("#fff1df", r % 16 === 5 ? "#ffd86b" : "#42557a")}"/>`)
      .join("")}`;
  const ticks = Array.from({ length: 12 }, (_, i) => `<path d="M382 24.500v2.5" stroke="#8b98a8" stroke-width="1.2" transform="rotate(${i * 30} 382 42)"/>`).join("");
  return `<svg class="scene c-${period} p-${period} st-${status}" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
    ${
      hc
        ? `<g class="halo"><circle cx="348" cy="15" r="13" fill="#dfe8ff" opacity=".2"/></g><g transform="translate(-58 1)"><circle cx="406" cy="14" r="6" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="404" cy="12.5" r="1.44"/><circle cx="408.2" cy="15.4" r="1.8"/><circle cx="405.4" cy="17.4" r="0.9"/></g></g><path class="star s1" d="${SPARKLE(420, 12, 3)}"/><path class="star s2" d="${SPARKLE(262, 12, 2.2)}"/><path class="star s3" d="${SPARKLE(236, 30, 2.4)}"/>`
        : '<g class="halo"><circle cx="348" cy="15" r="18" fill="#ffc83d" opacity=".3"/></g><circle cx="348" cy="15" r="7" fill="#ffb400"/>'
    }
    <g transform="translate(240 18) scale(0.65)"><g fill="${k("#ffead0", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.22"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#f3bf92", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g>
    ${tower(214, 54, 20)}${tower(236, 46, 18)}${tower(404, 50, 26)}
    <path d="${WIRE}" fill="none" stroke="${k("#7b8794", "#6f7f92")}" stroke-width="1.3"/><path class="flow glow" d="${WIRE}"/><path class="flow beads" d="${WIRE}"/>
    <g transform="translate(-62 0)"><rect x="338" y="18" width="58" height="62" fill="${k("#db8a64", "#5c403c")}"/>
      <rect x="335" y="14" width="64" height="5" fill="${k("#a8563a", "#3a2a28")}" rx="1"/>
      <rect x="344" y="24" width="11" height="9" fill="${lit}" rx="0.6" stroke="#fff" stroke-width="1.4"/>
      <path d="M349.5 24V33M344 28.5H355" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="361" y="24" width="11" height="9" fill="${k("#cfe6f5", "#2e3c57")}" rx="0.6" stroke="#fff" stroke-width="1.4"/>
      <path d="M366.5 24V33M361 28.5H372" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="378" y="24" width="11" height="9" fill="${lit}" rx="0.6" stroke="#fff" stroke-width="1.4"/>
      <path d="M383.5 24V33M378 28.5H389" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="344" y="38" width="11" height="9" fill="${k("#cfe6f5", "#2e3c57")}" rx="0.6" stroke="#fff" stroke-width="1.4"/>
      <path d="M349.5 38V47M344 42.5H355" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="361" y="38" width="11" height="9" fill="${lit}" rx="0.6" stroke="#fff" stroke-width="1.4"/>
      <path d="M366.5 38V47M361 42.5H372" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="378" y="38" width="11" height="9" fill="${k("#cfe6f5", "#2e3c57")}" rx="0.6" stroke="#fff" stroke-width="1.4"/>
      <path d="M383.5 38V47M378 42.5H389" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="344" y="52" width="11" height="9" fill="${lit}" rx="0.6" stroke="#fff" stroke-width="1.4"/>
      <path d="M349.5 52V61M344 56.5H355" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="361" y="52" width="11" height="9" fill="${k("#cfe6f5", "#2e3c57")}" rx="0.6" stroke="#fff" stroke-width="1.4"/>
      <path d="M366.5 52V61M361 56.5H372" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="378" y="52" width="11" height="9" fill="${lit}" rx="0.6" stroke="#fff" stroke-width="1.4"/>
      <path d="M383.5 52V61M378 56.5H389" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="360" y="66" width="14" height="14" fill="${k("#17806f", "#1f5f56")}" rx="1"/>
      <path d="M367 66v14" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M355 65h24" stroke="${k("#a8563a", "#3a2a28")}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      ${hc ? '<rect x="361" y="24" width="11" height="9" fill="#ffd257" rx="0.6" stroke="#fff" stroke-width="1.6"/><path d="M366.5 24V33M361 28.5H372" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : ""}</g>
    <rect x="379" y="69" width="6" height="11" fill="${k("#7b8794", "#59667a")}"/><rect x="373" y="77" width="18" height="3" fill="${k("#7b8794", "#59667a")}" rx="1"/>
    <circle cx="382" cy="42" r="24" fill="${k("#fff", "#1b2d47")}" stroke="${hc ? "#f3c48f" : "#e8890c"}" stroke-width="${hc ? 5 : 7}"/>
    <path d="M382 18A24 24 0 0 0 361.2 54" stroke="${hc ? "#17a08c" : "#8ccfc4"}" stroke-width="${hc ? 8 : 5}" fill="none"/>
    ${ticks}
    <path d="${hc ? "M382 42L370 48M382 42L373 32" : "M382 42V29M382 42L391 47"}" stroke="${k("#24384f", "#fff")}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="382" cy="42" r="2" fill="${hc ? "#17a08c" : "#e8890c"}"/>
    <g class="warn"><circle class="warn-ring" cx="404" cy="19" r="7.5"/><circle class="warn-dot" cx="404" cy="19" r="7"/>
      <path class="warn-bolt" d="M405.2 13.800L401.2 20H404L402.8 24.200L406.8 18H404Z"/></g>
  </svg>`;
};

export const SCENE_STYLE = `
  .scene .halo { transform-box: fill-box; transform-origin: center; animation: po-breathe 2.4s ease-in-out infinite; }
  .scene .star { fill: #ffb300; transform-box: fill-box; transform-origin: center; animation: po-twinkle 2.4s ease-in-out infinite; }
  .scene .star.s2 { animation-delay: -.8s; } .scene .star.s3 { animation-delay: -1.6s; }
  .scene .flow { fill: none; stroke: var(--c); stroke-linecap: round; stroke-dasharray: 0 6; animation: po-flow 1.2s linear infinite; }
  .scene .flow.beads { stroke-width: 2.6; } .scene .flow.glow { stroke-width: 5; opacity: .3; }
  .scene.p-hp .flow { animation-duration: .6s; }
  .scene.p-hc .flow { animation-duration: 2.4s; }
  .scene .warn { display: none; }
  .scene.st-loss.p-hp .warn { display: inline; }
  .scene .warn-dot { fill: var(--po-loss); stroke: #fff; stroke-width: 1.2; }
  .scene .warn-bolt { fill: #fff; }
  .scene .warn-ring { fill: none; stroke: var(--po-loss); stroke-width: 1.2; transform-box: fill-box; transform-origin: center; animation: po-ping 1.2s ease-out infinite; }
  .scene .warn-dot, .scene .warn-bolt { transform-box: view-box; transform-origin: 204px 19px; animation: po-alert 1.2s ease-in-out infinite; }
  @keyframes po-flow { to { stroke-dashoffset: -12; } }
  @keyframes po-alert { 0%, 100% { transform: scale(1); } 50% { transform: scale(.86); } }
  @keyframes po-ping { from { transform: scale(1); opacity: .8; } to { transform: scale(1.5); opacity: 0; } }
  @keyframes po-breathe { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(.85); opacity: .65; } }
  @keyframes po-twinkle { 0%, 100% { opacity: .35; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.1); } }
`;


// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
export const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".scene")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};

// The illustrated header: the sky (warm at peak hours, cooler off-peak, or night with a dark theme) over a 10 px strip of
// road under the whole banner, edge to edge. The text sits on the sky at the left. The icon's color always tells the
// status: the color of the current period.
export const BANNER_STYLE = `
  .banner { position: relative; overflow: hidden; height: var(--po-banner-h, 90px); color: #10283f;
            background: linear-gradient(#fff0de, #f7c79a); }
  .banner.b-hc { background: linear-gradient(#e4eaf8, #b7c3e2); }
  .banner.night { color: #fff; background: linear-gradient(#14233f, #294468); }
  /* The road: a 10 px strip under the whole banner. */
  .po-ground { position: absolute; left: 0; right: 0; bottom: 0; height: var(--po-ground-h, 10px); background: linear-gradient(#737d8b, #737d8b) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, rgba(255,255,255,.85) 0 11px, transparent 11px 20px) 0 5px / 100% 1.6px no-repeat, #8a93a0; }
  .night .po-ground { background: linear-gradient(#566072, #566072) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, rgba(255,255,255,.4) 0 11px, transparent 11px 20px) 0 5px / 100% 1.6px no-repeat, #3b4351; }
  /* The picture fades in after the text; --k is its scale. */
  .banner .scene { position: absolute; right: 0; bottom: var(--po-ground-h, 10px); width: calc(230px * var(--k, 1)); height: calc(80px * var(--k, 1)); overflow: hidden;
            -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); }
  .htext { position: absolute; z-index: 1; left: 12px; top: 0; bottom: var(--po-ground-h, 10px); right: var(--po-text-right, 104px);
           display: flex; align-items: center; gap: 10px; min-width: 0; }
  .htext .titles { flex: 1 1 auto; min-width: 0; gap: 1px; justify-content: center; }
  .banner .name { font-weight: 600; }
  .banner .sub { color: #3d5670; }
  .night .sub { color: rgba(255,255,255,.82); }
  .banner .type-icon { background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(47,125,225,.18); }
  .banner.night .type-icon { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
  .banner .type-icon .icon { fill: var(--po-ic); }
  .banner .type-icon.c-hc { --po-ic: #0f766e; } .banner .type-icon.c-hp { --po-ic: #b45309; }
  .night .type-icon.c-hc { --po-ic: #5eead4; } .night .type-icon.c-hp { --po-ic: #fbbf24; }
  .banner .type-icon.c-hp.st-loss { animation: po-pulse 1.2s ease-in-out infinite; }
  @keyframes po-pulse { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--po-loss) 45%, transparent); }
                        50% { box-shadow: 0 0 0 7px color-mix(in srgb, var(--po-loss) 0%, transparent); } }
  /* The status pill on the sky: the period's color on frosted glass. */
  .banner .chip { padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500;
                  line-height: 16px; background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
  .banner.night .chip { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
  .banner .chip .dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--disc); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 60%, transparent); }
  .banner.zoomable { --po-text-right: 128px; } .banner.zoomable .scene { right: 28px; --sf2: 14px; }
  .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; margin: 0; color: #33506b; background: rgba(255,255,255,.55);
                  box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
  .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
  .banner.night .zoom { color: #ffffff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #ffffff; }
  @container po-card (max-width: 340px) { .banner { --k: .75; } }
  /* Narrow card: no room for the picture beside the text, the sky alone stays. */
  @container po-card (max-width: 250px) { .banner .scene { display: none; } .htext { right: 36px; } }
  @media (prefers-reduced-motion: reduce) { .banner .type-icon, .banner .scene * { animation: none !important; } }
`;
