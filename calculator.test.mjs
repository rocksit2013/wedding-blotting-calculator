import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { calculateWeddingKit, SHEETS_PER_WALLET } = require('./calculator.js');

// 1. Standard 120-guest warm outdoor wedding (6 bridal + 6 groom + 2 restrooms)
const std = calculateWeddingKit({
  guests: 120,
  bridalParty: 6,
  groomParty: 6,
  climate: 'warm',
  hours: 8,
  restrooms: 2,
  individualPartyWallets: true,
  includeWelcomeBags: false
});
assert.equal(SHEETS_PER_WALLET, 100);
assert.equal(std.zones.length, 3);
assert.equal(std.zones[0].wallets, 6, 'Bride + 5 bridesmaids = 6 wallets (1 x 6-Pack)');
assert.equal(std.zones[1].wallets, 6, 'Groom + 5 groomsmen = 6 unscented wallets (1 x 6-Pack)');
assert.ok(std.zones[2].wallets >= 4 && std.zones[2].wallets % 2 === 0, 'Even restroom split');
assert.equal(std.summary.totalSheetsProvided, std.summary.totalWallets * 100);
assert.equal(std.summary.qualifiesWholesaleQuote, false);

// 2. Intimate elopement (20 guests, bride + groom only, no restroom baskets)
const elope = calculateWeddingKit({
  guests: 20,
  bridalParty: 1,
  groomParty: 1,
  climate: 'indoor',
  hours: 5,
  restrooms: 0,
  individualPartyWallets: true
});
assert.equal(elope.summary.totalWallets, 2);
assert.equal(elope.summary.tier, 'compact_duo');

// 3. Hot & humid 180-guest destination wedding with hotel welcome bags -> Wholesale 20+ tier
const dest = calculateWeddingKit({
  guests: 180,
  bridalParty: 8,
  groomParty: 8,
  climate: 'humid',
  hours: 10,
  restrooms: 2,
  individualPartyWallets: true,
  includeWelcomeBags: true
});
assert.ok(dest.summary.totalWallets >= 100);
assert.equal(dest.summary.qualifiesWholesaleQuote, true);
assert.equal(dest.summary.tier, 'wholesale_20plus');

// 4. Out-of-range inputs are safely clamped
const clamped = calculateWeddingKit({ guests: -50, bridalParty: 999, hours: 0, climate: 'unknown' });
assert.equal(clamped.inputs.guests, 10);
assert.equal(clamped.inputs.bridalParty, 30);
assert.equal(clamped.inputs.hours, 3);
assert.equal(clamped.inputs.climate, 'warm');

console.log('ALL wedding-blotting-calculator unit tests PASSED!');
