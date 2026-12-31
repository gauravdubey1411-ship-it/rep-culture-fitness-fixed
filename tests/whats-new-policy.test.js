import test from 'node:test';
import assert from 'node:assert/strict';
import {buildNumber,normalizeNotes,shouldShow,markSeen} from '../src/whats-new-policy.js';
const build='302',row={build_number:302,approved:true,items:[{kind:'feature',title:'Run',description:'Open the run panel',route:'run'},{kind:'fix',title:'Stability',description:'Fixed an issue',route:'run'}]};
test('unique CI build number rather than semver',()=>{assert.equal(buildNumber('5.1.2-302-abcdef1'),'302');assert.equal(buildNumber('5.1.2-303-abcdef1'),'303');assert.equal(buildNumber('5.1.2-local'),null)});
test('only approved matching notes',()=>{assert.equal(normalizeNotes(row,'303'),null);assert.equal(normalizeNotes({...row,approved:false},build),null);assert.equal(normalizeNotes(row,build).items.length,2)});
test('allowlisted internal feature links only',()=>{assert.equal(normalizeNotes(row,build).items[0].route,'run');assert.equal(normalizeNotes(row,build).items[1].route,null);assert.equal(normalizeNotes({...row,items:[{...row.items[0],route:'https://example.com'}]},build).items[0].route,null)});
test('show once per build; skip fresh install and local builds',()=>{const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};assert.equal(shouldShow({build,existing:false,storage}),false);assert.equal(shouldShow({build,existing:true,storage}),true);assert.equal(markSeen(storage,build),true);assert.equal(shouldShow({build,existing:true,storage}),false);assert.equal(shouldShow({build:'303',existing:true,storage}),true);assert.equal(shouldShow({build:null,existing:true,storage}),false)});
