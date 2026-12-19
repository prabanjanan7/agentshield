import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate} from './engine.js';
const a={status:'Active',limit:5000,budget:10000,spent:1000,merchants:['Groceries'],blocked:['Gift cards']};
const p={max:20000,review:6000};
test('allows permitted payment',()=>assert.equal(evaluate(a,{amount:2000,merchant:'Groceries'},p).decision,'Allow'));
test('holds new merchant',()=>assert.equal(evaluate(a,{amount:2000,merchant:'New merchant'},p).decision,'Hold'));
test('rejects limits and frozen agents',()=>{assert.equal(evaluate(a,{amount:6000,merchant:'Groceries'},p).decision,'Reject');assert.equal(evaluate({...a,status:'Frozen'},{amount:100,merchant:'Groceries'},p).decision,'Reject')});
test('rejects prohibited merchants',()=>assert.equal(evaluate(a,{amount:100,merchant:'Gift cards'},p).decision,'Reject'));
