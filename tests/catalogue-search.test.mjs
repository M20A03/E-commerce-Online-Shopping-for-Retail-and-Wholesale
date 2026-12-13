import test from 'node:test';
import assert from 'node:assert/strict';
import {searchCatalogue} from '../src/utils/catalogueSearch.js';
const products=[{"id":1,"name":"Mustard Oil","brand":"Roshan"},{"id":2,"name":"Assam Tea"},{"id":3,"name":"Sunflower Oil"},{"id":4,"name":"Detergent"}];
for(const [query,expected] of [["mustard oil",[1]],["OIL",[1,3]],["musterd",[1]],["assam tea",[2]],["missing",[]],["  ",[1,2,3,4]],["oil sunflower",[3]],["mustadr",[1]]]) test('search '+JSON.stringify(query),()=>assert.deepEqual(searchCatalogue(products,query).map(p=>p.id),expected));
