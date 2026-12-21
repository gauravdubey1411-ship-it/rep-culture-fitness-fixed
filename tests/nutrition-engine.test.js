import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateMealMacrosFromText as estimate} from '../src/nutrition-engine.js';
test('actual millilitres and grams scale reference servings',()=>{assert.equal(estimate('500 ml milk').calories,300);assert.equal(estimate('100 g sattu').calories,400)});
test('counts more than eight servings and separate breads',()=>{assert.equal(estimate('10 eggs').calories,720);assert.equal(estimate('1 roti and 2 toast').calories,330)});
test('unknown ingredients are reported rather than silently discarded',()=>{const x=estimate('rice and biryani');assert.equal(x.calories,240);assert.match(x.note,/Not estimated: biryani/)});
test('negated foods are not counted and substrings do not match',()=>{assert.equal(estimate('no eggs').calories,'');assert.equal(estimate('eggplant').calories,'')});
test('decimal quantities and conversions',()=>{assert.equal(estimate('0.5 l milk').calories,300);assert.equal(estimate('0.1 kg sattu').calories,400)});

test('inline negation does not add eggs',()=>{const x=estimate('rice without eggs');assert.equal(x.calories,240);assert.match(x.note,/Excluded: egg/)});
