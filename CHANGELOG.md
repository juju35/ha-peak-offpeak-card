# Changelog

## 1.2.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.1.1 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 1.1.0 - 2026-12-22

### Features
- The illustrated header is redrawn as a street, day and night: a building fed by a line and a big clock whose ring shows the two periods, the current one thicker.
- At peak hours the sun shines, the windows are lit and the current runs fast; off-peak the moon glows among the stars, one window stays lit and the current slows down. The warning badge flashes on the clock when the plan costs more than Base.
- The picture fades in right of the text, whatever the length of the title and the width of the card.

## 1.0.0 - 2026-12-21

### Features
- Two cards for Peak / Off-peak (HP/HC) electricity plans: `custom:peak-offpeak-card` and `custom:peak-offpeak-mini-card`.
- Current period on a 24 h dial (several and seasonal off-peak ranges), with the current and next prices and a countdown to the next change.
- Profitability against Base over the last 12 months: verdict, off-peak share against the break-even share (subscriptions included), savings or extra cost, yearly forecast, cost of both plans and savings of each month.
- Optimization: kWh a year to move to off-peak hours to break even, a simulation slider, and the appliances that use the most at peak hours with what shifting them would save.
- Indexes discovered for Linky TIC and the ZLinky (Zigbee2MQTT, ZHA); any pair of off-peak / peak indexes, or a single energy index or statistic (HA Linky) split by the off-peak hours.
- Illustrated header with the pylon and the house, in the color of the period, with a warning when the plan costs more than Base; visual editors; 22 languages.
