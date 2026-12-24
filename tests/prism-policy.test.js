import test from 'node:test';
import assert from 'node:assert/strict';
import {opticalHostKind} from '../src/prism-policy.js';
test('data panels and gauges cannot become implicit optical captures',()=>{for(const c of ['glass-panel','reference-dial','rep-nutrition-ring','rc-trio','report-card','rc-streak'])assert.equal(opticalHostKind('div',c),null);assert.equal(opticalHostKind('button','reference-hero-dial'),null)});
test('only bounded named controls and explicitly marked cards are eligible',()=>{assert.equal(opticalHostKind('button','glass-soft'), 'control');assert.equal(opticalHostKind('button','',{'aria-pressed':true}),null);assert.equal(opticalHostKind('div','',{'data-prism-optical':'card'}),'panel');assert.equal(opticalHostKind('button','glass-soft',{'data-prism-static':''}),null);assert.equal(opticalHostKind('input','glass-soft'),null);});
