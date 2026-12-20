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

// The banner's picture, the pylon and the house of the ha-* energy cards (white and steel bodies, a glow on the floor in
// the color of the period): a pylon feeds a house. At peak hours a sun turns its rays above it and the current runs
// fast along the line; off-peak a moon glows among twinkling stars, the windows light up and the current slows down.
// The roof takes the color of the period. When the plan costs more than Base, a warning badge flashes on the roof at
// peak hours. Every animation loops in 2.4 s (the rays turn by one ray), so the README GIFs loop seamlessly.
// prefers-reduced-motion keeps it still.
export const SUN_RAYS = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  const pt = (r, da) => `${(r * Math.cos(a + da)).toFixed(2)} ${(r * Math.sin(a + da)).toFixed(2)}`;
  return `M${pt(8.5, -0.14)}L${pt(12.5, 0)}L${pt(8.5, 0.14)}Z`;
}).join("");
export const SPARKLE = (x, y, r) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
export const WIRE = "M43.5 38.5Q60 64 75.5 68";
// In the banner (`banner`), the picture is framed down to the pylon's feet and widened to the left, where the line
// comes in from afar and carries the current too. `uid` keeps the ids of each card's gradients apart on a page with
// several cards.
export const LEAD = "M16.5 40.5Q-16 44 -58 74";
export const sceneSvg = (period, status, uid = "0", banner = false) =>
  (
    `<svg class="scene c-${period} p-${period} st-${status}" viewBox="${banner ? "-60 -1 180 91" : "0 0 120 100"}" aria-hidden="true"><defs>` +
  '<radialGradient id="po-floor" cx=".5" cy=".5" r=".5"><stop offset="0" class="floor-stop" stop-opacity=".45"/><stop offset="1" class="floor-stop" stop-opacity="0"/></radialGradient>' +
  '<linearGradient id="po-steel" gradientUnits="userSpaceOnUse" x1="18" y1="0" x2="42" y2="0"><stop offset="0" stop-color="#8d98a5"/><stop offset=".45" stop-color="#c9d0d8"/><stop offset="1" stop-color="#7d8894"/></linearGradient>' +
  '<linearGradient id="po-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe4ea"/></linearGradient>' +
  '<linearGradient id="po-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d3d9e0"/><stop offset="1" stop-color="#c3cad2"/></linearGradient>' +
  '<linearGradient id="po-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>' +
  '<linearGradient id="po-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a5562"/><stop offset="1" stop-color="#2b333d"/></linearGradient>' +
  '<radialGradient id="po-sun"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffc83d"/><stop offset="1" stop-color="#ff9f1a"/></radialGradient>' +
  '<radialGradient id="po-halo"><stop class="halo-stop" offset="0" stop-opacity=".5"/><stop class="halo-stop" offset="1" stop-opacity="0"/></radialGradient>' +
  '<mask id="po-crescent"><circle cx="97" cy="17" r="7.5" fill="#fff"/><circle cx="101" cy="13.8" r="6.6" fill="#000"/></mask>' +
  '<filter id="po-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.3"/></filter>' +
  "</defs>" +
  '<ellipse class="floor" cx="62" cy="92" rx="57" ry="4.5" fill="url(#po-floor)"/>' +
  (period === "hc"
    ? '<g class="night"><circle class="halo" cx="97" cy="17" r="16" fill="url(#po-halo)"/>' +
      '<g mask="url(#po-crescent)"><circle class="moon" cx="97" cy="17" r="7.5"/><circle class="crater" cx="93" cy="18" r="1.4"/><circle class="crater" cx="95.5" cy="22" r=".9"/></g>' +
      `<path class="star s1" d="${SPARKLE(74, 10, 2.4)}"/><path class="star s2" d="${SPARKLE(84, 26, 1.7)}"/><path class="star s3" d="${SPARKLE(112, 30, 1.9)}"/></g>`
    : '<g class="day"><circle class="halo" cx="97" cy="17" r="18" fill="url(#po-halo)"/>' +
      `<g transform="translate(97 17)"><path class="rays" d="${SUN_RAYS}"/><circle r="6.8" fill="url(#po-sun)"/></g></g>`) +
  // The pylon: steel lattice, cross arms, dark glass insulators, feet.
  '<g class="pylon" stroke="url(#po-steel)"><path class="legs" d="M30 25L21.5 88M30 25L38.5 88"/>' +
  '<path class="lattice" d="M23.2 76H36.8M24.6 64H35.4M26 53H34M27.2 44H32.8M23.2 76L35.4 64M36.8 76L24.6 64M24.6 64L34 53M35.4 64L26 53M26 53L32.8 44M34 53L27.2 44"/>' +
  '<path class="arms" d="M16.5 37H43.5M28 37L30 31.5L32 37M19.5 47H40.5"/></g>' +
  '<g class="insulators" fill="url(#po-glass)"><rect x="15.6" y="37.4" width="1.8" height="3.2" rx=".9"/><rect x="42.6" y="37.4" width="1.8" height="3.2" rx=".9"/>' +
  '<rect x="18.6" y="47.4" width="1.8" height="3" rx=".9"/><rect x="39.6" y="47.4" width="1.8" height="3" rx=".9"/></g>' +
  '<rect class="foot" x="18.5" y="87" width="6" height="3" rx="1"/><rect class="foot" x="35.5" y="87" width="6" height="3" rx="1"/>' +
  // The line and the current.
  (banner
      ? `<path class="wire" d="${LEAD}"/><path class="flow glow" d="${LEAD}" filter="url(#po-blur)"/><path class="flow beads" d="${LEAD}"/>`
      : '<path class="wire" d="M16.5 40.5Q10 52 2 54"/>') +
  `<path class="wire" d="${WIRE}"/><path class="flow glow" d="${WIRE}" filter="url(#po-blur)"/><path class="flow beads" d="${WIRE}"/>` +
  // The house: a lit front, a shaded side, a roof in the color of the day, dark glass windows that light up at night.
  '<g class="house">' +
  '<rect class="chimney" fill="url(#po-side)" x="105.5" y="48.5" width="5" height="9" rx=".6"/><rect class="chimney-cap" x="104.8" y="47.5" width="6.4" height="2" rx=".6"/>' +
  '<path class="side" d="M96 64H113V88H96Z" fill="url(#po-side)"/>' +
  '<path class="roof" d="M85 50.5H103.5L117 65H98.5Z"/><path class="sheen" d="M85 50.5H103.5L117 65H98.5Z" fill="url(#po-sheen)"/>' +
  '<path class="roof-tiles" d="M88.4 54.2H107M91.8 57.8H110.4M95.2 61.4H113.7"/>' +
  '<path class="front" d="M74.5 65L85 54L95.5 65V88H74.5Z" fill="url(#po-front)"/>' +
  '<path class="roof-edge" d="M72 66.5L85 50.5L98.5 65"/>' +
  '<circle fill="url(#po-glass)" class="glass attic" cx="85" cy="62" r="2.2"/>' +
  '<path class="door" d="M81 88V79.5a4 4 0 0 1 8 0V88Z"/><circle class="knob" cx="87.3" cy="84" r=".55"/>' +
  '<rect fill="url(#po-glass)" class="glass w1" x="99" y="69.5" width="5.5" height="7" rx=".9"/><rect fill="url(#po-glass)" class="glass w2" x="106.5" y="69.5" width="5" height="7" rx=".9"/>' +
  '<path class="mullion" d="M101.75 69.5V76.5M99 73H104.5M109 69.5V76.5M106.5 73H111.5"/>' +
  '<rect class="meter" x="77" y="72" width="3.4" height="5" rx=".7"/><circle class="led" cx="78.7" cy="73.6" r=".55"/>' +
  '<rect class="plinth" x="73.5" y="87" width="40.5" height="2.4" rx="1"/>' +
  '<path class="hook" d="M74.5 68H76.5"/><circle class="hook-cap" fill="url(#po-glass)" cx="75.6" cy="68" r=".9"/>' +
  "</g>" +
  '<g class="warn"><circle class="warn-ring" cx="101" cy="41" r="6.5"/><circle class="warn-dot" cx="101" cy="41" r="6"/>' +
  '<path class="warn-bolt" d="M102 36.6L98.6 41.8H101L100 45.4L103.4 40.2H101Z"/></g>' +
  "</svg>"
  ).replace(/#po-(floor|steel|front|side|sheen|glass|sun|halo|crescent|blur)\b|id="po-(floor|steel|front|side|sheen|glass|sun|halo|crescent|blur)\b/g, (m) => `${m}-${uid}`);

export const SCENE_STYLE = `
  .scene { width: 100%; height: 100%; display: block; overflow: visible; }
  .scene .floor-stop { stop-color: var(--c); }
  .scene.p-hc .floor-stop { stop-color: #ffc83d; }
  .scene .halo-stop { stop-color: #ffc83d; } .scene.p-hc .halo-stop { stop-color: #ffd54f; }
  .scene .halo { transform-box: fill-box; transform-origin: center; animation: po-breathe 2.4s ease-in-out infinite; }
  .scene .rays { fill: #ffb300; transform-box: fill-box; transform-origin: center; animation: po-spin 28.8s linear infinite; }
  .scene .moon { fill: #ffe7a3; } .scene .crater { fill: #f2c94c; opacity: .6; }
  .scene .star { fill: #ffd54f; transform-box: fill-box; transform-origin: center; animation: po-twinkle 2.4s ease-in-out infinite; }
  .scene .star.s2 { animation-delay: -.8s; } .scene .star.s3 { animation-delay: -1.6s; }
  .scene .pylon path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
  .scene .pylon .legs { stroke-width: 2; } .scene .pylon .lattice { stroke-width: .9; } .scene .pylon .arms { stroke-width: 1.6; }
  .scene .foot { fill: #9aa5b1; }
  .scene .wire { fill: none; stroke: #b6bfc9; stroke-width: 1.3; stroke-linecap: round; }
  .scene .flow { fill: none; stroke-linecap: round; stroke-dasharray: 0 6; animation: po-flow 1.2s linear infinite; }
  .scene .flow.beads { stroke: var(--po-flow); stroke-width: 2.3; }
  .scene .flow.glow { stroke: var(--po-flow-glow, var(--po-flow)); stroke-width: 4.6; opacity: .5; }
  .scene { --po-flow: var(--c); }
  .scene.p-hp .flow { animation-duration: .6s; }
  .scene.p-hc .flow { animation-duration: 2.4s; }
  .scene .front, .scene .side { stroke: #c3cad2; stroke-width: 1; stroke-linejoin: round; }
  .scene .roof { fill: var(--disc); stroke: color-mix(in srgb, var(--c) 70%, #1f2937); stroke-width: 1; stroke-linejoin: round; }
  .scene .roof-edge { fill: none; stroke: color-mix(in srgb, var(--c) 70%, #1f2937); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
  .scene .roof-tiles { fill: none; stroke: #000; stroke-width: .5; opacity: .12; }
  .scene .chimney { stroke: #c3cad2; stroke-width: .8; } .scene .chimney-cap { fill: #9aa5b1; }
  .scene .mullion { stroke: #c3cad2; stroke-width: .6; }
  .scene .door { fill: #9aa5b1; } .scene .knob { fill: #e8edf2; }
  .scene .meter { fill: #c9e265; stroke: #8fa53b; stroke-width: .5; } .scene .led { fill: var(--po-ok); }
  .scene .plinth { fill: #9aa5b1; }
  .scene .hook { stroke: #9aa5b1; stroke-width: 1; stroke-linecap: round; }
  .scene.p-hc .glass:not(.hook-cap) { fill: #ffd54f; animation: po-glow 2.4s ease-in-out infinite; }
  .scene.p-hc .glass.w2 { animation-delay: -1.2s; }
  .scene .warn { display: none; }
  .scene.st-loss.p-hp .warn { display: inline; }
  .scene .warn-dot { fill: var(--po-loss); stroke: var(--card-background-color, #fff); stroke-width: 1; }
  .scene .warn-bolt { fill: #fff; }
  .scene .warn-ring { fill: none; stroke: var(--po-loss); stroke-width: 1.2; transform-box: fill-box; transform-origin: center; animation: po-ping 1.2s ease-out infinite; }
  .scene .warn-dot, .scene .warn-bolt { transform-box: view-box; transform-origin: 101px 41px; animation: po-alert 1.2s ease-in-out infinite; }
  @keyframes po-flow { to { stroke-dashoffset: -12; } }
  @keyframes po-glow { 0%, 100% { opacity: .7; } 50% { opacity: 1; } }
  @keyframes po-alert { 0%, 100% { transform: scale(1); } 50% { transform: scale(.86); } }
  @keyframes po-ping { from { transform: scale(1); opacity: .8; } to { transform: scale(1.5); opacity: 0; } }
  @keyframes po-breathe { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(.85); opacity: .65; } }
  @keyframes po-twinkle { 0%, 100% { opacity: .35; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.1); } }
`;

// The illustrated header: the sky (day, or night with a dark theme), a hill, the pylon feeding the house on the right,
// and a 10 px strip of lawn under the whole banner, edge to edge. The text sits on the sky at the left, over the far
// end of the line. The icon's color always tells the status: the color of the current period.
export const SKY_STARS = [
  [18, 10],
  [64, 22],
  [118, 8],
  [150, 30],
  [176, 14],
  [212, 26],
  [238, 6],
  [262, 34],
  [290, 12],
  [312, 28],
];
export const CLOUD = (x, y, k) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path class="po-cloud" d="M-14 4C-17 4-18 0-14.5-1-14-5-8-6-6-3-4-8 4-8 5-2 9-3 12 0 10 4Z"/></g>`;
export const skySvg = () =>
  '<svg class="po-sky" viewBox="0 0 320 80" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">' +
  `<g class="po-stars">${SKY_STARS.map(([x, y], i) => `<circle class="po-star${i % 3 ? "" : " tw"}" cx="${x}" cy="${y}" r=".7"/>`).join("")}</g>` +
  `<g class="po-clouds">${CLOUD(150, 22, 1)}${CLOUD(214, 34, 0.75)}${CLOUD(120, 46, 0.6)}</g>` +
  '<path class="po-hill far" d="M96 80C150 68 196 62 250 64S300 70 320 68V80Z"/>' +
  '<path class="po-hill" d="M150 80C200 74 250 72 320 73V80Z"/>' +
  "</svg>";

export const BANNER_STYLE = `
  .banner { position: relative; overflow: hidden; height: var(--po-banner-h, 90px); color: #10283f;
            background: linear-gradient(90deg, #f1f8ff 0%, #e2f1fd 34%, #b9def8 70%, #9fd0f3 100%); }
  .banner.night { color: #fff; background: linear-gradient(90deg, #1b2f52 0%, #15284a 36%, #0f1f3d 72%, #0a1830 100%); }
  .po-sky { position: absolute; left: 0; top: 0; width: 100%; height: calc(100% - var(--po-ground-h, 10px)); }
  .po-stars { display: none; } .night .po-stars { display: inline; } .night .po-clouds { display: none; }
  .po-star { fill: #fff; opacity: .8; } .po-star.tw { animation: po-twinkle-sky 3.2s ease-in-out infinite alternate; }
  .po-cloud { fill: #fff; opacity: .9; animation: po-drift 4.8s ease-in-out infinite alternate; }
  .po-hill { fill: #a7d39f; } .po-hill.far { fill: #c6e4bd; }
  .night .po-hill { fill: #1d3a4a; } .night .po-hill.far { fill: #1a3150; }
  /* The lawn: a 10 px strip under the whole banner; the glow of the period's color under the house spills over it. */
  .po-ground { position: absolute; left: 0; right: 0; bottom: 0; height: var(--po-ground-h, 10px);
               background: repeating-linear-gradient(90deg, #5aa83d 0 22px, #6cbb4c 22px 44px); }
  .night .po-ground { background: repeating-linear-gradient(90deg, #1f4a2a 0 22px, #245433 22px 44px); }
  /* The picture (viewBox 180 × 91, the pylon's feet at its bottom) stands on the strip. */
  .po-art { position: absolute; right: 6px; bottom: var(--po-ground-h, 10px); height: calc(var(--po-banner-h, 90px) - var(--po-ground-h, 10px) - 2px);
            aspect-ratio: 180 / 91; width: calc((var(--po-banner-h, 90px) - var(--po-ground-h, 10px) - 2px) * 180 / 91); }
  .banner .scene .wire { stroke: #9aa7b4; }
  .night .scene .wire { stroke: #6f7f92; }
  .night .scene .house { filter: brightness(.92); }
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
  .banner.zoomable { --po-text-right: 128px; } .banner.zoomable .po-art { right: 30px; }
  .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; margin: 0; color: #33506b; background: rgba(255,255,255,.55);
                  box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
  .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
  .banner.night .zoom { color: #ffffff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #ffffff; }
  @keyframes po-drift { to { transform: translateX(4px); } }
  @keyframes po-twinkle-sky { from { opacity: .3; } to { opacity: 1; } }
  /* Narrow card: no room for the picture beside the text, the sky alone stays. */
  @container po-card (max-width: 250px) { .po-art { display: none; } .htext { right: 36px; } }
  @media (prefers-reduced-motion: reduce) { .po-cloud, .po-star, .banner .type-icon, .banner .scene * { animation: none !important; } }
`;
