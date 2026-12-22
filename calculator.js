/**
 * Wedding Blotting Kit Calculator — Open-Source Event Shine-Control Planner
 * MIT License · Created by PleasingCare (https://pleasingcare.com/wedding-blotting-calculator/)
 *
 * Pure, zero-dependency JavaScript calculator for wedding planners, brides, grooms,
 * and bridal makeup artists to estimate oil blotting sheet & slim pocket-wallet counts
 * across bridal clutches, groom/groomsmen suit pockets, restroom hospitality baskets,
 * and hotel welcome bags.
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

  /**
   * Calculate itemized sheet & 100-sheet dispenser wallet quantities for a wedding.
   *
   * @param {Object} opts
   * @param {number} [opts.guests=120] Total wedding guests (10..1000)
   * @param {number} [opts.bridalParty=6] Bride + bridesmaids / bridal suite photo group (1..30)
   * @param {number} [opts.groomParty=6] Groom + groomsmen / tux pocket group (0..30)
   * @param {'indoor'|'warm'|'humid'} [opts.climate='warm'] Venue weather profile
   * @param {number} [opts.hours=8] Camera-facing event hours (3..16)
   * @param {number} [opts.restrooms=2] Number of guest restroom hospitality baskets (0..8)
   * @param {boolean} [opts.individualPartyWallets=true] Give each bridal/groom party member their own sealed 8 mm pocket wallet
   * @param {boolean} [opts.includeWelcomeBags=false] Include 1 sealed wallet per guest hotel room (~55% of guest count)
   */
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

    // 1. Bridal Clutch, Bridesmaids & Getting-Ready Suite
    var bridalSheets = 0;
    var bridalWallets = 0;
    if (bridalParty > 0) {
      bridalSheets = Math.ceil(bridalParty * 5 * envFactor);
      bridalWallets = individual
        ? bridalParty
        : Math.max(2, Math.ceil(bridalParty / 2), Math.ceil(bridalSheets / SHEETS_PER_WALLET));
      zones.push({
        id: 'bridal_party',
        title: 'Bride Clutch, Bridesmaids & Suite Vanity',
        estimatedSheetsUsed: bridalSheets,
        wallets: bridalWallets,
        totalSheetsProvided: bridalWallets * SHEETS_PER_WALLET,
        recommendedFormat: 'Rose (Soft Floral) or Green Tea (Light Botanical)',
        placementTip: individual
          ? '1 sealed 8 mm wallet per clutch (' + bridalParty + ' total) so nobody hunts for the emergency bag before portraits.'
          : '1 dedicated wallet in the bride\'s clutch + ' + (bridalWallets - 1) + ' shared vanity/maid-of-honor wallets.'
      });
    }

    // 2. Groom & Groomsmen Suit / Tuxedo Pockets (Unscented)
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

    // 3. Guest Restroom Hospitality Baskets
    var restroomSheets = 0;
    var restroomWallets = 0;
    if (restrooms > 0) {
      // ~38% of guests blot 1.8 sheets across cocktail hour + reception, plus 1.35x hospitality counter buffer
      restroomSheets = Math.ceil(guests * 0.38 * 1.8 * envFactor);
      var rawWallets = Math.ceil((restroomSheets * 1.35) / SHEETS_PER_WALLET);
      // At least 1–2 dispenser wallets per restroom basket so multi-sink counters stay stocked all night
      var minPerRestroom = guests >= 75 ? 2 : 1;
      restroomWallets = Math.max(restrooms * minPerRestroom, rawWallets);
      // Round up to an even split when 2 restrooms are active for balanced Men's + Women's trays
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

    // 4. Optional Hotel Welcome Bags (~0.55 rooms/households per guest)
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

    var totalEstimatedSheets = bridalSheets + groomSheets + restroomSheets + (includeWelcome ? welcomeRooms * 15 : 0);
    var totalWallets = bridalWallets + groomWallets + restroomWallets + welcomeWallets;
    var totalSheetsProvided = totalWallets * SHEETS_PER_WALLET;

    var sixPacks = Math.floor(totalWallets / WALLETS_PER_SIX_PACK);
    var remAfterSix = totalWallets % WALLETS_PER_SIX_PACK;
    if (remAfterSix >= 5) {
      sixPacks += 1;
      remAfterSix = 0;
    }
    var twoPacks = Math.floor(remAfterSix / 2);
    var singlePacks = remAfterSix % 2;

    var tier = totalWallets >= 20
      ? 'wholesale_20plus'
      : (totalWallets >= 6 ? 'multi_six_pack' : (totalWallets >= 3 ? 'trio_or_six_pack' : 'compact_duo'));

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
        packPlan: {
          sixPacks: sixPacks,
          twoPacks: twoPacks,
          singlePacks: singlePacks,
          totalPackagedWallets: sixPacks * 6 + twoPacks * 2 + singlePacks
        },
        tier: tier,
        qualifiesWholesaleQuote: totalWallets >= 20
      },
      zones: zones
    };
  }

  return {
    SHEETS_PER_WALLET: SHEETS_PER_WALLET,
    WALLETS_PER_SIX_PACK: WALLETS_PER_SIX_PACK,
    CLIMATES: CLIMATES,
    calculateWeddingKit: calculateWeddingKit
  };
});
