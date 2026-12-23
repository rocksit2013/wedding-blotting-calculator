import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const WBC = require('./calculator.js');

// Verify totalPackagedWallets >= totalWallets and shipping rule across ALL wallet counts 1..30
for (let w = 1; w <= 30; w++) {
  const plan = WBC.buildPackPlan(w);
  assert.ok(plan.totalPackagedWallets >= w, `Under-sized at w=${w}: got ${plan.totalPackagedWallets}`);
  assert.equal(plan.freeUsShipping, plan.subtotalUsd >= 24.95, `Shipping rule mismatch at w=${w}`);
  assert.equal(plan.shippingUsd, plan.subtotalUsd >= 24.95 ? 0 : 6.99);
}
// Specific audit cases from Codex review:
assert.equal(WBC.buildPackPlan(3).totalPackagedWallets, 3);
assert.equal(WBC.buildPackPlan(3).landedUsd, 24.95);
assert.equal(WBC.buildPackPlan(4).totalPackagedWallets, 4);
assert.equal(WBC.buildPackPlan(4).landedUsd, 24.95);
assert.equal(WBC.buildPackPlan(8).totalPackagedWallets, 8);
assert.equal(WBC.buildPackPlan(8).landedUsd, 43.94);
assert.equal(WBC.buildPackPlan(16).totalPackagedWallets, 16);
assert.equal(WBC.buildPackPlan(16).landedUsd, 87.88);
console.log('wedding-blotting-calculator v1.0.1 tests PASSED (1..30 wallets 100% non-undersized)');
