# Changelog

## 1.0.0 - 2026-12-21

### Features
- Two cards for Peak / Off-peak (HP/HC) electricity plans: `custom:peak-offpeak-card` and `custom:peak-offpeak-mini-card`.
- Current period on a 24 h dial (several and seasonal off-peak ranges), with the current and next prices and a countdown to the next change.
- Profitability against Base over the last 12 months: verdict, off-peak share against the break-even share (subscriptions included), savings or extra cost, yearly forecast, cost of both plans and savings of each month.
- Optimization: kWh a year to move to off-peak hours to break even, a simulation slider, and the appliances that use the most at peak hours with what shifting them would save.
- Indexes discovered for Linky TIC and the ZLinky (Zigbee2MQTT, ZHA); any pair of off-peak / peak indexes, or a single energy index or statistic (HA Linky) split by the off-peak hours.
- Illustrated header with the pylon and the house, in the color of the period, with a warning when the plan costs more than Base; visual editors; 22 languages.
