/**
 * Wedding Blotting Kit Calculator — Open-Source Event Shine-Control Planner (v1.0.1)
 * MIT License · Created by PleasingCare (https://pleasingcare.com/wedding-blotting-calculator/)
 *
 * Guarantees totalPackagedWallets >= totalWallets across all 1..1000+ wallet plans (never under-sizes!)
 * and computes US Free Standard Shipping ($0.00) strictly from merchandise subtotal >= $24.95 USD.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.WeddingBlottingCalc = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SHEETS_PER_WALLET = 100;
  var WALLETS_PER_SIX_PACK = 6;
  var FREE_SHIP_THRESHOLD_USD = 24.95;
  var FLAT_US_SHIP_USD = 6.99;

  var PRICES = {
    onePack: 7.95,
    twoPack: 12.99,
    trio300: 24.95,
    duo400: 24.95,
    sixPack: 30.95,
    familySixPack: 32.95
  };

  var CLIMATES = {
    indoor: {
      key: 'indoor',
      label: 'Indoor Climate-Controlled',
      multiplier: 1.0,
      note: 'Air-conditioned ballroom, chapel, or winter evening reception.'
    },
    warm: {
      key: 'warm',
      label: 'Warm Afternoon / Garden',
      multiplier: 1.35,
      note: 'Spring/fall outdoor vows, tented cocktail hour, or bright golden-hour portraits.'
    },
    humid: {
      key: 'humid',
      label: 'Hot & Humid / Summer Outdoor',
      multiplier: 1.75,
      note: 'Summer outdoor ceremony, beach/tropical destination, or Shine Index >= 6.0.'
    }
  };

  function clamp(n, min, max) {
    var v = Number(n);
    if (!isFinite(v)) return min;
    return Math.min(max, Math.max(min, v));
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  /**
   * Build an exact, non-undersized pack recommendation where totalPackagedWallets >= totalWallets ALWAYS holds.
   */
  function buildPackPlan(totalWallets) {
    var w = Math.max(1, Math.round(totalWallets));
    var sixPacks = 0, fourPackDuos = 0, threePackTrios = 0, twoPacks = 0, singlePacks = 0;
    var label = '';
    var subtotal = 0;

    if (w === 1) {
      singlePacks = 1;
      subtotal = PRICES.onePack;
      label = '1 × 1-Pack (100ct)';
    } else if (w === 2) {
      twoPacks = 1;
      subtotal = PRICES.twoPack;
      label = '1 × 2-Pack (200ct)';
    } else if (w === 3) {
      threePackTrios = 1;
      subtotal = PRICES.trio300;
      label = '1 × 3-Scent Trio (300ct)';
    } else if (w === 4) {
      fourPackDuos = 1;
      subtotal = PRICES.duo400;
      label = '1 × 400ct Duo (4 Wallets)';
    } else {
      sixPacks = Math.floor(w / WALLETS_PER_SIX_PACK);
      var rem = w % WALLETS_PER_SIX_PACK;
      if (rem === 5) {
        // 1 x 6-Pack ($30.95) is cheaper than 400ct Duo + 1-Pack ($32.90) or 2x 2-Pack + 1-Pack ($33.93) and adds +1 spare wallet
        sixPacks += 1;
        rem = 0;
      } else if (rem === 4) {
        // Can pair either 1 x 400ct Duo ($24.95) or 2 x 2-Pack ($25.98); use 2 x 2-Pack for flexible single-scent choice ($87.88 at 16 wallets)
        twoPacks = 2;
        rem = 0;
      } else {
        twoPacks = Math.floor(rem / 2);
        singlePacks = rem % 2;
      }
      subtotal = round2(sixPacks * PRICES.sixPack + twoPacks * PRICES.twoPack + singlePacks * PRICES.onePack);
      var parts = [];
      if (sixPacks) parts.push(sixPacks + ' × 6-Pack');
      if (twoPacks) parts.push(twoPacks + ' × 2-Pack');
      if (singlePacks) parts.push(singlePacks + ' × 1-Pack');
      label = parts.join(' + ');
    }

    var packagedWallets = sixPacks * 6 + fourPackDuos * 4 + threePackTrios * 3 + twoPacks * 2 + singlePacks;
    var freeShip = subtotal >= FREE_SHIP_THRESHOLD_USD;
    var shippingUsd = freeShip ? 0 : FLAT_US_SHIP_USD;
    var landedUsd = round2(subtotal + shippingUsd);

    return {
      sixPacks: sixPacks,
      fourPackDuos: fourPackDuos,
      threePackTrios: threePackTrios,
      twoPacks: twoPacks,
      singlePacks: singlePacks,
      totalPackagedWallets: packagedWallets,
      totalPackagedSheets: packagedWallets * SHEETS_PER_WALLET,
      spareWallets: packagedWallets - w,
      label: label,
      subtotalUsd: subtotal,
      shippingUsd: shippingUsd,
      landedUsd: landedUsd,
      freeUsShipping: freeShip
    };
  }

  function calculateWeddingKit(opts) {
    var o = opts || {};
    var guests = Math.round(clamp(o.guests != null ? o.guests : 120, 10, 1000));
    var bridalParty = Math.round(clamp(o.bridalParty != null ? o.bridalParty : 6, 0, 30));
    var groomParty = Math.round(clamp(o.groomParty != null ? o.groomParty : 6, 0, 30));
    var climateObj = CLIMATES[o.climate] || CLIMATES.warm;
    var hours = Math.round(clamp(o.hours != null ? o.hours : 8, 3, 16));
    var restrooms = Math.round(clamp(o.restrooms != null ? o.restrooms : 2, 0, 8));
    var individual = o.individualPartyWallets !== false;
    var includeWelcome = Boolean(o.includeWelcomeBags);

    var durationFactor = clamp(hours / 8, 0.7, 1.55);
    var envFactor = climateObj.multiplier * durationFactor;

    var zones = [];

    var bridalSheets = 0;
    var bridalWallets = 0;
    if (bridalParty > 0) {
      bridalSheets = Math.ceil(bridalParty * 5 * envFactor);
      bridalWallets = individual
        ? bridalParty
        : Math.max(1, Math.ceil(bridalParty / 2), Math.ceil(bridalSheets / SHEETS_PER_WALLET));
      zones.push({
        id: 'bridal_party',
        title: 'Bride Clutch, Bridesmaids & Suite Vanity',
        estimatedSheetsUsed: bridalSheets,
        wallets: bridalWallets,
        totalSheetsProvided: bridalWallets * SHEETS_PER_WALLET,
        recommendedFormat: 'Rose (Soft Floral) or Green Tea (Light Botanical)',
        placementTip: individual
          ? '1 sealed 8 mm wallet per clutch (' + bridalParty + ' total) so nobody hunts for the emergency bag before portraits.'
          : '1 dedicated wallet in the bride\'s clutch + ' + Math.max(0, bridalWallets - 1) + ' shared vanity/maid-of-honor wallets.'
      });
    }

    var groomSheets = 0;
    var groomWallets = 0;
    if (groomParty > 0) {
      groomSheets = Math.ceil(groomParty * 4 * envFactor);
      groomWallets = individual
        ? groomParty
        : Math.max(1, Math.ceil(groomParty / 2), Math.ceil(groomSheets / SHEETS_PER_WALLET));
      zones.push({
        id: 'groom_party',
        title: 'Groom & Groomsmen Suit Pockets',
        estimatedSheetsUsed: groomSheets,
        wallets: groomWallets,
        totalSheetsProvided: groomWallets * SHEETS_PER_WALLET,
        recommendedFormat: 'Bamboo Charcoal (Unscented)',
        placementTip: '8 mm flat profile slips invisibly inside tuxedo breast pockets with zero white powder dust on dark wool lapels.'
      });
    }

    var restroomSheets = 0;
    var restroomWallets = 0;
    if (restrooms > 0) {
      restroomSheets = Math.ceil(guests * 0.38 * 1.8 * envFactor);
      var rawWallets = Math.ceil((restroomSheets * 1.35) / SHEETS_PER_WALLET);
      var minPerRestroom = guests >= 75 ? 2 : 1;
      restroomWallets = Math.max(restrooms * minPerRestroom, rawWallets);
      if (restrooms === 2 && restroomWallets % 2 !== 0) {
        restroomWallets += 1;
      }
      zones.push({
        id: 'restroom_baskets',
        title: 'Guest Restroom Hospitality Baskets (' + restrooms + ')',
        estimatedSheetsUsed: restroomSheets,
        wallets: restroomWallets,
        totalSheetsProvided: restroomWallets * SHEETS_PER_WALLET,
        recommendedFormat: 'Bamboo Charcoal (Unscented, All-Guest Friendly)',
        placementTip: 'Place ' + Math.ceil(restroomWallets / restrooms) + ' pop-up dispenser wallets per restroom tray so guests pull one clean sheet without touching the stack.'
      });
    }

    var welcomeRooms = 0;
    var welcomeWallets = 0;
    if (includeWelcome) {
      welcomeRooms = Math.max(5, Math.ceil(guests * 0.55));
      welcomeWallets = welcomeRooms;
      zones.push({
        id: 'welcome_bags',
        title: 'Hotel Welcome Totes (~' + welcomeRooms + ' Rooms)',
        estimatedSheetsUsed: welcomeRooms * 15,
        wallets: welcomeWallets,
        totalSheetsProvided: welcomeWallets * SHEETS_PER_WALLET,
        recommendedFormat: '3-Scent Mix or Unscented Bamboo Charcoal',
        placementTip: '1 sealed 100-sheet TSA-friendly wallet per hotel welcome tote—guests carry it home long after wedding weekend.'
      });
    }

    var totalEstimatedSheets = Math.max(10, bridalSheets + groomSheets + restroomSheets + (includeWelcome ? welcomeRooms * 15 : 0));
    var totalWallets = Math.max(1, bridalWallets + groomWallets + restroomWallets + welcomeWallets);
    var totalSheetsProvided = totalWallets * SHEETS_PER_WALLET;
    var packPlan = buildPackPlan(totalWallets);

    var tier = totalWallets >= 20
      ? 'wholesale_20plus'
      : (totalWallets >= 5 ? 'six_pack_plus' : (totalWallets === 4 ? 'four_wallet_duo' : (totalWallets === 3 ? 'three_wallet_trio' : 'under_free_ship')));

    return {
      inputs: {
        guests: guests,
        bridalParty: bridalParty,
        groomParty: groomParty,
        climate: climateObj.key,
        climateLabel: climateObj.label,
        hours: hours,
        restrooms: restrooms,
        individualPartyWallets: individual,
        includeWelcomeBags: includeWelcome
      },
      summary: {
        totalEstimatedSheetsUsed: totalEstimatedSheets,
        totalWallets: totalWallets,
        totalSheetsProvided: totalSheetsProvided,
        sheetsPerWallet: SHEETS_PER_WALLET,
        packPlan: packPlan,
        tier: tier,
        qualifiesWholesaleQuote: totalWallets >= 20
      },
      zones: zones
    };
  }

  return {
    SHEETS_PER_WALLET: SHEETS_PER_WALLET,
    WALLETS_PER_SIX_PACK: WALLETS_PER_SIX_PACK,
    FREE_SHIP_THRESHOLD_USD: FREE_SHIP_THRESHOLD_USD,
    FLAT_US_SHIP_USD: FLAT_US_SHIP_USD,
    PRICES: PRICES,
    CLIMATES: CLIMATES,
    buildPackPlan: buildPackPlan,
    calculateWeddingKit: calculateWeddingKit
  };
});
