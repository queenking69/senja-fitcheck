# Senja FitCheck 👕
**HackTheFashion Global'26.** Virtual try-on shows how a garment *looks*; FitCheck adds what try-on alone misses: whether it *fits*, whether it will be *returned*, and whether it is *worth buying*.

## What it does
- **Size recommendation** from chest/waist measurements + fit preference, with confidence and return-risk explanation.
- **Cost-per-wear + eco score** by material, flagging impulse buys that try-on excitement can trigger.
- **Consent gate**: try-on only with explicit photo-owner consent, adults only — per responsible-use rules.
- **Clothsy AI try-on API integration layer** (`tryOnRequest`): live mode when `CLOTHSY_API_KEY` is provided; honest mock mode otherwise — it never fakes an AI result image.

## Run / test
```bash
npm test          # node test/fitcheck.test.mjs — 11 assertions
npx serve .       # open index.html
```

## Honesty notes
No Clothsy API key yet (request via the hackathon form, ~24h); field names must be confirmed against official docs once the key arrives. Size chart is a generic adult chart, not a specific brand's.
