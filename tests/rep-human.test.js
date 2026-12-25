import test from 'node:test';
import assert from 'node:assert/strict';
import {regionOf,REP_HUMAN_GROUPS} from '../src/rep-human.js';
test('human mesh names map to broad exercise groups with distinct region IDs',()=>{
 assert.deepEqual(regionOf({name:'Chest__upper_left'}),{group:'Chest',id:'upper_left',label:'upper left'});
 assert.deepEqual(regionOf({name:'mesh1',userData:{repMuscleGroup:'Back',repRegion:'lat-right'}}),{group:'Back',id:'lat-right',label:'lat right'});
 assert.equal(regionOf({name:'Hair'}),null);
 assert.equal(regionOf({name:'Chest'}),null);
 assert.equal(regionOf({name:'Unknown__right'}),null);
 assert.equal(REP_HUMAN_GROUPS.length,10);
});
