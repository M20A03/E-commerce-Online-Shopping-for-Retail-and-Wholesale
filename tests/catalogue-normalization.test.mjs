import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCatalogue} from '../src/utils/normalizeCatalogue.js';
test('rejects malformed cached data',()=>{assert.deepEqual(normalizeCatalogue({}),[]);assert.deepEqual(normalizeCatalogue([null,{},false]),[]);});
test('normalizes non-string catalogue fields',()=>{const [item]=normalizeCatalogue([{id:1,name:42,category:{x:2},brand:[],price:'90',images:[null,'/products/a.jpg']}]);assert.equal(item.id,'1');assert.equal(item.name,'42');assert.equal(item.category,'others');assert.equal(item.price,90);assert.deepEqual(item.images,['/products/a.jpg']);});
