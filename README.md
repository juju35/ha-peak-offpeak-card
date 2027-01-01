# ha-peak-offpeak-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-peak-offpeak-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-peak-offpeak-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-peak-offpeak-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-peak-offpeak-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-peak-offpeak-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-peak-offpeak-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-peak-offpeak-card)](https://github.com/juju35/ha-peak-offpeak-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-peak-offpeak-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/images/icon.svg" alt="Peak / Off-peak Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-peak-offpeak-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://github.com/hekmon/linkytic"><img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/images/linkytic.png" alt="Linky TIC" width="64"></a>
</p>

Lovelace cards for Home Assistant for **Peak / Off-peak** electricity plans (*Heures Pleines / Heures Creuses*, HP/HC, in France). They answer three questions: is my Peak / Off-peak plan actually saving me money, would I be better off on a flat-rate (Base) plan, and how can I get more out of my current plan?

The cards show the current period on a 24 h dial with its price and a countdown, price your last 12 months of consumption on both plans (off-peak share, break-even point, savings, monthly trend and yearly forecast), and tell you how much energy to move to off-peak hours, with a simulation and the appliances that use the most at peak hours. They work from the long-term statistics of your meter's indexes — [Linky TIC](https://github.com/hekmon/linkytic), a [ZLinky_TIC](https://lixee.fr/) paired with [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/ZLinky_TIC.html) or ZHA, [HA Linky](https://github.com/bokub/ha-linky) — or of any energy sensor split by your off-peak hours. Entities are **discovered automatically**; any entity can also be given in the options.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-peak-offpeak-card&category=plugin)

| Peak / Off-peak Card | Peak / Off-peak Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/card.png" alt="peak / off-peak card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/mini-card.png" alt="peak / off-peak mini card" width="380"> |

## Features

- Two cards: a full **Peak / Off-peak Card** (`custom:peak-offpeak-card`) and a compact **Peak / Off-peak Mini Card** (`custom:peak-offpeak-mini-card`)
- **Current period** on a **24 h dial**: the off-peak arcs over the peak ring (several ranges and seasonal off-peak hours supported), a hand at the current time and the time left until the next change, with the current price per kWh and the price of the next period
- **Profitability against Base**, over the last 12 months (fewer the first year): a verdict (*saves you … a year* / *Base would cost you … less a year* / *about the same*), the **off-peak share** against the **break-even share** on a gauge (subscriptions included), the actual savings or extra cost, the **yearly forecast**, the cost of both plans and the savings of each of the last 12 months
- **Optimization**: the off-peak share to reach and the kWh a year to move from peak to off-peak hours to break even (or your margin past it), a **simulation** slider (+5 to +30 points of consumption off-peak → savings a year), and, with per-appliance energy sensors, the **appliances that use the most at peak hours** with what shifting them would save a year
- **Illustrated header** (90 px on both cards): the title on the sky, a street with a building fed by a line and a big clock whose ring shows the two periods, the current one thicker. The current takes the color of the period, the sun shines and the windows are lit at peak hours, the moon glows off-peak, and a warning flashes on the clock at peak hours when the plan costs more than Base (see [Animations](#animations)). The sky turns to night with Home Assistant's dark theme; `illustration_theme` forces day or night, `illustration: false` brings back the classic header
- Header icon in the color of the period, and a status pill telling the current period
- Collapsible sections (period, profitability, optimization): click a section title to fold or unfold it, a click elsewhere folds them back
- Detail button on the mini card (top right): it switches the mini card to the full card's content and back; a click anywhere outside the card brings the compact view back
- Click the period pill or an appliance to open its Home Assistant history (more-info dialog)
- Visual editor in the dashboard UI for both cards
- Light and dark mode, English, French, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, European Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek
- Single file, no external dependency

## Supported integrations

| Integration | What the cards read |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/images/linkytic.png" alt="" width="16"> [Linky TIC](https://github.com/hekmon/linkytic) (custom, `linkytic`) | Historic mode: off-peak and peak indexes (`HCHC`, `HCHP`) and the current period (`PTEC`); standard mode: indexes `EASF01` / `EASF02` and the tariff label (`LTARF`) |
| [ZLinky_TIC](https://www.zigbee2mqtt.io/devices/ZLinky_TIC.html) in Zigbee2MQTT (`mqtt`) or [ZHA](https://www.home-assistant.io/integrations/zha/) | Indexes `current_tier1_summ_delivered` (off-peak) and `current_tier2_summ_delivered` (peak), or ZHA's `tier1` / `tier2_summation_delivered`, and the current period (`active_register_tier_delivered`). A meter with a third tier (Tempo…) is left out |
| [HA Linky](https://github.com/bokub/ha-linky) (add-on, statistics without entity) | Set `energy_entity` to its consumption statistic (`linky:…`): the hourly consumption is split by `offpeak_hours` |
| Any energy sensor | Set `hc_entity` and `hp_entity` (two indexes), or `energy_entity` (one index split by `offpeak_hours`): utility meters, ESPHome teleinfo, MyElectricalData, Shelly EM… For `appliances`: any energy sensor per appliance (smart plugs, sub-meters) |

The cards need indexes recorded in the long-term statistics (energy sensors with a `state_class`, as all of the above are). Details in [How it works](#how-it-works).

## Prerequisites

Home Assistant 2024.8 or later, with an energy meter recorded in the long-term statistics. Without any index, the cards still show the current period from `offpeak_hours`.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-peak-offpeak-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-peak-offpeak-card` — Type: **Dashboard**
3. Open **Peak / Off-peak Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace adds the resource `/local/community/ha-peak-offpeak-card/peak-offpeak-card.js` for you.

### Manual

1. Download `peak-offpeak-card.js` and the `peak-offpeak-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-peak-offpeak-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/peak-offpeak-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Card types

| Card | Type |
|---|---|
| Peak / Off-peak Card | `custom:peak-offpeak-card` |
| Peak / Off-peak Mini Card | `custom:peak-offpeak-mini-card` |

### Visual editor

Edit a dashboard, click **Add card** and search for **Peak / Off-peak Card** or **Peak / Off-peak Mini Card**. The entities found are used as they are; pick others if you wish, set the off-peak hours, the sections to display, your prices and subscriptions, and the language. Options left at their default are kept out of the generated YAML. Seasonal off-peak hours and appliances are set in YAML.

### Minimal

```yaml
type: custom:peak-offpeak-card
price_hc: 0.1635
price_hp: 0.2081
price_base: 0.1952
sub_hchp: 16.12
sub_base: 15.65
```

```yaml
type: custom:peak-offpeak-mini-card
```

### Full options

```yaml
type: custom:peak-offpeak-card
title: Peak / Off-peak
hc_entity: sensor.zlinky_current_tier1_summ_delivered
hp_entity: sensor.zlinky_current_tier2_summ_delivered
period_entity: sensor.zlinky_active_register_tier_delivered
offpeak_hours: "22:30-06:30"
offpeak_seasons:
  - months: [4, 5, 6, 7, 8, 9, 10]
    hours: "02:00-06:00, 11:00-15:00"
price_hc: 0.1635
price_hp: 0.2081
price_base: 0.1952
sub_hchp: 16.12
sub_base: 15.65
appliances:
  - sensor.dishwasher_energy
  - entity: sensor.washing_machine_energy
    name: Washing machine
  - sensor.water_heater_energy
show_period: true
show_profitability: true
show_coach: true
collapsed:
  - coach
currency: EUR
language: fr
```

```yaml
type: custom:peak-offpeak-mini-card
energy_entity: linky:12345678901234_consumption
offpeak_hours: "23:00-07:00"
zoom: true
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `title` | both | `Peak / Off-peak` (translated) | Card title |
| `illustration` | both | `true` | Illustrated header (sky, building and clock, strip of road); `false` shows the classic header |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | Sky of the illustration: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `show_title` | both | `true` | Show the title in the header |
| `show_subtitle` | both | `true` | Show the subtitle (current price) under the title |
| `hc_entity` / `hp_entity` | both | Discovered | Off-peak and peak energy indexes (kWh, Wh or MWh, recorded in the statistics), read per month. Both are needed |
| `energy_entity` | both | Discovered | A single energy index (or a statistic id such as HA Linky's `linky:…`), read per hour and split by the off-peak hours; used when there are no off-peak and peak indexes |
| `period_entity` | both | Discovered | Entity giving the current period: a binary sensor on during off-peak hours, or a tariff period (`HC..` / `HP..`, `HEURES CREUSES`…) |
| `offpeak_hours` | both | `22:00-06:00` | Your off-peak hours, one range or several (`"12:30-14:30, 23:00-07:00"` or a list): the dial, the countdown, the period without `period_entity`, and the split of `energy_entity` and of the appliances |
| `offpeak_seasons` | both | — | **YAML only.** Seasonal off-peak hours: a list of `{ months: [...], hours: "..." }`; the first season listing the month wins, `offpeak_hours` the rest of the year |
| `price_hc` / `price_hp` / `price_base` | both | `0.1635` / `0.2081` / `0.1952` | Your prices per kWh: off-peak, peak and Base (example prices: set yours) |
| `sub_hchp` / `sub_base` | both | `0` | Your monthly subscriptions of the Peak / Off-peak and Base plans, counted in the comparison and the break-even point |
| `appliances` | both | — | **YAML only.** Energy sensors of appliances (entity ids, or `{ entity, name }`): their peak-hour use over the last 30 days and what shifting it would save a year (the top 5) |
| `zoom` | mini | `true` | Detail button at the top right of the mini card: it shows the full card's content (with the same options, so `show_period`, `show_profitability`, `show_coach` and `collapsed` can be set on the mini card too, in YAML or in its visual editor) and switches back; a click outside the card also brings the compact view back. `false` removes the button |
| `show_period` | both | `true` | Current period: dial, countdown, current and next price |
| `show_profitability` | both | `true` | Profitability against Base (needs indexes) |
| `show_coach` | both | `true` | Optimization: energy to shift, simulation, appliances (needs indexes) |
| `collapsed` | both | `[]` | Sections folded by default, among `period`, `profitability` and `coach` |
| `currency` | both | `EUR` | Currency of the prices (ISO 4217 code) |
| `language` | both | Auto | Force language: `fr`, `en`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

> [!NOTE]
> The default prices are only examples, and there is no subscription by default: set your own prices and both subscriptions from your bill or your supplier's price list, or the comparison will not match your case.

## Screenshots

### Animations

The scene and the dial animate with the period; every animation honours `prefers-reduced-motion`.

Peak hours: the sun turns its rays, the current runs fast along the line and the dial's hand beats on the current time:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/peak.gif" alt="peak hours animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/peak-dark.gif" alt="peak hours animation dark" width="400"> |

Off-peak hours at night: the moon glows among twinkling stars, one window stays lit and the current slows down:

| Dark | Light |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/off-peak.gif" alt="off-peak animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/off-peak-light.gif" alt="off-peak animation light" width="400"> |

A plan that costs more than Base, at peak hours: a warning badge flashes on the clock and the icon pulses:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/loss.gif" alt="plan costing more than Base animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/loss-dark.gif" alt="plan costing more than Base animation dark" width="400"> |

### Peak / Off-peak Card

A ZLinky in Zigbee2MQTT at peak hours, 46 % of the consumption off-peak, three appliances with their own energy sensors:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/card.png" alt="peak / off-peak card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/card-dark.png" alt="peak / off-peak card dark" width="400"> |

The same house with only 15 % off-peak: Base would cost less, and the card tells how much to move to break even:

| Dark | Light |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/card-loss.png" alt="peak / off-peak card, plan costing more than Base" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/card-loss-light.png" alt="peak / off-peak card, plan costing more than Base, light" width="400"> |

With the profitability and the optimization folded (`collapsed: [profitability, coach]`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/card-folded.png" alt="peak / off-peak card folded" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/card-folded-dark.png" alt="peak / off-peak card folded dark" width="400"> |

### Peak / Off-peak Mini Card

The dial with the countdown, the off-peak share and the savings a year against Base; the detail button (top right) opens the full card's content:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/mini-card.png" alt="peak / off-peak mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/mini-card-dark.png" alt="peak / off-peak mini card dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/mini-card-zoom.png" alt="peak / off-peak mini card detailed" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/mini-card-zoom-dark.png" alt="peak / off-peak mini card detailed dark" width="400"> |

### Narrow cards

The full card at 6 of 12 columns of a phone's Sections view (the dial above the prices) and the mini card at 3 columns:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/card-narrow.png" alt="narrow peak / off-peak card" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/card-narrow-dark.png" alt="narrow peak / off-peak card dark" width="260"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/mini-card-narrow.png" alt="narrow peak / off-peak mini card" width="170"> | <img src="https://raw.githubusercontent.com/juju35/ha-peak-offpeak-card/main/screenshots/mini-card-narrow-dark.png" alt="narrow peak / off-peak mini card dark" width="170"> |

## How it works

### Period and countdown

The current period comes from `period_entity` (or the meter's tariff period), otherwise from `offpeak_hours` (or the season of `offpeak_seasons` for this month). The dial, the bounds and the countdown come from the off-peak hours, in Home Assistant's time zone; when the meter disagrees with them (other off-peak hours), the countdown is left out.

### Consumption

The cards read the long-term statistics (`recorder/statistics_during_period`, `change` in kWh) from the first day of the month eleven months ago, refreshed every hour:

- with two indexes (`hc_entity` and `hp_entity`, or the meter's off-peak and peak indexes), per month: the off-peak and peak kWh of each month directly;
- with a single index (`energy_entity`), per hour: an hour counts as off-peak when its middle is in the off-peak hours of its month (hourly statistics can't split 22:30).

Appliances are read per hour over the last 30 days and split the same way.

### Profitability

Over the days the statistics cover (365 at most, fewer the first year), both plans are priced with their subscriptions (counted per month covered):

- **Peak / Off-peak** = off-peak kWh × `price_hc` + peak kWh × `price_hp` + months × `sub_hchp`
- **Base** = all kWh × `price_base` + months × `sub_base`

The savings are Base minus Peak / Off-peak (*about the same* when they are less than 2 % apart), the forecast scales them to a year. The **break-even share** is the off-peak share at which both plans cost the same: (kWh × (`price_hp` − `price_base`) + months × (`sub_hchp` − `sub_base`)) ÷ (kWh × (`price_hp` − `price_hc`)). Below it, the card gives the kWh a year to move from peak to off-peak hours to reach it; the simulation adds, for each point of consumption moved, 1 % of the yearly kWh × (`price_hp` − `price_hc`). For an appliance, what shifting saves a year is its peak-hour kWh over 30 days × (`price_hp` − `price_hc`) × 365 ÷ 30.

The result is an estimate: it uses today's prices for the whole period and leaves out the taxes billed apart.

## Development

```bash
npm install
npm run build        # bundles src/ into dist/peak-offpeak-card.js (+ one translation file per language)
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests (node:test, no browser needed)
npm run screenshots  # renders the cards (and one GIF per animated state, needs ffmpeg) with mock data into screenshots/
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from.

### Releasing

1. Bump `version` in `package.json` and `package-lock.json` (`npm install`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-peak-offpeak-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `peak-offpeak-card.js` and its translation files

## Translations

The cards auto-detect the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European; also used for `pt-BR`) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## Credits

Linky is a trademark of Enedis; ZLinky_TIC is a product of LiXee. This project is not affiliated with Enedis, LiXee or any electricity supplier. Thanks to the authors of the integrations the cards read.

## License

[MIT](https://github.com/juju35/ha-peak-offpeak-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
