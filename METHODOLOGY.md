# Wedding Blotting Kit Calculator — Planning Methodology

This open-source calculator estimates oil blotting sheet consumption and sealed 100-sheet pocket dispenser wallet counts across four distinct wedding-day zones.

## 1. Why Wedding Planners Count Wallets (Not Just Loose Sheets)

On a wedding timeline, loose sheets cannot sit in a single bag across multiple rooms:
- **Getting-ready suites & bridal clutches** stay separated from the **groom & groomsmen suite**.
- **Men's and Women's reception restrooms** require dedicated, hygienic pop-up dispenser packs so guests pull one sheet at a time without touching the stack.
- Each standard oversized wallet holds **100 sheets (`125 x 75 mm`, `8 mm` slim pocket profile)**, and 1 bulk **6-Pack** contains **6 individual 100-sheet wallets (600 sheets)**.

## 2. Zone Formulas

Let:
- `C` = Venue climate multiplier (`1.00` Indoor AC, `1.35` Warm Afternoon / Garden, `1.75` Hot & Humid Summer / Tropical, or days scoring `>= 6.0` on the [PleasingCare Shine Index](https://pleasingcare.com/shine-index/)).
- `D = clamp(hours / 8, 0.70, 1.55)` = Camera-facing event duration factor.
- `E = C * D` = Combined environmental shine multiplier.

1. **Bridal Clutch, Bridesmaids & Suite Vanity (`bridalParty`)**:
   - Estimated sheets pressed: `ceil(bridalParty * 5 * E)`
   - Recommended wallets: `bridalParty` individual `8 mm` clutch wallets (when `individualPartyWallets = true`, e.g., Bride + 5 Bridesmaids = 6 wallets = `1 x 6-Pack`), or `max(2, ceil(bridalParty / 2))` shared suite wallets.
2. **Groom & Groomsmen Suit Pockets (`groomParty`)**:
   - Estimated sheets pressed: `ceil(groomParty * 4 * E)`
   - Recommended wallets: `groomParty` unscented `8 mm` pocket wallets (e.g., Groom + 5 Groomsmen = 6 unscented Bamboo Charcoal wallets = `1 x 6-Pack`) — lifts forehead glare before flash portraits with zero white powder dust on dark wool lapels.
3. **Guest Restroom Hospitality Baskets (`guests`, `restrooms`)**:
   - Field benchmark: `~38%` of reception guests blot `~1.8` times between cocktail hour and dance-floor flash photos (`ceil(guests * 0.38 * 1.8 * E)` sheets), multiplied by a `1.35x` hospitality tray reserve so multi-sink counters do not empty mid-reception, with a floor of `2` dispenser wallets per restroom for `75+` guest weddings.
4. **Hotel Welcome Totes (`includeWelcomeBags`)**:
   - Estimates `ceil(guests * 0.55)` guest rooms/households, allocating `1` sealed 100-sheet TSA-friendly wallet per welcome tote (`20+` total wallets automatically qualify for custom event wholesale quotes).

## 3. Cosmetic Scope & Material Facts

- Cosmetic event-planning utility only (not medical or dermatological advice).
- Oversized `125 x 75 mm` (`+34%` sheet area vs. `100 x 70 mm`; U.S. Design Patent No. D874,921 S) applies to PleasingCare standalone dispenser wallets.
- `Paper: FSC® C232489` and `"Our paper is designed to biodegrade."` apply strictly to the uncoated blotting paper sheets.
