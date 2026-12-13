import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateTieredPrice } from '../src/utils/pricing.js';
for (const [quantity,discount,total] of [[1,0,100],[9,0,900],[10,6,940],[49,6,4606],[50,12,4400],[99,12,8712],[100,20,8000],[101,20,8080]]) test('tier boundary '+quantity,()=>{const actual=calculateTieredPrice(100,quantity);assert.equal(actual.discountPercent,discount);assert.equal(actual.total,total);});
