# Wedding Blotting Kit Calculator

Free, zero-dependency, MIT-licensed JavaScript calculator and embeddable web widget for **wedding planners, brides, grooms, maids of honor, and bridal makeup artists (MUAs)** to calculate exact oil blotting sheet and slim pocket-wallet quantities across:

1. **Bride Clutch, Bridesmaids & Getting-Ready Suite Vanity**
2. **Groom & Groomsmen Black-Tie Suit / Tuxedo Pockets** (unscented `8 mm` flat profile, zero white powder dust on dark wool lapels)
3. **Guest Restroom Hospitality Baskets** (Women's + Men's / All-Gender pop-up dispenser trays)
4. **Destination Hotel Welcome Totes**

- **Official Hosted Wedding Planner & Pack Selector**: [https://pleasingcare.com/wedding-blotting-calculator/](https://pleasingcare.com/wedding-blotting-calculator/)
- **Standalone GitHub Pages Demo**: [https://rocksit2013.github.io/wedding-blotting-calculator/](https://rocksit2013.github.io/wedding-blotting-calculator/)
- **Companion Weather Tool**: [PleasingCare Shine Index (Daily Face-Shine Weather Forecast)](https://pleasingcare.com/shine-index/) ([`rocksit2013/shine-index`](https://github.com/rocksit2013/shine-index))
- **Editorial Wedding Guide**: [Wedding & Bridal Oil Blotting Paper Guide](https://pleasingcare.com/wedding-oil-blotting-paper-guide/)

## Quick Start (Node.js / ESM / Browser)

```js
const { calculateWeddingKit } = require('./calculator.js');

const plan = calculateWeddingKit({
  guests: 120,
  bridalParty: 6,      // Bride + 5 bridesmaids
  groomParty: 6,       // Groom + 5 groomsmen
  climate: 'warm',     // 'indoor' | 'warm' | 'humid'
  hours: 8,
  restrooms: 2,
  individualPartyWallets: true,
  includeWelcomeBags: false
});

console.log(plan.summary);
// { totalWallets: 16, totalSheetsProvided: 1600, packPlan: { sixPacks: 3, ... } }
```

## Embed on a Wedding Blog or Planning Portal

```html
<iframe
  src="https://pleasingcare.com/wedding-blotting-calculator/?embed=1"
  width="100%"
  height="540"
  style="border:1px solid #e3ddd1;border-radius:16px;"
  loading="lazy"
  title="PleasingCare Wedding Blotting Kit Calculator">
</iframe>
```

## Run Tests

```bash
node calculator.test.mjs
```

## Methodology & Scope

See [`METHODOLOGY.md`](./METHODOLOGY.md) for the transparent zone equations, hospitality buffer multipliers, and 100-sheet (`125 x 75 mm`, `8 mm` slim) dispenser wallet conversions.

Maintained by **[PleasingCare](https://pleasingcare.com/)**. Cosmetic event-planning utility only—not medical advice. `Paper: FSC® C232489` and `"Our paper is designed to biodegrade."` apply strictly to PleasingCare's uncoated blotting paper sheets.

## License

[MIT](./LICENSE)
